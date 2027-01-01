import { Router } from 'express';
import { getDb } from '../db.js';
import { requireAuth, getIpHash, getVoterHash, ensureVoterCookie } from '../auth.js';
import { MAX_VOTES_PER_CONNECTION } from '../vote-checks.js';

const router = Router();

const ANON_UPVOTES_PER_HOUR_LIMIT = 25;
const USER_UPVOTES_PER_HOUR_LIMIT = 60;

function getAppVoteSummary(db, appId, userId, voterHash) {
  const up = db.prepare('SELECT COUNT(*) AS upvote_count FROM upvotes WHERE app_id = ?').get(appId);
  const cm = db.prepare('SELECT COUNT(*) AS comment_count FROM comments WHERE app_id = ?').get(appId);

  let userUpvoted = false;
  if (userId) {
    const row = voterHash
      ? db
          .prepare(
            `SELECT 1 FROM upvotes WHERE app_id = ? AND (user_id = ? OR (user_id IS NULL AND voter_hash = ?)) LIMIT 1`
          )
          .get(appId, userId, voterHash)
      : db.prepare(`SELECT 1 FROM upvotes WHERE app_id = ? AND user_id = ? LIMIT 1`).get(appId, userId);
    userUpvoted = Boolean(row);
  } else if (voterHash) {
    const row = db
      .prepare(`SELECT 1 FROM upvotes WHERE app_id = ? AND user_id IS NULL AND voter_hash = ? LIMIT 1`)
      .get(appId, voterHash);
    userUpvoted = Boolean(row);
  }

  let userComment = null;
  if (userId) {
    const cRow = db
      .prepare('SELECT id, body FROM comments WHERE user_id = ? AND app_id = ?')
      .get(userId, appId);
    if (cRow) userComment = { id: cRow.id, body: cRow.body };
  }

  return {
    upvote_count: up.upvote_count,
    comment_count: cm.comment_count,
    user_upvoted: userUpvoted,
    user_comment: userComment,
  };
}

// Browsers say which site a request comes from. Without this check, any other website could
// make its visitors upvote a tool without them noticing.
function isFromOtherSite(req) {
  const site = req.get('sec-fetch-site');
  if (site) return site !== 'same-origin' && site !== 'none';
  const origin = req.get('origin');
  if (!origin) return false; // not a browser, or a very old one
  let host = '';
  try {
    host = new URL(origin).host;
  } catch {
    return true; // "null": the sender hides where it comes from
  }
  const own = [req.get('host'), req.get('x-forwarded-host')];
  try {
    own.push(new URL(process.env.GMSHELF_PUBLIC_URL).host);
  } catch {
    // not set
  }
  return !own.includes(host);
}

router.use((req, res, next) => {
  if (isFromOtherSite(req)) {
    return res.status(403).json({ error: 'Please vote and comment on GMShelf itself.' });
  }
  next();
});

// POST /api/votes/:appId/upvote — toggle the upvote of a logged-in user or anonymous visitor
router.post('/:appId/upvote', (req, res) => {
  const db = getDb();
  const appId = Number(req.params.appId);
  const exists = db.prepare(`SELECT id FROM apps WHERE id = ? AND review_status = 'published'`).get(appId);
  if (!exists) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  const userId = req.user?.id || null;
  const voterHash = userId ? getVoterHash(req) : ensureVoterCookie(req, res);
  const ipHash = getIpHash(req);

  // This person's own vote: from their account, or from this browser without an account.
  // (Comparing with NULL never matches, so a missing account or cookie is fine.)
  const own = 'app_id = ? AND (user_id = ? OR (user_id IS NULL AND voter_hash = ?))';
  if (db.prepare(`DELETE FROM upvotes WHERE ${own}`).run(appId, userId, voterHash).changes) {
    return res.json(getAppVoteSummary(db, appId, userId, voterHash));
  }

  if (db.prepare(`SELECT 1 FROM removed_upvotes WHERE ${own} LIMIT 1`).get(appId, userId, voterHash)) {
    return res.status(403).json({ error: 'A moderator removed your upvote for this tool.' });
  }

  const { count: fromConnection } = db
    .prepare(
      `SELECT (SELECT COUNT(*) FROM upvotes WHERE app_id = ? AND ip_hash = ?)
            + (SELECT COUNT(*) FROM removed_upvotes WHERE app_id = ? AND ip_hash = ?) AS count`
    )
    .get(appId, ipHash, appId, ipHash);
  if (fromConnection >= MAX_VOTES_PER_CONNECTION) {
    return res.status(409).json({
      error: `This tool already has ${MAX_VOTES_PER_CONNECTION} upvotes from your internet connection, which is the maximum.`,
    });
  }

  const { count: lastHour } = db
    .prepare(
      `SELECT COUNT(*) AS count FROM upvotes
       WHERE ${userId ? 'user_id = ?' : 'user_id IS NULL AND ip_hash = ?'} AND created_at >= datetime('now', '-1 hour')`
    )
    .get(userId || ipHash);
  if (userId && lastHour >= USER_UPVOTES_PER_HOUR_LIMIT) {
    return res.status(429).json({ error: 'Too many upvotes in the last hour. Please wait a bit.' });
  }
  if (!userId && lastHour >= ANON_UPVOTES_PER_HOUR_LIMIT) {
    return res.status(429).json({
      error: 'Too many anonymous upvotes from this network recently. Please try again later or sign in.',
    });
  }

  db.prepare('INSERT INTO upvotes (app_id, user_id, voter_hash, ip_hash) VALUES (?, ?, ?, ?)').run(
    appId,
    userId,
    voterHash,
    ipHash
  );
  return res.json(getAppVoteSummary(db, appId, userId, voterHash));
});

// POST /api/votes/:appId/comment — logged-in user posts or updates their comment
router.post('/:appId/comment', requireAuth, (req, res) => {
  const db = getDb();
  const appId = Number(req.params.appId);
  const exists = db.prepare(`SELECT id FROM apps WHERE id = ? AND review_status = 'published'`).get(appId);
  if (!exists) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  const body = String(req.body?.body || '').trim().slice(0, 600);
  if (body.length < 2) {
    return res.status(400).json({ error: 'Comment must be at least 2 characters.' });
  }

  db.prepare(`
    INSERT INTO comments (user_id, app_id, body, created_at, updated_at)
    VALUES (?, ?, ?, datetime('now'), datetime('now'))
    ON CONFLICT(user_id, app_id) DO UPDATE SET
      body = excluded.body,
      updated_at = datetime('now')
  `).run(req.user.id, appId, body);

  res.json(getAppVoteSummary(db, appId, req.user.id, getVoterHash(req)));
});

// DELETE /api/votes/:appId/comment — logged-in user deletes their comment
router.delete('/:appId/comment', requireAuth, (req, res) => {
  const db = getDb();
  const appId = Number(req.params.appId);
  db.prepare('DELETE FROM comments WHERE user_id = ? AND app_id = ?').run(req.user.id, appId);
  res.json(getAppVoteSummary(db, appId, req.user.id, getVoterHash(req)));
});

// POST /api/votes/:appId/comments/:commentId/reply — verified creator or admin replies to a comment
router.post('/:appId/comments/:commentId/reply', requireAuth, (req, res) => {
  const db = getDb();
  const appId = Number(req.params.appId);
  const commentId = Number(req.params.commentId);

  const app = db.prepare('SELECT id, owner_user_id FROM apps WHERE id = ?').get(appId);
  if (!app) return res.status(404).json({ error: 'Application not found.' });
  if (app.owner_user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only the verified creator of this tool can reply to comments.' });
  }

  const comment = db.prepare('SELECT id FROM comments WHERE id = ? AND app_id = ?').get(commentId, appId);
  if (!comment) return res.status(404).json({ error: 'Comment not found.' });

  const replyText = String(req.body?.reply || '').trim().slice(0, 600);
  db.prepare(`
    UPDATE comments
    SET creator_reply = ?, creator_reply_at = CASE WHEN ? = '' THEN NULL ELSE datetime('now') END
    WHERE id = ?
  `).run(replyText, replyText, commentId);

  res.json({ ok: true, creator_reply: replyText });
});

export default router;
