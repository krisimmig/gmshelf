// Per-page SEO/Open Graph HTML rendering, sitemap.xml, and robots.txt helpers.

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');
}

// Public base URL: GMSHELF_PUBLIC_URL if set, else derived from the request (Traefik sets
// X-Forwarded-Proto; see 'trust proxy'). Values are validated so a spoofed Host header
// can't inject markup into the page.
export function publicOrigin(req) {
  const configured = String(process.env.GMSHELF_PUBLIC_URL || '').trim();
  if (configured) {
    try {
      const u = new URL(configured);
      if (u.protocol === 'http:' || u.protocol === 'https:') {
        return u.origin + u.pathname.replace(/\/+$/, '');
      }
    } catch {
      // fall through to the request host
    }
  }
  const host = String(req.get('host') || '');
  if (!/^[a-z0-9.-]+(:\d{1,5})?$/i.test(host)) return '';
  return `${req.protocol === 'https' ? 'https' : 'http'}://${host}`;
}

export function loadToolForSeo(db, slug) {
  const app = db
    .prepare(
      `SELECT id, slug, name, tagline, description, url, pricing_model, platforms, updated_at, created_at
       FROM apps
       WHERE slug = ? AND review_status = 'published'`
    )
    .get(slug);
  if (!app) return null;

  const categories = db
    .prepare(
      `SELECT c.name
       FROM categories c
       JOIN app_categories ac ON ac.category_id = c.id
       WHERE ac.app_id = ?
       ORDER BY c.sort_order ASC, c.name ASC`
    )
    .all(app.id)
    .map((r) => r.name);

  const coverShot = db
    .prepare(
      `SELECT url, caption
       FROM app_screenshots
       WHERE app_id = ?
       ORDER BY is_cover DESC, sort_order ASC, id ASC
       LIMIT 1`
    )
    .get(app.id);

  let platforms = [];
  try {
    const parsed = JSON.parse(app.platforms || '[]');
    if (Array.isArray(parsed)) platforms = parsed;
  } catch {
    platforms = [];
  }

  return {
    ...app,
    categories,
    platforms,
    coverShot: coverShot || null,
  };
}

export function renderHomeHtml(indexTemplate, origin) {
  return indexTemplate.replaceAll('__GMSHELF_ORIGIN__', escapeHtml(origin));
}

export function renderToolHtml(indexTemplate, origin, tool) {
  let html = renderHomeHtml(indexTemplate, origin);

  const toolPath = `/tool/${encodeURIComponent(tool.slug)}`;
  const toolUrl = origin ? `${origin}${toolPath}` : toolPath;
  const title = `${tool.name} — GMShelf`;
  const description = (tool.tagline || tool.description || '').replace(/\s+/g, ' ').trim().slice(0, 200);

  const rawShotUrl = tool.coverShot?.url || '';
  const hasRealShot = Boolean(rawShotUrl);
  const imageUrl = hasRealShot
    ? /^https?:\/\//i.test(rawShotUrl)
      ? rawShotUrl
      : `${origin}${rawShotUrl}`
    : `${origin}/og-image.png`;
  const imageAlt = hasRealShot ? `${tool.name} screenshot` : `${tool.name} on GMShelf`;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`);

  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    () => `<meta name="description" content="${escapeHtml(description)}" />`
  );

  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/i,
    () => `<link rel="canonical" href="${escapeHtml(toolUrl)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    () => `<meta property="og:title" content="${escapeHtml(title)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    () => `<meta property="og:description" content="${escapeHtml(description)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/i,
    () => `<meta property="og:url" content="${escapeHtml(toolUrl)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:image"[\s\S]*?\/>/i,
    () => `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:image:alt"[\s\S]*?\/>/i,
    () => `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}" />`
  );

  // Real tool screenshots vary in aspect ratio, so omit the default 1200x630 hint.
  if (hasRealShot) {
    html = html.replace(/\s*<meta\s+property="og:image:width"[\s\S]*?\/>/i, '');
    html = html.replace(/\s*<meta\s+property="og:image:height"[\s\S]*?\/>/i, '');
  }

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    description: tool.description || tool.tagline,
    url: toolUrl,
    sameAs: tool.url,
    applicationCategory: tool.categories.length ? tool.categories.join(', ') : 'GameApplication',
    ...(tool.platforms.length ? { operatingSystem: tool.platforms.join(', ') } : {}),
    ...(imageUrl ? { image: imageUrl } : {}),
    isPartOf: {
      '@type': 'WebSite',
      name: 'GMShelf',
      url: origin ? `${origin}/` : '/',
    },
  };

  html = html.replace(
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    () => `<script type="application/ld+json">\n${safeJsonLd(ld)}\n    </script>`
  );

  const safeExternalUrl = /^https?:\/\//i.test(tool.url) ? tool.url : '';
  const noscriptBody = [
    `<h1>${escapeHtml(tool.name)}</h1>`,
    tool.tagline ? `<p>${escapeHtml(tool.tagline)}</p>` : '',
    tool.description ? `<p>${escapeHtml(tool.description)}</p>` : '',
    safeExternalUrl
      ? `<p><a href="${escapeHtml(safeExternalUrl)}" rel="noopener noreferrer">Visit ${escapeHtml(tool.name)}</a> · <a href="/">All tools on GMShelf</a></p>`
      : `<p><a href="/">All tools on GMShelf</a></p>`,
  ]
    .filter(Boolean)
    .join('\n      ');

  html = html.replace(
    /<noscript>[\s\S]*?<\/noscript>/i,
    () => `<noscript>\n      ${noscriptBody}\n    </noscript>`
  );

  return html;
}

export function renderNotFoundHtml(indexTemplate, origin) {
  let html = renderHomeHtml(indexTemplate, origin);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>Tool not found — GMShelf</title>`);
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/i,
    () => `<meta name="robots" content="noindex" />`
  );
  html = html.replace(
    /<noscript>[\s\S]*?<\/noscript>/i,
    () =>
      `<noscript>\n      <h1>Tool not found</h1>\n      <p><a href="/">Browse all tools on GMShelf</a></p>\n    </noscript>`
  );
  return html;
}

// noscript: optional HTML (not escaped) for visitors and crawlers without JavaScript.
export function renderPageHtml(indexTemplate, origin, { path, title, description, noscript = '' }) {
  const url = `${origin}${path}`;
  const html = renderHomeHtml(indexTemplate, origin)
    .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/i, () => `<meta name="description" content="${escapeHtml(description)}" />`)
    .replace(/<link\s+rel="canonical"[\s\S]*?\/>/i, () => `<link rel="canonical" href="${escapeHtml(url)}" />`)
    .replace(/<meta\s+property="og:title"[\s\S]*?\/>/i, () => `<meta property="og:title" content="${escapeHtml(title)}" />`)
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/i, () => `<meta property="og:description" content="${escapeHtml(description)}" />`)
    .replace(/<meta\s+property="og:url"[\s\S]*?\/>/i, () => `<meta property="og:url" content="${escapeHtml(url)}" />`);
  if (!noscript) return html;
  return html.replace(/<noscript>[\s\S]*?<\/noscript>/i, () => `<noscript>\n${noscript}\n    </noscript>`);
}

function formatLastmod(ts) {
  const match = String(ts || '').match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : '';
}

export function renderSitemapXml(origin, rows) {
  const base = origin || '';
  const urls = [
    `  <url>\n    <loc>${escapeXml(`${base}/`)}</loc>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>`,
  ];

  for (const row of rows) {
    const loc = `${base}/tool/${encodeURIComponent(row.slug)}`;
    const lastmod = formatLastmod(row.updated_at || row.created_at);
    const parts = [`    <loc>${escapeXml(loc)}</loc>`];
    if (lastmod) parts.push(`    <lastmod>${lastmod}</lastmod>`);
    parts.push('    <priority>0.8</priority>');
    urls.push(`  <url>\n${parts.join('\n')}\n  </url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export function renderRobotsTxt(origin) {
  const lines = ['User-agent: *', 'Allow: /', 'Disallow: /api/'];
  if (origin) {
    lines.push('', `Sitemap: ${origin}/sitemap.xml`);
  }
  return `${lines.join('\n')}\n`;
}
