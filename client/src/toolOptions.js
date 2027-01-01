// Shared option lists for pricing models, platforms, systems, maker types, and AI usage.
// Keep in sync with server/routes/apps.js, server/routes/categories.js, and server/suggestions.js.
export const PRICING_MODELS = [
  'Free',
  'Freemium',
  'One-Time Purchase',
  'Subscription',
];

export const PLATFORMS = [
  'Web',
  'Desktop',
  'iOS',
  'Android',
  'macOS',
  'Browser Extension',
  'Discord',
];

export const ALL_SYSTEMS = [
  'System-Agnostic',
  'Multi-System',
  'D&D 5e',
  'D&D 2024',
  'Pathfinder 2e',
  'Pathfinder 1e',
  'Call of Cthulhu',
  'Daggerheart',
  'Shadowdark / OSR',
  'OSRIC (AD&D)',
  'Lancer',
  'Starfinder',
  'Traveller',
  'Twilight: 2000',
];

export const MAKER_TYPES = [
  { value: 'Indie', label: 'Solo Indie' },
  { value: 'Small Team', label: 'Small Team' },
  { value: 'Community', label: 'Community' },
  { value: 'Studio', label: 'Studio' },
];

export const AI_USAGE_OPTIONS = [
  { value: 'yes', label: 'AI was used', detailLabel: 'Yes (AI was used)' },
  { value: 'no', label: 'No AI used', detailLabel: 'No' },
];

export function aiUsageInfo(value) {
  return AI_USAGE_OPTIONS.find((opt) => opt.value === value) || null;
}
