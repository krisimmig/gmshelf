// Carries tools approved on one instance (development) to others (production) through git.
//
// `npm run export-listings` writes server/data/added-tools/<slug>/ (listing.json plus images).
// Every server start adds the tools from there that this database hasn't handled yet. It only
// inserts: existing listings are never changed, and because handled tools are remembered in
// imported_tools, one that is later edited or deleted here stays that way.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { blockedToolMessage } from './blocked-tools.js';
import { findAnyListingWithUrl, findListingsWithName } from './duplicates.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ADDED_TOOLS_DIR = path.join(__dirname, 'data', 'added-tools');
export const PUBLIC_DIR = path.join(__dirname, 'public');

const IMAGE_FILE = /^[a-z0-9-]+\.(png|jpe?g|webp|gif)$/;

export function toolFolders(dir = ADDED_TOOLS_DIR) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export function markHandled(db, slug, outcome) {
  db.prepare('INSERT OR IGNORE INTO imported_tools (slug, outcome) VALUES (?, ?)').run(slug, outcome);
}

// The fields of listing.json for a listing in the database, without its images.
export function listingFields(db, row) {
  return {
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    description_source: row.description_source,
    url: row.url,
    pricing_model: row.pricing_model,
    price_note: row.price_note,
    platforms: JSON.parse(row.platforms),
    systems: JSON.parse(row.systems),
    categories: db.prepare(`
      SELECT c.slug FROM app_categories ac JOIN categories c ON c.id = ac.category_id
      WHERE ac.app_id = ? ORDER BY c.sort_order
    `).all(row.id).map((c) => c.slug),
    features: JSON.parse(row.features),
    maker_type: row.maker_type,
    project_stage: row.project_stage,
    ai_used: row.ai_used,
    open_source: Boolean(row.open_source),
  };
}

// Call this in a transaction. Every screenshot needs its final `url`.
export function insertListing(db, tool) {
  const appId = db.prepare(`
    INSERT INTO apps (
      slug, name, tagline, description, description_source, url,
      pricing_model, price_note, platforms, systems, features,
      maker_type, project_stage, ai_used, open_source, review_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    tool.slug, tool.name, tool.tagline, tool.description, tool.description_source || 'directory', tool.url,
    tool.pricing_model || 'Freemium', tool.price_note || '',
    JSON.stringify(tool.platforms || ['Web']),
    JSON.stringify(tool.systems || ['System-Agnostic']),
    JSON.stringify(tool.features || []),
    tool.maker_type || 'Indie', tool.project_stage || '', tool.ai_used || '', tool.open_source ? 1 : 0,
    tool.review_status
  ).lastInsertRowid;
  for (const slug of tool.categories) {
    db.prepare('INSERT OR IGNORE INTO app_categories (app_id, category_id) SELECT ?, id FROM categories WHERE slug = ?')
      .run(appId, slug);
  }
  tool.screenshots.forEach((shot, i) => {
    db.prepare('INSERT INTO app_screenshots (app_id, url, caption, sort_order, is_cover) VALUES (?, ?, ?, ?, ?)')
      .run(appId, shot.url, shot.caption || '', i, shot.is_cover ? 1 : 0);
  });
}

function importTool(db, slug, dir, publicDir) {
  const tool = JSON.parse(fs.readFileSync(path.join(dir, slug, 'listing.json'), 'utf8'));
  for (const key of ['name', 'tagline', 'description', 'url']) {
    if (!tool[key]) throw new Error(`"${key}" is missing`);
  }
  const blocked = blockedToolMessage(tool.url);
  if (blocked) throw new Error(blocked);

  // Rejected listings count too, so a tool that was turned down here doesn't come back.
  const taken = db.prepare('SELECT 1 FROM apps WHERE slug = ?').get(slug) || findAnyListingWithUrl(db, tool.url);
  if (taken) {
    markHandled(db, slug, 'already listed');
    return 'already listed';
  }

  const categories = (tool.categories || []).filter((c) => db.prepare('SELECT 1 FROM categories WHERE slug = ?').get(c));
  if (!categories.length) throw new Error('no known category');

  // Images go to uploads/, which is kept between deployments.
  const images = (tool.screenshots || []).map((shot, i) => {
    if (!shot.file) return shot;
    if (!IMAGE_FILE.test(shot.file)) throw new Error(`unexpected image name "${shot.file}"`);
    const target = `${slug}-added-${i + 1}${path.extname(shot.file)}`;
    fs.mkdirSync(path.join(publicDir, 'uploads'), { recursive: true });
    fs.copyFileSync(path.join(dir, slug, shot.file), path.join(publicDir, 'uploads', target));
    return { ...shot, url: `/media/uploads/${target}` };
  });

  // Possibly the same tool under another address, so an admin decides.
  const outcome = findListingsWithName(db, tool.name).length ? 'queued' : 'published';

  db.transaction(() => {
    insertListing(db, {
      ...tool,
      slug,
      categories,
      screenshots: images,
      review_status: outcome === 'queued' ? 'pending' : 'published',
    });
    markHandled(db, slug, outcome);
  })();
  return outcome;
}

// A tool that can't be added is logged and tried again on the next start; it never stops the server.
export function importAddedTools(db, { dir = ADDED_TOOLS_DIR, publicDir = PUBLIC_DIR, log = console } = {}) {
  const handled = new Set(db.prepare('SELECT slug FROM imported_tools').all().map((r) => r.slug));
  const result = { published: [], queued: [], 'already listed': [], failed: [] };
  for (const slug of toolFolders(dir)) {
    if (handled.has(slug)) continue;
    try {
      result[importTool(db, slug, dir, publicDir)].push(slug);
    } catch (err) {
      result.failed.push(slug);
      log.error(`[added-tools] Could not add ${slug}: ${err.message}`);
    }
  }
  if (result.published.length) log.log(`[added-tools] Published ${result.published.length}: ${result.published.join(', ')}`);
  if (result.queued.length) {
    log.log(`[added-tools] Waiting in the Queue because the name is already listed: ${result.queued.join(', ')}`);
  }
  return result;
}
