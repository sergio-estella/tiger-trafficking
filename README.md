# Tiger Trafficking

Editorial scrollytelling piece. This first prototype covers the **closing sequence**
(storyboard frames 92–104): explorable map → frontal tiger → profile tiger → final sentence.

> ⚠️ Figures are pending verification against the original sources. Do not publish.

Design decisions and test criteria: [`docs/brief-cierre.md`](docs/brief-cierre.md) (Spanish).

## Versions

- `index.html` (the root), `dashboard.html`, `about.html`: light (the 2029 colours) or dark (2028),
  the reader's choice in the menu (kept in localStorage), else the system's. With sound (audio bar).
- `2028.html` (dark) and `2029.html` (light): the same story fixed in one mode. Generated from
  `index.html` by `scripts/theme-pages.cjs`, like the other colour themes (108, 109, 110, 2030) and
  `audio.html` (the original design, with sound).
- `public/original/`: "the original", frozen on 3 Dec 2026.
- `public/archive/2026-12-04/`: every page as it was on 4 Dec 2026 (all themes, audio), frozen.

## Run

```bash
npm install
npm run dev
```

## Stack

- Vite + TypeScript, no framework
- GSAP for the timeline and the articulated tigers
- d3-geo + Natural Earth (world-atlas, public domain) for the map
- Fonts (all open licence, self-hosted via Fontsource): Archivo, Roboto, Roboto Slab, Anton

## Structure

| Path | What |
|---|---|
| `src/content/chapters.ts` | Story order: chapter openers (copy, entrances/exits) and chart placeholders |
| `src/story.ts` | Builds intro, openers and placeholders; stepped-scene engine (sticky stage, scroll thresholds → timeline labels) |
| `src/stepper.ts` | Step model: one gesture (wheel flick, swipe, key) = one step to the next resting point; exits carry on to the next content; a new gesture while a step plays lands it at once and moves on |
| `src/engine.ts` | Stepped-scene engine: sticky stage, scroll thresholds → timeline labels, cut-back for heavy steps |
| `src/data/series.ts` + `src/data/*.csv` | Shared data layer (story and dashboard) |
| `src/charts/faces.ts` | Tiger-head weighted Voronoi (reusable: story + dashboard) |
| `src/scenes/faces.ts` | 02 · One face per year (frames 22–28) |
| `src/closing.ts` | Trigger, timeline, rewind, hysteresis, reduced motion |
| `src/tigers.ts` | Articulated tiger rigs and run cycles |
| `src/map.ts` | Explorable map, country card, legend |
| `src/data/countries.ts` | Country figures (**unverified**) and marker positions |
| `assets-src/tigers/` | Layered tiger SVGs as delivered (with pivots) |
| `scripts/prepare-tigers.mjs` | Makes the tiger SVGs safe to inline → `src/assets/tigers/` |
| `scripts/build-map-data.mjs` | Clips and simplifies Natural Earth → `src/data/map-countries.json` |

## Deploy

Pushing to `main` builds and publishes to GitHub Pages (`.github/workflows/deploy.yml`).
In the repository settings, set **Pages → Source** to **GitHub Actions** once.
