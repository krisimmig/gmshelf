// Optional admin alerts via a Telegram bot. Disabled unless both
// TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set. Alerts are one-way and
// fire-and-forget: a Telegram outage or bad token never breaks a request.
//
// Alerts only say what kind of item arrived and link to the Queue. Never add names,
// email addresses or anything a visitor typed: /privacy lists every service that gets
// visitor data, and Telegram isn't one of them (see server/privacy.js).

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

function notifyAdmins(message) {
  const cfg = config();
  if (!cfg) return;

  const slot = takeSlot();
  if (!slot) {
    console.warn('[telegram] alert rate limit reached; message skipped');
    return;
  }

  let text = message;
  if (slot.skipped > 0) {
    text += `\n\n(${slot.skipped} earlier alert(s) skipped by the rate limit; check the queue.)`;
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
      text,
      disable_web_page_preview: true,
    }),
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    console.warn(`[telegram] alert not sent: HTTP ${res.status} ${body.description || ''}`.trim());
  }
}

const QUEUE_LABELS = {
  submission: 'new tool submitted',
  resubmission: 'tool resubmitted for review',
  claim: 'new claim request',
  update: 'new edit suggestion',
  broken_link: 'new broken link report',
  removal: 'new removal request',
};

export function notifyQueue(kind) {
  const link = queueUrl();
  notifyAdmins(`GMShelf: ${QUEUE_LABELS[kind] || 'new item in the Queue'}${link ? `\n${link}` : ''}`);
}
