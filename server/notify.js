// Optional admin alerts via a Telegram bot. Disabled unless both
// TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set. Alerts are one-way and
// fire-and-forget: a Telegram outage or bad token never breaks a request.

const TELEGRAM_API = 'https://api.telegram.org';
const SEND_TIMEOUT_MS = 8000;

// Some alert sources (edit suggestions) accept anonymous visitors, so cap the
// number of messages to keep a flood of requests from spamming the admin chat.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 20;
let sentAt = [];
let suppressed = 0;

function config() {
  const token = String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(process.env.TELEGRAM_CHAT_ID || '').trim();
  return token && chatId ? { token, chatId } : null;
}

export function telegramEnabled() {
  return config() !== null;
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function truncate(value, max) {
  const text = String(value ?? '').trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

// Link to the moderation queue, only when a trusted public URL is configured
// (never derived from the request Host header).
export function queueUrl() {
  const base = String(process.env.GMSHELF_PUBLIC_URL || '').trim().replace(/\/+$/, '');
  return /^https?:\/\//i.test(base) ? `${base}/?queue=1` : '';
}

function takeSlot() {
  const now = Date.now();
  sentAt = sentAt.filter((t) => now - t < WINDOW_MS);
  if (sentAt.length >= MAX_PER_WINDOW) {
    suppressed += 1;
    return null;
  }
  sentAt.push(now);
  const skipped = suppressed;
  suppressed = 0;
  return { skipped };
}

// html: message body using Telegram's HTML subset; escape user input with escapeHtml().
export function notifyAdmins(html) {
  const cfg = config();
  if (!cfg) return;

  const slot = takeSlot();
  if (!slot) {
    console.warn('[telegram] alert rate limit reached; message skipped');
    return;
  }

  let text = html;
  if (slot.skipped > 0) {
    text += `\n\n<i>(${slot.skipped} earlier alert(s) skipped by the rate limit; check the queue.)</i>`;
  }

  sendMessage(cfg, text).catch((err) => {
    // Never log the request URL: it contains the bot token.
    const reason = err?.name === 'TimeoutError' ? 'timeout' : err?.cause?.code || err?.message || 'unknown error';
    console.warn(`[telegram] alert not sent: ${reason}`);
  });
}

async function sendMessage({ token, chatId }, text) {
  const res = await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: truncate(text, 4000),
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    console.warn(`[telegram] alert not sent: HTTP ${res.status} ${body.description || ''}`.trim());
  }
}

const SUGGESTION_LABELS = {
  update: 'Edit suggestion',
  broken_link: 'Broken link report',
  removal: 'Removal request',
};

export function notifyClaimRequest({ app, user, contact, note }) {
  const lines = [
    '<b>GMShelf: new claim request</b>',
    `<b>${escapeHtml(app.name)}</b> (${escapeHtml(app.url)})`,
    `Account: ${escapeHtml(user.username)}`,
    `Contact given: ${escapeHtml(truncate(contact, 240))}`,
  ];
  if (note) lines.push(`Note: ${escapeHtml(truncate(note, 300))}`);
  lines.push('', 'Check the contact against the official one on the tool’s site before sending a claim link.');
  const link = queueUrl();
  if (link) lines.push(`Queue: ${escapeHtml(link)}`);
  notifyAdmins(lines.join('\n'));
}

export function notifySuggestion({ app, kind, user, contactEmail, message }) {
  const lines = [
    `<b>GMShelf: ${escapeHtml(SUGGESTION_LABELS[kind] || 'Suggestion')}</b>`,
    `<b>${escapeHtml(app.name)}</b>`,
    `From: ${user ? escapeHtml(user.username) : 'anonymous visitor'}${contactEmail ? ` (${escapeHtml(contactEmail)})` : ''}`,
    `Message: ${escapeHtml(truncate(message, 500))}`,
  ];
  const link = queueUrl();
  if (link) lines.push('', `Queue: ${escapeHtml(link)}`);
  notifyAdmins(lines.join('\n'));
}

// resubmitted: the submitter edited a rejected listing, which sends it back to the queue.
export function notifySubmission({ app, user, similar = [], resubmitted = false }) {
  const lines = [
    `<b>GMShelf: ${resubmitted ? 'tool resubmitted for review' : 'new tool submitted'}</b>`,
    `<b>${escapeHtml(app.name)}</b> (${escapeHtml(app.url)})`,
    escapeHtml(truncate(app.tagline, 200)),
    `Account: ${escapeHtml(user.username)}`,
  ];
  if (similar.length) {
    lines.push(`Same name already listed: ${similar.map((s) => escapeHtml(s.name)).join(', ')}`);
  }
  const link = queueUrl();
  if (link) lines.push('', `Queue: ${escapeHtml(link)}`);
  notifyAdmins(lines.join('\n'));
}
