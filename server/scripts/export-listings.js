// Writes the tools published on this instance, but not part of catalog.js, to
// server/data/added-tools/ so the next deployment adds them (see server/added-tools.js).
//
//   npm run export-listings
//
// Safe to repeat: folders are rewritten from the database, so git only shows real changes.
// Accounts, upvotes, comments, and creator claims are not exported.
import fs from 'node:fs';
import path from 'node:path';
import { ADDED_TOOLS_DIR, PUBLIC_DIR, markHandled, toolFolders } from '../added-tools.js';
import { APPS } from '../data/catalog.js';
import { getDb } from '../db.js';

const db = getDb();
const inCatalog = new Set(APPS.map((a) => a.slug));
const rows = db.prepare(`SELECT * FROM apps WHERE review_status = 'published' ORDER BY slug`).all()
  .filter((a) => !inCatalog.has(a.slug));
const before = new Set(toolFolders());
const added = [];

for (const row of rows) {
  const dir = path.join(ADDED_TOOLS_DIR, row.slug);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });

  const screenshots = [];
  const shots = db.prepare(
    'SELECT url, caption, is_cover FROM app_screenshots WHERE app_id = ? ORDER BY sort_order, id'
  ).all(row.id);
  for (const { url, caption, is_cover } of shots) {
    const cover = is_cover ? { is_cover: true } : {};
    if (!url.startsWith('/media/')) {
      screenshots.push({ url, caption, ...cover });
      continue;
    }
    const source = path.join(PUBLIC_DIR, path.normalize(url.slice('/media'.length)));
    if (!fs.existsSync(source)) {
      console.warn(`${row.slug}: image not found, left out: ${url}`);
      continue;
    }
    const file = `${screenshots.length + 1}${path.extname(source).toLowerCase()}`;
    fs.copyFileSync(source, path.join(dir, file));
    screenshots.push({ file, caption, ...cover });
  }

  const listing = {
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
    screenshots,
  };
  fs.writeFileSync(path.join(dir, 'listing.json'), `${JSON.stringify(listing, null, 2)}\n`);
  markHandled(db, row.slug, 'exported');
  if (!before.has(row.slug)) added.push(row.slug);
}

console.log(`${rows.length} tools in ${path.relative(process.cwd(), ADDED_TOOLS_DIR)}, ${added.length} new${added.length ? `: ${added.join(', ')}` : ''}`);
const published = new Set(rows.map((r) => r.slug));
const leftover = [...before].filter((slug) => !published.has(slug));
if (leftover.length) {
  console.log(`Not published here any more; delete the folder if it shouldn't be deployed: ${leftover.join(', ')}`);
}
