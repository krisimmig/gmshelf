import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { getDb } from '../db.js';
import { requireAuth, getVoterHash, getIpHash } from '../auth.js';
import { notifyQueue } from '../notify.js';
import { blockedToolMessage } from '../blocked-tools.js';
import { findListingWithUrl, duplicateUrlMessage } from '../duplicates.js';
import { getAppFavicon } from '../favicons.js';
import { validateAndDiffProposedChanges } from '../suggestions.js';
import { getReviewInfo } from '../review-info.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '.png').toLowerCase();
    const safeExt = ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext) ? ext : '.png';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 4 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(Object.assign(new Error('Only image files are allowed for screenshots.'), { status: 400 }));
    }
  },
});

const router = Router();

function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'app';
}

function safeParseJson(str, fallback = []) {
  try {
    const parsed = JSON.parse(str);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

const SCREENSHOT_REQUIRED = 'Please add at least one screenshot.';

// Normalizes submitted screenshots (max 4). At most one may be flagged as the cover;
// if none is, the overview card falls back to the first screenshot.
function cleanScreenshots(input) {
  const shots = (Array.isArray(input) ? input : [])
    .map((s) => ({
      url: typeof s === 'string' ? s.trim() : String(s?.url || '').trim(),
      caption: typeof s === 'string' ? '' : String(s?.caption || '').trim().slice(0, 120),
      is_cover: typeof s === 'object' && s !== null && s.is_cover === true,
    }))
    .filter((s) => s.url && (/^https?:\/\//i.test(s.url) || s.url.startsWith('/media/')))
    .slice(0, 4);
  let coverSeen = false;
  for (const s of shots) {
    if (s.is_cover && coverSeen) s.is_cover = false;
    if (s.is_cover) coverSeen = true;
  }
  return shots;
}

// Creator-declared maturity; '' = not specified (older listings). Labels live in client/src/projectStages.js.
const VALID_STAGES = ['new', 'early', 'established'];

// Creator-declared AI usage in creating the tool; '' = not specified (older listings).
const VALID_AI_USED = ['yes', 'no'];

// Keeps listings under what people would pick them for instead of every feature they have.
const MAX_CATEGORIES = 3;

// Submissions from non-admins wait in the Queue. These caps keep one account from flooding it.
const MAX_PENDING_PER_USER = 3;
const MAX_SUBMISSIONS_PER_DAY = 5;

// Unpublished (pending or rejected) listings are only visible to their submitter and admins.
function canSeeUnpublished(user, row) {
  return Boolean(user) && (user.role === 'admin' || row.submitted_by === user.id || row.owner_user_id === user.id);
}

// Admins, the verified owner, and the submitter of an unclaimed listing that isn't public yet.
// Once a listing is published, the submitter can't edit it anymore (that would skip review);
// they can claim it or suggest an edit instead.
function canEditListing(user, row) {
  return (
    user.role === 'admin' ||
    row.owner_user_id === user.id ||
    (!row.owner_user_id && row.submitted_by === user.id && row.review_status !== 'published')
  );
}

function hydrateApps(db, rows, currentUserId, currentVoterHash = null) {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => '?').join(',');

  const catRows = db.prepare(`
    SELECT ac.app_id, c.id, c.slug, c.name, c.icon
    FROM app_categories ac
    JOIN categories c ON c.id = ac.category_id
    WHERE ac.app_id IN (${placeholders})
    ORDER BY c.sort_order ASC
  `).all(...ids);

  const shotRows = db.prepare(`
    SELECT id, app_id, url, caption, sort_order, is_cover
    FROM app_screenshots
    WHERE app_id IN (${placeholders})
    ORDER BY sort_order ASC, id ASC
  `).all(...ids);

  const userUpvotes = new Set();
  const userComments = new Map();

  if (currentUserId) {
    const upRows = currentVoterHash
      ? db.prepare(`
          SELECT app_id FROM upvotes
          WHERE app_id IN (${placeholders})
            AND (user_id = ? OR (user_id IS NULL AND voter_hash = ?))
        `).all(...ids, currentUserId, currentVoterHash)
      : db.prepare(`
          SELECT app_id FROM upvotes
          WHERE user_id = ? AND app_id IN (${placeholders})
        `).all(currentUserId, ...ids);
    for (const u of upRows) userUpvotes.add(u.app_id);

    const commentRows = db.prepare(`
      SELECT id, app_id, body FROM comments
      WHERE user_id = ? AND app_id IN (${placeholders})
    `).all(currentUserId, ...ids);
    for (const cm of commentRows) userComments.set(cm.app_id, { id: cm.id, body: cm.body });
  } else if (currentVoterHash) {
    const upRows = db.prepare(`
      SELECT app_id FROM upvotes
      WHERE user_id IS NULL AND voter_hash = ? AND app_id IN (${placeholders})
    `).all(currentVoterHash, ...ids);
    for (const u of upRows) userUpvotes.add(u.app_id);
  }

  const catsByApp = new Map();
  for (const c of catRows) {
    if (!catsByApp.has(c.app_id)) catsByApp.set(c.app_id, []);
    catsByApp.get(c.app_id).push({ id: c.id, slug: c.slug, name: c.name, icon: c.icon });
  }

  const shotsByApp = new Map();
  for (const s of shotRows) {
    if (!shotsByApp.has(s.app_id)) shotsByApp.set(s.app_id, []);
    shotsByApp.get(s.app_id).push({ id: s.id, url: s.url, caption: s.caption, is_cover: Boolean(s.is_cover) });
  }

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    description_source: row.description_source || 'directory',
    url: row.url,
    pricing_model: row.pricing_model,
    price_note: row.price_note,
    platforms: safeParseJson(row.platforms),
    systems: safeParseJson(row.systems, ['System-Agnostic']),
    features: safeParseJson(row.features),
    maker_type: row.maker_type,
    project_stage: row.project_stage || '',
    ai_used: row.ai_used || '',
    open_source: Boolean(row.open_source),
    claim_status: row.claim_status || 'community',
    review_status: row.review_status || 'published',
    review_note: row.review_note || '',
    owner_user_id: row.owner_user_id || null,
    owner_name: row.owner_name || null,
    submitted_by: row.submitted_by,
    submitter_name: row.submitter_name || null,
    created_at: row.created_at,
    updated_at: row.updated_at,
    categories: catsByApp.get(row.id) || [],
    screenshots: shotsByApp.get(row.id) || [],
    upvote_count: row.upvote_count,
    comment_count: row.comment_count || 0,
    user_upvoted: userUpvotes.has(row.id),
    user_comment: userComments.get(row.id) || null,
  }));
}

// GET /api/apps — filterable, searchable, sortable directory listing
router.get('/', (req, res) => {
  const db = getDb();
  const {
    q = '',
    categories = '',
    categoryMode = 'any',
    system = '',
    includeAgnostic = 'true',
    pricing = '',
    platform = '',
    maker = '',
    stage = '',
    ai = '',
    hideAi = '',
    openSource = '',
    verified = '',
    sort = 'most_upvoted',
  } = req.query;

  const where = ["a.review_status = 'published'"];
  const params = [];

  const search = String(q).trim();
  if (search) {
    where.push(`(
      a.name LIKE ? OR
      a.tagline LIKE ? OR
      a.description LIKE ? OR
      a.features LIKE ? OR
      a.systems LIKE ?
    )`);
    const like = `%${search}%`;
    params.push(like, like, like, like, like);
  }

  const catSlugs = String(categories)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (catSlugs.length > 0) {
    const placeholders = catSlugs.map(() => '?').join(',');
    if (categoryMode === 'all' && catSlugs.length > 1) {
      where.push(`(
        SELECT COUNT(DISTINCT c.slug)
        FROM app_categories ac
        JOIN categories c ON c.id = ac.category_id
        WHERE ac.app_id = a.id AND c.slug IN (${placeholders})
      ) = ?`);
      params.push(...catSlugs, catSlugs.length);
    } else {
      where.push(`EXISTS (
        SELECT 1
        FROM app_categories ac
        JOIN categories c ON c.id = ac.category_id
        WHERE ac.app_id = a.id AND c.slug IN (${placeholders})
      )`);
      params.push(...catSlugs);
    }
  }

  const selectedSystems = String(system)
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s !== 'all');

  if (selectedSystems.length > 0) {
    const matchSystems = new Set(selectedSystems);
    const hasSpecificSystem = selectedSystems.some(
      (s) => s !== 'System-Agnostic' && s !== 'Multi-System'
    );
    if (hasSpecificSystem && includeAgnostic !== 'false') {
      matchSystems.add('System-Agnostic');
      matchSystems.add('Multi-System');
    }
    const list = [...matchSystems];
    where.push(`(${list.map(() => 'a.systems LIKE ?').join(' OR ')})`);
    params.push(...list.map((s) => `%"${s}"%`));
  }

  const selectedPricing = String(pricing)
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s !== 'all');

  if (selectedPricing.length > 0) {
    const placeholders = selectedPricing.map(() => '?').join(',');
    where.push(`a.pricing_model IN (${placeholders})`);
    params.push(...selectedPricing);
  }

  const selectedPlatforms = String(platform)
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s !== 'all');

  if (selectedPlatforms.length > 0) {
    where.push(`(${selectedPlatforms.map(() => 'a.platforms LIKE ?').join(' OR ')})`);
    params.push(...selectedPlatforms.map((p) => `%"${p}"%`));
  }

  if (maker && maker !== 'all') {
    where.push('a.maker_type = ?');
    params.push(String(maker));
  }

  const selectedStages = String(stage)
    .split(',')
    .map((s) => s.trim())
    .filter((s) => VALID_STAGES.includes(s) || s === 'undetermined');

  if (selectedStages.length > 0) {
    const stageValues = selectedStages.map((s) => (s === 'undetermined' ? '' : s));
    const placeholders = stageValues.map(() => '?').join(',');
    where.push(`a.project_stage IN (${placeholders})`);
    params.push(...stageValues);
  }

  if (VALID_AI_USED.includes(ai)) {
    where.push('a.ai_used = ?');
    params.push(ai);
  }

  if (hideAi === 'true') {
    where.push("a.ai_used != 'yes'");
  }

  if (openSource === 'true') {
    where.push('a.open_source = 1');
  }

  if (verified === 'true') {
    where.push("a.claim_status = 'verified'");
  }

  const whereSql = `WHERE ${where.join(' AND ')}`;

  let orderSql;
  switch (sort) {
    case 'most_commented':
      orderSql = 'comment_count DESC, upvote_count DESC, a.name COLLATE NOCASE ASC';
      break;
    case 'newest':
      orderSql = 'a.created_at DESC, a.id DESC';
      break;
    case 'name_asc':
      orderSql = 'a.name COLLATE NOCASE ASC';
      break;
    case 'most_upvoted':
    case 'top_rated':
    default:
      orderSql = 'upvote_count DESC, comment_count DESC, a.name COLLATE NOCASE ASC';
      break;
  }

  const sql = `
    SELECT
      a.*,
      u.username AS submitter_name,
      o.username AS owner_name,
      COALESCE(cm.comment_count, 0) AS comment_count,
      COALESCE(up.upvote_count, 0) AS upvote_count
    FROM apps a
    LEFT JOIN users u ON u.id = a.submitted_by
    LEFT JOIN users o ON o.id = a.owner_user_id
    LEFT JOIN (
      SELECT app_id, COUNT(*) AS comment_count
      FROM comments
      GROUP BY app_id
    ) cm ON cm.app_id = a.id
    LEFT JOIN (
      SELECT app_id, COUNT(*) AS upvote_count
      FROM upvotes
      GROUP BY app_id
    ) up ON up.app_id = a.id
    ${whereSql}
    ORDER BY ${orderSql}
  `;

  const rows = db.prepare(sql).all(...params);
  const apps = hydrateApps(db, rows, req.user?.id || null, getVoterHash(req));

  const totals = db.prepare(`
    SELECT
      (SELECT COUNT(*) FROM apps WHERE review_status = 'published') AS total_apps,
      (SELECT COUNT(*) FROM comments) AS total_comments,
      (SELECT COUNT(*) FROM upvotes) AS total_upvotes,
      (SELECT COUNT(*) FROM users) AS total_users
  `).get();

  res.json({ apps, count: apps.length, totals });
});

// GET /api/apps/url-check?url= — lets the form say that a tool is blocked before it's filled in
router.get('/url-check', (req, res) => {
  res.json({ blocked: blockedToolMessage(req.query.url) });
});

// GET /api/apps/claim-invite/:token — inspect a single-use creator claim link
router.get('/claim-invite/:token', (req, res) => {
  const db = getDb();
  const invite = db.prepare(`
    SELECT ci.*, a.name AS app_name, a.slug AS app_slug, a.tagline AS app_tagline,
           a.url AS app_url, a.claim_status, a.owner_user_id
    FROM claim_invites ci
    JOIN apps a ON a.id = ci.app_id
    WHERE ci.token = ?
  `).get(req.params.token);

  if (!invite) {
    return res.status(404).json({ error: 'This claim link is invalid or no longer exists.' });
  }
  if (invite.used_at) {
    return res.status(410).json({ error: 'This claim link has already been used.' });
  }
  if (new Date(invite.expires_at).getTime() < Date.now()) {
    return res.status(410).json({ error: 'This claim link has expired. Please request a fresh link.' });
  }

  res.json({
    valid: true,
    expires_at: invite.expires_at,
    app: {
      id: invite.app_id,
      slug: invite.app_slug,
      name: invite.app_name,
      tagline: invite.app_tagline,
      url: invite.app_url,
      claim_status: invite.claim_status,
    },
  });
});

// POST /api/apps/claim-invite/:token/redeem — creator clicks link to claim listing immediately
router.post('/claim-invite/:token/redeem', requireAuth, (req, res) => {
  const db = getDb();
  const invite = db.prepare(`
    SELECT ci.*, a.name AS app_name, a.slug AS app_slug
    FROM claim_invites ci
    JOIN apps a ON a.id = ci.app_id
    WHERE ci.token = ?
  `).get(req.params.token);

  if (!invite) {
    return res.status(404).json({ error: 'This claim link is invalid.' });
  }
  if (invite.used_at) {
    return res.status(410).json({ error: 'This claim link has already been used.' });
  }
  if (new Date(invite.expires_at).getTime() < Date.now()) {
    return res.status(410).json({ error: 'This claim link has expired.' });
  }

  db.transaction(() => {
    db.prepare(
      `UPDATE apps SET claim_status = 'verified', owner_user_id = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(req.user.id, invite.app_id);

    db.prepare(
      `UPDATE claim_invites SET used_by = ?, used_at = datetime('now') WHERE id = ?`
    ).run(req.user.id, invite.id);

    // Close any pending claim requests for this app
    db.prepare(
      `UPDATE claim_requests
       SET status = CASE WHEN user_id = ? THEN 'approved' ELSE 'rejected' END,
           reviewed_at = datetime('now')
       WHERE app_id = ? AND status = 'pending'`
    ).run(req.user.id, invite.app_id);
  })();

  const updatedRow = db.prepare(`
    SELECT a.*, u.username AS submitter_name, o.username AS owner_name,
      COALESCE(cm.comment_count, 0) AS comment_count,
      COALESCE(up.upvote_count, 0) AS upvote_count
    FROM apps a
    LEFT JOIN users u ON u.id = a.submitted_by
    LEFT JOIN users o ON o.id = a.owner_user_id
    LEFT JOIN (SELECT app_id, COUNT(*) AS comment_count FROM comments GROUP BY app_id) cm ON cm.app_id = a.id
    LEFT JOIN (SELECT app_id, COUNT(*) AS upvote_count FROM upvotes GROUP BY app_id) up ON up.app_id = a.id
    WHERE a.id = ?
  `).get(invite.app_id);

  const [hydrated] = hydrateApps(db, [updatedRow], req.user.id, getVoterHash(req));
  res.json({
    ok: true,
    app: hydrated,
    message: `You are now the Verified Creator of ${invite.app_name}!`,
  });
});

// GET /api/apps/:id/favicon — fetch and cache the tool's site favicon for thumbnail fallback
router.get('/:id/favicon', async (req, res, next) => {
  try {
    const db = getDb();
    const row = db
      .prepare(
        'SELECT id, url, review_status, submitted_by, owner_user_id FROM apps WHERE CAST(id AS TEXT) = ? OR slug = ?'
      )
      .get(req.params.id, req.params.id);

    if (!row || (row.review_status !== 'published' && !canSeeUnpublished(req.user, row))) {
      return res.status(404).end();
    }

    const icon = await getAppFavicon(db, row);
    const cacheScope = row.review_status === 'published' ? 'public' : 'private';

    if (!icon) {
      res.set('Cache-Control', `${cacheScope}, max-age=3600`);
      return res.status(404).end();
    }

    if (req.headers['if-none-match'] === icon.etag) {
      res.set('ETag', icon.etag);
      res.set('Cache-Control', `${cacheScope}, max-age=86400`);
      return res.status(304).end();
    }

    res.set('Content-Type', icon.contentType);
    res.set('ETag', icon.etag);
    res.set('Cache-Control', `${cacheScope}, max-age=86400`);
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Cross-Origin-Resource-Policy', 'same-origin');
    res.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
    return res.send(icon.data);
  } catch (err) {
    return next(err);
  }
});

// GET /api/apps/:slug — detailed app view with comments
router.get('/:slug', (req, res) => {
  const db = getDb();
  const { slug } = req.params;

  const row = db.prepare(`
    SELECT
      a.*,
      u.username AS submitter_name,
      o.username AS owner_name,
      COALESCE(cm.comment_count, 0) AS comment_count,
      COALESCE(up.upvote_count, 0) AS upvote_count
    FROM apps a
    LEFT JOIN users u ON u.id = a.submitted_by
    LEFT JOIN users o ON o.id = a.owner_user_id
    LEFT JOIN (
      SELECT app_id, COUNT(*) AS comment_count
      FROM comments
      GROUP BY app_id
    ) cm ON cm.app_id = a.id
    LEFT JOIN (
      SELECT app_id, COUNT(*) AS upvote_count
      FROM upvotes
      GROUP BY app_id
    ) up ON up.app_id = a.id
    WHERE a.slug = ? OR CAST(a.id AS TEXT) = ?
  `).get(slug, slug);

  if (!row || (row.review_status !== 'published' && !canSeeUnpublished(req.user, row))) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  const [app] = hydrateApps(db, [row], req.user?.id || null, getVoterHash(req));

  const comments = db.prepare(`
    SELECT
      c.id,
      c.body,
      c.creator_reply,
      c.creator_reply_at,
      c.created_at,
      c.updated_at,
      u.id AS user_id,
      u.username
    FROM comments c
    JOIN users u ON u.id = c.user_id
    WHERE c.app_id = ?
    ORDER BY c.updated_at DESC
  `).all(app.id);

  let pending_claim = null;
  if (req.user) {
    pending_claim =
      db.prepare(
        `SELECT id, method, status, created_at FROM claim_requests WHERE app_id = ? AND user_id = ? AND status = 'pending' LIMIT 1`
      ).get(app.id, req.user.id) || null;
  }

  const review = req.user?.role === 'admin' ? getReviewInfo(db, row) : null;

  res.json({ app, comments, pending_claim, review });
});

// POST /api/apps/upload — upload screenshot image for standardized submission
router.post('/upload', requireAuth, upload.array('screenshots', 4), (req, res) => {
  const files = (req.files || []).map((f) => ({
    url: `/media/uploads/${f.filename}`,
    originalName: f.originalname,
  }));
  res.status(201).json({ files });
});

// POST /api/apps — standardized app promotion/submission
router.post('/', requireAuth, (req, res) => {
  const {
    name,
    tagline,
    description,
    url,
    pricing_model = 'Freemium',
    price_note = '',
    platforms = [],
    systems = [],
    features = [],
    maker_type = 'Indie',
    project_stage = '',
    ai_used = '',
    open_source = false,
    category_slugs = [],
    screenshots = [],
  } = req.body || {};

  const cleanName = String(name || '').trim();
  const cleanTagline = String(tagline || '').trim();
  const cleanDesc = String(description || '').trim();
  const cleanUrl = String(url || '').trim();

  if (cleanName.length < 2 || cleanName.length > 80) {
    return res.status(400).json({ error: 'App name must be 2–80 characters.' });
  }
  if (cleanTagline.length < 8 || cleanTagline.length > 140) {
    return res.status(400).json({ error: 'Tagline must be 8–140 characters.' });
  }
  if (cleanDesc.length < 20) {
    return res.status(400).json({ error: 'Please write a description of at least 20 characters.' });
  }
  if (!/^https?:\/\/.+/i.test(cleanUrl)) {
    return res.status(400).json({ error: 'Please provide a valid URL starting with http:// or https://.' });
  }
  const blocked = blockedToolMessage(cleanUrl);
  if (blocked) {
    return res.status(422).json({ error: blocked });
  }

  const cleanFeatures = (Array.isArray(features) ? features : [])
    .map((f) => String(f || '').trim())
    .filter(Boolean)
    .slice(0, 10);

  if (cleanFeatures.length < 2) {
    return res.status(400).json({ error: 'Please list at least 2 main features.' });
  }

  const cleanCatSlugs = [
    ...new Set(
      (Array.isArray(category_slugs) ? category_slugs : [])
        .map((s) => String(s || '').trim())
        .filter(Boolean)
    ),
  ];

  if (cleanCatSlugs.length < 1) {
    return res.status(400).json({ error: 'Please select at least 1 category.' });
  }
  if (cleanCatSlugs.length > MAX_CATEGORIES) {
    return res.status(400).json({ error: `Please select at most ${MAX_CATEGORIES} categories.` });
  }

  const cleanPlatforms = (Array.isArray(platforms) ? platforms : [])
    .map((p) => String(p || '').trim())
    .filter(Boolean);

  const cleanSystems = (Array.isArray(systems) ? systems : [])
    .map((s) => String(s || '').trim())
    .filter(Boolean)
    .slice(0, 8);

  const validPricing = ['Free', 'Freemium', 'One-Time Purchase', 'Subscription'];
  const finalPricing = validPricing.includes(pricing_model) ? pricing_model : 'Freemium';

  const validMakers = ['Indie', 'Small Team', 'Community', 'Studio'];
  const finalMaker = validMakers.includes(maker_type) ? maker_type : 'Indie';

  if (!VALID_STAGES.includes(project_stage)) {
    return res.status(400).json({ error: 'Please choose the project stage.' });
  }
  if (!VALID_AI_USED.includes(ai_used)) {
    return res.status(400).json({ error: 'Please indicate whether AI was used to create this tool.' });
  }

  const validShots = cleanScreenshots(screenshots);
  if (!validShots.length) {
    return res.status(400).json({ error: SCREENSHOT_REQUIRED });
  }

  const db = getDb();
  const isAdmin = req.user.role === 'admin';

  if (!isAdmin) {
    const { pending, recent } = db.prepare(`
      SELECT
        (SELECT COUNT(*) FROM apps WHERE submitted_by = ? AND review_status = 'pending') AS pending,
        (SELECT COUNT(*) FROM apps WHERE submitted_by = ? AND created_at >= datetime('now', '-1 day')) AS recent
    `).get(req.user.id, req.user.id);
    if (pending >= MAX_PENDING_PER_USER) {
      return res.status(429).json({
        error: `You already have ${pending} tools waiting for review. Please wait until a moderator has checked them.`,
      });
    }
    if (recent >= MAX_SUBMISSIONS_PER_DAY) {
      return res.status(429).json({
        error: `You can submit at most ${MAX_SUBMISSIONS_PER_DAY} tools per day. Please try again tomorrow.`,
      });
    }
  }

  const sameUrl = findListingWithUrl(db, cleanUrl);
  if (sameUrl) {
    return res.status(409).json({ error: duplicateUrlMessage(sameUrl) });
  }

  let baseSlug = slugify(cleanName);
  let slug = baseSlug;
  let counter = 2;
  while (db.prepare('SELECT 1 FROM apps WHERE slug = ?').get(slug)) {
    slug = `${baseSlug}-${counter++}`;
  }

  const placeholders = cleanCatSlugs.map(() => '?').join(',');
  const catRows = db.prepare(`SELECT id FROM categories WHERE slug IN (${placeholders})`).all(...cleanCatSlugs);
  if (!catRows.length) {
    return res.status(400).json({ error: 'No valid categories were selected.' });
  }

  const insertTx = db.transaction(() => {
    const info = db.prepare(`
      INSERT INTO apps (
        slug, name, tagline, description, description_source, url,
        pricing_model, price_note, platforms, systems, features,
        maker_type, project_stage, ai_used, open_source, submitted_by, review_status
      ) VALUES (?, ?, ?, ?, 'creator', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      slug,
      cleanName,
      cleanTagline,
      cleanDesc,
      cleanUrl,
      finalPricing,
      String(price_note || '').trim().slice(0, 80),
      JSON.stringify(cleanPlatforms.length ? cleanPlatforms : ['Web']),
      JSON.stringify(cleanSystems.length ? cleanSystems : ['System-Agnostic']),
      JSON.stringify(cleanFeatures),
      finalMaker,
      project_stage,
      ai_used,
      open_source ? 1 : 0,
      req.user.id,
      isAdmin ? 'published' : 'pending'
    );

    const appId = Number(info.lastInsertRowid);

    const insertCat = db.prepare('INSERT OR IGNORE INTO app_categories (app_id, category_id) VALUES (?, ?)');
    for (const c of catRows) {
      insertCat.run(appId, c.id);
    }

    const insertShot = db.prepare(
      'INSERT INTO app_screenshots (app_id, url, caption, sort_order, is_cover) VALUES (?, ?, ?, ?, ?)'
    );
    validShots.forEach((s, idx) => insertShot.run(appId, s.url, s.caption, idx, s.is_cover ? 1 : 0));

    // Creator automatically endorses their own submission with 1 upvote
    db.prepare(
      'INSERT OR IGNORE INTO upvotes (app_id, user_id, voter_hash, ip_hash) VALUES (?, ?, ?, ?)'
    ).run(appId, req.user.id, getVoterHash(req), getIpHash(req));

    return appId;
  });

  const appId = insertTx();
  const createdRow = db.prepare(`
    SELECT a.*, u.username AS submitter_name,
      0 AS comment_count, 1 AS upvote_count
    FROM apps a
    LEFT JOIN users u ON u.id = a.submitted_by
    WHERE a.id = ?
  `).get(appId);

  if (!isAdmin) {
    notifyQueue('submission');
  }

  const [hydrated] = hydrateApps(db, [createdRow], req.user.id, getVoterHash(req));
  res.status(201).json({ app: hydrated });
});

// DELETE /api/apps/:id — allow verified owner, submitter, or admin to remove listing
router.delete('/:id', requireAuth, (req, res) => {
  const db = getDb();
  const app = db.prepare('SELECT id, submitted_by, owner_user_id FROM apps WHERE id = ?').get(req.params.id);
  if (!app) {
    return res.status(404).json({ error: 'Application not found.' });
  }
  const allowed =
    req.user.role === 'admin' ||
    app.owner_user_id === req.user.id ||
    (!app.owner_user_id && app.submitted_by === req.user.id);
  if (!allowed) {
    return res.status(403).json({ error: 'You do not have permission to delete this listing.' });
  }
  db.prepare('DELETE FROM apps WHERE id = ?').run(app.id);
  res.json({ ok: true });
});

// PUT /api/apps/:id — Verified creator, unclaimed submitter, or admin edits listing details
router.put('/:id', requireAuth, (req, res) => {
  const db = getDb();
  const existing = db
    .prepare('SELECT id, slug, name, submitted_by, owner_user_id, description_source, project_stage, ai_used, open_source, review_status FROM apps WHERE id = ?')
    .get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  if (!canEditListing(req.user, existing)) {
    return res.status(403).json({
      error: 'Only the verified creator or a moderator can edit this listing. Use “Suggest edit” to propose changes.',
    });
  }

  const {
    name,
    tagline,
    description,
    url,
    pricing_model = 'Freemium',
    price_note = '',
    platforms = [],
    systems = [],
    features = [],
    maker_type = 'Indie',
    project_stage = '',
    ai_used = '',
    open_source = false,
    category_slugs = [],
    screenshots = [],
  } = req.body || {};

  const cleanName = String(name || '').trim();
  const cleanTagline = String(tagline || '').trim();
  const cleanDesc = String(description || '').trim();
  const cleanUrl = String(url || '').trim();

  if (cleanName.length < 2 || cleanName.length > 80) {
    return res.status(400).json({ error: 'App name must be 2–80 characters.' });
  }
  if (cleanTagline.length < 8 || cleanTagline.length > 140) {
    return res.status(400).json({ error: 'Tagline must be 8–140 characters.' });
  }
  if (cleanDesc.length < 20) {
    return res.status(400).json({ error: 'Please write a description of at least 20 characters.' });
  }
  if (!/^https?:\/\/.+/i.test(cleanUrl)) {
    return res.status(400).json({ error: 'Please provide a valid URL starting with http:// or https://.' });
  }
  const blocked = blockedToolMessage(cleanUrl);
  if (blocked) {
    return res.status(422).json({ error: blocked });
  }

  const cleanFeatures = (Array.isArray(features) ? features : [])
    .map((f) => String(f || '').trim())
    .filter(Boolean)
    .slice(0, 10);
  if (cleanFeatures.length < 2) {
    return res.status(400).json({ error: 'Please list at least 2 main features.' });
  }

  const cleanCatSlugs = [
    ...new Set(
      (Array.isArray(category_slugs) ? category_slugs : [])
        .map((s) => String(s || '').trim())
        .filter(Boolean)
    ),
  ];
  if (cleanCatSlugs.length < 1) {
    return res.status(400).json({ error: 'Please select at least 1 category.' });
  }
  if (cleanCatSlugs.length > MAX_CATEGORIES) {
    return res.status(400).json({ error: `Please select at most ${MAX_CATEGORIES} categories.` });
  }

  // A submission that isn't published yet can't drop its last screenshot. Published listings
  // and admins are exempt, because older and imported listings may not have one.
  if (
    existing.review_status !== 'published' &&
    req.user.role !== 'admin' &&
    Array.isArray(req.body?.screenshots) &&
    !cleanScreenshots(screenshots).length
  ) {
    return res.status(400).json({ error: SCREENSHOT_REQUIRED });
  }

  const placeholders = cleanCatSlugs.map(() => '?').join(',');
  const catRows = db
    .prepare(`SELECT id FROM categories WHERE slug IN (${placeholders})`)
    .all(...cleanCatSlugs);
  if (!catRows.length) {
    return res.status(400).json({ error: 'No valid categories were selected.' });
  }

  const cleanPlatforms = (Array.isArray(platforms) ? platforms : [])
    .map((p) => String(p || '').trim())
    .filter(Boolean);
  const cleanSystems = (Array.isArray(systems) ? systems : [])
    .map((s) => String(s || '').trim())
    .filter(Boolean)
    .slice(0, 8);

  const validPricing = ['Free', 'Freemium', 'One-Time Purchase', 'Subscription'];
  const finalPricing = validPricing.includes(pricing_model) ? pricing_model : 'Freemium';
  const validMakers = ['Indie', 'Small Team', 'Community', 'Studio'];
  const finalMaker = validMakers.includes(maker_type) ? maker_type : 'Indie';

  const validSources = ['directory', 'website', 'creator'];
  const nextDescriptionSource =
    req.user.role === 'admin' && validSources.includes(req.body?.description_source)
      ? req.body.description_source
      : existing.owner_user_id === req.user.id
        ? 'creator'
        : existing.description_source || 'directory';

  // Keep the stored stage if the client didn't send one; '' (not specified) stays allowed on edit.
  const nextStage =
    req.body && 'project_stage' in req.body
      ? VALID_STAGES.includes(project_stage) ? project_stage : ''
      : existing.project_stage || '';

  const nextAiUsed =
    req.body && 'ai_used' in req.body
      ? VALID_AI_USED.includes(ai_used) ? ai_used : ''
      : existing.ai_used || '';

  const nextOpenSource =
    req.body && 'open_source' in req.body
      ? open_source ? 1 : 0
      : existing.open_source ? 1 : 0;

  const sameUrl = findListingWithUrl(db, cleanUrl, existing.id);
  if (sameUrl) {
    return res.status(409).json({ error: duplicateUrlMessage(sameUrl) });
  }

  // Editing a rejected listing sends it back to the Queue (the submitter's way to fix and resubmit).
  const resubmitted = existing.review_status === 'rejected' && req.user.role !== 'admin';
  const nextReviewStatus = resubmitted ? 'pending' : existing.review_status;

  const updateTx = db.transaction(() => {
    db.prepare(`
      UPDATE apps
      SET name = ?, tagline = ?, description = ?, description_source = ?, url = ?,
          pricing_model = ?, price_note = ?, platforms = ?, systems = ?,
          features = ?, maker_type = ?, project_stage = ?, ai_used = ?, open_source = ?,
          review_status = ?, review_note = CASE WHEN ? THEN '' ELSE review_note END,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(
      cleanName,
      cleanTagline,
      cleanDesc,
      nextDescriptionSource,
      cleanUrl,
      finalPricing,
      String(price_note || '').trim().slice(0, 80),
      JSON.stringify(cleanPlatforms.length ? cleanPlatforms : ['Web']),
      JSON.stringify(cleanSystems.length ? cleanSystems : ['System-Agnostic']),
      JSON.stringify(cleanFeatures),
      finalMaker,
      nextStage,
      nextAiUsed,
      nextOpenSource,
      nextReviewStatus,
      resubmitted ? 1 : 0,
      existing.id
    );

    db.prepare('DELETE FROM app_categories WHERE app_id = ?').run(existing.id);
    const insertCat = db.prepare('INSERT OR IGNORE INTO app_categories (app_id, category_id) VALUES (?, ?)');
    for (const c of catRows) insertCat.run(existing.id, c.id);

    // Replace the gallery whenever the client sends a screenshots array, even an empty one,
    // so removing every screenshot in the edit form actually clears them.
    if (Array.isArray(req.body?.screenshots)) {
      const validShots = cleanScreenshots(screenshots);
      db.prepare('DELETE FROM app_screenshots WHERE app_id = ?').run(existing.id);
      const insertShot = db.prepare(
        'INSERT INTO app_screenshots (app_id, url, caption, sort_order, is_cover) VALUES (?, ?, ?, ?, ?)'
      );
      validShots.forEach((s, idx) => insertShot.run(existing.id, s.url, s.caption, idx, s.is_cover ? 1 : 0));
    }
  });

  updateTx();

  const updatedRow = db.prepare(`
    SELECT a.*, u.username AS submitter_name, o.username AS owner_name,
      COALESCE(cm.comment_count, 0) AS comment_count,
      COALESCE(up.upvote_count, 0) AS upvote_count
    FROM apps a
    LEFT JOIN users u ON u.id = a.submitted_by
    LEFT JOIN users o ON o.id = a.owner_user_id
    LEFT JOIN (SELECT app_id, COUNT(*) AS comment_count FROM comments GROUP BY app_id) cm ON cm.app_id = a.id
    LEFT JOIN (SELECT app_id, COUNT(*) AS upvote_count FROM upvotes GROUP BY app_id) up ON up.app_id = a.id
    WHERE a.id = ?
  `).get(existing.id);

  if (resubmitted) {
    notifyQueue('resubmission');
  }

  const [hydrated] = hydrateApps(db, [updatedRow], req.user.id, getVoterHash(req));
  res.json({ app: hydrated });
});

// POST /api/apps/:id/claim — lightweight request for a 1-click claim link via official contact
router.post('/:id/claim', requireAuth, (req, res) => {
  const db = getDb();
  const app = db
    .prepare(`SELECT id, name, url, claim_status, owner_user_id FROM apps WHERE id = ? AND review_status = 'published'`)
    .get(req.params.id);
  if (!app) {
    return res.status(404).json({ error: 'Application not found.' });
  }
  if (app.claim_status === 'verified' && app.owner_user_id) {
    return res.status(409).json({ error: 'This listing has already been claimed by its verified creator.' });
  }

  const { contact = '', note = '' } = req.body || {};
  const cleanContact = String(contact || '').trim().slice(0, 240);
  const cleanNote = String(note || '').trim().slice(0, 600);

  if (cleanContact.length < 3) {
    return res.status(400).json({
      error: 'Please enter the official contact channel (email, Reddit handle, Discord, etc.) listed on your site or store page.',
    });
  }

  const alreadyPending = db
    .prepare(`SELECT id FROM claim_requests WHERE app_id = ? AND user_id = ? AND status = 'pending'`)
    .get(app.id, req.user.id);
  if (alreadyPending) {
    return res.status(409).json({ error: 'You already have a pending claim request for this listing.' });
  }

  db.prepare(
    `INSERT INTO claim_requests (app_id, user_id, method, proof_url, note, status)
     VALUES (?, ?, 'official_contact', ?, ?, 'pending')`
  ).run(app.id, req.user.id, cleanContact, cleanNote);

  notifyQueue('claim');

  res.status(201).json({
    verified: false,
    status: 'pending',
    message: `Request received! A moderator will check your contact against the official one listed for ${app.name} and send a 1-click claim link there.`,
  });
});

// POST /api/apps/:id/suggestions — Suggest an edit or request creator removal
router.post('/:id/suggestions', (req, res) => {
  const db = getDb();
  const app = db.prepare(`SELECT * FROM apps WHERE id = ? AND review_status = 'published'`).get(req.params.id);
  if (!app) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  const { kind = 'update', contact_email = '', message = '', proposed_changes = null } = req.body || {};
  const validKinds = ['update', 'broken_link', 'removal'];
  const finalKind = validKinds.includes(kind) ? kind : 'update';
  const cleanMessage = String(message || '').trim().slice(0, 800);
  const cleanEmail = String(contact_email || req.user?.email || '').trim().slice(0, 120);

  let changes = {};
  if (finalKind === 'update' && proposed_changes && typeof proposed_changes === 'object') {
    const result = validateAndDiffProposedChanges(db, app, proposed_changes);
    if (result.error) {
      return res.status(result.status || 400).json({ error: result.error });
    }
    changes = result.changes;
  } else if (
    finalKind === 'broken_link' &&
    proposed_changes &&
    typeof proposed_changes === 'object' &&
    Object.prototype.hasOwnProperty.call(proposed_changes, 'url') &&
    String(proposed_changes.url || '').trim()
  ) {
    const result = validateAndDiffProposedChanges(db, app, { url: proposed_changes.url });
    if (result.error) {
      return res.status(result.status || 400).json({ error: result.error });
    }
    changes = result.changes;
  }

  const hasChanges = Object.keys(changes).length > 0;
  if (!hasChanges && cleanMessage.length < 8) {
    return res.status(400).json({
      error:
        finalKind === 'update'
          ? 'Change at least one field or include a short description (at least 8 characters).'
          : 'Please include a short description (at least 8 characters).',
    });
  }

  db.prepare(
    `INSERT INTO edit_suggestions (app_id, user_id, kind, contact_email, message, proposed_changes, status)
     VALUES (?, ?, ?, ?, ?, ?, 'open')`
  ).run(
    app.id,
    req.user?.id || null,
    finalKind,
    cleanEmail,
    cleanMessage,
    hasChanges ? JSON.stringify(changes) : ''
  );

  notifyQueue(finalKind);

  res.status(201).json({
    ok: true,
    message:
      finalKind === 'removal'
        ? 'Removal request received. We respect creator opt-outs and will process it promptly.'
        : 'Thank you! Your suggested edit has been added to the review queue.',
  });
});

export default router;
