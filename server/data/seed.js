import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb } from '../db.js';
import { CATEGORIES, APPS } from './catalog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const screenshotsDir = path.join(__dirname, '..', 'public', 'screenshots');

function discoverScreenshotsForSlug(slug) {
  const manifestPath = path.join(screenshotsDir, 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (Array.isArray(manifest[slug])) {
        return manifest[slug].filter((s) => s?.url && !s.url.endsWith('.svg'));
      }
    } catch {
      // fall through
    }
  }
  return [];
}

// One-time backfill for databases created before listings had a project stage: copies the
// catalog's stage onto matching listings that still have none. Verified listings are skipped
// (their owners choose), and the app_meta flag keeps it from re-filling stages that an
// admin later clears on purpose.
export function applyCatalogStages() {
  const db = getDb();
  const flag = 'catalog_project_stages_v1';
  if (db.prepare('SELECT 1 FROM app_meta WHERE key = ?').get(flag)) return 0;
  const update = db.prepare(`
    UPDATE apps SET project_stage = ?
    WHERE slug = ? AND project_stage = '' AND claim_status != 'verified'
  `);
  let changed = 0;
  db.transaction(() => {
    for (const app of APPS) {
      if (app.project_stage) changed += update.run(app.project_stage, app.slug).changes;
    }
    db.prepare(`INSERT INTO app_meta (key, value) VALUES (?, datetime('now'))`).run(flag);
  })();
  return changed;
}

// One-time migration moving "Open Source" out of pricing_model into the open_source boolean.
// Marks open-source catalog tools and moves any remaining pricing_model = 'Open Source' rows to 'Free'.
export function migrateOpenSourcePricing() {
  const db = getDb();
  const flag = 'migrate_open_source_pricing_v1';
  if (db.prepare('SELECT 1 FROM app_meta WHERE key = ?').get(flag)) return 0;

  const setCatalogOpenSource = db.prepare(`
    UPDATE apps
    SET open_source = 1,
        pricing_model = CASE WHEN pricing_model = 'Open Source' THEN ? ELSE pricing_model END
    WHERE slug = ?
  `);
  const migrateRemaining = db.prepare(`
    UPDATE apps
    SET open_source = 1, pricing_model = 'Free'
    WHERE pricing_model = 'Open Source'
  `);

  let changed = 0;
  db.transaction(() => {
    for (const app of APPS) {
      if (app.open_source) {
        changed += setCatalogOpenSource.run(app.pricing_model, app.slug).changes;
      }
    }
    changed += migrateRemaining.run().changes;
    db.prepare(`INSERT INTO app_meta (key, value) VALUES (?, datetime('now'))`).run(flag);
  })();
  return changed;
}

// Categories that were split up after launch, with the closest replacement for each.
const RETIRED_CATEGORIES = {
  'map-makers': 'battlemaps',
  'homebrew-generators': 'generators',
  'rules-utilities': 'rules-references',
};

// Writes the catalog's categories to the database and returns their ids by slug.
function upsertCategories(db) {
  const upsert = db.prepare(`
    INSERT INTO categories (slug, name, description, icon, sort_order)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      description = excluded.description,
      icon = excluded.icon,
      sort_order = excluded.sort_order
  `);
  const find = db.prepare('SELECT id FROM categories WHERE slug = ?');
  const ids = new Map();
  for (const c of CATEGORIES) {
    upsert.run(c.slug, c.name, c.description, c.icon, c.sort_order);
    ids.set(c.slug, find.get(c.slug).id);
  }
  return ids;
}

// Runs on every start, so renaming or reordering a category only takes an edit in catalog.js.
// Databases that still have retired categories are moved over once: catalog listings get their
// categories from catalog.js, and listings that people submitted keep theirs, with a retired one
// swapped for its closest replacement. Returns what was moved, or null if there was nothing to do.
export function syncCategories() {
  const db = getDb();
  return db.transaction(() => {
    const ids = upsertCategories(db);
    const find = db.prepare('SELECT id FROM categories WHERE slug = ?');
    const retired = Object.entries(RETIRED_CATEGORIES)
      .map(([slug, replacement]) => ({ id: find.get(slug)?.id, replacementId: ids.get(replacement) }))
      .filter((c) => c.id);
    if (!retired.length) return null;

    const copyLinks = db.prepare(`
      INSERT OR IGNORE INTO app_categories (app_id, category_id)
      SELECT app_id, ? FROM app_categories WHERE category_id = ?
    `);
    const removeCat = db.prepare('DELETE FROM categories WHERE id = ?'); // also drops its links
    for (const { id, replacementId } of retired) {
      copyLinks.run(replacementId, id);
      removeCat.run(id);
    }

    const catalogCategories = new Map(APPS.map((app) => [app.slug, app.categories]));
    const clearLinks = db.prepare('DELETE FROM app_categories WHERE app_id = ?');
    const addLink = db.prepare('INSERT INTO app_categories (app_id, category_id) VALUES (?, ?)');
    const submitted = [];
    let moved = 0;
    for (const row of db.prepare('SELECT id, slug, name FROM apps ORDER BY name').all()) {
      const slugs = catalogCategories.get(row.slug);
      if (!slugs) {
        submitted.push(row.name);
        continue;
      }
      clearLinks.run(row.id);
      for (const slug of slugs) addLink.run(row.id, ids.get(slug));
      moved++;
    }
    return { moved, submitted };
  })();
}

export function seedDatabase({ reset = false } = {}) {
  const db = getDb();

  const tx = db.transaction(() => {
    if (reset) {
      db.exec(`
        DELETE FROM comments;
        DELETE FROM upvotes;
        DELETE FROM app_screenshots;
        DELETE FROM app_categories;
        DELETE FROM apps;
        DELETE FROM categories;
        DELETE FROM sessions;
        DELETE FROM users;
      `);
    }

    // 1. Seed categories
    const catMap = upsertCategories(db);

    // 2. Seed verified apps, categories, and screenshots (zero fake users/comments/upvotes)
    const upsertApp = db.prepare(`
      INSERT INTO apps (
        slug, name, tagline, description, description_source, url,
        pricing_model, price_note, platforms, systems, features, tags,
        maker_type, project_stage, ai_used, open_source, submitted_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
      ON CONFLICT(slug) DO UPDATE SET
        name = excluded.name,
        tagline = excluded.tagline,
        description = excluded.description,
        description_source = excluded.description_source,
        url = excluded.url,
        pricing_model = excluded.pricing_model,
        price_note = excluded.price_note,
        platforms = excluded.platforms,
        systems = excluded.systems,
        features = excluded.features,
        tags = excluded.tags,
        maker_type = excluded.maker_type,
        project_stage = CASE WHEN excluded.project_stage != '' THEN excluded.project_stage ELSE apps.project_stage END,
        ai_used = CASE WHEN excluded.ai_used != '' THEN excluded.ai_used ELSE apps.ai_used END,
        open_source = excluded.open_source
      WHERE apps.claim_status != 'verified'
    `);
    const findApp = db.prepare('SELECT id FROM apps WHERE slug = ?');
    const clearAppCats = db.prepare('DELETE FROM app_categories WHERE app_id = ?');
    const insertAppCat = db.prepare('INSERT OR IGNORE INTO app_categories (app_id, category_id) VALUES (?, ?)');
    const clearShots = db.prepare('DELETE FROM app_screenshots WHERE app_id = ?');
    const insertShot = db.prepare(
      'INSERT INTO app_screenshots (app_id, url, caption, sort_order) VALUES (?, ?, ?, ?)'
    );

    for (const app of APPS) {
      upsertApp.run(
        app.slug,
        app.name,
        app.tagline,
        app.description,
        app.description_source || 'directory',
        app.url,
        app.pricing_model,
        app.price_note || '',
        JSON.stringify(app.platforms),
        JSON.stringify(app.systems && app.systems.length ? app.systems : ['System-Agnostic']),
        JSON.stringify(app.features),
        JSON.stringify(app.tags || []),
        app.maker_type || 'Indie',
        app.project_stage || '',
        app.ai_used || '',
        app.open_source ? 1 : 0
      );
      const appId = findApp.get(app.slug).id;

      clearAppCats.run(appId);
      for (const catSlug of app.categories) {
        const catId = catMap.get(catSlug);
        if (catId) insertAppCat.run(appId, catId);
      }

      const shots = discoverScreenshotsForSlug(app.slug, app.name);
      clearShots.run(appId);
      shots.forEach((s, sIdx) => {
        insertShot.run(appId, s.url, s.caption || '', sIdx);
      });
    }
  });

  tx();

  return db.prepare(`
    SELECT
      (SELECT COUNT(*) FROM categories) AS categories,
      (SELECT COUNT(*) FROM apps) AS apps,
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM comments) AS comments,
      (SELECT COUNT(*) FROM upvotes) AS upvotes,
      (SELECT COUNT(*) FROM app_screenshots) AS screenshots
  `).get();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const reset = process.argv.includes('--reset');
  const summary = seedDatabase({ reset });
  console.log('Seeded GMShelf SQLite database:', summary);
}
