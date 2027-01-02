// Checks and publishes tools sent to POST /api/import-tools (see routes/import-tools.js).
//
// A tool has the same fields as listing.json in data/added-tools/, except that an image is
// either { url } or { data: <base64> }. Each tool is checked on its own: one that is a duplicate
// or not filled in correctly is refused with the reasons, and the others are still published.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { insertListing, markHandled, PUBLIC_DIR } from './added-tools.js';
import { blockedToolMessage } from './blocked-tools.js';
import { findAnyListingWithUrl, findListingsWithName, normalizeToolUrl } from './duplicates.js';
import { detectImageType } from './favicons.js';
import { KNOWN_SYSTEMS } from './routes/categories.js';
import { freeSlug, slugify } from './slugs.js';
import { normalizeAndValidateField, valuesEqual } from './suggestions.js';

// Keep in sync with PLATFORMS in client/src/toolOptions.js.
const PLATFORMS = ['Web', 'Desktop', 'iOS', 'Android', 'macOS', 'Browser Extension', 'Discord'];
const DESCRIPTION_SOURCES = ['directory', 'website', 'creator'];
const MAX_SCREENSHOTS = 4;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };

const FIELDS = {
  name: { type: 'text', required: true },
  url: { type: 'text', required: true },
  tagline: { type: 'text', required: true },
  description: { type: 'text', required: true },
  categories: { type: 'list', required: true, key: 'category_slugs' },
  systems: { type: 'list', required: true, allowed: KNOWN_SYSTEMS, limit: 'at most 8' },
  platforms: { type: 'list', required: true, allowed: PLATFORMS },
  features: { type: 'list', required: true, limit: 'at most 10, with up to 240 characters each' },
  pricing_model: { type: 'text', required: true },
  maker_type: { type: 'text', required: true },
  price_note: { type: 'text', limit: 'at most 80 characters' },
  project_stage: { type: 'text' },
  ai_used: { type: 'text' },
  open_source: { type: 'yes/no' },
};
const OTHER_FIELDS = ['slug', 'description_source', 'screenshots'];

const TYPE_CHECKS = {
  text: { ok: (v) => typeof v === 'string', hint: 'must be text' },
  list: { ok: (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'), hint: 'must be a list of texts' },
  'yes/no': { ok: (v) => typeof v === 'boolean', hint: 'must be true or false' },
};

const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

function checkScreenshots(input, errors) {
  if (!Array.isArray(input) || !input.length) {
    errors.push('screenshots: at least one is required');
    return [];
  }
  if (input.length > MAX_SCREENSHOTS) {
    errors.push(`screenshots: at most ${MAX_SCREENSHOTS}`);
    return [];
  }
  const coverIdx = input.findIndex((s) => s?.is_cover === true);
  return input.map((shot, i) => {
    const image = {
      caption: typeof shot?.caption === 'string' ? shot.caption.trim().slice(0, 120) : '',
      is_cover: i === coverIdx,
    };
    if (typeof shot?.data === 'string') {
      const data = Buffer.from(shot.data, 'base64');
      // Only the first bytes identify the type; the favicon check has a lower size limit.
      const ext = IMAGE_EXT[detectImageType(data.subarray(0, 64))];
      if (!ext) errors.push(`screenshots: image ${i + 1} is not a PNG, JPEG, WebP or GIF`);
      else if (data.length > MAX_IMAGE_BYTES) errors.push(`screenshots: image ${i + 1} is larger than 5 MB`);
      return { ...image, data, ext };
    }
    if (typeof shot?.url === 'string' && /^https?:\/\//i.test(shot.url) && URL.canParse(shot.url)) {
      return { ...image, url: shot.url };
    }
    errors.push(`screenshots: image ${i + 1} needs "data" (base64) or a "url" starting with http:// or https://`);
    return image;
  });
}

// Returns { listing, errors }. Collects every problem, so they can be fixed in one go.
function checkTool(db, tool) {
  const errors = [];
  const listing = {};

  for (const field of Object.keys(tool)) {
    if (!Object.hasOwn(FIELDS, field) && !OTHER_FIELDS.includes(field)) errors.push(`${field}: unknown field`);
  }

  for (const [field, { type, required, key = field, allowed, limit }] of Object.entries(FIELDS)) {
    const value = tool[field];
    if (value === undefined || value === null || (required && value.length === 0)) {
      if (required) errors.push(`${field}: required`);
      continue;
    }
    if (!TYPE_CHECKS[type].ok(value)) {
      errors.push(`${field}: ${TYPE_CHECKS[type].hint}`);
      continue;
    }
    const unknown = allowed ? value.filter((v) => !allowed.includes(v)) : [];
    if (unknown.length) {
      errors.push(`${field}: unknown value ${unknown.map((v) => `"${v}"`).join(', ')}`);
      continue;
    }
    // Same limits as suggested edits. Anything they would cut off is refused here instead.
    const checked = normalizeAndValidateField(db, null, key, value);
    if (checked.error) errors.push(`${field}: ${checked.error}`);
    else if (limit && !valuesEqual(key, value, checked.value)) errors.push(`${field}: ${limit}`);
    else listing[field] = checked.value;
  }
  if (listing.url && !normalizeToolUrl(listing.url)) errors.push('url: not a valid address');

  if (tool.slug !== undefined && !/^[a-z0-9][a-z0-9-]{0,59}$/.test(tool.slug)) {
    errors.push('slug: only lowercase letters, numbers and hyphens, at most 60 characters');
  }
  if (tool.description_source !== undefined && !DESCRIPTION_SOURCES.includes(tool.description_source)) {
    errors.push(`description_source: must be ${DESCRIPTION_SOURCES.join(', ')}`);
  }
  listing.description_source = tool.description_source;
  listing.screenshots = checkScreenshots(tool.screenshots, errors);
  return { listing, errors };
}

const STATUS_TEXT = {
  published: 'is already listed',
  pending: 'is already waiting for review',
  rejected: 'was declined here before',
};

// Returns { message, existing } if this tool is here already or was before, otherwise null.
function findDuplicate(db, tool, slug) {
  const describe = (row, what) => ({
    message: `"${row.name}" with this ${what} ${STATUS_TEXT[row.review_status]}.`,
    existing: { name: row.name, slug: row.slug, url: row.url, review_status: row.review_status },
  });
  const sameUrl = findAnyListingWithUrl(db, tool.url);
  if (sameUrl) return describe(sameUrl, 'URL');
  const [sameName] = findListingsWithName(db, tool.name);
  if (sameName) return describe(sameName, 'name');

  // A tool that was deleted here, for example because its creator asked for it, must not come back.
  const handled = db.prepare('SELECT 1 FROM imported_tools WHERE slug = ?').get(slug);
  if (handled && !db.prepare('SELECT 1 FROM apps WHERE slug = ?').get(slug)) {
    return { message: 'This tool was added here before and has been removed since.', existing: null };
  }
  return null;
}

function publish(db, listing, baseSlug, publicDir, writtenFiles) {
  const slug = freeSlug(db, baseSlug);
  const images = listing.screenshots.map(({ data, ext, ...shot }) => {
    if (!data) return shot;
    // uploads/ is kept between deployments.
    const file = `${slug}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    return { ...shot, data, file, url: `/media/uploads/${file}` };
  });
  db.transaction(() => {
    insertListing(db, { ...listing, slug, screenshots: images, review_status: 'published' });
    markHandled(db, baseSlug, 'published');
    fs.mkdirSync(path.join(publicDir, 'uploads'), { recursive: true });
    for (const { data, file } of images) {
      if (!data) continue;
      const target = path.join(publicDir, 'uploads', file);
      writtenFiles.push(target);
      fs.writeFileSync(target, data);
    }
  })();
  return slug;
}

// With dryRun, everything is checked (also the tools against each other) but nothing is kept.
export function importTools(db, tools, { dryRun = false, publicDir = PUBLIC_DIR } = {}) {
  const published = [];
  const refused = [];
  const writtenFiles = [];
  const removeFiles = (from) => writtenFiles.splice(from).forEach((f) => fs.rmSync(f, { force: true }));

  const run = () => tools.forEach((tool, index) => {
    const name = typeof tool?.name === 'string' ? tool.name.trim() : '';
    const refuse = (reason, errors, existing) => refused.push({ index, name, reason, errors, ...(existing && { existing }) });
    if (!isObject(tool)) return refuse('invalid', ['must be an object with the fields of one tool']);

    const baseSlug = typeof tool.slug === 'string' ? tool.slug : slugify(name);
    const duplicate = findDuplicate(db, tool, baseSlug);
    if (duplicate) return refuse('duplicate', [duplicate.message], duplicate.existing);
    const blocked = blockedToolMessage(tool.url);
    if (blocked) return refuse('blocked', [blocked]);
    const { listing, errors } = checkTool(db, tool);
    if (errors.length) return refuse('invalid', errors);

    const filesBefore = writtenFiles.length;
    try {
      published.push({ index, name: listing.name, slug: publish(db, listing, baseSlug, publicDir, writtenFiles) });
    } catch (err) {
      removeFiles(filesBefore);
      console.error(`[import-tools] Could not add ${listing.name}:`, err);
      refuse('failed', ['Could not be saved. See the server log.']);
    }
  });

  if (!dryRun) {
    run();
    return { dry_run: false, published, refused };
  }
  const undo = new Error('dry run');
  try {
    db.transaction(() => {
      run();
      throw undo;
    })();
  } catch (err) {
    if (err !== undo) throw err;
  } finally {
    removeFiles(0);
  }
  return { dry_run: true, published, refused };
}
