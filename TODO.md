# TODO

Working list to first launch of the live site. Tick items off as they land.
Scope for launch 1: view-only photos + About. No print sales (shelved). CV and Apps are hidden (planned to return, see "Later").

## Status (handoff for the next session)

- **2026-12-17: brassil.net is LIVE** on Cloudflare Pages (project `brassil-net`, `main` auto-deploys). DNS moved from Route 53 to Cloudflare (nameservers `brianna`/`denver.ns.cloudflare.com`); Gmail MX records verified and a test email arrived.
- Domain migration off AWS in progress — see "Domains" below. Registrar is still Amazon for all of them until the transfers complete.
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
