import { Router } from 'express';
import { getDb } from '../db.js';
import {
  hashPassword,
  verifyPassword,
  createSession,
  deleteSession,
  setSessionCookie,
  clearSessionCookie,
  SESSION_COOKIE,
} from '../auth.js';

const router = Router();

router.get('/me', (req, res) => {
  if (!req.user) {
    return res.json({ user: null });
  }
  const db = getDb();
  const stats = db.prepare(`
    SELECT
      (SELECT COUNT(*) FROM comments WHERE user_id = ?) AS comments_count,
      (SELECT COUNT(*) FROM upvotes WHERE user_id = ?) AS upvotes_count,
      (SELECT COUNT(*) FROM apps WHERE submitted_by = ? OR owner_user_id = ?) AS submissions_count
  `).get(req.user.id, req.user.id, req.user.id, req.user.id);

  let moderation = null;
  if (req.user.role === 'admin') {
    moderation = db.prepare(`
      SELECT
        (SELECT COUNT(*) FROM claim_requests WHERE status = 'pending') AS pending_claims,
        (SELECT COUNT(*) FROM edit_suggestions WHERE status = 'open') AS open_suggestions,
        (SELECT COUNT(*) FROM apps WHERE review_status = 'pending') AS pending_submissions
    `).get();
  }

  res.json({ user: { ...req.user, stats, moderation } });
});

router.post('/register', (req, res) => {
  const { username, email, password, confirmPassword } = req.body || {};
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');
  const rawConfirm = String(confirmPassword ?? '');

  if (!/^[a-z0-9_-]{3,24}$/.test(cleanUser)) {
    return res.status(400).json({
      error: 'Username must be 3–24 characters using letters, numbers, hyphens, or underscores.',
    });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  if (rawPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }
  if (rawPassword !== rawConfirm) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  const db = getDb();
  const existing = db.prepare(
    'SELECT id, username, email FROM users WHERE username = ? OR email = ?'
  ).get(cleanUser, cleanEmail);

  if (existing) {
    if (existing.username.toLowerCase() === cleanUser) {
      return res.status(409).json({ error: 'That username is already taken.' });
    }
    return res.status(409).json({ error: 'An account with that email already exists.' });
  }

  const { count: existingUsers } = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  const role = existingUsers === 0 ? 'admin' : 'member';

  const passwordHash = hashPassword(rawPassword);
  const result = db.prepare(
    'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)'
  ).run(cleanUser, cleanEmail, passwordHash, role);

  const user = db.prepare(
    'SELECT id, username, email, role, bio, created_at FROM users WHERE id = ?'
  ).get(result.lastInsertRowid);

  const { token } = createSession(user.id);
  setSessionCookie(res, token);

  const moderation =
    user.role === 'admin' ? { pending_claims: 0, open_suggestions: 0 } : null;

  res.status(201).json({
    user: {
      ...user,
      stats: { comments_count: 0, upvotes_count: 0, submissions_count: 0 },
      moderation,
    },
  });
});

router.post('/login', (req, res) => {
  const { identifier, password } = req.body || {};
  const cleanId = String(identifier || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  if (!cleanId || !rawPassword) {
    return res.status(400).json({ error: 'Please enter your username/email and password.' });
  }

  const db = getDb();
  const userRow = db.prepare(
    'SELECT * FROM users WHERE username = ? OR email = ?'
  ).get(cleanId, cleanId);

  if (!userRow || !verifyPassword(rawPassword, userRow.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials. Please check and try again.' });
  }

  const { token } = createSession(userRow.id);
  setSessionCookie(res, token);

  const stats = db.prepare(`
    SELECT
      (SELECT COUNT(*) FROM comments WHERE user_id = ?) AS comments_count,
      (SELECT COUNT(*) FROM upvotes WHERE user_id = ?) AS upvotes_count,
      (SELECT COUNT(*) FROM apps WHERE submitted_by = ?) AS submissions_count
  `).get(userRow.id, userRow.id, userRow.id);

  let moderation = null;
  if (userRow.role === 'admin') {
    moderation = db.prepare(`
      SELECT
        (SELECT COUNT(*) FROM claim_requests WHERE status = 'pending') AS pending_claims,
        (SELECT COUNT(*) FROM edit_suggestions WHERE status = 'open') AS open_suggestions,
        (SELECT COUNT(*) FROM apps WHERE review_status = 'pending') AS pending_submissions
    `).get();
  }

  const { password_hash, ...safeUser } = userRow;
  res.json({ user: { ...safeUser, stats, moderation } });
});

router.post('/logout', (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  deleteSession(token);
  clearSessionCookie(res);
  res.json({ ok: true });
});

export default router;
