// Site-wide constants.

export const SITE_NAME = 'brassil.net';
export const CONTACT_EMAIL = 'cian@brassil.net';

/** Listed on /contact under the email address, in this order. */
export const CONTACT_LINKS: Array<{ label: string; url: string; display: string }> = [
  // TODO: Cian to add his LinkedIn URL, e.g.
  // { label: 'LinkedIn', url: 'https://www.linkedin.com/in/<handle>/', display: 'linkedin.com/in/<handle>' },
  { label: 'GitHub', url: 'https://github.com/mrbirl', display: 'github.com/mrbirl' },
];

/**
 * Cloudflare Turnstile site key for the contact form. Public, safe to commit.
 * TODO: replace with the real site key from Cloudflare dashboard → Turnstile.
 * The value below is Cloudflare's always-pass *test* key, which only works with
 * the matching test secret (see .dev.vars.example).
 */
export const TURNSTILE_SITE_KEY = '1x00000000000000000000AA';
