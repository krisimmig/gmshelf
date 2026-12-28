import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APPS } from '../data/catalog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.join(__dirname, '..', 'data', 'scraped-metadata.json');

function decodeHtmlEntities(str) {
  if (!str) return '';
  const named = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
    mdash: '—',
    ndash: '–',
    rsquo: '’',
    lsquo: '‘',
    rdquo: '”',
    ldquo: '“',
    hellip: '…',
    copy: '©',
    reg: '®',
    trade: '™',
  };
  return str
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const cp = parseInt(hex, 16);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const cp = parseInt(dec, 10);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
    })
    .replace(/&([a-z]+);/gi, (m, name) => named[name.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
}

function extractAttr(tag, attrName) {
  const reDouble = new RegExp(`\\b${attrName}\\s*=\\s*"([^"]*)"`, 'i');
  const m1 = tag.match(reDouble);
  if (m1) return decodeHtmlEntities(m1[1]);
  const reSingle = new RegExp(`\\b${attrName}\\s*=\\s*'([^']*)'`, 'i');
  const m2 = tag.match(reSingle);
  if (m2) return decodeHtmlEntities(m2[1]);
  return '';
}

function extractMetadata(html) {
  const result = {
    meta_description: '',
    og_description: '',
    twitter_description: '',
    jsonld_descriptions: [],
  };

  // Extract <meta ...> tags
  const metaRegex = /<meta\s+[^>]*>/gi;
  let m;
  while ((m = metaRegex.exec(html)) !== null) {
    const tag = m[0];
    const name = extractAttr(tag, 'name').toLowerCase();
    const prop = extractAttr(tag, 'property').toLowerCase();
    const content = extractAttr(tag, 'content');
    if (!content) continue;

    if (name === 'description' && !result.meta_description) {
      result.meta_description = content;
    } else if (prop === 'og:description' && !result.og_description) {
      result.og_description = content;
    } else if ((name === 'twitter:description' || prop === 'twitter:description') && !result.twitter_description) {
      result.twitter_description = content;
    }
  }

  // Extract JSON-LD blocks
  const ldRegex = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  while ((m = ldRegex.exec(html)) !== null) {
    const raw = m[1].trim();
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      const collect = (node) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) {
          node.forEach(collect);
          return;
        }
        if (typeof node.description === 'string') {
          const cleaned = decodeHtmlEntities(node.description);
          const typeStr = Array.isArray(node['@type'])
            ? node['@type'].join(',')
            : String(node['@type'] || '');
          if (cleaned && !result.jsonld_descriptions.some((d) => d.text === cleaned)) {
            result.jsonld_descriptions.push({ type: typeStr, text: cleaned });
          }
        }
        if (Array.isArray(node['@graph'])) collect(node['@graph']);
        if (node.mainEntity) collect(node.mainEntity);
      };
      collect(parsed);
    } catch {
      // ignore malformed JSON-LD
    }
  }

  return result;
}

async function fetchOne(app) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(app.url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; GMShelfBot/1.0; +https://github.com/krisimmig/gmshelf)',
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    const status = res.status;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !ct.includes('text/html')) {
      return { slug: app.slug, name: app.name, url: app.url, ok: false, status, ct };
    }
    const html = (await res.text()).slice(0, 2_000_000);
    const meta = extractMetadata(html);
    return { slug: app.slug, name: app.name, url: app.url, ok: true, status, ...meta };
  } catch (err) {
    return {
      slug: app.slug,
      name: app.name,
      url: app.url,
      ok: false,
      error: err?.name === 'AbortError' ? 'timeout' : String(err?.message || err),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const results = [];
  const concurrency = 10;
  for (let i = 0; i < APPS.length; i += concurrency) {
    const batch = APPS.slice(i, i + concurrency);
    const batchRes = await Promise.all(batch.map(fetchOne));
    results.push(...batchRes);
  }

  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));

  const ok = results.filter((r) => r.ok).length;
  const withAny = results.filter(
    (r) =>
      r.ok &&
      (r.meta_description ||
        r.og_description ||
        r.twitter_description ||
        (r.jsonld_descriptions && r.jsonld_descriptions.length > 0))
  ).length;
  console.log(`Fetched ${APPS.length} sites: ${ok} HTTP 200 HTML, ${withAny} have meta/JSON-LD descriptions.`);
  console.log(`Saved raw results to ${outPath}`);
}

main();
