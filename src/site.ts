// Site-wide constants.

export const SITE_NAME = 'brassil.net';
export const CONTACT_EMAIL = 'cian@brassil.net';

/**
 * Whether the apps shed is open. While false: the workshop on the map says "Opening soon"
 * instead of "Go inside", /apps shows a closed sign (noindex), and Apps is left out of the
 * site nav and sitemap. Set to true once there is an app worth showing.
 */
export const APPS_OPEN = false;

/**
 * Whether /contact shows the message form. Off until the Cloudflare setup is done (see TODO.md →
 * Contact page): real TURNSTILE_SITE_KEY below, Email Sending onboarded, and the three secrets set
 * in Pages. Until then the page and the map's postbox show email and links only.
 */
export const CONTACT_FORM_OPEN = false;

/** Listed on /contact and on the map's postbox card, in this order. */
export const CONTACT_LINKS: Array<{ label: string; url: string; display: string }> = [
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/brassil', display: 'linkedin.com/in/brassil' },
  { label: 'GitHub', url: 'https://github.com/mrbirl', display: 'github.com/mrbirl' },
];

/**
 * Cloudflare Turnstile site key for the contact form. Public, safe to commit.
 * TODO: replace with the real site key from Cloudflare dashboard → Turnstile.
 * The value below is Cloudflare's always-pass *test* key, which only works with
 * the matching test secret (see .dev.vars.example).
 */
export const TURNSTILE_SITE_KEY = '1x00000000000000000000AA';
