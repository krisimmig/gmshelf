// Shared option lists for pricing models and AI usage.
// Keep in sync with validPricing and VALID_AI_USED in server/routes/apps.js.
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

export const AI_USAGE_OPTIONS = [
  { value: 'yes', label: 'AI was used', detailLabel: 'Yes (AI was used)' },
  { value: 'no', label: 'No AI used', detailLabel: 'No' },
];

export function aiUsageInfo(value) {
  return AI_USAGE_OPTIONS.find((opt) => opt.value === value) || null;
}
