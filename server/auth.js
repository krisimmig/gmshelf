import crypto from 'node:crypto';
import { getDb, getVoterHashSecret } from './db.js';

export const SESSION_COOKIE = 'gmshelf_session';
export const VOTER_COOKIE = 'gmshelf_voter';
const SESSION_DAYS = 30;
const VOTER_COOKIE_DAYS = 365;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(keyHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function hmacTag(namespace, value) {
  const secret = getVoterHashSecret();
  return crypto
    .createHmac('sha256', secret)
    .update(`${namespace}:${value}`)
    .digest('hex');
}

export function getClientIp(req) {
  const raw = String(req.ip || req.socket?.remoteAddress || 'unknown').trim();
  return raw.replace(/^::ffff:/i, '');
}

export function getIpHash(req) {
  return hmacTag('ip', getClientIp(req));
}

export function getVoterHash(req) {
  const rawToken = req.cookies?.[VOTER_COOKIE];
  if (typeof rawToken !== 'string' || !/^[a-f0-9]{32,128}$/i.test(rawToken)) {
    return null;
  }
  return hmacTag('voter', rawToken);
}

export function ensureVoterCookie(req, res) {
  const existingHash = getVoterHash(req);
  if (existingHash) return existingHash;

  const token = crypto.randomBytes(32).toString('hex');
  res.cookie(VOTER_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: VOTER_COOKIE_DAYS * 86400 * 1000,
    path: '/',
  });
  return hmacTag('voter', token);
}

export function createSession(userId) {
  const db = getDb();
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400 * 1000).toISOString();
  db.prepare(
    'INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)'
  ).run(token, userId, expiresAt);
  return { token, expiresAt };
}

export function deleteSession(token) {
  if (!token) return;
  const db = getDb();
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

export function getUserFromSession(token) {
  if (!token) return null;
  const db = getDb();
  const row = db.prepare(`
    SELECT u.id, u.username, u.email, u.role, u.bio, u.created_at, s.expires_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
  `).get(token);

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    deleteSession(token);
    return null;
  }
  const { expires_at, ...user } = row;
  return user;
}

export function attachUser(req, _res, next) {
  const token = req.cookies?.[SESSION_COOKIE];
  req.user = getUserFromSession(token);
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Please sign in to perform this action.' });
  }
  next();
}

export function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: SESSION_DAYS * 86400 * 1000,
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, { path: '/' });
}
