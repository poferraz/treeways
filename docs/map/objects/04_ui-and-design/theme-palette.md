---
type: object
title: Design Tokens & Theme
description: Locked Gate 3 Pantone tokens in DESIGN.md vs pre-Angle-5 tokens.css
cluster: 04_ui-and-design
universe: leftover
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
entity: src/styles/tokens.css
---

# Design Tokens & Theme

CSS custom property layer (`src/styles/tokens.css`) implementing Daylight and Dusk surfaces. **Status note:** `DESIGN.md` holds the **live** locked Gate 3 Pantone Open Coastal Canopy Atlas tokens; `src/styles/tokens.css` is **leftover** warm-paper OKLCH values awaiting Angle 5 replacement.

## Why this shape

Separating semantic tokens from `app-shell.css` allows switching the entire app between matte mineral-mist Daylight (`#f3f4fa`) and glare-free Dusk (`#0c101a`) via `:root[data-theme=dusk]` and matching `<meta name="theme-color">`.

## Shape

- Locked targets (`DESIGN.md`): `accent-primary: #344c7a`, `surface-canvas: #f3f4fa`, `surface-raised: #fbfbfe`, `surface-soft: #e3e4f0`, `surface-notice: #f8e3ec`, `text-primary: #20161c`, `text-secondary: #473a42`, `focus-ring: #20637d`, `route-accent: #82487e`, `notice-accent: #8d1939`, `phenology-bloom: #944e73`, `phenology-harvest: #b22e4e`, `phenology-canopy: #156464`, `touch-min: 44px`, `touch-target: 48px`.
- Current code (`src/styles/tokens.css:1-42`): still defines older warm OKLCH hues (`oklch(.965 .018 88)`, `--clay`, `--moss`, `--wash-yellow`, `--wash-pink`).
- `index.html:6` already sets `<meta name="theme-color" content="#f3f4fa" />` matching `THEME_COLORS.daylight` in `src/services/platform.js:4`.

Citations: `DESIGN.md:1-90`, `src/styles/tokens.css:1-42`, `index.html:6`, `src/services/platform.js:3-6`

## Connected to

- **owns:** Daylight and Dusk CSS custom properties, typography/spacing scale
- **owned-by:** `DESIGN.md` (Gate 3 design system spec)
- **joins:** [Platform Adapter](../01_state-and-platform/platform-adapter.md) (`THEME_COLORS`), [App Shell & Bottom Sheet](app-shell-and-sheet.md), [Map Controller & Layers](../03_data-and-map/map-layers.md)
- **looks-like-but-is-not:** `src/styles/base.css` (resets and typography rules)

## If you change this

- **Hits:** `src/styles/app-shell.css`, `src/map/tree-layers.js`, `src/map/route-layers.js`, `tests/e2e/visual.spec.js` (Angle 6 baseline update), `tests/e2e/accessibility.spec.js` (WCAG contrast)
- **Does not hit:** `src/domain/*` or `src/data/*`

## Surfaces

| Surface | Role |
|---|---|
| `src/styles/app-shell.css` | consumes tokens for shell, sheet, controls, and pills |
| Angle 5 Pantone screens (`pantone-01`..`05`) | visual acceptance target |

## See

- Source: `src/styles/tokens.css`
- Source: `DESIGN.md`
