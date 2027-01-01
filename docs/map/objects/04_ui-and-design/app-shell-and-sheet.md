---
type: object
title: App Shell & Bottom Sheet
description: Mobile-first shell, safe-area viewport, toolbar, and 4-state bottom sheet
cluster: 04_ui-and-design
universe: live
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
entity: src/ui/app-shell.js
---

# App Shell & Bottom Sheet

Standalone-ready shell (`createAppShell`) and accessible 4-state bottom sheet (`map`, `peek`, `half`, `full`) built for one-handed outdoor navigation inside `viewport-fit=cover` safe areas.

## Why this shape

Separating the full-bleed map canvas from a drag/keyboard-accessible sheet lets visitors browse intent chips and nearby trees in `peek` without hiding the map, while syncing `inert`/`aria-hidden` when collapsed to `map` on mobile viewports.

## Shape

- `index.html:5` enables `viewport-fit=cover`; lines `7-12` configure iOS/Android standalone PWA metadata and icons.
- `createAppShell()` returns `{ app, map, toolbar, searchSlot, actionsSlot, overflowBtn, overflowMenu, guideMenuBtn, themeMenuBtn, a2hsMenuBtn, sourcesMenuBtn, microGuide, microGuideOpen, microClose, inspector, sheet, inventoryToggle, routeCapsuleGroup, routeCapsule, routeCapsuleClear, offlineNotice, swUpdatePill, swReloadBtn }`.
- `createBottomSheet(content)` supports `STATES = ['map', 'peek', 'half', 'full']`, pointer + touch header drag (`> 32px` threshold, ignoring header action buttons), `ArrowUp`/`ArrowDown`/`Escape` keys, styled floating up/down pill handle (`Explore` / `Expand` / `Collapse` with rotating chevron), `Map` pill, and `Close` button.
- `routeCapsuleGroup` pairs the active walk capsule with a `44×48px` `Cancel active walk` button (`routeCapsuleClear`); `guideMenuBtn` and `microGuideOpen` lazily load `src/ui/onboarding-guide.js`.
- `inventoryToggle` exposes `role="switch"` for explicit opt-in from highlights to all public trees.

Citations: `index.html:5-14`, `src/ui/app-shell.js:4-184`, `src/ui/bottom-sheet.js:1-158`, `src/ui/onboarding-guide.js:1-74`

## Connected to

- **owns:** layout slots (`toolbar`, `mapActionsDock`, `offlineNotice`, `sheet`), sheet state machine
- **owned-by:** `src/main.js`
- **joins:** [Design Tokens & Theme](theme-palette.md), [Field Guide & Continuation](field-guide-card.md), [Platform Adapter](../01_state-and-platform/platform-adapter.md) (A2HS / SW update pill slots in Angle 5)
- **looks-like-but-is-not:** `src/core/store.js` `sheet` slice (sheet component manages drag/ARIA locally and notifies caller)

## If you change this

- **Hits:** `tests/bottom-sheet.test.js`, `tests/e2e/accessibility.spec.js`, `tests/e2e/visual.spec.js`, `src/styles/app-shell.css`
- **Does not hit:** `src/data/data.worker.js` or city build scripts

## Surfaces

| Surface | Role |
|---|---|
| `src/main.js` | mounts shell, wires slots, syncs sheet state |
| `tests/bottom-sheet.test.js` | verifies drag, keyboard, and `inert` behavior |

## See

- Source: `src/ui/app-shell.js`
- Source: `src/ui/bottom-sheet.js`
- Source: `src/ui/onboarding-guide.js`
- Source: `index.html`
