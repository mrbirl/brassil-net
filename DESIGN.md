# brassil.net — Design System

Companion to `CLAUDE.md`. Read it alongside that file for anything visual. Replaces the earlier "Swiss mono" design in December 2026 (recover it from git history, commit `cca3869` or earlier, if ever needed).

## The idea in one sentence

A miniature, tilt-shifted model of the west of Ireland that you cross on an adventure motorbike: pick a photograph and the bike rides the coast roads to where it was taken, where the prints stand in the landscape like a stone circle.

The homepage (`/`) is that model. Every other page is the "dark room" the photo viewer opens into, dressed in the same road-sign type.

## Two settings

| Where | Feel | Background |
|---|---|---|
| `/` the map | Daylight model landscape, dusk by default (Day / Dusk / Night toggle) | Three.js canvas; `#e9a572` dusk veil while loading |
| Interior pages (`/photos`, `/photos/[slug]`, `/contact`, 404) | The photo viewer: dark, photographs first | `night` `#12161a` |
| `/apps` | Inside the workshop: warm light, pegboard. Placeholder: open to a completely different design when the shed opens | radial `#6b4a26` → `#2a2018` |

## Colour

| Token (Tailwind / CSS var) | Hex | Use |
|---|---|---|
| `night` / `--night` | `#12161a` | Interior page background, photo viewer |
| `night-2` / `--night-2` | `#1b1f22` | Raised surfaces on dark: tab bar, form fields |
| `chalk` / `--chalk` | `#f3f1ea` | Text on dark |
| `muted` / `--muted` | `#9aa3a9` | Secondary text, inactive nav |
| `rim` / `--rim` | `#2f363c` | Dividers on dark |
| `sign` / `--sign` | `#fbfaf5` | Road-sign face, postbox card, contact links panel |
| `ink` / `--ink` | `#14171a` | Text and border on sign faces |
| `signal` / `--signal` | `#c8202c` | Action that takes you somewhere new: "Go inside", form Send, app card top band. Sparingly |
| `dusk` / `--dusk` | `#e9a572` | Loading veil on the map |

Variables live in `src/styles/fonts.css`, Tailwind names in `tailwind.config.mjs`. Keep them in step.

The landscape's own colours (grass, bog, limestone, sea, sky) live in the scene code (`src/scripts/land/`), not in tokens.

## Type

Both self-hosted from `public/fonts/` (OFL). No Google Fonts.

- **Big Shoulders Display ExtraBold** (`font-family: Shoulders`, Tailwind `font-display`, class `.display`): the nameplate, page titles, place names in English on signs, photo titles in the viewer, buttons that act like signs. Uppercase on signs, title case elsewhere.
- **Hanken Grotesk** (`font-family: Hanken`, Tailwind `font-sans`): everything else. 500–600 weight on the map (it sits over a moving scene), 500 on interior pages.
- **Irish place names** are Hanken italic 600, set above the English, as on Irish road signs. Mark them `lang="ga"`.

## The road sign

The one recurring component. Cast-iron Irish fingerpost style: `sign` face, 2.5px `ink` border, 3px `sign` outline (the white rim), 7px radius. Irish in italics on top, English in Shoulders capitals below, distance from Galway in km on the right.

- On the map it is `#sign` (built in `index.astro`).
- Elsewhere use the `.sign` / `.sign-ga` / `.sign-en` / `.sign-km` classes from `global.css`. Distance comes from `placeKm()` in `src/data/places.ts`.
- A sign names a **place**. Don't use it for headings that aren't places (the 404 "Road closed" sign is the one joke).

## Layout and motion

- Map: full viewport, no scrolling. Header top (name left; Sound / Night / All photos right), mini map under it on the right (the whole model, photo places as `signal` dots, the bike as an arrow; tap a dot to ride there. New York's island is drawn just left of Ireland and Australia and New Zealand to its right, like a world map folded round Ireland; the 3D world is unchanged), dashboard bottom (sign, tabs, photo strip). Everything else is the scene.
- Interior pages: max width 1300px; 18px side padding on phones, 32px from 800px.
- Photo grids are justified rows: flex items with `flex-grow` set to the photo's aspect ratio (see `/photos`). No cropping beyond the row height.
- Tap targets at least 44px.
- Respect `prefers-reduced-motion`: the map jumps instead of riding, and transitions are off.
- No fade-in animations that start content at opacity 0: if the animation never runs, the page stays invisible.

## The model's buildings

All in `src/scripts/land/models.js`, built from boxes and roofs in the toon material.
- Countryside: mostly whitewashed cottages, with 1970s bungalows (hipped roof, picture windows, porch), black-roofed self-builds (glazed gable, larch wing) and the odd flat-roofed box. Around Galway the newer ones win out (`home()` and its caller in `land.js`).
- Towns sit on road junctions, so put buildings either side of the street, never on it. Check with an overhead view before committing (in dev, `__map.go(x, z, heading)` and `window.__cam = {back, up, ahead, look, shift, blur}` in the console).
- Galway: coloured terraces facing each other across the street east of the junction, the cathedral between the Salthill and Connemara roads, flats and newer houses to the north and west. Keep the area between the town and the workshop low: the workshop's camera looks across it.
- Dublin (the road's end in the east): a red-brick Georgian street, the Spire and the Poolbeg chimneys.
- The workshop is drawn big and scaled by `SHED` in `app.js` to cottage size; its camera (`dist`, `eye` in `places.ts`) is set to match.

## Photography rules

- Photos are never cropped on their own pages or in the viewer (`object-fit: contain`).
- Titles sit over photos only with a heavy text shadow, never on a coloured band.
- Use `astro:assets` (`<Image>` / `getImage`) for every photo, including the map's textures and thumbnails.
