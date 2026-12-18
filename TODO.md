# TODO

Working list for the live site. Tick items off as they land.
Live now: the map homepage, view-only photos, Contact (email, links and the message form). No print sales (shelved). CV hidden; Apps shed closed (see "Later").

## Status (handoff for the next session)

- **2026-12-18: the redesign is LIVE** (the motorbike map; branch `redesign` merged to `main`). The Swiss mono version is in git history at `f67ed44`.
- **2026-12-17: brassil.net is LIVE** on Cloudflare Pages (project `brassil-net`, `main` auto-deploys).
- Account, domain, DNS and email-security admin is tracked locally in `TODO.private.md` (gitignored; not in this public repo).
- Unchecked items below are open; anything needing Cian's input is marked **Cian**.

## Redesign: the map (live 2026-12-18)
The homepage is now the 3D motorbike map from the "Brassil.net by bike" mockup; interior pages restyled to match. See `DESIGN.md`.
- [x] Scene ported to `src/scripts/land/` on npm `three@0.160.1`; assets bundled and fingerprinted
- [x] Photos join the map by `place:` + `order:` frontmatter (`src/data/places.ts`); textures and thumbnails from `astro:assets`
- [x] Strip, contact sheet and viewer built as HTML at build time; plain links without JavaScript; contact sheet if no WebGL
- [x] Addresses `/#<photo-slug>`, `/#apps`, `/#contact`; Back rides back to the previous place
- [x] Idle throttle: ~10 fps after 8 s with nothing moving
- [x] Self-hosted fonts (Big Shoulders Display, Hanken Grotesk); Google Fonts and `ClientRouter` removed
- [x] `/photos`, `/photos/[slug]` (prev/next, "See it on the map"), `/contact`, `/404` restyled; `/apps` back, from the `apps` collection
- [x] Cian reviewed the preview on phone and desktop (2026-12-18). Follow-ups done: touch steering is a thumb joystick; desktop field of view widened 42° → 50°
- [x] LinkedIn URL `linkedin.com/in/brassil` confirmed (2026-12-18)
- [x] Apps shed closed for now (`APPS_OPEN = false` in `src/site.ts`): the workshop says "Opening soon", `/apps` shows a closed sign and is noindex, Apps is out of the nav and sitemap. SurfTracker is not live; its entry is kept for later
- [x] Map terrain data: Cian is happy no attribution is needed (2026-12-18)
- [ ] Lighthouse on `/` (mobile) and on a photo page; check the map on a mid-range Android phone
- [x] Merged to `main` and live (2026-12-18)
- [x] Contact form switched off (`CONTACT_FORM_OPEN = false` in `src/site.ts`) until the Cloudflare setup below was done; switched back on 2026-12-18

## Launch 1: get the site live

### Photo detail page (`src/pages/photos/[slug].astro`)
- [x] Render `longDescription` if present, else `description`
- [x] View-only: no prices, no print CTA (`printOptions`/`priceEUR` kept in frontmatter, not displayed)
- [x] Hero letterbox uses the page background instead of a black band
- [x] ~~Title font question (Fraunces/orange)~~: obsolete after the redesign

### Hide CV and Apps
- [x] Homepage doors are now Photographs + Contact (was About)
- [x] Header and footer nav: Photos + Contact
- [x] `/cv` and `/apps` stubs deleted; `public/_redirects` sends stray links to `/`
- [x] Note in `CLAUDE.md` that both are planned to return, and how

### Contact page (`src/pages/contact.astro`, replaced About on 2026-12-17)
- [x] Layout: photo, short line, links, form; `/about` and `/pages/about` 301 to `/contact`
- [x] `functions/api/contact.ts`: Zod validation, honeypot, Turnstile, send via Cloudflare Email Service REST API
- [x] Cloudflare account setup for the form (Turnstile widget, Email Service sending domain, Pages secrets) done 2026-12-18 — details in `TODO.private.md`
- [ ] **Cian:** the short line (`TODO:` in the file), which photo (`PHOTO_SLUG`, currently `galway-bay-dusk`). LinkedIn: see Redesign above
- [x] `CONTACT_FORM_OPEN = true` in `src/site.ts` (also brings back "Write a message" on the map's postbox); deployed 2026-12-18
- [x] Test message sent from https://brassil.net/contact/: arrived, Reply goes to the sender (Cian, 2026-12-18)

### Site plumbing
- [x] 404 page
- [x] `robots.txt` and `sitemap.xml` (hand-rolled, `src/pages/sitemap.xml.ts`)
- [x] Open Graph / social share tags, canonical URLs
- [x] `public/_redirects`: Shopify `/products/<handle>` → `/photos/<handle>`, collections → `/photos`
- [x] Gallery header no longer shows a made-up year when photos have no `dateTaken`

### Review
- [ ] **Cian:** review https://brassil-net.pages.dev on desktop + phone

## After launch (not blocking)
- [ ] Enable Cloudflare Web Analytics (optional)
- [ ] Lighthouse/Core Web Vitals pass, mobile check
- [ ] `heroCandidate` now only picks the homepage's social-share image (the hero photo is gone). Keep it, or replace it with a single `shareImage` setting

## Later
- [ ] **Bring back CV** (decide: plain page, PDF, or both). Steps in `CLAUDE.md` → "Hidden until ready"
- [ ] **Open the apps shed**: `/apps` and the map's workshop exist (redesign) but are closed. When there's an app to show, set `APPS_OPEN = true` in `src/site.ts` and check the entries in `src/content/apps/`
- [ ] Add `location` and `dateTaken` to photos; gallery ordering then follows date
- [x] Related photos on the detail page: prev/next along the road (redesign)
- [x] Self-host fonts (redesign: Big Shoulders Display + Hanken Grotesk)
- [ ] Remove `imageUrl/imageWidth/imageHeight` from the photo schema (all photos are local files now)
- [ ] Decide whether to archive Shopify product history anywhere

## Ideas (the map leaves room for these)
- [ ] **Apps area, a completely different design**: the workshop on the map and `/apps` are placeholders (closed). Free to redesign both when there are apps to show
- [ ] More fun additions on the map (Cian to pick): e.g. more places as photos are added, weather or season, sounds per place
- [x] Mini map, modern houses (more around Galway), Galway re-laid as a street, Dublin (Georgian street, Spire, Poolbeg), workshop scaled to cottage size (branch `map-additions`, 2026-12-18)
- [x] Cian tried the preview; merged and live (2026-12-18). Mini map later remapped: New York left of Ireland, Australia and New Zealand right

## Shelved: print sales
Not planned in the medium term. If revived, see `CLAUDE.md` → "Print-ordering flow (shelved)": request form + Turnstile + `functions/api/request-print.ts` (Zod, Cloudflare Email Service), env vars in Cloudflare. theprintspace creativehub API for fulfilment is a further step beyond that.

## Known quirks
- Browserslist warns that caniuse-lite data is old during `pnpm build`; harmless.
- Gallery and map order follow `order` in each photo's frontmatter (the order of the road).
