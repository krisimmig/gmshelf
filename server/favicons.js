import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import net from 'node:net';

const USER_AGENT =
  'Mozilla/5.0 (compatible; GMShelfBot/1.0; +https://github.com/krisimmig/gmshelf)';

const HTML_TIMEOUT_MS = 4500;
const ICON_TIMEOUT_MS = 4500;
const MAX_HTML_BYTES = 160 * 1024;
const MAX_ICON_BYTES = 2 * 1024 * 1024;
const MIN_ICON_BYTES = 32;
const MAX_REDIRECTS = 5;
const MAX_CANDIDATES_TO_TRY = 6;
const MAX_CONCURRENT_FETCHES = 6;

const HIT_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const MISS_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function isPrivateIpv4(ip) {
  const parts = ip.split('.').map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b, c] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  if (a === 169 && b === 254) return true; // Link-local
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true; // 192.0.0.0/24 & TEST-NET-1
  if (a === 198 && (b === 18 || b === 19)) return true; // Benchmarking
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

export function isPrivateIp(rawIp) {
  const ip = String(rawIp || '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  const version = net.isIP(ip);
  if (version === 4) return isPrivateIpv4(ip);
  if (version !== 6) return true;

  if (ip === '::' || ip === '::1') return true;
  if (ip.startsWith('::ffff:')) {
    const rest = ip.slice(7);
    if (net.isIP(rest) === 4) return isPrivateIpv4(rest);
    const hexMatch = rest.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (hexMatch) {
      const hi = parseInt(hexMatch[1], 16);
      const lo = parseInt(hexMatch[2], 16);
      return isPrivateIpv4(`${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`);
    }
    return true;
  }
  if (/^f[cd]/i.test(ip)) return true; // fc00::/7 unique local
  if (/^fe[89ab]/i.test(ip)) return true; // fe80::/10 link-local
  if (ip.startsWith('ff')) return true; // ff00::/8 multicast
  return false;
}

async function assertSafePublicUrl(rawUrl, { lookup = dns.lookup } = {}) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Unsupported URL protocol');
  }
  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw new Error('Disallowed host');
  }

  const strippedHost = host.replace(/^\[|\]$/g, '');
  if (net.isIP(strippedHost)) {
    if (isPrivateIp(strippedHost)) throw new Error('Private IP not allowed');
    return parsed.href;
  }

  const records = await lookup(strippedHost, { all: true });
  if (!records || !records.length) throw new Error('DNS lookup failed');
  for (const rec of records) {
    if (isPrivateIp(rec.address)) throw new Error('Resolved to private IP');
  }
  return parsed.href;
}

export async function readBoundedPrefix(res, maxBytes) {
  if (!res.body) {
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.subarray(0, maxBytes);
  }

  const chunks = [];
  let total = 0;
  for await (const chunk of res.body) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    const remaining = maxBytes - total;
    if (buf.length >= remaining) {
      chunks.push(buf.subarray(0, remaining));
      total += remaining;
      try {
        await res.body.cancel();
      } catch {
        // ignore cancel errors
      }
      break;
    }
    chunks.push(buf);
    total += buf.length;
  }
  return Buffer.concat(chunks, total);
}

export async function readBoundedBuffer(res, maxBytes) {
  const contentLength = Number(res.headers.get('content-length') || 0);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    try {
      await res.body?.cancel();
    } catch {
      // ignore cancel errors
    }
    return null;
  }

  if (!res.body) {
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length <= maxBytes ? buf : null;
  }

  const chunks = [];
  let total = 0;
  for await (const chunk of res.body) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      try {
        await res.body.cancel();
      } catch {
        // ignore cancel errors
      }
      return null;
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks, total);
}

export async function safeFetch(rawUrl, { accept, timeoutMs, fetchImpl = fetch, checkUrl = assertSafePublicUrl } = {}) {
  let currentUrl = rawUrl;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    currentUrl = await checkUrl(currentUrl);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let res;
    try {
      res = await fetchImpl(currentUrl, {
        signal: controller.signal,
        redirect: 'manual',
        headers: {
          'User-Agent': USER_AGENT,
          Accept: accept,
        },
      });
    } finally {
      clearTimeout(timer);
    }

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      try {
        await res.body?.cancel();
      } catch {
        // ignore
      }
      if (!location) return { res, finalUrl: currentUrl };
      currentUrl = new URL(location, currentUrl).href;
      continue;
    }
    return { res, finalUrl: currentUrl };
  }
  throw new Error('Too many redirects');
}

export function detectImageType(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < MIN_ICON_BYTES || buf.length > MAX_ICON_BYTES) {
    return null;
  }

  // PNG
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }

  // JPEG
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }

  // GIF
  if (buf.length >= 6) {
    const hdr = buf.subarray(0, 6).toString('ascii');
    if (hdr === 'GIF87a' || hdr === 'GIF89a') return 'image/gif';
  }

  // WebP
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  // ICO / CUR
  if (
    buf.length >= 6 &&
    buf[0] === 0x00 &&
    buf[1] === 0x00 &&
    (buf[2] === 0x01 || buf[2] === 0x02) &&
    buf[3] === 0x00 &&
    (buf[4] !== 0 || buf[5] !== 0)
  ) {
    return 'image/x-icon';
  }

  // BMP
  if (buf.length >= 14 && buf[0] === 0x42 && buf[1] === 0x4d) {
    return 'image/bmp';
  }

  // SVG (reject HTML documents)
  const head = buf
    .subarray(0, Math.min(buf.length, 512))
    .toString('utf8')
    .replace(/^\uFEFF/, '')
    .trimStart();
  if (/^<(?:!doctype\s+html|html\b)/i.test(head)) return null;
  if (/^<svg\b/i.test(head) || (/^(?:<\?xml\b|<!--)/i.test(head) && /<svg\b/i.test(head))) {
    return 'image/svg+xml';
  }

  return null;
}

export function decodeDataImageUrl(dataUrl) {
  const match = String(dataUrl || '').match(/^data:(image\/[a-z0-9.+-]+)(;[^,]*)?,(.*)$/i);
  if (!match) return null;
  const params = (match[2] || '').toLowerCase();
  const payload = match[3] || '';
  if (payload.length > MAX_ICON_BYTES * 2) return null;
  let buf;
  try {
    buf = params.includes(';base64')
      ? Buffer.from(payload, 'base64')
      : Buffer.from(decodeURIComponent(payload), 'utf8');
  } catch {
    return null;
  }
  const contentType = detectImageType(buf);
  if (!contentType) return null;
  return { contentType, data: buf };
}

function readTagAttr(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>\\x60]+))`, 'i');
  const m = tag.match(re);
  if (!m) return '';
  return (m[1] ?? m[2] ?? m[3] ?? '').replace(/&amp;/gi, '&').trim();
}

function parseMaxSize(sizesAttr) {
  if (!sizesAttr) return 0;
  if (/\bany\b/i.test(sizesAttr)) return 1000;
  let max = 0;
  const matches = sizesAttr.matchAll(/(\d+)\s*x\s*(\d+)/gi);
  for (const m of matches) {
    const dim = Math.max(Number(m[1]), Number(m[2]));
    if (Number.isFinite(dim) && dim > max) max = dim;
  }
  return max;
}

function scoreCandidate({ relTokens, type, sizes, href }) {
  const isSvg =
    type.includes('svg') ||
    /\.svg(?:[?#]|$)/i.test(href) ||
    /^data:image\/svg\+xml/i.test(href);
  if (isSvg) return 300;

  const isApple =
    relTokens.includes('apple-touch-icon') ||
    relTokens.includes('apple-touch-icon-precomposed');
  const maxDim = parseMaxSize(sizes);

  if (maxDim >= 128) return isApple ? 260 : 250;
  if (maxDim >= 64) return 200;
  if (isApple) return 220;
  if (maxDim >= 32) return 130;
  if (maxDim > 0) return 60;

  if (type.includes('png') || type.includes('webp') || /\.(?:png|webp)(?:[?#]|$)/i.test(href)) {
    return 115;
  }
  return 85;
}

export function extractFaviconCandidates(html, baseUrl) {
  const seen = new Set();
  const candidates = [];

  const pushCandidate = (url, score) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    candidates.push({ url, score });
  };

  if (html) {
    const linkRegex = /<link\b[^>]*>/gi;
    let m;
    while ((m = linkRegex.exec(html)) !== null) {
      const tag = m[0];
      const rel = readTagAttr(tag, 'rel').toLowerCase();
      if (!rel) continue;
      const relTokens = rel.split(/\s+/).filter(Boolean);
      const isIcon =
        relTokens.includes('icon') ||
        relTokens.includes('apple-touch-icon') ||
        relTokens.includes('apple-touch-icon-precomposed');
      if (!isIcon || relTokens.includes('mask-icon')) continue;

      const href = readTagAttr(tag, 'href');
      if (!href) continue;

      const type = readTagAttr(tag, 'type').toLowerCase();
      const sizes = readTagAttr(tag, 'sizes');

      if (/^data:image\//i.test(href)) {
        pushCandidate(href, scoreCandidate({ relTokens, type, sizes, href }));
        continue;
      }
      if (/^(?:data:|javascript:|mailto:)/i.test(href)) continue;

      try {
        const resolved = new URL(href, baseUrl).href;
        if (!/^https?:\/\//i.test(resolved)) continue;
        pushCandidate(resolved, scoreCandidate({ relTokens, type, sizes, href: resolved }));
      } catch {
        // ignore invalid href
      }
    }
  }

  candidates.sort((a, b) => b.score - a.score);

  // Add standard root fallbacks after declared <link> icons
  try {
    const origin = new URL(baseUrl).origin;
    pushCandidate(`${origin}/favicon.svg`, 45);
    pushCandidate(`${origin}/apple-touch-icon.png`, 40);
    pushCandidate(`${origin}/favicon.png`, 30);
    pushCandidate(`${origin}/favicon.ico`, 20);
  } catch {
    // ignore invalid baseUrl
  }

  return candidates.map((c) => c.url);
}

function parseSqliteUtc(ts) {
  if (!ts) return 0;
  const iso = ts.includes('T') ? ts : `${ts.replace(' ', 'T')}Z`;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

function computeEtag(data) {
  return `"${crypto.createHash('sha1').update(data).digest('hex').slice(0, 16)}"`;
}

export function createFaviconService({ fetchImpl = fetch, checkUrl = assertSafePublicUrl } = {}) {
  const inFlight = new Map();
  let activeFetches = 0;
  const waitQueue = [];

  async function withConcurrencyLimit(fn) {
    if (activeFetches >= MAX_CONCURRENT_FETCHES) {
      await new Promise((resolve) => waitQueue.push(resolve));
    }
    activeFetches++;
    try {
      return await fn();
    } finally {
      activeFetches--;
      const next = waitQueue.shift();
      if (next) next();
    }
  }

  async function fetchIconCandidate(candidateUrl) {
    if (/^data:image\//i.test(candidateUrl)) {
      return decodeDataImageUrl(candidateUrl);
    }

    try {
      const { res } = await safeFetch(candidateUrl, {
        accept: 'image/svg+xml,image/webp,image/png,image/x-icon,image/vnd.microsoft.icon,image/*;q=0.8,*/*;q=0.2',
        timeoutMs: ICON_TIMEOUT_MS,
        fetchImpl,
        checkUrl,
      });
      if (!res.ok) {
        try {
          await res.body?.cancel();
        } catch {
          // ignore
        }
        return null;
      }
      const buf = await readBoundedBuffer(res, MAX_ICON_BYTES);
      if (!buf) return null;
      const contentType = detectImageType(buf);
      if (!contentType) return null;
      return { contentType, data: buf };
    } catch {
      return null;
    }
  }

  async function fetchFaviconFromSite(appUrl) {
    let html = '';
    let baseUrl = appUrl;

    try {
      const { res, finalUrl } = await safeFetch(appUrl, {
        accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        timeoutMs: HTML_TIMEOUT_MS,
        fetchImpl,
        checkUrl,
      });
      baseUrl = finalUrl || appUrl;
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && (ct.includes('text/html') || ct.includes('application/xhtml+xml'))) {
        const buf = await readBoundedPrefix(res, MAX_HTML_BYTES);
        if (buf.length) html = buf.toString('utf8');
      } else {
        try {
          await res.body?.cancel();
        } catch {
          // ignore
        }
      }
    } catch {
      // HTML fetch failed (timeout/block); still try root /apple-touch-icon.png and /favicon.ico
    }

    const candidates = extractFaviconCandidates(html, baseUrl).slice(0, MAX_CANDIDATES_TO_TRY);
    for (const candidateUrl of candidates) {
      const icon = await fetchIconCandidate(candidateUrl);
      if (icon) return icon;
    }
    return null;
  }

  async function getAppFavicon(db, app) {
    if (!app?.id || !app?.url) return null;

    const cached = db
      .prepare('SELECT source_url, status, content_type, data, fetched_at FROM app_favicons WHERE app_id = ?')
      .get(app.id);

    if (cached && cached.source_url === app.url) {
      const ageMs = Date.now() - parseSqliteUtc(cached.fetched_at);
      if (cached.status === 'ok' && cached.data && ageMs < HIT_TTL_MS) {
        return {
          contentType: cached.content_type,
          data: cached.data,
          etag: computeEtag(cached.data),
        };
      }
      if (cached.status === 'miss' && ageMs < MISS_TTL_MS) {
        return null;
      }
    }

    const flightKey = `${app.id}:${app.url}`;
    if (inFlight.has(flightKey)) {
      return inFlight.get(flightKey);
    }

    const promise = withConcurrencyLimit(async () => {
      const icon = await fetchFaviconFromSite(app.url);
      try {
        if (icon) {
          db.prepare(`
            INSERT INTO app_favicons (app_id, source_url, status, content_type, data, fetched_at)
            VALUES (?, ?, 'ok', ?, ?, datetime('now'))
            ON CONFLICT(app_id) DO UPDATE SET
              source_url = excluded.source_url,
              status = excluded.status,
              content_type = excluded.content_type,
              data = excluded.data,
              fetched_at = excluded.fetched_at
          `).run(app.id, app.url, icon.contentType, icon.data);
          return {
            contentType: icon.contentType,
            data: icon.data,
            etag: computeEtag(icon.data),
          };
        }

        db.prepare(`
          INSERT INTO app_favicons (app_id, source_url, status, content_type, data, fetched_at)
          VALUES (?, ?, 'miss', '', NULL, datetime('now'))
          ON CONFLICT(app_id) DO UPDATE SET
            source_url = excluded.source_url,
            status = excluded.status,
            content_type = '',
            data = NULL,
            fetched_at = excluded.fetched_at
        `).run(app.id, app.url);
        return null;
      } catch {
        // App may have been deleted while fetch was in flight
        return icon ? { contentType: icon.contentType, data: icon.data, etag: computeEtag(icon.data) } : null;
      }
    }).finally(() => {
      inFlight.delete(flightKey);
    });

    inFlight.set(flightKey, promise);
    return promise;
  }

  return { getAppFavicon, fetchFaviconFromSite };
}

const defaultService = createFaviconService();
export const getAppFavicon = defaultService.getAppFavicon;
