import { findListingsWithName } from './duplicates.js';
import { buildDiffEntries, extractAppEditableState, safeParseObject } from './suggestions.js';

// Everything an admin needs to decide on a tool's details page: the submission itself while it
// is waiting, creator claims, and suggested edits. Contains email addresses, so admins only.
export function getReviewInfo(db, appRow) {
  return {
    submission: appRow.review_status === 'pending' ? submissionInfo(db, appRow) : null,
    claims: claimsFor(db, appRow.id),
    suggestions: suggestionsFor(db, appRow),
  };
}

function submissionInfo(db, appRow) {
  const submitter = db.prepare('SELECT email FROM users WHERE id = ?').get(appRow.submitted_by);
  const post = db.prepare('SELECT source_url FROM ingested_posts WHERE app_id = ? LIMIT 1').get(appRow.id);
  return {
    submitter_email: submitter?.email || '',
    source_url: post?.source_url || '',
    same_name: findListingsWithName(db, appRow.name, appRow.id).map((r) => ({
      slug: r.slug,
      name: r.name,
      url: r.url,
      review_status: r.review_status,
    })),
  };
}

function claimsFor(db, appId) {
  return db.prepare(`
    SELECT cr.id, cr.proof_url, cr.note, cr.status, u.username, u.email
    FROM claim_requests cr
    JOIN users u ON u.id = cr.user_id
    WHERE cr.app_id = ?
    ORDER BY cr.created_at DESC
    LIMIT 50
  `).all(appId);
}

function suggestionsFor(db, appRow) {
  const rows = db.prepare(`
    SELECT es.id, es.kind, es.contact_email, es.message, es.proposed_changes, es.previous_values,
           es.status, u.username AS submitter_name
    FROM edit_suggestions es
    LEFT JOIN users u ON u.id = es.user_id
    WHERE es.app_id = ?
    ORDER BY CASE WHEN es.status = 'open' THEN 0 ELSE 1 END, es.created_at DESC
    LIMIT 50
  `).all(appRow.id);
  if (!rows.length) return [];

  const current = extractAppEditableState(db, appRow);
  const categoryNameBySlug = new Map(
    db.prepare('SELECT slug, name FROM categories').all().map((c) => [c.slug, c.name])
  );

  return rows.map(({ proposed_changes, previous_values, ...s }) => {
    // Open suggestions are compared with the listing as it is now, handled ones with the
    // values from when they were decided.
    const before = s.status === 'open' ? current : safeParseObject(previous_values);
    const changes = buildDiffEntries(before, safeParseObject(proposed_changes), categoryNameBySlug);
    return {
      ...s,
      changes,
      has_pending_changes: s.status === 'open' && changes.some((c) => c.changed),
    };
  });
}
