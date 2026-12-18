# TODO

Working list to first launch of the live site. Tick items off as they land.
Scope for launch 1: view-only photos + Contact. No print sales (shelved). CV and Apps are hidden (planned to return, see "Later").

## Status (handoff for the next session)

- **2026-12-17: brassil.net is LIVE** on Cloudflare Pages (project `brassil-net`, `main` auto-deploys). DNS moved from Route 53 to Cloudflare (nameservers `brianna`/`denver.ns.cloudflare.com`); Gmail MX records verified and a test email arrived.
- Domain migration off AWS in progress — see "Domains" below. Registrar is still Amazon for all of them until the transfers complete.
- Unchecked items below are open; anything needing Cian's input is marked **Cian**.

## Redesign: the map (branch `redesign`, December 2026)
The homepage is now the 3D motorbike map from the "Brassil.net by bike" mockup; interior pages restyled to match. See `DESIGN.md`.
- [x] Scene ported to `src/scripts/land/` on npm `three@0.160.1`; assets bundled and fingerprinted
- [x] Photos join the map by `place:` + `order:` frontmatter (`src/data/places.ts`); textures and thumbnails from `astro:assets`
- [x] Strip, contact sheet and viewer built as HTML at build time; plain links without JavaScript; contact sheet if no WebGL
- [x] Addresses `/#<photo-slug>`, `/#apps`, `/#contact`; Back rides back to the previous place
- [x] Idle throttle: ~10 fps after 8 s with nothing moving
- [x] Self-hosted fonts (Big Shoulders Display, Hanken Grotesk); Google Fonts and `ClientRouter` removed
- [x] `/photos`, `/photos/[slug]` (prev/next, "See it on the map"), `/contact`, `/404` restyled; `/apps` back, from the `apps` collection
- [ ] **Cian:** review the PR preview deployment on phone and desktop (the in-app preview renders 3D in software, so ride speed and frame rate there are not representative)
- [x] LinkedIn URL `linkedin.com/in/brassil` confirmed (2026-12-18)
- [x] Apps shed closed for now (`APPS_OPEN = false` in `src/site.ts`): the workshop says "Opening soon", `/apps` shows a closed sign and is noindex, Apps is out of the nav and sitemap. SurfTracker is not live; its entry is kept for later
- [x] Map terrain data: Cian is happy no attribution is needed (2026-12-18)
- [ ] Lighthouse on `/` (mobile) and on a photo page; check the map on a mid-range Android phone
- [ ] Merge to `main` when happy (Cloudflare deploys on merge)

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
- [x] SPF (`v=spf1 include:_spf.google.com ~all`) and DMARC (`p=none`) added to brassil.net, so Email Sending onboarding does not add its default `p=reject`
- [ ] **Cian:** the short line (`TODO:` in the file), which photo (`PHOTO_SLUG`, currently `galway-bay-dusk`). LinkedIn: see Redesign above
- [ ] **Cian (dashboard):** Email Service → onboard `brassil.net` as a sending domain; verify `cian@brassil.net` as a destination address
- [ ] **Cian (dashboard):** Turnstile → add widget for `brassil.net` (+ `brassil-net.pages.dev`, `localhost`); put the site key in `src/site.ts` `TURNSTILE_SITE_KEY`
- [ ] **Cian (dashboard):** API token with Email Sending: Edit; then in Pages → brassil-net → Settings → Variables and Secrets add `TURNSTILE_SECRET_KEY`, `CF_ACCOUNT_ID`, `CF_EMAIL_API_TOKEN` (as secrets), and redeploy
- [ ] Send a test message from the live form; check it arrives and Reply goes to the sender

### Site plumbing
- [x] 404 page
- [x] `robots.txt` and `sitemap.xml` (hand-rolled, `src/pages/sitemap.xml.ts`)
- [x] Open Graph / social share tags, canonical URLs
- [x] `public/_redirects`: Shopify `/products/<handle>` → `/photos/<handle>`, collections → `/photos`
- [x] Gallery header no longer shows a made-up year when photos have no `dateTaken`

### Review
- [ ] **Cian:** review https://brassil-net.pages.dev on desktop + phone

### Cloudflare DNS cutover — done 2026-12-17
- [x] Zone `brassil.net` on Cloudflare (Free); records copied from Route 53 (5 Google MX, `surftracker` CNAME); Shopify records dropped
- [x] Pages custom domain `brassil.net` (apex CNAME → `brassil-net.pages.dev`, proxied)
- [x] `www` is a proxied CNAME + single redirect rule `www.brassil.net/*` → `https://brassil.net/*` (301). It is deliberately *not* a Pages custom domain (the redirect would block its validation)
- [x] Nameservers switched at AWS; zone active; HTTPS works on apex and www
- [x] Verified: site, www redirect, `/products/<handle>` redirect, http→https, test email to cian@brassil.net

## Domains (moving off AWS Route 53 → Cloudflare DNS + Cloudflare Registrar)
Keep: brassil.net, birdleaf.io, clouddock.co, givepact.org, westcoastsurfer.com. Drop: donatesy.com (auto-renew off at AWS, lapses 2027-06-14).
- [x] Cloudflare zones created with records copied exactly from Route 53; nameservers switched at AWS for all five (2026-12-17)
- [ ] Confirm givepact.org and birdleaf.io show **active** in Cloudflare (pending at 2026-12-17 ~17:30 UTC; birdleaf.io was already unresolvable on AWS before the move)
- [ ] **Cian:** transfer each to Cloudflare Registrar — turn off transfer lock at AWS, get the auth code (Transfer out), paste it and pay in Cloudflare dashboard → Domain Registration → Transfer. **Do birdleaf.io first** (AWS auto-renews it before 2027-01-22 at $71 vs $50 at Cloudflare)
- [ ] After each transfer completes (and ≥1 week after the NS switch): delete its Route 53 hosted zone ($0.50/month each). Also delete the empty donatesy.com zone
- [ ] Note: a Cloudflare Free zone that never activates is deleted after 28 days

## After launch (not blocking)
- [ ] **Cian: revoke the Claude Cloudflare connector's Full access** (granted 2026-12-17 for the DNS/registrar moves) — Cloudflare dashboard → My Profile → Access/Authorized apps, or reconnect with Read only
- [x] Add an SPF record for brassil.net (done 2026-12-17 with the contact form)
- [ ] Consider Google Workspace DKIM for brassil.net, then tighten DMARC from `p=none`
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

## Shelved: print sales
Not planned in the medium term. If revived, see `CLAUDE.md` → "Print-ordering flow (shelved)": request form + Turnstile + `functions/api/request-print.ts` (Zod, Cloudflare Email Service), env vars in Cloudflare. theprintspace creativehub API for fulfilment is a further step beyond that.

## Known quirks
- Browserslist warns that caniuse-lite data is old during `pnpm build`; harmless.
- Gallery and map order follow `order` in each photo's frontmatter (the order of the road).
