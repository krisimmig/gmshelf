import { Router } from 'express';
import crypto from 'node:crypto';
import { getDb } from '../db.js';
import { requireAuth } from '../auth.js';
import { blockedToolMessage } from '../blocked-tools.js';
import { findListingsWithName } from '../duplicates.js';
import { getClientIp, isSharedAddress } from '../client-ip.js';
import { findUnusualVoting, latestVotes, removeVotes, restoreVotes } from '../vote-checks.js';
import {
  extractAppEditableState,
  safeParseObject,
  buildDiffEntries,
  pickPreviousValues,
  applySuggestionChanges,
} from '../suggestions.js';

const router = Router();

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Moderator access required.' });
  }
  next();
}

router.use(requireAuth, requireAdmin);

// GET /api/moderation — list submissions waiting for review, claims, and edit/removal suggestions
router.get('/', (_req, res) => {
  const db = getDb();

  const submissions = db.prepare(`
    SELECT
      a.id, a.slug, a.name, a.tagline, a.description, a.url, a.created_at, a.updated_at,
      u.username, u.email,
      (SELECT ip.source_url FROM ingested_posts ip WHERE ip.app_id = a.id LIMIT 1) AS source_url,
      (SELECT GROUP_CONCAT(c.name, ', ')
         FROM app_categories ac JOIN categories c ON c.id = ac.category_id
        WHERE ac.app_id = a.id) AS category_names
    FROM apps a
    LEFT JOIN users u ON u.id = a.submitted_by
    WHERE a.review_status = 'pending'
    ORDER BY a.updated_at ASC
  `).all().map((row) => ({
    ...row,
    same_name: findListingsWithName(db, row.name, row.id).map((r) => ({
      slug: r.slug,
      name: r.name,
      url: r.url,
      review_status: r.review_status,
    })),
  }));

  const claims = db.prepare(`
    SELECT
      cr.id, cr.app_id, cr.user_id, cr.method, cr.proof_url, cr.note, cr.status, cr.created_at,
      a.name AS app_name, a.slug AS app_slug, a.url AS app_url,
      u.username, u.email
    FROM claim_requests cr
    JOIN apps a ON a.id = cr.app_id
    JOIN users u ON u.id = cr.user_id
    ORDER BY CASE WHEN cr.status = 'pending' THEN 0 ELSE 1 END, cr.created_at DESC
    LIMIT 50
  `).all();

  const rawSuggestions = db.prepare(`
    SELECT
      es.id, es.app_id, es.kind, es.contact_email, es.message,
      es.proposed_changes, es.previous_values, es.status, es.created_at,
      a.name AS app_name, a.slug AS app_slug, a.url AS app_url,
      u.username AS submitter_name
    FROM edit_suggestions es
    JOIN apps a ON a.id = es.app_id
    LEFT JOIN users u ON u.id = es.user_id
    ORDER BY CASE WHEN es.status = 'open' THEN 0 ELSE 1 END, es.created_at DESC
    LIMIT 50
  `).all();

  const categoryNameBySlug = new Map(
    db.prepare('SELECT slug, name FROM categories').all().map((c) => [c.slug, c.name])
  );

  // Load live app states for open suggestions with structured changes so "Before" always reflects current data.
  const openAppIds = [
    ...new Set(
      rawSuggestions
        .filter((s) => s.status === 'open' && s.proposed_changes)
        .map((s) => s.app_id)
    ),
  ];
  const liveStateByAppId = new Map();
  if (openAppIds.length) {
    const placeholders = openAppIds.map(() => '?').join(',');
    const appRows = db.prepare(`SELECT * FROM apps WHERE id IN (${placeholders})`).all(...openAppIds);
    for (const row of appRows) {
      liveStateByAppId.set(row.id, extractAppEditableState(db, row));
    }
  }

  const suggestions = rawSuggestions.map((s) => {
    const proposed = safeParseObject(s.proposed_changes);
    let changes = [];
    if (proposed && Object.keys(proposed).length > 0) {
      const beforeState =
        s.status === 'open'
          ? liveStateByAppId.get(s.app_id)
          : safeParseObject(s.previous_values);
      changes = buildDiffEntries(beforeState, proposed, categoryNameBySlug);
    }
    return {
      id: s.id,
      app_id: s.app_id,
      kind: s.kind,
      contact_email: s.contact_email,
      message: s.message,
      status: s.status,
      created_at: s.created_at,
      app_name: s.app_name,
      app_slug: s.app_slug,
      app_url: s.app_url,
      submitter_name: s.submitter_name,
      changes,
      has_pending_changes: s.status === 'open' && changes.some((c) => c.changed),
    };
  });

  res.json({ submissions, claims, suggestions });
});

// GET /api/moderation/stats — totals for the admin statistics page
router.get('/stats', (_req, res) => {
  const db = getDb();

  const tools = db.prepare(`
    SELECT
      COUNT(*) AS published,
      COUNT(*) FILTER (WHERE claim_status = 'verified') AS verified,
      COUNT(*) FILTER (WHERE open_source = 1) AS open_source,
      COUNT(*) FILTER (WHERE created_at >= datetime('now', '-30 days')) AS added_30d,
      COUNT(*) FILTER (WHERE id NOT IN (SELECT app_id FROM app_screenshots)) AS without_screenshot
    FROM apps
    WHERE review_status = 'published'
  `).get();

  const community = db.prepare(`
    SELECT
      (SELECT COUNT(*) FROM upvotes) AS upvotes,
      (SELECT COUNT(*) FROM upvotes WHERE created_at >= datetime('now', '-30 days')) AS upvotes_30d,
      (SELECT COUNT(*) FROM comments) AS comments,
      (SELECT COUNT(*) FROM comments WHERE created_at >= datetime('now', '-30 days')) AS comments_30d,
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM users WHERE created_at >= datetime('now', '-30 days')) AS users_30d
  `).get();

  // Admins' own submissions and the seeded catalog never go through the queue, so they
  // don't count as accepted. Waiting time runs from the last (re)submission.
  const submissions = db.prepare(`
    SELECT
      COUNT(*) FILTER (WHERE a.review_status = 'pending') AS waiting,
      MIN(CASE WHEN a.review_status = 'pending' THEN a.updated_at END) AS oldest,
      COUNT(*) FILTER (WHERE a.review_status = 'published' AND u.role != 'admin') AS accepted,
      COUNT(*) FILTER (WHERE a.review_status = 'rejected') AS rejected
    FROM apps a
    LEFT JOIN users u ON u.id = a.submitted_by
  `).get();

  const claims = db.prepare(`
    SELECT
      COUNT(*) FILTER (WHERE status = 'pending') AS waiting,
      MIN(CASE WHEN status = 'pending' THEN created_at END) AS oldest,
      COUNT(*) FILTER (WHERE status = 'approved') AS accepted,
      COUNT(*) FILTER (WHERE status = 'rejected') AS rejected
    FROM claim_requests
  `).get();

  const suggestions = db.prepare(`
    SELECT
      COUNT(*) FILTER (WHERE status = 'open') AS waiting,
      MIN(CASE WHEN status = 'open' THEN created_at END) AS oldest,
      COUNT(*) FILTER (WHERE status IN ('accepted', 'resolved')) AS accepted,
      COUNT(*) FILTER (WHERE status = 'rejected') AS rejected
    FROM edit_suggestions
  `).get();

  const topTools = db.prepare(`
    SELECT a.slug, a.name, COUNT(*) AS upvotes
    FROM upvotes v
    JOIN apps a ON a.id = v.app_id
    WHERE a.review_status = 'published'
    GROUP BY a.id
    ORDER BY upvotes DESC, a.name COLLATE NOCASE ASC
    LIMIT 10
  `).all();

  const categories = db.prepare(`
    SELECT c.slug, c.name, COUNT(a.id) AS tools
    FROM categories c
    LEFT JOIN app_categories ac ON ac.category_id = c.id
    LEFT JOIN apps a ON a.id = ac.app_id AND a.review_status = 'published'
    GROUP BY c.id
    ORDER BY tools DESC, c.sort_order ASC
  `).all();

  res.json({ tools, community, queue: { submissions, claims, suggestions }, top_tools: topTools, categories });
});

// GET /api/moderation/votes — unusual voting, latest and removed upvotes for /admin/votes.
// your_address lets the admin check that the server sees visitors' real addresses.
router.get('/votes', (req, res) => {
  const db = getDb();
  const ip = getClientIp(req);
  res.json({
    your_address: { ip, shared: isSharedAddress(ip) },
    unusual: findUnusualVoting(db),
    latest: latestVotes(db, 'upvotes', 50),
    removed: latestVotes(db, 'removed_upvotes', 50),
  });
});

function voteIds(req) {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.slice(0, 200) : [];
  return ids.filter((id) => Number.isInteger(id));
}

// POST /api/moderation/votes/remove and /votes/restore — body: { ids: [1, 2] }
router.post('/votes/remove', (req, res) => {
  res.json({ changed: removeVotes(getDb(), voteIds(req)) });
});
router.post('/votes/restore', (req, res) => {
  res.json({ changed: restoreVotes(getDb(), voteIds(req)) });
});

// POST /api/moderation/submissions/:id/approve — publish a submitted listing
router.post('/submissions/:id/approve', (req, res) => {
  const db = getDb();
  const blocked = blockedToolMessage(db.prepare('SELECT url FROM apps WHERE id = ?').get(req.params.id)?.url);
  if (blocked) return res.status(422).json({ error: blocked });
  const info = db
    .prepare(
      `UPDATE apps SET review_status = 'published', review_note = '', updated_at = datetime('now')
       WHERE id = ? AND review_status != 'published'`
    )
    .run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'No submission waiting for review with this id.' });
  res.json({ ok: true });
});

// POST /api/moderation/submissions/:id/reject — keep a listing out of the directory.
// The reason is shown to the submitter on the listing page (there is no email system).
router.post('/submissions/:id/reject', (req, res) => {
  const db = getDb();
  const reason = String(req.body?.reason || '').trim().slice(0, 300);
  const info = db
    .prepare(
      `UPDATE apps SET review_status = 'rejected', review_note = ?, updated_at = datetime('now')
       WHERE id = ? AND review_status = 'pending'`
    )
    .run(reason, req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'No submission waiting for review with this id.' });
  res.json({ ok: true });
});

// POST /api/moderation/claims/:id/approve
router.post('/claims/:id/approve', (req, res) => {
  const db = getDb();
  const claim = db.prepare('SELECT * FROM claim_requests WHERE id = ?').get(req.params.id);
  if (!claim) return res.status(404).json({ error: 'Claim request not found.' });

  db.transaction(() => {
    db.prepare(
      `UPDATE apps SET claim_status = 'verified', owner_user_id = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(claim.user_id, claim.app_id);

    db.prepare(
      `UPDATE claim_requests SET status = 'approved', reviewed_at = datetime('now') WHERE id = ?`
    ).run(claim.id);

    // Reject any other competing pending claims for the same app
    db.prepare(
      `UPDATE claim_requests SET status = 'rejected', reviewed_at = datetime('now')
       WHERE app_id = ? AND id != ? AND status = 'pending'`
    ).run(claim.app_id, claim.id);
  })();

  res.json({ ok: true });
});

// POST /api/moderation/claims/:id/reject
router.post('/claims/:id/reject', (req, res) => {
  const db = getDb();
  const info = db
    .prepare(`UPDATE claim_requests SET status = 'rejected', reviewed_at = datetime('now') WHERE id = ?`)
    .run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Claim request not found.' });
  res.json({ ok: true });
});

// POST /api/moderation/apps/:appId/invite — generate a single-use 14-day 1-click claim link
router.post('/apps/:appId/invite', (req, res) => {
  const db = getDb();
  const app = db.prepare('SELECT id, name, slug FROM apps WHERE id = ?').get(req.params.appId);
  if (!app) return res.status(404).json({ error: 'Application not found.' });

  const token = crypto.randomBytes(20).toString('hex');
  const expiresAt = new Date(Date.now() + 14 * 86400 * 1000).toISOString();

  db.prepare(
    `INSERT INTO claim_invites (token, app_id, created_by, expires_at) VALUES (?, ?, ?, ?)`
  ).run(token, app.id, req.user.id, expiresAt);

  res.status(201).json({
    token,
    path: `/?claim=${token}`,
    expires_at: expiresAt,
    app_name: app.name,
  });
});

// POST /api/moderation/suggestions/:id/accept — apply proposed changes to the listing and mark accepted
router.post('/suggestions/:id/accept', (req, res) => {
  const db = getDb();
  const suggestion = db
    .prepare(`SELECT * FROM edit_suggestions WHERE id = ? AND status = 'open'`)
    .get(req.params.id);
  if (!suggestion) {
    return res.status(404).json({ error: 'No open suggestion found with this id.' });
  }

  const appRow = db.prepare('SELECT * FROM apps WHERE id = ?').get(suggestion.app_id);
  if (!appRow) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  const result = applySuggestionChanges(db, suggestion, appRow);
  if (result.error) {
    return res.status(result.status || 400).json({ error: result.error });
  }

  res.json(result);
});

// POST /api/moderation/suggestions/:id/reject — dismiss a suggestion without applying changes
router.post('/suggestions/:id/reject', (req, res) => {
  const db = getDb();
  const suggestion = db
    .prepare(`SELECT * FROM edit_suggestions WHERE id = ? AND status = 'open'`)
    .get(req.params.id);
  if (!suggestion) {
    return res.status(404).json({ error: 'No open suggestion found with this id.' });
  }

  let previousJson = suggestion.previous_values || '';
  const proposed = safeParseObject(suggestion.proposed_changes);
  if (proposed && Object.keys(proposed).length > 0 && !previousJson) {
    const appRow = db.prepare('SELECT * FROM apps WHERE id = ?').get(suggestion.app_id);
    if (appRow) {
      previousJson = JSON.stringify(pickPreviousValues(extractAppEditableState(db, appRow), proposed));
    }
  }

  db.prepare(`
    UPDATE edit_suggestions
    SET status = 'rejected', previous_values = ?, reviewed_at = datetime('now')
    WHERE id = ? AND status = 'open'
  `).run(previousJson, suggestion.id);

  res.json({ ok: true });
});

// POST /api/moderation/suggestions/:id/resolve
router.post('/suggestions/:id/resolve', (req, res) => {
  const db = getDb();
  const suggestion = db
    .prepare(`SELECT * FROM edit_suggestions WHERE id = ?`)
    .get(req.params.id);
  if (!suggestion) return res.status(404).json({ error: 'Suggestion not found.' });

  let previousJson = suggestion.previous_values || '';
  const proposed = safeParseObject(suggestion.proposed_changes);
  if (proposed && Object.keys(proposed).length > 0 && !previousJson) {
    const appRow = db.prepare('SELECT * FROM apps WHERE id = ?').get(suggestion.app_id);
    if (appRow) {
      previousJson = JSON.stringify(pickPreviousValues(extractAppEditableState(db, appRow), proposed));
    }
  }

  db.prepare(
    `UPDATE edit_suggestions SET status = 'resolved', previous_values = ?, reviewed_at = datetime('now') WHERE id = ?`
  ).run(previousJson, suggestion.id);
  res.json({ ok: true });
});

export default router;
