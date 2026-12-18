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
 * Whether /contact shows the message form (and the map's postbox shows "Write a message").
 * Needs the Cloudflare side in place: the Turnstile widget below, brassil.net onboarded for
 * Email Sending, CONTACT_EMAIL a verified destination address, and the three secrets in Pages.
 * Set to false to fall back to email and links only.
 */
export const CONTACT_FORM_OPEN = true;

/** Listed on /contact and on the map's postbox card, in this order. */
export const CONTACT_LINKS: Array<{ label: string; url: string; display: string }> = [
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/brassil', display: 'linkedin.com/in/brassil' },
  { label: 'GitHub', url: 'https://github.com/mrbirl', display: 'github.com/mrbirl' },
];

/**
 * Cloudflare Turnstile site key for the contact form. Public, safe to commit.
 * Widget "brassil.net contact form" (Managed) in Cloudflare dashboard → Turnstile, allowed on
 * brassil.net, brassil-net.pages.dev (and its preview subdomains) and localhost. Its secret is
 * TURNSTILE_SECRET_KEY in Pages. For local testing with Cloudflare's test keys, see .dev.vars.example.
 */
export const TURNSTILE_SITE_KEY = '0x4AAAAAAG18Gy1AxF8UH2Uo';
