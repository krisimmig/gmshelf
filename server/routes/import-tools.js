import crypto from 'node:crypto';
import express, { Router } from 'express';
import { getDb } from '../db.js';
import { importTools } from '../tool-import.js';

// POST /api/import-tools: publishes one or more tools right away, without the Queue.
//
//   Authorization: Bearer <GMSHELF_IMPORT_TOKEN>
//   Body: one tool, a list of tools, or { "tools": [...], "dry_run": true }
//
// Off unless GMSHELF_IMPORT_TOKEN is set. Answers 200 with { dry_run, published, refused } once
// the tools were checked, even if all of them were refused.
const router = Router();

const MIN_TOKEN_LENGTH = 32;
const MAX_TOOLS = 50;

const token = process.env.GMSHELF_IMPORT_TOKEN || '';
const enabled = token.length >= MIN_TOKEN_LENGTH;
if (token && !enabled) {
  console.warn(`[import-tools] Off: GMSHELF_IMPORT_TOKEN must have at least ${MIN_TOKEN_LENGTH} characters.`);
}

const sha256 = (value) => crypto.createHash('sha256').update(value).digest();

// Runs before the body is read, so only callers with the token can send large requests.
function requireToken(req, res, next) {
  if (!enabled) return res.status(503).json({ error: 'Importing tools is turned off on this site.' });
  const sent = /^Bearer (.+)$/i.exec(req.get('authorization') || '')?.[1] || '';
  if (!crypto.timingSafeEqual(sha256(sent), sha256(token))) {
    return res.status(401).json({ error: 'Wrong or missing import token.' });
  }
  next();
}

// Images are part of the request, so the limit is higher than for the rest of the API.
router.post('/', requireToken, express.json({ limit: '40mb' }), (req, res) => {
  const body = req.body;
  const wrapped = Array.isArray(body?.tools);
  const tools = Array.isArray(body) ? body : wrapped ? body.tools : [body];
  if (!tools.length || (tools.length === 1 && !Object.keys(tools[0] || {}).length)) {
    return res.status(400).json({ error: 'Send one tool or a list of tools as JSON.' });
  }
  if (tools.length > MAX_TOOLS) {
    return res.status(400).json({ error: `Send at most ${MAX_TOOLS} tools at once.` });
  }

  const result = importTools(getDb(), tools, { dryRun: wrapped && body.dry_run === true });
  if (!result.dry_run && result.published.length) {
    console.log(`[import-tools] Published ${result.published.length}: ${result.published.map((t) => t.slug).join(', ')}`);
  }
  res.json(result);
});

export default router;
