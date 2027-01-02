export function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'app';
}

// The slug itself, or the first free one of slug-2, slug-3, ...
export function freeSlug(db, base) {
  let slug = base;
  for (let n = 2; db.prepare('SELECT 1 FROM apps WHERE slug = ?').get(slug); n++) slug = `${base}-${n}`;
  return slug;
}
