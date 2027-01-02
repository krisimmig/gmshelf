import { blockedToolMessage } from './blocked-tools.js';
import { findListingWithUrl, duplicateUrlMessage } from './duplicates.js';

// Keep in sync with server/routes/apps.js, client/src/toolOptions.js, and client/src/projectStages.js.
const VALID_PRICING = ['Free', 'Freemium', 'One-Time Purchase', 'Subscription'];
const VALID_MAKERS = ['Indie', 'Small Team', 'Community', 'Studio'];
const VALID_STAGES = ['new', 'early', 'established'];
const VALID_AI_USED = ['yes', 'no'];
const MAX_CATEGORIES = 3;

const STAGE_LABELS = {
  '': 'Undetermined',
  new: 'Brand new',
  early: 'Early',
  established: 'Established',
};

const AI_LABELS = {
  '': 'Undetermined',
  yes: 'Yes (AI was used)',
  no: 'No',
};

const MAKER_LABELS = {
  Indie: 'Solo Indie',
  'Small Team': 'Small Team',
  Community: 'Community',
  Studio: 'Studio',
};

export const EDITABLE_FIELDS = [
  { key: 'name', label: 'Name', kind: 'text' },
  { key: 'url', label: 'Official URL', kind: 'url' },
  { key: 'tagline', label: 'One-line summary', kind: 'text' },
  { key: 'description', label: 'Description', kind: 'longtext' },
  { key: 'category_slugs', label: 'Categories', kind: 'list' },
  { key: 'systems', label: 'Systems', kind: 'list' },
  { key: 'pricing_model', label: 'Pricing', kind: 'text' },
  { key: 'price_note', label: 'Pricing details', kind: 'text' },
  { key: 'open_source', label: 'Open source', kind: 'text' },
  { key: 'maker_type', label: 'Maker', kind: 'text' },
  { key: 'project_stage', label: 'Project stage', kind: 'text' },
  { key: 'ai_used', label: 'Created with AI', kind: 'text' },
  { key: 'platforms', label: 'Platforms', kind: 'list' },
  { key: 'features', label: 'Main features', kind: 'features' },
];

const FIELD_BY_KEY = new Map(EDITABLE_FIELDS.map((f) => [f.key, f]));

function safeParseArray(str, fallback = []) {
  try {
    const parsed = JSON.parse(str);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function safeParseObject(str) {
  if (!str) return null;
  try {
    const parsed = JSON.parse(str);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function dedupeStrings(arr) {
  const seen = new Set();
  const out = [];
  for (const item of Array.isArray(arr) ? arr : []) {
    const val = String(item || '').trim();
    if (val && !seen.has(val)) {
      seen.add(val);
      out.push(val);
    }
  }
  return out;
}

export function extractAppEditableState(db, appRow) {
  const catRows = db.prepare(`
    SELECT c.slug
    FROM app_categories ac
    JOIN categories c ON c.id = ac.category_id
    WHERE ac.app_id = ?
    ORDER BY c.sort_order ASC, c.name ASC
  `).all(appRow.id);

  return {
    name: String(appRow.name || ''),
    url: String(appRow.url || ''),
    tagline: String(appRow.tagline || ''),
    description: String(appRow.description || ''),
    category_slugs: catRows.map((c) => c.slug),
    systems: safeParseArray(appRow.systems, ['System-Agnostic']),
    pricing_model: String(appRow.pricing_model || 'Freemium'),
    price_note: String(appRow.price_note || ''),
    open_source: Boolean(appRow.open_source),
    maker_type: appRow.maker_type === 'Open Source' ? 'Community' : String(appRow.maker_type || 'Indie'),
    project_stage: String(appRow.project_stage || ''),
    ai_used: String(appRow.ai_used || ''),
    platforms: safeParseArray(appRow.platforms, []),
    features: safeParseArray(appRow.features, []),
  };
}

export function valuesEqual(key, a, b) {
  if (key === 'open_source') {
    return Boolean(a) === Boolean(b);
  }
  if (key === 'category_slugs' || key === 'systems' || key === 'platforms') {
    const listA = dedupeStrings(a);
    const listB = dedupeStrings(b);
    if (listA.length !== listB.length) return false;
    const setB = new Set(listB);
    return listA.every((item) => setB.has(item));
  }
  if (key === 'features') {
    const listA = (Array.isArray(a) ? a : []).map((s) => String(s || '').trim()).filter(Boolean);
    const listB = (Array.isArray(b) ? b : []).map((s) => String(s || '').trim()).filter(Boolean);
    return listA.length === listB.length && listA.every((item, idx) => item === listB[idx]);
  }
  return String(a ?? '').trim() === String(b ?? '').trim();
}

export function normalizeAndValidateField(db, appId, key, rawVal) {
  switch (key) {
    case 'name': {
      const val = String(rawVal || '').trim();
      if (val.length < 2 || val.length > 80) {
        return { error: 'App name must be 2–80 characters.', status: 400 };
      }
      return { value: val };
    }
    case 'url': {
      const val = String(rawVal || '').trim();
      if (!/^https?:\/\/.+/i.test(val)) {
        return { error: 'Please provide a valid URL starting with http:// or https://.', status: 400 };
      }
      const blocked = blockedToolMessage(val);
      if (blocked) return { error: blocked, status: 422 };
      const sameUrl = findListingWithUrl(db, val, appId);
      if (sameUrl) return { error: duplicateUrlMessage(sameUrl), status: 409 };
      return { value: val };
    }
    case 'tagline': {
      const val = String(rawVal || '').trim();
      if (val.length < 8 || val.length > 140) {
        return { error: 'Tagline must be 8–140 characters.', status: 400 };
      }
      return { value: val };
    }
    case 'description': {
      const val = String(rawVal || '').trim();
      if (val.length < 20) {
        return { error: 'Please write a description of at least 20 characters.', status: 400 };
      }
      return { value: val };
    }
    case 'category_slugs': {
      const slugs = dedupeStrings(rawVal);
      if (slugs.length < 1) {
        return { error: 'Please select at least 1 category.', status: 400 };
      }
      if (slugs.length > MAX_CATEGORIES) {
        return { error: `Please select at most ${MAX_CATEGORIES} categories.`, status: 400 };
      }
      const placeholders = slugs.map(() => '?').join(',');
      const validRows = db
        .prepare(`SELECT slug FROM categories WHERE slug IN (${placeholders}) ORDER BY sort_order ASC, name ASC`)
        .all(...slugs);
      if (validRows.length !== slugs.length) {
        return { error: 'One or more selected categories are invalid.', status: 400 };
      }
      return { value: validRows.map((r) => r.slug) };
    }
    case 'systems': {
      const list = dedupeStrings(rawVal).map((s) => s.slice(0, 60)).slice(0, 8);
      if (list.length < 1) {
        return { error: 'Please select at least 1 supported system.', status: 400 };
      }
      return { value: list };
    }
    case 'platforms': {
      const list = dedupeStrings(rawVal).map((p) => p.slice(0, 40)).slice(0, 10);
      if (list.length < 1) {
        return { error: 'Please select at least 1 platform.', status: 400 };
      }
      return { value: list };
    }
    case 'pricing_model': {
      const val = String(rawVal || '').trim();
      if (!VALID_PRICING.includes(val)) {
        return { error: 'Please choose a valid pricing model.', status: 400 };
      }
      return { value: val };
    }
    case 'price_note': {
      return { value: String(rawVal || '').trim().slice(0, 80) };
    }
    case 'open_source': {
      return { value: Boolean(rawVal) };
    }
    case 'maker_type': {
      const val = String(rawVal || '').trim();
      if (!VALID_MAKERS.includes(val)) {
        return { error: 'Please choose a valid maker type.', status: 400 };
      }
      return { value: val };
    }
    case 'project_stage': {
      const val = String(rawVal ?? '').trim();
      if (val !== '' && !VALID_STAGES.includes(val)) {
        return { error: 'Please choose a valid project stage.', status: 400 };
      }
      return { value: val };
    }
    case 'ai_used': {
      const val = String(rawVal ?? '').trim();
      if (val !== '' && !VALID_AI_USED.includes(val)) {
        return { error: 'Please choose a valid AI usage option.', status: 400 };
      }
      return { value: val };
    }
    case 'features': {
      const list = (Array.isArray(rawVal) ? rawVal : [])
        .map((f) => String(f || '').trim().slice(0, 240))
        .filter(Boolean)
        .slice(0, 10);
      if (list.length < 2) {
        return { error: 'Please list at least 2 main features.', status: 400 };
      }
      return { value: list };
    }
    default:
      return { error: `Unknown field: ${key}`, status: 400 };
  }
}

// Validates only the editable fields that actually differ from the app's current state.
export function validateAndDiffProposedChanges(db, appRow, rawChanges) {
  if (!rawChanges || typeof rawChanges !== 'object' || Array.isArray(rawChanges)) {
    return { changes: {} };
  }

  const current = extractAppEditableState(db, appRow);
  const changes = {};

  for (const field of EDITABLE_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(rawChanges, field.key)) continue;
    const rawVal = rawChanges[field.key];
    if (valuesEqual(field.key, current[field.key], rawVal)) continue;

    const checked = normalizeAndValidateField(db, appRow.id, field.key, rawVal);
    if (checked.error) return checked;
    if (!valuesEqual(field.key, current[field.key], checked.value)) {
      changes[field.key] = checked.value;
    }
  }

  return { changes };
}

function formatDisplayValue(key, value, categoryNameBySlug) {
  switch (key) {
    case 'category_slugs':
      return (Array.isArray(value) ? value : []).map((slug) => categoryNameBySlug.get(slug) || slug);
    case 'systems':
    case 'platforms':
    case 'features':
      return Array.isArray(value) ? value : [];
    case 'open_source':
      return value ? 'Yes' : 'No';
    case 'project_stage':
      return STAGE_LABELS[String(value || '')] || String(value || '');
    case 'ai_used':
      return AI_LABELS[String(value || '')] || String(value || '');
    case 'maker_type':
      return MAKER_LABELS[String(value || '')] || String(value || '');
    default:
      return String(value ?? '');
  }
}

export function buildDiffEntries(beforeState, proposedChanges, categoryNameBySlug) {
  if (!proposedChanges || typeof proposedChanges !== 'object') return [];
  const entries = [];
  for (const field of EDITABLE_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(proposedChanges, field.key)) continue;
    const rawBefore = beforeState ? beforeState[field.key] : undefined;
    const rawAfter = proposedChanges[field.key];
    entries.push({
      field: field.key,
      label: field.label,
      kind: field.kind,
      before: formatDisplayValue(field.key, rawBefore, categoryNameBySlug),
      after: formatDisplayValue(field.key, rawAfter, categoryNameBySlug),
      changed: !valuesEqual(field.key, rawBefore, rawAfter),
    });
  }
  return entries;
}

export function pickPreviousValues(currentState, proposedChanges) {
  const previous = {};
  for (const key of Object.keys(proposedChanges || {})) {
    if (FIELD_BY_KEY.has(key)) {
      previous[key] = currentState[key];
    }
  }
  return previous;
}

// Re-validates and applies proposed_changes to the live listing atomically with marking the suggestion accepted.
export function applySuggestionChanges(db, suggestion, appRow) {
  const proposed = safeParseObject(suggestion.proposed_changes);
  if (!proposed || Object.keys(proposed).length === 0) {
    return { error: 'This suggestion has no structured changes to apply.', status: 400 };
  }

  const currentState = extractAppEditableState(db, appRow);
  const validated = {};

  for (const field of EDITABLE_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(proposed, field.key)) continue;
    const checked = normalizeAndValidateField(db, appRow.id, field.key, proposed[field.key]);
    if (checked.error) return checked;
    validated[field.key] = checked.value;
  }

  const appliedFields = Object.keys(validated);
  if (appliedFields.length === 0) {
    return { error: 'This suggestion has no valid changes to apply.', status: 400 };
  }

  const previous = pickPreviousValues(currentState, validated);

  // Resolve category ids upfront if categories are being updated.
  let catRows = null;
  if (Object.prototype.hasOwnProperty.call(validated, 'category_slugs')) {
    const placeholders = validated.category_slugs.map(() => '?').join(',');
    catRows = db
      .prepare(`SELECT id FROM categories WHERE slug IN (${placeholders})`)
      .all(...validated.category_slugs);
    if (catRows.length !== validated.category_slugs.length) {
      return { error: 'One or more suggested categories no longer exist.', status: 400 };
    }
  }

  const setClauses = [];
  const params = [];

  const columnMap = {
    name: (v) => v,
    url: (v) => v,
    tagline: (v) => v,
    description: (v) => v,
    pricing_model: (v) => v,
    price_note: (v) => v,
    open_source: (v) => (v ? 1 : 0),
    maker_type: (v) => v,
    project_stage: (v) => v,
    ai_used: (v) => v,
    systems: (v) => JSON.stringify(v),
    platforms: (v) => JSON.stringify(v),
    features: (v) => JSON.stringify(v),
  };

  for (const [key, transform] of Object.entries(columnMap)) {
    if (Object.prototype.hasOwnProperty.call(validated, key)) {
      setClauses.push(`${key} = ?`);
      params.push(transform(validated[key]));
    }
  }

  // If the description changed from website metadata, it's no longer verbatim from the website.
  if (
    Object.prototype.hasOwnProperty.call(validated, 'description') &&
    appRow.description_source === 'website' &&
    !valuesEqual('description', currentState.description, validated.description)
  ) {
    setClauses.push(`description_source = 'directory'`);
  }

  db.transaction(() => {
    setClauses.push(`updated_at = datetime('now')`);
    db.prepare(`UPDATE apps SET ${setClauses.join(', ')} WHERE id = ?`).run(...params, appRow.id);

    if (catRows) {
      db.prepare('DELETE FROM app_categories WHERE app_id = ?').run(appRow.id);
      const insertCat = db.prepare('INSERT OR IGNORE INTO app_categories (app_id, category_id) VALUES (?, ?)');
      for (const c of catRows) {
        insertCat.run(appRow.id, c.id);
      }
    }

    db.prepare(`
      UPDATE edit_suggestions
      SET status = 'accepted',
          previous_values = ?,
          reviewed_at = datetime('now')
      WHERE id = ? AND status = 'open'
    `).run(JSON.stringify(previous), suggestion.id);
  })();

  return { ok: true, applied_fields: appliedFields };
}
