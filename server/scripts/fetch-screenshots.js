import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APPS } from '../data/catalog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'public', 'screenshots');
fs.mkdirSync(outDir, { recursive: true });

let VERIFIED_OVERRIDES = {};
const overridesPath = path.join(__dirname, '..', 'data', 'verified-screenshots.json');
if (fs.existsSync(overridesPath)) {
  try {
    VERIFIED_OVERRIDES = JSON.parse(fs.readFileSync(overridesPath, 'utf8'));
  } catch {
    VERIFIED_OVERRIDES = {};
  }
}

function extractImageCandidates(html, baseUrl) {
  const candidates = [];
  const addUrl = (raw) => {
    if (!raw) return;
    const cleaned = raw.replace(/&amp;/g, '&').trim();
    if (!cleaned || cleaned.startsWith('data:')) return;
    try {
      const resolved = new URL(cleaned, baseUrl).href;
      if (!/^https?:\/\//i.test(resolved)) return;
      if (/favicon|apple-touch|logo-small|icon-16|icon-32|pixel|tracker|gravatar|badge/i.test(resolved)) return;
      if (!candidates.includes(resolved)) candidates.push(resolved);
    } catch {
      // ignore invalid URL
    }
  };

  const metaRegex = /<meta\s+[^>]*>/gi;
  let m;
  while ((m = metaRegex.exec(html)) !== null) {
    const tag = m[0];
    if (/(property|name)\s*=\s*["'](og:image|twitter:image|twitter:image:src)["']/i.test(tag)) {
      const contentMatch = tag.match(/content\s*=\s*["']([^"']+)["']/i);
      if (contentMatch) addUrl(contentMatch[1]);
    }
  }
  return candidates.slice(0, 3);
}

async function tryDownloadImage(imgUrl, slug, index) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const res = await fetch(imgUrl, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'GMShelf-DirectoryPreview/1.0 (+https://github.com/krisimmig/gmshelf)',
        Accept: 'image/webp,image/png,image/jpeg,image/*;q=0.8',
      },
    });
    if (!res.ok) return null;
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    let ext = null;
    if (contentType.includes('image/png')) ext = 'png';
    else if (contentType.includes('image/jpeg') || contentType.includes('image/jpg')) ext = 'jpg';
    else if (contentType.includes('image/webp')) ext = 'webp';
    else return null;

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 6000 || buf.length > 3.5 * 1024 * 1024) return null;

    const filename = `${slug}-live-${index}.${ext}`;
    fs.writeFileSync(path.join(outDir, filename), buf);
    return `/media/screenshots/${filename}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function findExistingLiveFiles(slug) {
  const found = [];
  for (const idx of [1, 2]) {
    for (const ext of ['webp', 'png', 'jpg']) {
      const filename = `${slug}-live-${idx}.${ext}`;
      if (fs.existsSync(path.join(outDir, filename))) {
        found.push(`/media/screenshots/${filename}`);
        break;
      }
    }
  }
  return found;
}

async function processApp(app) {
  const shots = [];
  const overrides = VERIFIED_OVERRIDES[app.slug] || [];

  // Reuse already-downloaded real images if present when --reuse is passed
  if (process.argv.includes('--reuse')) {
    const existing = findExistingLiveFiles(app.slug);
    existing.forEach((url, i) => {
      shots.push({
        url,
        caption: overrides[i]?.caption || `${app.name} — screenshot`,
      });
    });
    return { slug: app.slug, shots };
  }

  for (const item of overrides) {
    const localUrl = await tryDownloadImage(item.url, app.slug, shots.length + 1);
    if (localUrl) {
      shots.push({
        url: localUrl,
        caption: item.caption || `${app.name} — official screenshot`,
      });
      if (shots.length >= 2) break;
    }
  }

  if (shots.length === 0) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    try {
      const res = await fetch(app.url, {
        signal: controller.signal,
        redirect: 'follow',
        headers: {
          'User-Agent': 'GMShelf-DirectoryPreview/1.0 (+https://github.com/krisimmig/gmshelf)',
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        },
      });
      if (res.ok && (res.headers.get('content-type') || '').includes('text/html')) {
        const html = (await res.text()).slice(0, 120000);
        const candidates = extractImageCandidates(html, res.url || app.url);
        for (const candidateUrl of candidates) {
          const localUrl = await tryDownloadImage(candidateUrl, app.slug, shots.length + 1);
          if (localUrl) {
            shots.push({
              url: localUrl,
              caption: `${app.name} — official site preview`,
            });
            if (shots.length >= 1) break;
          }
        }
      }
    } catch {
      // No live image available — leave empty rather than generating fake images
    } finally {
      clearTimeout(timer);
    }
  }

  return { slug: app.slug, shots };
}

async function main() {
  // Remove any leftover generated SVG files
  for (const f of fs.readdirSync(outDir)) {
    if (f.endsWith('.svg')) {
      fs.unlinkSync(path.join(outDir, f));
    }
  }

  const manifest = {};
  let withTwo = 0;
  let withOne = 0;
  let withNone = 0;
  const concurrency = 10;

  for (let i = 0; i < APPS.length; i += concurrency) {
    const batch = APPS.slice(i, i + concurrency);
    const results = await Promise.all(batch.map(processApp));
    for (const r of results) {
      manifest[r.slug] = r.shots;
      if (r.shots.length >= 2) withTwo++;
      else if (r.shots.length === 1) withOne++;
      else withNone++;
    }
  }

  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(
    `Updated real-only screenshot manifest for ${APPS.length} apps: ${withTwo} with 2 screenshots, ${withOne} with 1 screenshot, ${withNone} with 0 screenshots.`
  );
}

main();
