# TODO

Working list to first launch of the live site. Tick items off as they land.
Scope for launch 1: view-only photos + About. No print sales (shelved). CV and Apps are hidden (planned to return, see "Later").

## Status (handoff for the next session)

- **2026-12-17:** Photos made view-only (print request removed). `main` auto-deploys to https://brassil-net.pages.dev, which is serving the latest build.
- **Only blocker to going live is DNS.** brassil.net is registered at Amazon (expires 2027-06-01) with DNS on Route 53, still pointing at Shopify (dead). Email is Google Workspace (MX → `aspmx.l.google.com` etc.) and must survive the move.
- Unchecked items below are open; anything needing Cian's input is marked **Cian**.

## Launch 1: get the site live

### Photo detail page (`src/pages/photos/[slug].astro`)
- [x] Render `longDescription` if present, else `description`
- [x] View-only: no prices, no print CTA (`printOptions`/`priceEUR` kept in frontmatter, not displayed)
- [x] Hero letterbox uses the page background instead of a black band
- [ ] **Cian:** title font (Fraunces, always accent orange — `DESIGN.md` otherwise reserves accent for hover): kept for now; revisit if it still feels off

### Hide CV and Apps
- [x] Homepage doors are now Photographs + About
- [x] Header and footer nav: Photos + About
- [x] `/cv` and `/apps` stubs deleted; `public/_redirects` sends stray links to `/`
- [x] Note in `CLAUDE.md` that both are planned to return, and how

### About page (`src/pages/about.astro`)
- [x] Layout, contact block
- [ ] **Cian to review/rewrite the bio copy** (Claude's draft from facts already on the site; marked `TODO:` in the file)
- [ ] **Cian:** any other links to list (LinkedIn, Instagram, …)

### Site plumbing
- [x] 404 page
- [x] `robots.txt` and `sitemap.xml` (hand-rolled, `src/pages/sitemap.xml.ts`)
- [x] Open Graph / social share tags, canonical URLs
- [x] `public/_redirects`: Shopify `/products/<handle>` → `/photos/<handle>`, collections → `/photos`
- [x] Gallery header no longer shows a made-up year when photos have no `dateTaken`

### Review
- [ ] **Cian:** review https://brassil-net.pages.dev on desktop + phone

### Cloudflare DNS cutover (apex on Pages requires the zone on Cloudflare nameservers)
- [ ] Cloudflare → add site `brassil.net` (Free plan); let it scan existing records
- [ ] **Check all 5 Google MX records came across exactly**; compare against a Route 53 zone export for anything else (Google verification, DKIM `google._domainkey`, other subdomains)
- [ ] Delete the imported Shopify records: apex A `23.227.38.65`, `www` CNAME `shops.myshopify.com`
- [ ] Pages project → Custom domains → add `brassil.net` and `www.brassil.net`
- [ ] AWS → Route 53 → Registered domains → brassil.net → set name servers to Cloudflare's two (registrar stays Amazon for now)
- [ ] Wait for Cloudflare to show the zone active; HTTPS certificate issues automatically
- [ ] Redirect rule: `www.brassil.net/*` → `https://brassil.net/$1` (301)
- [ ] Verify: https://brassil.net loads, www redirects, an old `/products/<handle>` URL redirects, **a test email to cian@brassil.net arrives**

## After launch (not blocking)
- [ ] Delete the Route 53 hosted zone once Cloudflare DNS is confirmed working
- [ ] Domain registrar move (Gandi vs INWX, or Cloudflare Registrar) before the 2027-06-01 renewal
- [ ] Add an SPF record for brassil.net (none exists today; `v=spf1 include:_spf.google.com ~all`)
- [ ] Enable Cloudflare Web Analytics (optional)
- [ ] Lighthouse/Core Web Vitals pass, mobile check
- [ ] Add more `heroCandidate: true` photos (currently 1 of 25) — and decide if the hero should rotate per visit (needs a few lines of client JS; static build otherwise always shows the first)

## Later
- [ ] **Bring back CV** (decide: plain page, PDF, or both). Steps in `CLAUDE.md` → "Hidden until ready"
- [ ] **Bring back Apps** index once there is at least one app to list. Same steps
- [ ] Add `location` and `dateTaken` to photos; gallery ordering then follows date
- [ ] Related photos on the detail page
- [ ] Self-host Fraunces and IBM Plex Mono instead of loading from Google Fonts
- [ ] Remove `imageUrl/imageWidth/imageHeight` from the photo schema (all photos are local files now)
- [ ] Decide whether to archive Shopify product history anywhere

## Shelved: print sales
Not planned in the medium term. If revived, see `CLAUDE.md` → "Print-ordering flow (shelved)": request form + Turnstile + `functions/api/request-print.ts` (Zod, Resend), env vars in Cloudflare. theprintspace creativehub API for fulfilment is a further step beyond that.

## Known quirks
- Browserslist warns that caniuse-lite data is old during `pnpm build`; harmless.
- Gallery ordering is alphabetical by folder name until photos get `order` or `dateTaken`.
