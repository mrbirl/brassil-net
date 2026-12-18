# brassil.net

Personal hub site for Cian Brassil — photography, apps, CV, and links to past projects. The homepage is a 3D model of the west of Ireland you cross by motorbike to reach the photos (see `DESIGN.md`). Hobbyist scale; simplicity and low cost matter more than scalability.

## Purpose

- Replace an existing Shopify-hosted photography site (~€300/year) with a self-built static site costing near zero.
- Serve as a hub landing page linking to photography, vibe-coded apps, CV, and previous startup sites.
- Photography is the primary content; everything else is secondary.
- Photos are view-only. No print sales planned in the medium term; the site is not a shop.

## Tech stack

- **Framework:** Astro with Tailwind CSS
- **Content:** Astro content collections for photos (Markdown/MDX frontmatter + image assets)
- **Images:** Astro's built-in image optimisation (`astro:assets`)
- **3D map (homepage only):** Three.js, pinned to `0.160.x` (the scene patches Three's shader chunks by name, so upgrades need checking). Plain JS modules in `src/scripts/land/`, no framework
- **Hosting:** Cloudflare Pages (free tier)
- **Forms / server logic:** Cloudflare Pages Functions (TypeScript)
- **Email sending:** Cloudflare Email Service, REST API (free for sends to verified destination addresses, i.e. Cian's own inbox)
- **Spam protection:** Cloudflare Turnstile
- **DNS:** Cloudflare
- **Domain registration:** Cloudflare Registrar (moved off AWS Route 53, Dec 2026)
- **Package manager:** pnpm

Do not introduce React/Next/Vercel/Netlify/Supabase/Firebase unless explicitly asked. Do not add analytics beyond Cloudflare Web Analytics (free, privacy-preserving, no cookie banner needed).

## Repo structure

```
/
├── src/
│   ├── pages/              # Route-per-file: index, photos/, cv, apps, etc.
│   ├── layouts/            # Shared page layouts
│   ├── components/         # Reusable Astro components (SiteHead: shared <head>)
│   ├── data/places.ts      # Places on the map, plus the map's roads/sea crossings
│   ├── lib/photos.ts       # Photos grouped by place, in road order
│   ├── scripts/land/       # The 3D map: app.js (UI, riding, camera), land.js (terrain), models.js, kit.js, assets/
│   ├── content/
│   │   ├── photos/         # One .md file per photo + image in same dir
│   │   └── apps/           # One .md file per deployed app (for the /apps index)
│   ├── content.config.ts   # Content collection schemas (Zod) — Astro 6 path
│   └── styles/             # global.css (Tailwind + interior pages), fonts.css (fonts + colour vars)
├── public/                 # Static assets served as-is (fonts/ is here)
├── functions/              # Cloudflare Pages Functions (API routes)
│   └── api/
│       └── request-print.ts  # Handles print-request form POSTs
├── astro.config.mjs
├── tailwind.config.mjs
├── wrangler.toml           # Cloudflare Pages config
└── package.json
```

## Content model

### Photos (`src/content/photos/*.md`)

Each photo has a frontmatter file co-located with its source image. Schema (in `src/content.config.ts`):

- `title: string`
- `slug: string` (URL-friendly)
- `description: string` (short, for card + meta tags)
- `longDescription?: string` (optional, for detail page)
- `image: image()` (Astro image reference, optimised at build)
- `location?: string`
- `dateTaken?: Date`
- `featured?: boolean` (surfaces on homepage)
- `printOptions: Array<{ size: string; paper: string; priceEUR: number }>`
- `available: boolean` (hide sold-out or withdrawn items without deleting)
- `tags?: string[]`
- `place?: string` — id from `src/data/places.ts`. Puts the photo on the map at that place. Without it the photo appears on `/photos` only, under "Elsewhere"
- `order?: number` — position along the road; orders the map's strip and `/photos`
- `heroCandidate?: boolean` (default `false`) — the first one is the homepage's social-share image
- `showCoordinates?: boolean` (default `true`) — when `false`, suppresses coordinate display on the photo detail page

Adding a photo = drop image file + create .md frontmatter in same folder, with `place:` and `order:`. No code changes. A new *place* is one entry in `src/data/places.ts` (the bike can only reach spots near the road network in `src/scripts/land/assets/land.json`, so check it on the map).

### Apps (`src/content/apps/*.md`)

Each deployed app has a frontmatter file here so the `/apps` index renders automatically. Schema:

- `name: string`
- `slug: string` (matches the subdomain, e.g. `expenses`)
- `url: string` (e.g. `https://expenses.brassil.net`)
- `description: string` (one-liner)
- `status: 'live' | 'wip' | 'archived'`
- `launchedAt?: Date`

Adding a new app = create one .md file here. No code changes.

## Sections / routes

- `/` — the map. Tabs: Photos (ride to a place), Apps (ride to the workshop, "Go inside" → `/apps`), Contact (ride to the postbox: email, links, "Write a message" → `/contact`). Addresses: `/#<photo-slug>`, `/#apps`, `/#contact` open parked there; riding to a new place adds a history entry, so Back works. The strip, contact sheet and viewer are built in HTML at build time, so they exist without WebGL; without JavaScript the page shows plain links
- `/photos` — all photos, grouped by place under road signs
- `/photos/[slug]` — single photo, sign, title, description, prev/next, "See it on the map" (view-only)
- `/apps` — index of apps from `src/content/apps/` (the workshop interior). Both it and the workshop are placeholders, free to be redesigned completely. **Currently closed:** `APPS_OPEN = false` in `src/site.ts` shows an "Opening soon" sign instead, makes the workshop's button say "Opening soon", marks `/apps` noindex and leaves it out of the nav and sitemap
- `/contact` — photo, short line, links (email, GitHub, LinkedIn) and a contact form (`functions/api/contact.ts`), live since 2026-12-18. `CONTACT_FORM_OPEN` in `src/site.ts` switches the form (and the postbox's "Write a message") off again if needed. `/about` redirects here
- `/404` — not-found page

**Hidden until ready — planned to come back:**
- `/cv` — CV page with PDF download

Its stub was deleted for launch 1 (recover with `git show 68c9fa5:src/pages/cv.astro`). To bring it back: recreate the page, add it to the nav in `src/layouts/BaseLayout.astro`, decide where it lives on the map (a third spot in `SPOTS` in `src/data/places.ts` plus a model in `models.js`, or just a link in the header), add it to `src/pages/sitemap.xml.ts`, and remove its redirect from `public/_redirects`. Tracked in `TODO.md`.

## Print-ordering flow (shelved)

**Current:** photos are view-only. No prices, no "request a print" link, no form. `printOptions` / `priceEUR` stay in the frontmatter (imported from Shopify) but are not displayed. Do not add print-sales UI unless Cian asks.

**If print sales come back, the intended v1 manual flow is:**

1. User fills request form on a photo page (name, email, size/paper choice, shipping address, notes).
2. Form POSTs to `/functions/api/request-print.ts`.
3. Function validates input, checks Turnstile token, sends email to Cian via Cloudflare Email Service with order details (same pattern as `functions/api/contact.ts`). Note: sending to a *customer* would need the Workers Paid plan; sending to Cian is free.
4. Cian replies manually with a Revolut or Stripe payment link.
5. On payment, Cian places the drop-ship order manually in theprintspace's creativehub dashboard.

**Important:** No Stripe/payment integration in v1. No database. The email *is* the record. Do not build payment automation, inventory tracking, or order management unless explicitly asked — these are deliberate non-goals for v1.

theprintspace offers a REST API (creativehub) for future automation, but defer that decision.

## Apps — subdomain structure

Apps live at **flat subdomains** of the root domain, not under a nested `.apps.` subdomain:

- `expenses.brassil.net`
- `weather.brassil.net`
- etc.

Each app lives in a **separate repo**, deployed as its own Cloudflare Pages project, with its subdomain added as a custom domain in the Pages project settings. Cloudflare handles the CNAME automatically.

The `/apps` route on this main site acts as the human-facing directory — it reads from the `src/content/apps/` collection and renders a simple index. When a new app ships, add one .md file to `src/content/apps/` here and it appears on the index.

Apps needing backends use Cloudflare Workers + D1 (SQL) or KV (key-value); apps needing file storage use R2. Everything free-tier.

## Design principles

Full design system is in `DESIGN.md` — read that alongside this file for any visual work.

- **Aesthetic:** a tilt-shift model of the west of Ireland on the homepage; a dark photo-viewer room with Irish road-sign type everywhere else. See `DESIGN.md`.
- **Typography:** Big Shoulders Display (`Shoulders`, `font-display`) for names, titles and signs; Hanken Grotesk (`Hanken`, `font-sans`) for everything else. Self-hosted in `public/fonts/`.
- **Colour:** interior pages are `night` `#12161a` with `chalk` text; signs are `sign` `#fbfaf5` with `ink` `#14171a`. `signal` red `#c8202c` only for "go somewhere" actions.
- **Tailwind tokens:** `night`, `night-2`, `chalk`, `muted`, `rim`, `sign`, `ink`, `signal`, `dusk`; `font-display`, `font-sans`. Components `.sign`, `.sign-ga/en/km`, `.display` in `global.css`.
- Photography-first: never crop a photo on its own page or in the viewer; no store-like framing.
- Mobile-first responsive; 44px tap targets.
- No tracking, no cookie banners, no consent pop-ups.
- Performance: interior pages should keep green Core Web Vitals. The map is heavier by design (about 150 kB gzipped script plus a 420 kB terrain image); keep it from growing, keep the idle frame-rate throttle in `app.js` (8 s of no movement → ~10 fps), and keep the photo strip/contact sheet/viewer as build-time HTML.

## Development workflow

Site-wide constants live in `src/site.ts`: contact email and links, `APPS_OPEN`, `CONTACT_FORM_OPEN`, the Turnstile site key.

- **Install:** `pnpm install`
- **Dev server:** `pnpm dev` (runs on `localhost:4321`). Restart it after creating a content collection's first file: it doesn't notice an empty collection gaining one
- **Build:** `pnpm build`
- **Preview production build locally:** `pnpm preview`
- **Test Pages Functions locally:** `pnpm wrangler pages dev ./dist` (requires build first)
- **Deploy:** push to `main` branch; Cloudflare Pages auto-deploys. PRs get preview deployments automatically.

Environment variables for the contact form (set in Cloudflare Pages dashboard → Settings → Variables and Secrets, never committed):
- `TURNSTILE_SECRET_KEY`
- `CF_ACCOUNT_ID`
- `CF_EMAIL_API_TOKEN` (API token with **Email Sending: Edit**)

The form emails `CONTACT_EMAIL` from `src/site.ts` (sender `contact-form@brassil.net`, visitor in Reply-To). `CONTACT_EMAIL` must be a verified destination address in Cloudflare, or the send is refused on the free plan, and brassil.net must be onboarded as an Email Sending domain (its records live on `cf-bounce.brassil.net`; Gmail MX on the apex is untouched). DMARC is deliberately `p=none`.

Turnstile **site key** (public) is `TURNSTILE_SITE_KEY` in `src/site.ts`: widget "brassil.net contact form" (Managed), allowed on brassil.net, brassil-net.pages.dev (preview subdomains included) and localhost. The API token is the account-owned "brassil-net contact form" token with Email Sending: Edit only. All three secrets are set for production and preview; a change to them only takes effect on the next deployment.

Local development uses `.dev.vars` (gitignored; copy `.dev.vars.example`) for the same keys. Cloudflare's always-pass Turnstile test keys and how to use them are in the example file.

## Astro 6 notes

This project uses **Astro 6**. Key differences from older docs you may find online:

- Content collection config lives at `src/content.config.ts` (not `src/content/config.ts`).
- Collections require a `loader` — use `glob` from `astro/loaders` for file-based collections.
- Output is `static`; all Astro pages are pre-rendered. The Cloudflare adapter is *not* configured in `astro.config.mjs` and the `@astrojs/cloudflare` package has been removed. Pages Functions in `functions/` are deployed by Cloudflare Pages independently of Astro.
- Tailwind CSS v3 (not v4). Config is in `tailwind.config.mjs`. No dark mode.
- View Transitions: use `<ClientRouter />` from `astro:transitions` — the old `<ViewTransitions />` alias was removed in Astro 6.

## Coding conventions

- TypeScript everywhere feasible (Astro pages can be `.astro` with TS frontmatter; Functions are `.ts`).
- 2-space indentation.
- Prefer Astro components over framework islands. Only reach for a React/Svelte island when genuine client-side interactivity is needed (e.g. a form with live validation).
- Tailwind utility classes in markup; extract to components when repeated 3+ times.
- Keep Pages Functions small and single-purpose.
- Validate all form input server-side with Zod. Never trust client validation alone.
- Use `astro:assets` `<Image />` component for any content image — never raw `<img>` for photo content.

## Public repo: privacy and security check before every commit

This repo is **public** on GitHub, and everything committed stays in its history even if later deleted. Before every `git commit` (and before pushing), review the staged diff (`git diff --cached`) and check:

- **Secrets:** no API keys, tokens, passwords, Turnstile *secret* keys, auth/EPP/transfer codes, private keys or `.dev.vars` contents. Secrets live in `.dev.vars` (gitignored) and the Cloudflare Pages dashboard. Public-by-design values (Turnstile *site* key, Cloudflare's documented test keys) are fine.
- **Account identifiers:** no Cloudflare account or zone IDs, AWS account numbers, Route 53 hosted zone IDs, API token names and scopes, or dashboard URLs containing them.
- **Personal data:** no home or postal address, phone number, personal (non-brassil.net) email addresses, or private details about anyone else. `cian@brassil.net` and the public links in `src/site.ts` are fine.
- **Admin and operations notes:** registrar and domain-transfer status, domain lapse or expiry plans, what access a tool or integration has, email-security setup (SPF/DKIM/DMARC plans), DNS migration details. These go in `TODO.private.md` (gitignored, local only), not `TODO.md`.
- **Anything you would not put on a public web page.** When in doubt, leave it out and ask Cian.

If something sensitive is already staged, unstage it and move it. If it has already been pushed, tell Cian straight away: rotate any exposed secret first. Rewriting history needs his explicit OK.

## Things Claude should NOT do without asking

- Add a payment processor, checkout flow, or Stripe integration.
- Add a database for orders, customers, or inventory.
- Add user accounts, authentication, or admin panels.
- Add a CMS (Sanity, Contentful, etc.) — content lives in the repo as files.
- Add analytics beyond Cloudflare Web Analytics.
- Commit anything that fails the privacy and security check above.
- Introduce a new framework, runtime, or hosting platform.
- Add dependencies for things achievable with a few lines of code.
- Create placeholder Lorem Ipsum content — ask for real copy or leave a `TODO:` marker.
- Ship pages containing Unsplash or other external placeholder image URLs to the `brassil.net` production domain. (Checked at launch 1: no external placeholder URLs remain; all photos are local files from the content collection. Keep it that way.)

## User context

Owner is a product manager with a technical background, comfortable reading code but hasn't written production code in years. Prefers direct, precise answers. Will push back on vague or hedged explanations. Working primarily through Claude Code for implementation. Based in Ireland; site content and currency default to EUR.

## Open questions / TODO

The live working list is `TODO.md` — read it first when picking up work. Account, domain, DNS and email-security admin goes in `TODO.private.md` (gitignored, local only); see "Public repo: privacy and security check" above. Longer-standing questions:


- Decide whether to keep Shopify product history archived anywhere
- CV content: plain page vs downloadable PDF vs both
- Watch for subdomain collisions as apps grow (flat namespace shared with any future `blog.`, `shop.` etc.)
