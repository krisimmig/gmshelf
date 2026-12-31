// Duplicate checks for new and edited listings. Rejected listings are ignored so a
// rejected submission doesn't block someone else from listing the same tool properly.

// The address people would actually visit, without scheme, "www.", query, hash, or trailing
// slash, so https://www.foo.com/ and http://foo.com count as the same tool. The path is kept
// because many tools share a host (itch.io pages, GitHub repos).
export function normalizeToolUrl(raw) {
  try {
    const u = new URL(String(raw || '').trim());
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    const pathname = u.pathname.replace(/\/+$/, '').toLowerCase();
    return host + pathname;
  } catch {
    return '';
  }
}

function nameKey(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function activeListings(db) {
  return db.prepare(`SELECT id, slug, name, url, review_status FROM apps WHERE review_status != 'rejected'`).all();
}

// Listing that already uses this URL (blocks the submission), or null.
export function findListingWithUrl(db, url, excludeId = null) {
  const key = normalizeToolUrl(url);
  if (!key) return null;
  return activeListings(db).find((r) => r.id !== excludeId && normalizeToolUrl(r.url) === key) || null;
}

// Listings with the same name (only flagged for the reviewer: different tools can share a name).
export function findListingsWithName(db, name, excludeId = null) {
  const key = nameKey(name);
  if (!key) return [];
  return activeListings(db).filter((r) => r.id !== excludeId && nameKey(r.name) === key);
}

// Like findListingWithUrl, but rejected listings count too: an automatic import must not
// bring back a tool that a moderator already turned down.
export function findAnyListingWithUrl(db, url) {
  const key = normalizeToolUrl(url);
  if (!key) return null;
  return db.prepare('SELECT id, slug, name, url, review_status FROM apps').all()
    .find((r) => normalizeToolUrl(r.url) === key) || null;
}

export function duplicateUrlMessage(existing) {
  return existing.review_status === 'pending'
    ? `“${existing.name}” with this URL has already been submitted and is waiting for review.`
    : `“${existing.name}” is already listed with this URL.`;
}
