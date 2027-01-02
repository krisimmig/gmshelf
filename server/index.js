import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getDb } from './db.js';
import { seedDatabase, applyCatalogStages, migrateOpenSourcePricing, syncCategories } from './data/seed.js';
import { importAddedTools } from './added-tools.js';
import { attachUser } from './auth.js';
import authRoutes from './routes/auth.js';
import categoryRoutes from './routes/categories.js';
import appRoutes from './routes/apps.js';
import voteRoutes from './routes/votes.js';
import moderationRoutes from './routes/moderation.js';
import importToolsRoutes from './routes/import-tools.js';
import {
  publicOrigin,
  loadToolForSeo,
  renderHomeHtml,
  renderToolHtml,
  renderNotFoundHtml,
  renderPageHtml,
  renderSitemapXml,
  renderRobotsTxt,
} from './seo.js';
import { renderPrivacyBody } from './privacy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3001);

// Trust the reverse proxy (Traefik) for req.protocol and req.hostname. For the visitor's IP
// address use getClientIp() from client-ip.js, req.ip is wrong behind Cloudflare.
app.set('trust proxy', 1);

// Ensure DB initializes cleanly and seeds once on first boot if empty
const db = getDb();
const { count: existingApps } = db.prepare('SELECT COUNT(*) AS count FROM apps').get();
if (existingApps === 0) {
  const summary = seedDatabase();
  console.log('Auto-seeded empty GMShelf SQLite database:', summary);
}
const backfilledStages = applyCatalogStages();
if (backfilledStages) console.log(`Set the catalog project stage on ${backfilledStages} listings.`);
const migratedOpenSource = migrateOpenSourcePricing();
if (migratedOpenSource) console.log(`Migrated open-source pricing on ${migratedOpenSource} listings.`);
const categoryMove = syncCategories();
if (categoryMove) {
  console.log(`Moved ${categoryMove.moved} catalog listings to the new categories.`);
  if (categoryMove.submitted.length) {
    console.log(`Not in the catalog, so check their categories by hand: ${categoryMove.submitted.join(', ')}`);
  }
}
importAddedTools(db);

// Before the general body limit, because it has its own.
app.use('/api/import-tools', importToolsRoutes);

app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.use(attachUser);

// Serve local cached screenshots & user-uploaded screenshots
const publicDir = path.join(__dirname, 'public');
fs.mkdirSync(path.join(publicDir, 'screenshots'), { recursive: true });
fs.mkdirSync(path.join(publicDir, 'uploads'), { recursive: true });
app.use('/media', express.static(publicDir, { maxAge: '1h' }));

// API routes
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'gmshelf-api' });
});
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/apps', appRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/moderation', moderationRoutes);
app.get('/api/privacy', (_req, res) => {
  res.json({ html: renderPrivacyBody() });
});

// Crawl & discovery endpoints
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(renderRobotsTxt(publicOrigin(req)));
});

app.get('/sitemap.xml', (req, res) => {
  const rows = db
    .prepare(`SELECT slug, updated_at, created_at FROM apps WHERE review_status = 'published' ORDER BY slug ASC`)
    .all();
  res.set('Cache-Control', 'public, max-age=3600');
  res.type('application/xml').send(renderSitemapXml(publicOrigin(req), rows));
});

// Serve built Vue client in production (or whenever dist exists)
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  // index.html contains __GMSHELF_ORIGIN__ placeholders for share/SEO tags (og:image,
  // canonical, JSON-LD) that need absolute URLs, so it is filled in per request.
  const indexTemplate = fs.readFileSync(path.join(clientDist, 'index.html'), 'utf8');
  app.use(express.static(clientDist, { index: false }));

  // Permanent redirect for legacy /?tool=<slug> links when no other action param is present
  app.get('/', (req, res, next) => {
    const legacyTool = typeof req.query.tool === 'string' ? req.query.tool.trim() : '';
    if (legacyTool && !req.query.claim && !req.query.queue) {
      return res.redirect(301, `/tool/${encodeURIComponent(legacyTool)}`);
    }
    return next();
  });

  // Dedicated tool pages with per-tool SEO, Open Graph, and JSON-LD metadata
  app.get('/tool/:slug', (req, res) => {
    const origin = publicOrigin(req);
    const tool = loadToolForSeo(db, req.params.slug);
    if (!tool) {
      return res.status(404).type('html').send(renderNotFoundHtml(indexTemplate, origin));
    }
    return res.type('html').send(renderToolHtml(indexTemplate, origin, tool));
  });

  app.get('/privacy', (req, res) => {
    res.type('html').send(
      renderPageHtml(indexTemplate, publicOrigin(req), {
        path: '/privacy',
        title: 'Impressum & Privacy — GMShelf',
        description: 'Who runs GMShelf, what data it stores, and the terms of use.',
        noscript: renderPrivacyBody(),
      })
    );
  });

  app.get('/changelog', (req, res) => {
    res.type('html').send(
      renderPageHtml(indexTemplate, publicOrigin(req), {
        path: '/changelog',
        title: 'Changelog — GMShelf',
        description: "What's new on GMShelf, by version.",
      })
    );
  });

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/media/')) {
      return next();
    }
    res.type('html').send(renderHomeHtml(indexTemplate, publicOrigin(req)));
  });
}

// Global error handler
app.use((err, _req, res, _next) => {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Screenshot file must be smaller than 5 MB.' });
  }
  if (err?.code === 'LIMIT_FILE_COUNT' || err?.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({ error: 'A listing can have at most 4 screenshots.' });
  }
  console.error('[API Error]', err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`GMShelf API listening on http://localhost:${PORT}`);
});
