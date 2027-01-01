// Websites that can't be listed. Each entry also covers its subdomains and every path. The reason
// is shown to the submitter, so keep it short and factual.
const BLOCKED_TOOLS = [
  {
    host: '5e.tools',
    reason: 'Wizards of the Coast has stated that it copies D&D books without permission.',
  },
];

// Message for the submitter if this URL is blocked, otherwise null.
export function blockedToolMessage(rawUrl) {
  let host;
  try {
    host = new URL(String(rawUrl || '').trim()).hostname.toLowerCase().replace(/\.$/, '');
  } catch {
    return null;
  }
  const blocked = BLOCKED_TOOLS.find((b) => host === b.host || host.endsWith(`.${b.host}`));
  return blocked ? `${blocked.host} can't be listed on GMShelf. ${blocked.reason}` : null;
}
