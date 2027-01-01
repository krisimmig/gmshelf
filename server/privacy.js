// Text of /privacy: legal notice (Impressum), privacy policy and terms of use on one page.
// The client shows it through GET /api/privacy; the server also puts it in the page's
// <noscript> so crawlers and Google's sign-in review can read it without JavaScript.
//
// Keep it true: update it whenever the site stores something new, sets another cookie,
// or sends visitor data to another service.

const LAST_UPDATED = '1 January 2027';
const CONTACT = '<a href="mailto:kris@gmshelf.com">kris@gmshelf.com</a>';

export function renderPrivacyBody() {
  return `
<h1>Impressum &amp; Privacy</h1>
<p class="text-page-sub">Last updated ${LAST_UPDATED}.</p>

<h2 id="impressum">Impressum</h2>
<p>
  Kris Immig<br>
  ${CONTACT}
</p>

<h2 id="privacy">Privacy</h2>
<p>GMShelf has no ads, analytics or tracking, and your data is never sold. You can browse without an account.</p>
<ul>
  <li><strong>Accounts:</strong> your username, email address and a hashed password. If you sign in with Google, GMShelf gets your Google account ID, name and email address. They are only used for your account, never for ads or AI training, and are deleted with it.</li>
  <li><strong>Posts:</strong> comments and approved tools are public. Claims and suggestions, including your contact details, are only visible to admins.</li>
  <li><strong>Upvotes:</strong> a hashed IP address and a random browser ID, to stop repeat votes.</li>
  <li><strong>Cookies:</strong> only to keep you signed in (30 days), remember your votes (1 year) and block bots. Your color theme is saved in your browser.</li>
  <li><strong>Services:</strong> all visits go through <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener">Cloudflare</a> (USA, EU–US Data Privacy Framework), which processes your IP address to deliver and protect the site. Server logs can also contain it. Email is handled by <a href="https://migadu.com/privacy/" target="_blank" rel="noopener">Migadu</a>, and Google sign-in by <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google</a>.</li>
</ul>
<p>Accounts and posts are processed to provide the service (Art. 6(1)(b) GDPR), everything else to keep the site fair and secure (Art. 6(1)(f) GDPR). Data is kept until you delete it, ask me to, or it's no longer needed.</p>
<p>You can ask for a copy of your data, have it corrected, restricted or deleted, or object to its use: ${CONTACT}. You can also complain to a data protection authority.</p>

<h2 id="terms">Terms</h2>
<p>GMShelf is free, and listings can contain mistakes. Only post what you have the right to share, nothing illegal or spam, and don't manipulate votes. I can remove content and accounts that break these rules. To report something or have a listing changed, email ${CONTACT}.</p>
`.trim();
}
