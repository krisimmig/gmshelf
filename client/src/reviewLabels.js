// Wording for items in the Queue and in the review panel on the details page.
const STATUS_LABELS = {
  pending: 'waiting',
  open: 'waiting',
  approved: 'approved',
  accepted: 'approved',
  resolved: 'resolved',
  rejected: 'declined',
};

const SUGGESTION_LABELS = {
  update: 'Suggested edit',
  broken_link: 'Broken link',
  removal: 'Removal request',
};

export const statusLabel = (status) => STATUS_LABELS[status] || status;
export const suggestionLabel = (kind) => SUGGESTION_LABELS[kind] || kind;
export const isWaiting = (item) => item.status === 'pending' || item.status === 'open';
