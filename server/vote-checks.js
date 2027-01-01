// Unusual voting for the admin page /admin/votes. These are hints for a person to check,
// nothing is removed automatically.

// Upvotes one internet connection can give a tool, with and without accounts together.
// More than 1, so people in one household or office can each vote.
export const MAX_VOTES_PER_CONNECTION = 3;

const BURST_VOTES = 10;
const BURST_MS = 3600 * 1000;
const NEW_ACCOUNT_VOTES = 3;
const NEW_ACCOUNT_MS = 24 * 3600 * 1000;
const MAX_LISTED = 200;

const VOTE_COLUMNS = `
  v.id, v.app_id, v.user_id, v.ip_hash, v.created_at,
  a.slug AS app_slug, a.name AS app_name,
  u.username, u.created_at AS account_created_at
`;

// SQLite timestamps are UTC without a timezone marker.
const toMs = (timestamp) => Date.parse(`${timestamp.replace(' ', 'T')}Z`);

function groupBy(list, key) {
  const groups = new Map();
  for (const item of list) {
    const k = item[key];
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(item);
  }
  return groups;
}

function toPublic(v) {
  return {
    id: v.id,
    app_slug: v.app_slug,
    app_name: v.app_name,
    username: v.username || null,
    account_created_at: v.account_created_at || null,
    connection: v.ip_hash ? v.ip_hash.slice(0, 6) : null,
    created_at: v.created_at,
  };
}

export function findUnusualVoting(db) {
  const rows = db.prepare(`
    SELECT ${VOTE_COLUMNS},
      v.user_id IS NOT NULL
        AND (SELECT COUNT(*) FROM upvotes x WHERE x.user_id = v.user_id) = 1
        AND NOT EXISTS (SELECT 1 FROM comments c WHERE c.user_id = v.user_id)
        AND NOT EXISTS (SELECT 1 FROM apps s WHERE s.submitted_by = v.user_id OR s.owner_user_id = v.user_id)
        AS only_activity
    FROM upvotes v
    JOIN apps a ON a.id = v.app_id
    LEFT JOIN users u ON u.id = v.user_id
    WHERE a.review_status = 'published' AND v.created_at >= datetime('now', '-30 days')
    ORDER BY v.created_at ASC, v.id ASC
  `).all();

  const unusual = [];
  for (const votes of groupBy(rows, 'app_id').values()) {
    const reasons = [];
    const suspicious = new Set();
    const flag = (reason, flagged) => {
      reasons.push(reason);
      for (const v of flagged) suspicious.add(v);
    };

    for (const [ipHash, same] of groupBy(votes, 'ip_hash')) {
      if (ipHash && same.length >= MAX_VOTES_PER_CONNECTION) {
        flag(`${same.length} votes from connection ${ipHash.slice(0, 6)}`, same);
      }
    }

    const fresh = votes.filter(
      (v) => v.only_activity && toMs(v.created_at) - toMs(v.account_created_at) <= NEW_ACCOUNT_MS
    );
    if (fresh.length >= NEW_ACCOUNT_VOTES) {
      flag(`${fresh.length} votes from new accounts that did nothing else`, fresh);
    }

    const burst = new Set();
    let most = 0;
    for (let start = 0, end = 0; end < votes.length; end++) {
      while (toMs(votes[end].created_at) - toMs(votes[start].created_at) > BURST_MS) start++;
      const size = end - start + 1;
      if (size < BURST_VOTES) continue;
      most = Math.max(most, size);
      for (const v of votes.slice(start, end + 1)) burst.add(v);
    }
    if (most) flag(`${most} votes within an hour`, burst);

    if (reasons.length) {
      const list = votes.filter((v) => suspicious.has(v));
      unusual.push({
        app_slug: votes[0].app_slug,
        app_name: votes[0].app_name,
        reasons,
        count: list.length,
        votes: list.slice(-MAX_LISTED).reverse().map(toPublic),
      });
    }
  }
  return unusual.sort((a, b) => b.count - a.count);
}

// table: 'upvotes' or 'removed_upvotes'
export function latestVotes(db, table, limit) {
  const order = table === 'removed_upvotes' ? 'v.removed_at' : 'v.created_at';
  return db.prepare(`
    SELECT ${VOTE_COLUMNS}
    FROM ${table} v
    JOIN apps a ON a.id = v.app_id
    LEFT JOIN users u ON u.id = v.user_id
    WHERE a.review_status = 'published'
    ORDER BY ${order} DESC, v.id DESC
    LIMIT ?
  `).all(limit).map(toPublic);
}

// Removed votes are kept in their own table, so they aren't counted anywhere but still block
// the same voter from adding them again, and can be restored.
export function removeVotes(db, ids) {
  const copy = db.prepare(`
    INSERT INTO removed_upvotes (id, app_id, user_id, voter_hash, ip_hash, created_at)
    SELECT id, app_id, user_id, voter_hash, ip_hash, created_at FROM upvotes WHERE id = ?
  `);
  const remove = db.prepare('DELETE FROM upvotes WHERE id = ?');
  return db.transaction(() => ids.filter((id) => copy.run(id).changes && remove.run(id).changes).length)();
}

export function restoreVotes(db, ids) {
  const copy = db.prepare(`
    INSERT OR IGNORE INTO upvotes (id, app_id, user_id, voter_hash, ip_hash, created_at)
    SELECT id, app_id, user_id, voter_hash, ip_hash, created_at FROM removed_upvotes WHERE id = ?
  `);
  const remove = db.prepare('DELETE FROM removed_upvotes WHERE id = ?');
  return db.transaction(() => ids.filter((id) => copy.run(id).changes && remove.run(id).changes).length)();
}
