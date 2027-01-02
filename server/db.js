import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });

export const DB_PATH =
  process.env.GMSHELF_DB_PATH ||
  process.env.ROLLINDEX_DB_PATH ||
  path.join(dataDir, 'gmshelf.db');

let dbInstance = null;
let cachedVoterSecret = null;

export function getDb() {
  if (!dbInstance) {
    dbInstance = new Database(DB_PATH);
    dbInstance.pragma('journal_mode = WAL');
    dbInstance.pragma('foreign_keys = ON');
    initSchema(dbInstance);
  }
  return dbInstance;
}

export function getVoterHashSecret(db = getDb()) {
  if (process.env.VOTER_HASH_SECRET) {
    return process.env.VOTER_HASH_SECRET;
  }
  if (cachedVoterSecret) return cachedVoterSecret;

  const existing = db.prepare(`SELECT value FROM app_meta WHERE key = 'voter_hash_secret'`).get();
  if (existing?.value) {
    cachedVoterSecret = existing.value;
    return cachedVoterSecret;
  }

  const generated = crypto.randomBytes(32).toString('hex');
  db.prepare(`INSERT OR IGNORE INTO app_meta (key, value) VALUES ('voter_hash_secret', ?)`).run(generated);
  const saved = db.prepare(`SELECT value FROM app_meta WHERE key = 'voter_hash_secret'`).get();
  cachedVoterSecret = saved?.value || generated;
  return cachedVoterSecret;
}

export function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL COLLATE NOCASE,
      email TEXT UNIQUE NOT NULL COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member',
      bio TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'Compass',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS apps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      description TEXT NOT NULL,
      description_source TEXT NOT NULL DEFAULT 'directory',
      url TEXT NOT NULL,
      pricing_model TEXT NOT NULL DEFAULT 'Freemium',
      price_note TEXT NOT NULL DEFAULT '',
      platforms TEXT NOT NULL DEFAULT '[]',
      systems TEXT NOT NULL DEFAULT '["System-Agnostic"]',
      features TEXT NOT NULL DEFAULT '[]',
      maker_type TEXT NOT NULL DEFAULT 'Indie',
      project_stage TEXT NOT NULL DEFAULT '',
      ai_used TEXT NOT NULL DEFAULT '',
      open_source INTEGER NOT NULL DEFAULT 0,
      claim_status TEXT NOT NULL DEFAULT 'community',
      owner_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      submitted_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      review_status TEXT NOT NULL DEFAULT 'published',
      review_note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_apps_slug ON apps(slug);
    CREATE INDEX IF NOT EXISTS idx_apps_pricing ON apps(pricing_model);

    CREATE TABLE IF NOT EXISTS app_categories (
      app_id INTEGER NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
      category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
      PRIMARY KEY (app_id, category_id)
    );

    CREATE INDEX IF NOT EXISTS idx_app_categories_cat ON app_categories(category_id);

    CREATE TABLE IF NOT EXISTS app_screenshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      app_id INTEGER NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
      url TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_cover INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_screenshots_app ON app_screenshots(app_id);

    CREATE TABLE IF NOT EXISTS app_favicons (
      app_id INTEGER PRIMARY KEY REFERENCES apps(id) ON DELETE CASCADE,
      source_url TEXT NOT NULL,
      status TEXT NOT NULL,
      content_type TEXT NOT NULL DEFAULT '',
      data BLOB DEFAULT NULL,
      fetched_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS upvotes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      app_id INTEGER NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      voter_hash TEXT DEFAULT NULL,
      ip_hash TEXT DEFAULT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Upvotes an admin removed on /admin/votes, with their original id (see vote-checks.js).
    CREATE TABLE IF NOT EXISTS removed_upvotes (
      id INTEGER PRIMARY KEY,
      app_id INTEGER NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      voter_hash TEXT DEFAULT NULL,
      ip_hash TEXT DEFAULT NULL,
      created_at TEXT NOT NULL,
      removed_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_removed_upvotes_app ON removed_upvotes(app_id);

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      app_id INTEGER NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
      body TEXT NOT NULL,
      creator_reply TEXT NOT NULL DEFAULT '',
      creator_reply_at TEXT DEFAULT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, app_id)
    );

    CREATE INDEX IF NOT EXISTS idx_comments_app ON comments(app_id);

    CREATE TABLE IF NOT EXISTS claim_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      app_id INTEGER NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      method TEXT NOT NULL DEFAULT 'manual',
      proof_url TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      reviewed_at TEXT DEFAULT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_claims_status ON claim_requests(status);

    CREATE TABLE IF NOT EXISTS edit_suggestions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      app_id INTEGER NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      kind TEXT NOT NULL DEFAULT 'update',
      contact_email TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      proposed_changes TEXT NOT NULL DEFAULT '',
      previous_values TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      reviewed_at TEXT DEFAULT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_suggestions_status ON edit_suggestions(status);

    CREATE TABLE IF NOT EXISTS claim_invites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token TEXT UNIQUE NOT NULL,
      app_id INTEGER NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      expires_at TEXT NOT NULL,
      used_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      used_at TEXT DEFAULT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_claim_invites_token ON claim_invites(token);

    -- Posts already handled by scripts/ingest-reddit.js, so they aren't processed twice.
    CREATE TABLE IF NOT EXISTS ingested_posts (
      source_id TEXT PRIMARY KEY,
      source_url TEXT NOT NULL DEFAULT '',
      app_id INTEGER REFERENCES apps(id) ON DELETE SET NULL,
      outcome TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_ingested_posts_app ON ingested_posts(app_id);

    -- Tools from data/added-tools/ or /api/import-tools this database already handled, so that
    -- deleted ones don't come back (see added-tools.js and tool-import.js).
    CREATE TABLE IF NOT EXISTS imported_tools (
      slug TEXT PRIMARY KEY,
      outcome TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Safe idempotent migrations for existing SQLite databases
  const userCols = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
  if (userCols.includes('display_name')) {
    db.exec('ALTER TABLE users DROP COLUMN display_name');
  }

  const appCols = db.prepare('PRAGMA table_info(apps)').all().map((c) => c.name);
  if (appCols.includes('tags')) {
    db.exec('ALTER TABLE apps DROP COLUMN tags');
  }
  if (!appCols.includes('systems')) {
    db.exec(`ALTER TABLE apps ADD COLUMN systems TEXT NOT NULL DEFAULT '["System-Agnostic"]'`);
  }
  if (!appCols.includes('claim_status')) {
    db.exec(`ALTER TABLE apps ADD COLUMN claim_status TEXT NOT NULL DEFAULT 'community'`);
  }
  if (!appCols.includes('owner_user_id')) {
    db.exec(`ALTER TABLE apps ADD COLUMN owner_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL`);
  }
  if (!appCols.includes('project_stage')) {
    db.exec(`ALTER TABLE apps ADD COLUMN project_stage TEXT NOT NULL DEFAULT ''`);
  }
  db.exec(`UPDATE apps SET project_stage = 'established' WHERE project_stage = 'mature'`);
  if (!appCols.includes('description_source')) {
    db.exec(`ALTER TABLE apps ADD COLUMN description_source TEXT NOT NULL DEFAULT 'directory'`);
  }
  if (!appCols.includes('ai_used')) {
    db.exec(`ALTER TABLE apps ADD COLUMN ai_used TEXT NOT NULL DEFAULT ''`);
  }
  db.exec('CREATE INDEX IF NOT EXISTS idx_apps_ai_used ON apps(ai_used)');
  if (!appCols.includes('open_source')) {
    db.exec('ALTER TABLE apps ADD COLUMN open_source INTEGER NOT NULL DEFAULT 0');
  }
  db.exec('CREATE INDEX IF NOT EXISTS idx_apps_open_source ON apps(open_source)');
  // Moderation before publishing: 'pending' (waiting for an admin), 'published', 'rejected'.
  // Existing listings were already public, so they default to 'published'.
  if (!appCols.includes('review_status')) {
    db.exec(`ALTER TABLE apps ADD COLUMN review_status TEXT NOT NULL DEFAULT 'published'`);
  }
  if (!appCols.includes('review_note')) {
    db.exec(`ALTER TABLE apps ADD COLUMN review_note TEXT NOT NULL DEFAULT ''`);
  }
  db.exec('CREATE INDEX IF NOT EXISTS idx_apps_review_status ON apps(review_status)');
  db.exec(`UPDATE apps SET open_source = 1, maker_type = 'Community' WHERE maker_type = 'Open Source'`);

  const shotCols = db.prepare('PRAGMA table_info(app_screenshots)').all().map((c) => c.name);
  if (!shotCols.includes('is_cover')) {
    db.exec(`ALTER TABLE app_screenshots ADD COLUMN is_cover INTEGER NOT NULL DEFAULT 0`);
  }

  const suggestionCols = db.prepare('PRAGMA table_info(edit_suggestions)').all().map((c) => c.name);
  if (!suggestionCols.includes('proposed_changes')) {
    db.exec(`ALTER TABLE edit_suggestions ADD COLUMN proposed_changes TEXT NOT NULL DEFAULT ''`);
  }
  if (!suggestionCols.includes('previous_values')) {
    db.exec(`ALTER TABLE edit_suggestions ADD COLUMN previous_values TEXT NOT NULL DEFAULT ''`);
  }

  // Migrate legacy upvotes table (where user_id was NOT NULL / composite PK) to support anonymous upvotes
  const upvoteCols = db.prepare('PRAGMA table_info(upvotes)').all().map((c) => c.name);
  if (!upvoteCols.includes('voter_hash')) {
    db.transaction(() => {
      db.exec(`
        ALTER TABLE upvotes RENAME TO upvotes_legacy;
        CREATE TABLE upvotes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          app_id INTEGER NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
          user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          voter_hash TEXT DEFAULT NULL,
          ip_hash TEXT DEFAULT NULL,
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        INSERT INTO upvotes (app_id, user_id, created_at)
        SELECT app_id, user_id, created_at FROM upvotes_legacy;
        DROP TABLE upvotes_legacy;
      `);
    })();
  }

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_upvotes_app ON upvotes(app_id);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_upvotes_app_user ON upvotes(app_id, user_id) WHERE user_id IS NOT NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_upvotes_app_voter ON upvotes(app_id, voter_hash) WHERE user_id IS NULL AND voter_hash IS NOT NULL;
    CREATE INDEX IF NOT EXISTS idx_upvotes_app_ip ON upvotes(app_id, ip_hash);
    CREATE INDEX IF NOT EXISTS idx_upvotes_ip_created ON upvotes(ip_hash, created_at);
  `);

  // Migrate any legacy written reviews from ratings table into comments if present
  const hasRatingsTable = db
    .prepare(`SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'ratings'`)
    .get();
  if (hasRatingsTable) {
    db.exec(`
      INSERT OR IGNORE INTO comments (user_id, app_id, body, creator_reply, creator_reply_at, created_at, updated_at)
      SELECT user_id, app_id, TRIM(review), COALESCE(creator_reply, ''), creator_reply_at, created_at, updated_at
      FROM ratings
      WHERE LENGTH(TRIM(COALESCE(review, ''))) > 0;
    `);
  }

  // Clear cached favicon misses once after improving fetcher rules (WordPress CDN IPs, larger icons, /favicon.svg)
  if (!db.prepare(`SELECT 1 FROM app_meta WHERE key = 'favicons_retry_misses_v2'`).get()) {
    db.transaction(() => {
      db.prepare(`DELETE FROM app_favicons WHERE status = 'miss'`).run();
      db.prepare(`INSERT INTO app_meta (key, value) VALUES ('favicons_retry_misses_v2', datetime('now'))`).run();
    })();
  }
}
