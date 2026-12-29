import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getDb } from './db.js';
import { seedDatabase, applyCatalogStages } from './data/seed.js';
import { attachUser } from './auth.js';
import authRoutes from './routes/auth.js';
import categoryRoutes from './routes/categories.js';
import appRoutes from './routes/apps.js';
import voteRoutes from './routes/votes.js';
import moderationRoutes from './routes/moderation.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3001);

// Trust single reverse proxy hop (Traefik) so req.ip reflects the real client IP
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

// Serve built Vue client in production (or whenever dist exists)
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  // index.html contains __GMSHELF_ORIGIN__ placeholders for share/SEO tags (og:image,
  // canonical, JSON-LD) that need absolute URLs, so it is filled in per request.
  const indexTemplate = fs.readFileSync(path.join(clientDist, 'index.html'), 'utf8');
  app.use(express.static(clientDist, { index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/media/')) {
      return next();
    }
    res.type('html').send(indexTemplate.replaceAll('__GMSHELF_ORIGIN__', publicOrigin(req)));
  });
}

// Public base URL: GMSHELF_PUBLIC_URL if set, else derived from the request (Traefik sets
// X-Forwarded-Proto; see 'trust proxy'). Values are validated so a spoofed Host header
// can't inject markup into the page.
function publicOrigin(req) {
  const configured = String(process.env.GMSHELF_PUBLIC_URL || '').trim();
  if (configured) {
    try {
      const u = new URL(configured);
      if (u.protocol === 'http:' || u.protocol === 'https:') {
        return escapeAttr(u.origin + u.pathname.replace(/\/+$/, ''));
      }
    } catch {
      // fall through to the request host
    }
  }
  const host = String(req.get('host') || '');
  if (!/^[a-z0-9.-]+(:\d{1,5})?$/i.test(host)) return '';
  return `${req.protocol === 'https' ? 'https' : 'http'}://${host}`;
}

function escapeAttr(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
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
