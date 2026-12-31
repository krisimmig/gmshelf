import { PLATFORMS, PRICING_MODELS } from './toolOptions.js';
import { PROJECT_STAGES } from './projectStages.js';

export const DEFAULT_SORT = 'most_upvoted';
export const VALID_SORTS = ['most_upvoted', 'newest', 'name_asc'];
export const VALID_STAGES = [...PROJECT_STAGES.map((s) => s.value), 'undetermined'];

export const FILTER_PARAM_KEYS = new Set([
  'q',
  'category',
  'categories',
  'system',
  'systems',
  'platform',
  'platforms',
  'pricing',
  'stage',
  'stages',
  'verified',
  'open_source',
  'openSource',
  'hide_ai',
  'hideAi',
  'include_agnostic',
  'includeAgnostic',
  'sort',
]);

export function defaultFilters() {
  return {
    search: '',
    categories: [],
    systems: [],
    platforms: [],
    pricing: [],
    stages: [],
    verifiedOnly: false,
    openSourceOnly: false,
    hideAi: false,
    includeAgnostic: true,
    sort: DEFAULT_SORT,
  };
}

export function hasSpecificSystem(systems) {
  return Array.isArray(systems) && systems.some((s) => s !== 'System-Agnostic' && s !== 'Multi-System');
}

function encodeValue(value) {
  return new URLSearchParams([['_', String(value)]]).toString().slice(2);
}

function parseList(params, keys) {
  const keySet = new Set(keys);
  const seen = new Set();
  const result = [];
  for (const [key, raw] of params.entries()) {
    if (!keySet.has(key)) continue;
    for (const part of String(raw).split(',')) {
      const clean = part.trim();
      if (!clean || clean.toLowerCase() === 'all' || seen.has(clean)) continue;
      seen.add(clean);
      result.push(clean);
    }
  }
  return result;
}

function canonicalizeList(items, allowed) {
  const lookup = new Map(allowed.map((val) => [val.toLowerCase(), val]));
  const seen = new Set();
  const result = [];
  for (const item of items) {
    const match = lookup.get(item.toLowerCase());
    if (!match || seen.has(match)) continue;
    seen.add(match);
    result.push(match);
  }
  return result;
}

function parseBoolTrue(params, keys) {
  for (const key of keys) {
    const val = params.get(key);
    if (val !== null) {
      return ['1', 'true', 'yes'].includes(val.trim().toLowerCase());
    }
  }
  return false;
}

function parseBoolDefaultTrue(params, keys) {
  for (const key of keys) {
    const val = params.get(key);
    if (val !== null) {
      return !['0', 'false', 'no'].includes(val.trim().toLowerCase());
    }
  }
  return true;
}

export function parseFiltersFromSearch(search = '') {
  const params = new URLSearchParams(search);
  const rawSort = String(params.get('sort') || '').trim();

  const rawCategories = parseList(params, ['category', 'categories']);
  const categories = [...new Set(rawCategories.map((slug) => slug.toLowerCase()))];

  return {
    search: String(params.get('q') || '').trim(),
    categories,
    systems: parseList(params, ['system', 'systems']),
    platforms: canonicalizeList(parseList(params, ['platform', 'platforms']), PLATFORMS),
    pricing: canonicalizeList(parseList(params, ['pricing']), PRICING_MODELS),
    stages: canonicalizeList(parseList(params, ['stage', 'stages']), VALID_STAGES),
    verifiedOnly: parseBoolTrue(params, ['verified']),
    openSourceOnly: parseBoolTrue(params, ['open_source', 'openSource']),
    hideAi: parseBoolTrue(params, ['hide_ai', 'hideAi']),
    includeAgnostic: parseBoolDefaultTrue(params, ['include_agnostic', 'includeAgnostic']),
    sort: VALID_SORTS.includes(rawSort) ? rawSort : DEFAULT_SORT,
  };
}

export function buildFilterSearch(filters, existingSearch = '') {
  const parts = [];

  const q = String(filters.search || '').trim();
  if (q) parts.push(`q=${encodeValue(q)}`);

  if (filters.categories?.length) {
    parts.push(`category=${filters.categories.map(encodeValue).join(',')}`);
  }
  if (filters.systems?.length) {
    parts.push(`system=${filters.systems.map(encodeValue).join(',')}`);
  }
  if (filters.platforms?.length) {
    parts.push(`platform=${filters.platforms.map(encodeValue).join(',')}`);
  }
  if (filters.pricing?.length) {
    parts.push(`pricing=${filters.pricing.map(encodeValue).join(',')}`);
  }
  if (filters.stages?.length) {
    parts.push(`stage=${filters.stages.map(encodeValue).join(',')}`);
  }
  if (filters.verifiedOnly) {
    parts.push('verified=1');
  }
  if (filters.openSourceOnly) {
    parts.push('open_source=1');
  }
  if (filters.hideAi) {
    parts.push('hide_ai=1');
  }
  if (filters.includeAgnostic === false && hasSpecificSystem(filters.systems)) {
    parts.push('include_agnostic=0');
  }
  if (filters.sort && filters.sort !== DEFAULT_SORT && VALID_SORTS.includes(filters.sort)) {
    parts.push(`sort=${encodeValue(filters.sort)}`);
  }

  if (existingSearch) {
    const existing = new URLSearchParams(existingSearch);
    for (const [key, value] of existing.entries()) {
      if (!FILTER_PARAM_KEYS.has(key)) {
        parts.push(`${encodeValue(key)}=${encodeValue(value)}`);
      }
    }
  }

  return parts.length ? `?${parts.join('&')}` : '';
}

export function reconcileSystemNames(selectedSystems, availableSystems) {
  if (!selectedSystems.length || !availableSystems.length) return selectedSystems;
  const lookup = new Map(availableSystems.map((s) => [s.name.toLowerCase(), s.name]));
  const seen = new Set();
  const next = [];
  for (const name of selectedSystems) {
    const resolved = lookup.get(name.toLowerCase()) || name;
    if (seen.has(resolved)) continue;
    seen.add(resolved);
    next.push(resolved);
  }
  return next;
}
