// Sends the tools published on this instance (development) to another one (production), which
// checks and publishes them right away (see server/tool-import.js).
//
//   npm run push-tools -- [--dry-run] [slug ...]
//
// Without slugs it sends every tool the other site doesn't list yet, except those from catalog.js.
// Needs GMSHELF_PUSH_URL (e.g. https://gmshelf.com) and the GMSHELF_IMPORT_TOKEN of that site,
// from the environment or the .env file.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { listingFields, PUBLIC_DIR } from '../added-tools.js';
import { APPS } from '../data/catalog.js';
import { getDb } from '../db.js';
import { normalizeToolUrl } from '../duplicates.js';

// Stays below the 40 MB the server accepts.
const MAX_BATCH_BYTES = 20 * 1024 * 1024;
const MAX_BATCH_TOOLS = 50;

function targetSite() {
  const { GMSHELF_PUSH_URL: url, GMSHELF_IMPORT_TOKEN: token } = process.env;
  if (!url || !token) throw new Error('Set GMSHELF_PUSH_URL and GMSHELF_IMPORT_TOKEN first (see .env.example).');
  const { protocol, hostname, origin } = new URL(url);
  // The token must not travel unencrypted over the internet.
  if (protocol !== 'https:' && !/^(localhost|127\.0\.0\.1|.+\.lan)$/.test(hostname)) {
    throw new Error('GMSHELF_PUSH_URL must start with https://.');
  }
  return { origin, token };
}

async function request(url, options) {
  const res = await fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(120_000) });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(`${url} answered HTTP ${res.status}: ${data?.error || 'no details'}`);
  return data;
}

function withImages(db, row) {
  const shots = db
    .prepare('SELECT url, caption, is_cover FROM app_screenshots WHERE app_id = ? ORDER BY sort_order, id')
    .all(row.id);
  const screenshots = [];
  for (const { url, caption, is_cover } of shots) {
    const shot = { caption, is_cover: Boolean(is_cover) };
    if (!url.startsWith('/media/')) {
      screenshots.push({ ...shot, url });
      continue;
    }
    const file = path.join(PUBLIC_DIR, path.normalize(url.slice('/media'.length)));
    if (fs.existsSync(file)) screenshots.push({ ...shot, data: fs.readFileSync(file).toString('base64') });
    else console.warn(`${row.slug}: image not found, left out: ${url}`);
  }
  return { slug: row.slug, ...listingFields(db, row), screenshots };
}

function toBatches(tools) {
  const batches = [];
  let size = Infinity;
  for (const tool of tools) {
    const bytes = Buffer.byteLength(JSON.stringify(tool));
    if (size + bytes > MAX_BATCH_BYTES || batches.at(-1).length >= MAX_BATCH_TOOLS) {
      batches.push([]);
      size = 0;
    }
    batches.at(-1).push(tool);
    size += bytes;
  }
  return batches;
}

async function main() {
  const { values: { 'dry-run': dryRun }, positionals: slugs } = parseArgs({
    options: { 'dry-run': { type: 'boolean', default: false } },
    allowPositionals: true,
  });
  const { origin, token } = targetSite();
  const db = getDb();
  let rows = db.prepare(`SELECT * FROM apps WHERE review_status = 'published' ORDER BY slug`).all();

  if (slugs.length) {
    const missing = slugs.filter((slug) => !rows.some((r) => r.slug === slug));
    if (missing.length) throw new Error(`Not published here: ${missing.join(', ')}`);
    rows = rows.filter((r) => slugs.includes(r.slug));
  } else {
    const inCatalog = new Set(APPS.map((a) => a.slug));
    const { apps } = await request(`${origin}/api/apps`);
    const listed = new Set(apps.map((a) => normalizeToolUrl(a.url)));
    rows = rows.filter((r) => !inCatalog.has(r.slug) && !listed.has(normalizeToolUrl(r.url)));
  }
  if (!rows.length) {
    console.log(`Nothing to send: ${origin} already lists every tool published here.`);
    return 0;
  }
  console.log(`Sending ${rows.length} to ${origin}${dryRun ? ' (dry run, nothing is published)' : ''}: ${rows.map((r) => r.slug).join(', ')}\n`);

  let refusedCount = 0;
  for (const tools of toBatches(rows.map((row) => withImages(db, row)))) {
    const { published, refused } = await request(`${origin}/api/import-tools`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ tools, dry_run: dryRun }),
    });
    for (const t of published) console.log(`${dryRun ? 'would publish' : 'published'}  ${t.name}  ${origin}/tool/${t.slug}`);
    for (const t of refused) console.log(`${t.reason}  ${t.name}\n    ${t.errors.join('\n    ')}`);
    refusedCount += refused.length;
  }
  return refusedCount ? 1 : 0;
}

main().then((code) => process.exit(code), (err) => {
  console.error(err.message);
  process.exit(1);
});
