# Treeways System Map (`docs/map/`)

A lightweight ICM System Map over Treeways (`feat/summer-pwa-retake`, anchored at `11b054e`). Source code remains the single source of truth; cards cite `path:line` and never duplicate specs.

## Where things live

| Path | Role |
|---|---|
| [CONTEXT.md](CONTEXT.md) | Map contract: walk protocol, `<8k` token budget, code-wins rule |
| [objects/CONTEXT.md](objects/CONTEXT.md) | Object card clusters (`01_`–`04_`, 12 verified cards) |
| [processes/_index.md](processes/_index.md) | Verified runtime & verification flows (generated index) |
| [effects/CONTEXT.md](effects/CONTEXT.md) | Angle 5 & 6 change-impact router ("if editing X, open Y") |
| [_meta/schema.md](_meta/schema.md) | Closed card types, frontmatter fields, and required sections |
| `_templates/` | Copyable starters (`object.md`, `process.md`) |
| `_tools/` | Standard-library scripts: `index.py` and `links.py` |

## Universe table (live vs. leftover vs. ghost)

| Artifact / Area | Universe | Meaning |
|---|---|---|
| `src/domain/{walk-plan,walk-generator,walk-anchor,field-guide,continuation,trails}.js` | **live** | In force (Angle 4 foundation); build and wire Angle 5 against these |
| `src/services/platform.js`, `src/data/{spatial-index,data.worker}.js`, `public/sw.js` | **live** | In force; platform seam, worker grid index, and `WAITING` SW handoff |
| `PRODUCT.md`, `DESIGN.md`, `docs/architecture/summer-pwa-blueprint.md` | **live** | Active Summer PWA Retake contracts |
| `docs/architecture.md` | **leftover** | Pre-retake 3-line summary; superseded by `summer-pwa-blueprint.md` |
| `src/ui/{field-guide-panel,walk-panel,a2hs-coach,icons,trail-browser,app-shell,tree-inspector}.js`, `src/styles/{tokens,base,app-shell}.css` | **live** | Updated in Angle 5 to Gate 3 Pantone Open Coastal Canopy Atlas tokens and lazy panels |
| `src/ui/{filters,route-builder}.js` | **leftover** | Superseded by local intent chips & unified `walk-panel.js` (kept for legacy test compatibility) |
| `P7` PMTiles + FlatGeobuf binary pipeline rewrite | **ghost** | Deferred to `v2.x` in the blueprint; do not implement during Summer PWA Retake |

## Name collisions

| Product term | Code / Legacy name | Notes |
|---|---|---|
| `WalkPlan` (unified walk) | `store.route` (legacy) | `src/domain/walk-plan.js` defines the canonical schema (`reviewed` / `generated` / `custom`); `store.js` still holds legacy `route` until Angle 5 wires it |
| Highlights pack (`6,509` trees) | Complete pack (`185,307` trees) | Highlights loads by default (`0` extra bytes); Complete pack (`5.6 MB gz`) requires explicit opt-in |
| `PlatformAdapter` | direct `navigator.*` | New code goes through `src/services/platform.js` so Capacitor 8 can wrap core without rewrites |
| Record Role (`City Field Record` vs `Reference`) | `"Municipal background tree"` | Legacy eyebrow string in `tree-inspector.js`; replaced by `classifyRecordRole()` in Angle 5 |
