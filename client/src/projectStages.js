// Creator-declared maturity of a listed tool. Keep in sync with VALID_STAGES in server/routes/apps.js.
export const PROJECT_STAGES = [
  { value: 'new', label: 'Brand new', hint: 'first version, just launched' },
  { value: 'early', label: 'Early', hint: 'in active development, may change a lot' },
  { value: 'established', label: 'Established', hint: 'stable, with regular users' },
  { value: 'mature', label: 'Mature', hint: 'feature-complete, large user base' },
];

// Shown for listings without a stage (older listings the creator hasn't updated yet).
export const UNDETERMINED_LABEL = 'Undetermined';

export function stageInfo(value) {
  return PROJECT_STAGES.find((s) => s.value === value) || null;
}
