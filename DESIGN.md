---
name: "Treeways — Open Coastal Canopy Atlas"
description: "Mobile-first outdoor field guide and urban canopy walk companion for Vancouver's public trees — open mineral-mist surfaces in Daylight, glare-free deep twilight ground in Dusk."
colors:
  accent-primary: "#344c7a"
  accent-deep: "#1e3665"
  text-on-accent: "#fbfbfe"
  surface-canvas: "#f3f4fa"
  surface-raised: "#fbfbfe"
  surface-soft: "#e3e4f0"
  surface-notice: "#f8e3ec"
  text-primary: "#20161c"
  text-secondary: "#473a42"
  divider-hairline: "#c5c6d3"
  control-muted: "#656f82"
  focus-ring: "#20637d"
  season-accent: "#6c3568"
  route-accent: "#82487e"
  notice-accent: "#8d1939"
  phenology-bloom: "#944e73"
  phenology-harvest: "#b22e4e"
  phenology-both: "#885284"
  phenology-canopy: "#156464"
  phenology-dormant: "#4b5b7a"
  map-halo: "#fcfcfe"
typography:
  display:
    fontFamily: "Georgia, Newsreader, Times New Roman, serif"
    fontSize: "1.75rem"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Georgia, Newsreader, Times New Roman, serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.16
    letterSpacing: "-0.02em"
  scientific:
    fontFamily: "Georgia, Newsreader, Times New Roman, serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.35
  title:
    fontFamily: "Avenir Next, Avenir, system-ui, -apple-system, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "Avenir Next, Avenir, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.48
  label:
    fontFamily: "Avenir Next, Avenir, system-ui, -apple-system, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.08em"
rounded:
  sheet: "20px 20px 0 0"
  control: "12px"
  pill: "999px"
  band: "0px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "18px"
  xl: "24px"
  touch-min: "44px"
  touch-target: "48px"
components:
  button-primary:
    backgroundColor: "{colors.accent-primary}"
    textColor: "{colors.text-on-accent}"
    typography: "{typography.title}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.accent-deep}"
    textColor: "{colors.text-on-accent}"
    rounded: "{rounded.control}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.text-primary}"
    typography: "{typography.title}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    height: "48px"
  chip-intent:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "44px"
  chip-intent-selected:
    backgroundColor: "{colors.accent-primary}"
    textColor: "{colors.text-on-accent}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "44px"
  band-provenance-notice:
    backgroundColor: "{colors.surface-notice}"
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.band}"
    padding: "10px 18px"
  band-provenance-reviewed:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.band}"
    padding: "8px 18px"
  sheet-container:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sheet}"
    padding: "0 18px 24px"
---

# Design System: Treeways — Open Coastal Canopy Atlas

## Overview

**Creative North Star: "The Open Coastal Canopy Atlas"**

Treeways is a mobile-first field guide and walk companion for Vancouver's public trees — a borderless botanical atlas over a quiet map. Legibility leads: thumb-zone controls, honest provenance, 0 KB web fonts, and instant discovery.

Daylight (#f3f4fa) is default; open mineral-mist planes replace boxed containers and outlines with tonal shifts and whitespace. Dusk (#0c101a) lives in `•••` below 540px, keeping WCAG 2.2 AAA contrast across planes, clusters, and unboxed bands.

**Key Characteristics:**
- Borderless 8-swatch Pantone palette (#f3f4fa Day / #0c101a Dusk) synced via `<meta name="theme-color">`.
- 48px target controls (44px floor) across buttons, chips, sheet actions, and map hits.
- $0 API cost and 0 KB web fonts via local 6,509-tree highlights and system stacks.
- Unboxed tonal bands for provenance and *Look, Learn, Never Endorse* (zero borders).
- Dual-encoded markers (shape + halo + color) and monochrome 1.75px SVGs (zero emoji).

## Colors

8 Pantone swatches in OKLCH (zero sRGB clipping): Aqua Splash (#95CDCC), Galaxy Blue (#344C7A), Cosmic Sky (#AAABC0), Troposphere (#78849C), Moonscape (#71616B), Striking Purple (#885284), Moonlite Mauve (#C892AC), Virtual Pink (#B52E4F). Daylight hexes are in frontmatter.

|Token|Day OKLCH|Dusk OKLCH #hex|Role|
|---|---|---|---|
|accent-primary|0.420 0.083 262.5|0.775 0.076 258.0 #98b8e7|Galaxy Blue CTA/chip|
|accent-deep|0.340 0.088 262.5|0.715 0.082 260.0 #85a4d7|Pressed CTA|
|text-on-accent|0.988 0.004 283.5|0.185 0.042 262.5 #081225|Accent/cluster ink|
|surface-canvas|0.968 0.008 283.5|0.175 0.022 264.2 #0c101a|Cosmic Sky ground|
|surface-raised|0.990 0.004 283.5|0.230 0.024 268.0 #181d28|Sheet/inspector|
|surface-soft|0.922 0.016 283.5|0.285 0.026 276.0 #262937|Plane/reviewed|
|surface-notice|0.935 0.026 349.0|0.265 0.042 344.0 #341d2a|Notice band|
|text-primary|0.215 0.020 340.1|0.945 0.008 283.5 #ececf2|Moonscape ink|
|text-secondary|0.365 0.024 340.1|0.805 0.016 283.5 #bebeca|Binomial/meta|
|divider-hairline|0.830 0.018 283.5|0.360 0.022 275.0 #3a3c49|Inset row hairline|
|control-muted|0.540 0.032 264.2|0.612 0.039 264.2 #78849c|Troposphere grip|
|focus-ring|0.470 0.078 228.0|0.810 0.058 194.7 #95cdcc|Aqua focus/dot|
|season-accent|0.420 0.105 329.6|0.785 0.095 329.6 #dca3d6|Eyebrow/Map|
|route-accent|0.490 0.108 329.6|0.720 0.105 329.6 #ca8cc4|Route/medallions|
|notice-accent|0.425 0.150 11.5|0.770 0.115 11.5 #f495a1|Pink caution|
|phenology-bloom|0.520 0.105 348.7|0.755 0.075 348.7 #d49cb7|Blossom (Mauve)|
|phenology-harvest|0.515 0.168 11.5|0.735 0.138 11.5 #f28293|Fruit (Pink)|
|phenology-both|0.518 0.100 329.6|0.735 0.100 329.6 #cd92c8|Mixed (Purple)|
|phenology-canopy|0.460 0.072 194.7|0.810 0.058 194.7 #95cdcc|Canopy (Aqua)|
|phenology-dormant|0.470 0.055 264.2|0.730 0.052 264.2 #97a8c9|Giant (Troposphere)|
|map-halo|0.992 0.003 283.5|0.185 0.020 264.2 #0e131c|Pin/cluster halo|

Alphas: `--surface-map-control` `0.990 0.004 283.5/0.95` Day / `0.230 0.024 268.0/0.97` Dusk; `--surface-scrim` `0.20 0.02 264/0.36`. Seasonals (`--season-accent`, chrome only): Spring #852252, Summer #0a5151, Autumn #6c3568, Winter #314874 (>= 7.08:1). `<meta name="theme-color">` syncs to #f3f4fa / #0c101a.

**WCAG 2.2:** `text-primary` (12.27–17.04:1), `text-secondary` (7.84–10.42:1), `text-on-accent` on `accent-primary`/`accent-deep` (7.38–11.48:1), `season-accent` (>= 7.05:1), `notice-accent` on `surface-notice`/`surface-raised` (7.13–8.72:1; never `surface-soft`) pass AAA. Clusters (`trees-cluster-count`) and `route-accent` medallions require `text-on-accent` (5.65–6.69:1 Day AA; 7.17–10.58:1 Dusk AAA; never `#000000`). Non-text (`focus-ring` 6.09–10.76:1, `control-muted` 4.90/4.48:1), pins vs halo (5.70–10.53:1), and `route-accent` vs canvas (6.02/7.30:1) pass >= 3:1 (1.4.11).

**Angle 5 Migration:** `--canopy-moss`->`--accent-primary`/`--phenology-canopy` (pins); `--canopy-deep`->`--accent-deep`; `--clay`/`--clay-route`->`--route-accent`/`--notice-accent`; `--border-subtle`/`--border-strong`/`--wash-*`->retired; map literals (`#c95f78`, `#b66a1e`, `#8c5f74`, `#346c8a`, `#4e7b59`, legacy clay route, `#fffdf7`, `#2474a6`, `oklch(.94 .045 55)`)->`--phenology-*`, `--route-accent`, `--map-halo`, `--focus-ring`, `--surface-notice` + `text-on-accent`.

**The Outdoor AAA Floor Rule.** Body, secondary, button, and notice text meets >= 7:1 AAA; cluster/medallion ink uses `text-on-accent` (>= 4.5:1 Day / >= 7:1 Dusk); controls and pins vs halos meet >= 3:1.

**The Dual-Encoded Marker Rule.** Color never acts alone; markers pair Pantone hue with silhouette/ring geometry and text labels.

**The Semantic Notice Band Rule.** Unreviewed loops, custom routes, and cautions use unboxed `--surface-notice` with `--notice-accent` — never perimeter outlines or light literals.

## Typography

0 KB system serif (Display, Headline, italic Scientific + `'Cultivar'`) and sans (Title, Body 62ch, uppercase Label), fixed in `rem` across 320px, 400px, and 200% zoom.

**The Zero-Download Field Font Rule.** Never load `.woff2` fonts; keep the bundle lean for offline walks.

**The Honest Measurement Rule.** Apply `tabular-nums` to distances, bearings, DBH, heights, durations, and counts, showing units, distance origin (`from your location` vs `from map centre`), `'Cultivar'`, and Title Case blocks.

## Layout

6-layer stack: (1) Positron/Dark Matter map; (2) symbols, route, medallions, dot; (3) 48px bar + `[List]`/`[Re-center]`; (4) 150ms combobox, `•••`, `WAITING` pill; (5) sheet/inspector; (6) confirm only for 5.6 MB 185,307-tree opt-in. `--inset-{top,right,bottom,left}` resolve `env(safe-area-inset-*)` and Capacitor 8 `SystemBars`.

Breakpoints: `320px` phone; `390–767px` 4-detent sheet (`map: 54px`, `peek: ~216px`, `half: 48dvh`, `full: top inset + 54px`), Dusk in `•••` < 540px; `< 560px` landscape 56px; `768–1023px` 400px / 64px rail; `>= 1024px` 420px (>= 640px map at 1280px). Standalone hides A2HS; 200% zoom wraps; `Map | List` keeps parity.

## Elevation & Depth

Open tonal planes (`--surface-canvas` -> `--surface-soft` -> `--surface-raised`) — zero outlines, `backdrop-filter`, or blur wash. Floating: `0 8px 24px oklch(0.32 0.025 70 / 0.12)` Day / `0 10px 34px oklch(0.08 0.012 68 / 0.42)` Dusk. Sheet: `0 -8px 28px oklch(0.32 0.025 70 / 0.18)` Day / `0 -10px 32px oklch(0.08 0.012 68 / 0.46)` Dusk.

**The Borderless Plane Rule.** Floating surfaces stay >= 95% opaque Day / >= 97% Dusk with zero 4-sided borders, frosted glass, or nested shadows.

## Shapes

Roles: `sheet` (`20px 20px 0 0`; `0px` rail), `control` (`12px`), `pill` (`999px`), `band` (`0px`) — zero boxed containers. Rows may use inset `border-bottom: 1px solid var(--divider-hairline)`.

Geometry: Blossom (`flower`, petal), fruit (`fruit`, diamond ring), mixed (`both`, ringed plum), giant (`large`, double ring), canopy (`other`, dot); 1.5–2px `--map-halo`; selected `3px` `--focus-ring`; `circle-radius: 22` (44px hit); `5px` solid (`reviewed`) vs `[2, 1.4]` dashed (`generated`/`custom`) `--route-accent` lines.

**The Unboxed Band Rule.** Provenance and safety notices sit on edge-to-edge unboxed tonal bands (`border: 0; border-radius: 0`), never bordered boxes or accent bars.

## Components

1.75px inline SVGs (`aria-hidden="true"`, zero emoji). States: `default`, `hover`, `focus-visible` (`2px solid var(--focus-ring)`, `offset: 2px`), `active`, `disabled`, `loading` (skeletons), `error` (`border: 0`).

- **Buttons (48px):** Primary (`--accent-primary`/`--text-on-accent`, hover `--accent-deep`), secondary (`--surface-soft`/`--text-primary`), link (44px), remove (`--notice-accent` on `--surface-raised`).
- **Top Bar (48px):** Wordmark, 150ms `role="combobox"` (`Species -> Specimens -> Trails`, max 5/group), `Near me` (keeps tree), `•••` (Dusk, A2HS, 5.6 MB opt-in).
- **Sheet:** `sheet-grip` (`--control-muted`), 44px `Map`/`Close`, spring (`mass: 1, stiffness: 420, damping: 42`, ~280ms; instant/`<= 100ms` reduced motion).
- **"Around Me" `peek` ($0):** `aria-live="polite"`, 44px local chips on 6,509 highlights (`All`, `Flowers & blossoms`, `Cherry blossoms`, `Fruit-tree families`, `Maples`, `Big shade & giants`), `15 min walk`/`30 min`/`3 Trails`, first row.
- **`WalkPlan`:** Unboxed band (`Human-reviewed trail` on `--surface-soft`; `Auto-suggested loop · Not human reviewed`/`Custom route · Not human reviewed` on `--surface-notice` + `--notice-accent`), `Flip loop`, `Customize` (forks `custom`), >= 44px stops/reorder, `[Apple Maps]`/`[Google Maps (3 corners)]`.
- **Inspector:** Record-vs-Reference split (eyebrow, `Display`, `'Cultivar'`, Title Case block + origin, 3 buttons, genus cues, City Record); empty `evidence-registry.json` hides 12-month bars; fruit families show `--surface-notice` *Look, Learn, Never Endorse*; safety/access `unknown`; 3 >= 44px trailheads.
- **Onboarding & SW:** 10s guide; post-value A2HS (Chromium + iOS 17.4–26, hidden standalone); `WAITING` pill (`Reload` keeps state).

## Do's and Don'ts

### Do:
- **Do** keep Daylight default and expose Dusk in `•••` below 540px.
- **Do** separate hierarchy via tonal planes, typography, and whitespace — never 4-sided borders.
- **Do** enforce 44px hits (48px default) across Map, Close, reorder, and circle-radius: 22.
- **Do** use unboxed `--surface-notice` bands with `--notice-accent` for unreviewed routes and *Look, Learn, Never Endorse*.
- **Do** use `--text-on-accent` on `--accent-primary` controls, `trees-cluster-count`, and `--route-accent` medallions.
- **Do** honor `prefers-reduced-motion: reduce` and keep `Map | List` parity.

### Don't:
- **Don't** add perimeter borders, boxed containers, corner blur washes, or `backdrop-filter`.
- **Don't** download 185,307 trees (5.6 MB) on an intent tap; filter locally on 6,509 highlights.
- **Don't** render empty 12-month phenology bars without verified bloom/harvest data.
- **Don't** use emoji as icons, markers, or pills; use 1.75px SVGs.
- **Don't** place `--phenology-canopy` on primary buttons or pair `--notice-accent` on `--surface-soft`.
- **Don't** trigger blocking modals on first open or premature geolocation prompts.
