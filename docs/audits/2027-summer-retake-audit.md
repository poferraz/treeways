# Treeways — 2027 Summer PWA Retake: Angle 1 Archaeological & Technical Audit

**Audit date:** 2026-12-31  
**Target repository:** `/Users/poferraz/Documents/Development/active/treeways` (local SSD copy of `poferraz/treeways.git`)  
**Branch / HEAD:** `feat/summer-pwa-retake` at `f287e7a` (`origin/main`; pre-filter local `d530d03` preserved on branch `archive/pre-filter-v1.0.0`)  
**Status:** Read-only Angle 1 deliverable — **no changes made to `src/`, `DESIGN.md`, `PRODUCT.md`, `index.html`, `public/`, or `.claude/settings.json`.**  
**Companion innovation portfolio:** [`2027-summer-systematic-innovation.md`](./2027-summer-systematic-innovation.md)

---

## Executive Summary & Baseline Status

Treeways already has a remarkably clean, honest, zero-framework core: a pure `src/domain/` layer, a `src/core/` store with zero DOM leaks, an offline-capable highlights pack (6,509 trees / 1.9 MB), three human-reviewed Vancouver trails (1,034 distinct City records), solid Playwright/Vitest/axe/Lighthouse CI gates (7 parallel jobs in `.github/workflows/ci.yml`), and strong daylight field-journal aesthetics.

However, **four structural blockers** currently stand between `HEAD` (`f287e7a`) and a frictionless, summer-ready native-feel mobile PWA:

1. **Production geolocation is blocked by HTTP headers:** `vercel.json:24` ships `Permissions-Policy: camera=(), microphone=(), geolocation=()`, disabling **Near me** on the deployed Vercel site.
2. **Headroom and memory architecture are strained:** `dist/assets/index.css` sits at **15,297 B / 15,500 B** (**203 B** left) and `coreEntry` sits at **17,896 B / 18,500 B** (**604 B** left). Worse, `src/main.js` fetches **all 185,307 trees** back from the Web Worker across `postMessage` and clones them a third time into MapLibre's worker whenever a user touches **any** filter or search—triggering a **30 MB** download that breaks offline.
3. **Standalone PWA polish is incomplete:** `index.html:5` lacks `viewport-fit=cover` (so existing `env(safe-area-inset-*)` CSS evaluates to `0px` on notched iPhones), `theme-color` is static, `.theme-button` is hidden below `540px`, `.review-notice` has a severe Dusk-mode contrast bug, `manifest.webmanifest` combines `"any maskable"` and omits `id`/`scope`/`screenshots`/`shortcuts`, and `public/sw.js` omits `trail-browser.js` + `registry.json` + icons while silently running `skipWaiting()` and caching unversioned JSON forever without `response.ok` checks.
4. **The walker loop has a chasm in the middle:** Curated trails take 4 taps to external Google Maps handoff (with unclickable stop rows and no distance-from-user), while finding nearby blossoms and building a 2-stop custom walk takes **9–11 taps**, hides the active filter, drops `trailMembership` / `cultivar` / `bloom.colour` / `foodSites`, renders an empty 12-month bar + harvesting disclaimer with zero recorded phenology data, and calls `map.setRoute(null)` on manual routes.

**Open upstream housekeeping noted (not modified in Angle 1):** GitHub `poferraz/treeways` has 5 open Dependabot PRs (#7 `@playwright/test`, #8 `vitest`, #9 `@axe-core/playwright`, #10 `jsdom`, #11 `geojson-vt`).

---

## (a) What Works Well Today (`HEAD` @ `f287e7a`)

| Area | Evidence (`file:line` / Commit) | Why Preserve It |
| --- | --- | --- |
| **Pure domain & state core** | `src/core/{actions,store}.js`, `src/domain/*.js` (11 of 12 files 100% pure JS; `evidence.js:78` uses only WHATWG `URL`) | Ready for Capacitor wrapping with zero rewrite of state or domain rules. |
| **Deterministic city-pack provenance** | `public/cities/vancouver/` (July 12, 2026 OGL snapshot: 185,845 source -> 185,307 accepted, 538 rejected; `docs/data-provenance.md:3-9`) | Honest municipal record foundation with SHA-256 snapshot pinning and empty `evidence-registry.json` rather than fabricated claims. |
| **Human-reviewed launch trails** | `data/cities/vancouver/trails-review.json` + `npm run city:validate-published` (`docs/trail-review-guide.md:1-31`) | Three reviewed ORS trails (*Mount Pleasant* 6.1 km loop, *Grandview-Woodland* 3.6 km, *Kitsilano* 3.3 km) with strict `NOT HUMAN REVIEWED` gate. |
| **Recent hardening (PRs #12–#16 + `f287e7a`)** | `8b4d822` (safe DOM error rendering + merged giant thresholds), `f4b65dd` (MapLibre `^6.19.0` + `Vary: Origin` SW fix + WebGL fallback tests), `3feb5fb` (`Near me` locating state + map-centre fallback), `f287e7a` (CSP & pinned CI actions) | Solid security, MapLibre resilience, and location-fallback baselines already verified in CI. |
| **Daylight editorial base & OKLCH tokens** | `src/styles/tokens.css:1-42`, `tests/e2e/visual.spec.js-snapshots/*.png` | Warm paper (`#f8f6ef`) matte surfaces, forest-green primary CTA, serif species title + italic Latin name read crisply in daylight at 1280/390/320 px. |
| **Comprehensive CI gate suite** | `.github/workflows/ci.yml` (7 jobs: `verify`, `browser-functional`, `browser-compatibility`, `accessibility`, `offline`, `responsive-visuals`, `lighthouse`), `package.json:19-47` | Gives fast regression safety for every angle of the retake. |

### Active Bundle Budget Snapshot (`scripts/check-bundle-budget.js` + `bundle-baseline.treeways-build-week.json`)

| Bucket | Baseline (gzip B) | Hard Cap (gzip B) | Remaining Headroom |
| --- | ---: | ---: | ---: |
| `coreEntry` (`index.js`, `data.worker-*.js`) | 17,896 | 18,500 | **604 B** |
| `onDemandTrail` (`trail-browser.js`) | 1,840 | 2,500 | **660 B** |
| `css` (`index.css`) | 15,297 | 15,500 | **203 B** |
| `cityData` (`vancouver.highlights.v2.1.0.json`) | 321,020 | 350,000 | **28,980 B** |
| `fullCityData` (`vancouver.v2.1.0.json`) | 5,572,860 | 5,600,000 | **27,140 B** |
| `defaultThirdParty` (`maplibre.js`, worker) | 458,638 | 465,000 | **6,362 B** |

> **Implication for Angles 2–5:** New UI flows (A2HS coach, 2-tap walk generator, richer field guide) cannot squeeze into **203 B CSS** / **604 B JS** headroom unless we either (1) split on-demand chunks (`import()`), (2) trim dead/redundant styles, and/or (3) explicitly propose a justified bundle-budget update during Angle 2 approval.

---

## (b) Git Archaeology: Retired Gems vs. Dead Weight

Audited `00e3206` (PR #16 `03b75dc`, which removed 12,163 lines across 44 files), `00e3206^`, `pre-build-week-2026-07-13`, `c401f13`, `archive/pre-filter-v1.0.0` (zero unique paths vs `00e3206^`), and untracked legacy files under `/Volumes/LaCie/00_development/archive/project-families/treeways/public-trees-legacy-with-local-docs`.

### Revive / Adapt

| Artifact | SHA & Path | Key Recovered Detail | Role in 2027 Summer Retake |
| --- | --- | --- | --- |
| **Motion & Sheet Physics** | `00e3206^`: `docs/design/motion-spec.md` | Critically damped spring `mass: 1, stiffness: 420, damping: 42` (`~280 ms`, zero bounce); timings `140 / 180 / 240 / 420 / 500 / 600 ms`; drag handle only (`36 px` snap step); `stopOrderVersion` stale-response guard; reduced motion `<= 100 ms` opacity-only. | Blueprint contract for native-feeling one-handed bottom sheet & interruptible map gestures. |
| **Responsive Wireframes** | `00e3206^`: `docs/design/responsive-wireframes.md` | Mobile `48 px` bar + `54 px` collapsed tab; tablet `400 px` side inspector (no bottom sheet unless `<560 px` tall); desktop `420 px` (`380–440 px` clamp) + `64 px` collapsed rail; `dvh`; `200%` text-zoom wrap; landscape `<560 px` summary bar. | Directly governs Angle 2 wireframes & Angle 5 edge-viewport verification. |
| **Interaction, IA & A11y Specs** | `00e3206^`: `docs/design/{interaction-spec,information-architecture,accessibility-spec,states-and-edge-cases}.md` | `role="combobox"` search (`150 ms` debounce, grouped `species -> nearby specimens -> neighbourhoods -> recent`, 5/group, never jump silently to record #0); `48 px` target / `44 px` floor / `36 px` map hit area; `2 px` `--focus-ring`; dual encoding (shape + text + color); keep selection on offline drop. | Fixes current `search.js` / `tree-layers.js` / `app-shell.css` gaps and enforces WCAG 2.2 AA/AAA parity. |
| **Content Guidelines** | `00e3206^`: `docs/design/content-guidelines.md` | `< 1 km` in `m`, `>= 1 km` in `km` (1 decimal); plain-language bearings (`north-west`); `"Not recorded"` (never `?`); walking times labeled as estimates; verb-object CTA labels. | Ready-to-adopt microcopy rules for honest field-guide storytelling. |
| **OKLCH Daylight/Dusk & Season Contract** | `00e3206^` & `pre-build-week-2026-07-13`: `DESIGN.md` | Clean separation of `--season-accent` (environmental) from `--phenology-{bloom,canopy,harvest,dormant}`; system sans + Georgia/Newsreader-style serif fallback avoids WOFF2 download bloat. | Anchors Angle 3 Stitch + `DESIGN.md` synthesis without risking mobile font budget. |
| **Pure i-Tree Tier-1 & Climate-Tier Math** | LaCie + `00e3206^`: `docs/superpowers/plans/2026-07-11-itree-tier1-benefits.md` | `annualBenefitsFor({speciesKey, dbhCm, condition})` with `CONDITION_FACTORS {good:1, fair:0.7, poor:0.4}`, 30-yr `projectionFor`, and Metro Vancouver `climateTier: 'very' \| 'suitable' \| 'marginal'`, `invasive`, `trial` across ~120 species (25 anchor species). | **Selective adapt only:** Useful for optional *modeled canopy context* card if sourced & caveated per i-Tree Eco DBH-only warnings (never exact per-tree ledgers). |
| **M3-B Human-Review Gate Rules** | LaCie + `00e3206^`: `docs/m3-b/README.md`, `docs/m3-b/review-tool.html` | Enforces `human-reviewed` status, rejects `ai\|agent\|model` reviewer names, enforces `'unknown'` on `accessibilityNotes` / `pedestrianPlausibility`, blocks unverified claim words (`safe`, `walkable`, `edible`, `bloom`, `harvest`) in narrative copy. | Gold-standard automated lint/guardrail pattern to preserve provenance integrity alongside generated 2-tap walks. |
| **Manifest/Icon Pipeline & SW Stabilization Notes** | `00e3206^`: `docs/superpowers/plans/2026-08-12-treeways-release-polish.md`; LaCie `tasks/todo.md` | Playwright icon generation (`scripts/generate-icons.mjs`), `tests/manifest.test.js`, cross-origin SW bypass, `feature-state` paint-expression migration. | Keep and extend (split `"any"` vs `"maskable"` icons, add `screenshots`/`shortcuts`, complete precache list). |

### Leave Retired (Dead Weight or Provenance/Safety Risk)

| Artifact | SHA & Path | Reason to Keep Retired |
| --- | --- | --- |
| **`categorized_species.json` & `scratch/extract_species.js`** | `00e3206^`: `src/data/categorized_species.json` (316 species / 51,686 trees), `scratch/extract_species.js` | Regex/common-name heuristics (`common.includes('CHERRY')`) invent unverified bloom/harvest dates and unsafe `"edible"` labels without per-specimen pesticide, heavy-metal, or access checks (violates `docs/data-provenance.md` and Shackleton et al. 2017 *Look, Learn, Never Endorse*). |
| **`curated_trees.json` (v1 10k JS bundle)** | `00e3206^`: `src/data/curated_trees.json` | 608 KB static v1 pack superseded by the versioned `public/cities/vancouver/` pipeline. |
| **Unwired v2 code stubs** | `00e3206^`: `src/domain/phenology-score.js`, `src/services/phenology/*`, `src/services/routing/*`, `c401f13:src/services/routing/osrm-provider.js`, `src/core/selectors.js`, `src/services/http-client.js` | Empty 1–3 line abstractions; `shade-scorer.js` has no backing shade geometry; public `router.project-osrm.org` demo server has no SLA. |
| **Arboreal Obsidian dark-glass spec** | `00e3206^`: `docs/superpowers/specs/2026-07-11-vancouver-public-trees-design.md` | Permanent dark glass fails outdoor sunlight readability and violates `PRODUCT.md`. |
| **Historical Build Week checklists** | `00e3206^`: `docs/plans/2026-07-11-*`, `docs/submission-checklist.md` | Superseded event artifacts. |

---

## (c) PWA Installability, Standalone Native-Feel, Offline & Capacitor Gaps

Cross-referenced against `hyperresearch` report [`final_report_pwa-map-native-capacitor-7d0189.md`](file:///Users/poferraz/.gemini/antigravity/scratch/ai-os-restructure/hyperresearch-vault/research/notes/final_report_pwa-map-native-capacitor-7d0189.md) (25 sources, `run finish: passed`).

### 1. Security Header & Permission Blocker
- **`vercel.json:24`** sets `Permissions-Policy: camera=(), microphone=(), geolocation=()` — **blocks Geolocation (`Near me`) in production**. Must become `geolocation=(self)` (and verify `/sw.js` gets `Cache-Control: no-cache, max-age=0, must-revalidate`).

### 2. Standalone Chrome, Safe Areas & Installability
- **`index.html:5`:** Missing `viewport-fit=cover` — renders every existing `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)` in `src/styles/app-shell.css` as `0px` on notched iOS devices and prevents true edge-to-edge layout on **Android Chrome 135+** (removing the retracting gesture-bar chin).
- **`src/styles/app-shell.css`:** Omits `env(safe-area-inset-left)` and `env(safe-area-inset-right)` on `.toolbar`, `.bottom-sheet`, `.map-actions-dock`, `.skip-link`, and `.search ul` (clips in landscape notch / Dynamic Island). Better token pattern: `--inset-top: var(--safe-area-inset-top, env(safe-area-inset-top, 0px))` so **Capacitor 8 `SystemBars` (`insetsHandling: "css"`)** drops in cleanly later.
- **`index.html:6-10`:** Missing `apple-mobile-web-app-capable`, `mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, and `apple-mobile-web-app-title`; `<meta name="theme-color" content="#f8f6ef">` is **never dynamically updated** for Dusk mode (`src/main.js:145-160`). Also note `.theme-button` is `display: none` below `540px` (`app-shell.css:86,314`), and there is no `prefers-color-scheme: dark` bootstrap.
- **`public/manifest.webmanifest:1`:**
  - Missing `id: "/"`, `scope: "/"`, `description`, `categories`, `shortcuts` (e.g., *Walk Around Me*, *Reviewed Trails*, *Near Me*), and `screenshots` (`narrow` + `wide` for Chromium Richer Install UI).
  - Combines `"purpose": "any maskable"` on both `icon-192.png` and `icon-512.png` — split into separate `any` and padded `maskable` entries.
- **No A2HS / Standalone UX:** Zero `beforeinstallprompt` listener, zero `display-mode: standalone` detection, and zero iOS Safari Share-sheet coaching (critical on **iOS 26**, where every Home Screen site opens as a web app by default unless the user toggles *Open as Web App* off).
- **CSS contrast defect in Dusk mode:** `.review-notice` (`app-shell.css:290`) hardcodes bright cream `oklch(.94 .045 55)` while Dusk text flips to light `oklch(.93 .012 88)`; `#map` (`app-shell.css:17`) and `src/map/map-style.js:1` (Carto Positron) stay bright in Dusk.

### 3. Service Worker, Offline Resilience & Storage Durability
- **`scripts/inject-sw-version.js:15-23`:** Omits `assets/trail-browser.js`, `/cities/registry.json`, `/icon.svg`, `/icon-192.png`, `/icon-512.png`, and `/apple-touch-icon.png` from precaching -> Trails tab breaks offline if never visited online.
- **`public/sw.js:3,29,63-75`:** Preserves `DATA_CACHE` (`urban-canopy-data-v2`) forever across SW versions and serves `/cities/*` cache-first -> unversioned `/cities/vancouver/manifest.json` and `/cities/registry.json` go permanently stale after first cache.
- **`public/sw.js:52-55,67-70,84-87`:** Missing `response.ok` guard before `cache.put()` (caches 4xx/5xx responses).
- **`public/sw.js:57`:** `caches.match(event.request)` lacks fallback to `'/'` / `ignoreSearch: true` for deep links (`/?tree=...`) offline.
- **`public/sw.js:12,34` + `src/main.js:423`:** Silent `skipWaiting()` + `clients.claim()` with no `waiting`-worker toast, no `visibilitychange` `registration.update()`, no `controllerchange` handoff preserving map camera, and no `.catch()` on `register()`.
- **Storage eviction:** WebKit grants standalone PWAs up to 60%/80% disk quota (vs. 15%/20% in embedded `WKWebView`), yet `navigator.storage.persist()` is never requested and offline eviction can still purge an origin atomically—meaning pack downloads need explicit size disclosure, `storage.estimate()` checks, and one-tap re-download recovery.

### 4. WebGL Context Loss & Memory Architecture (Critical for Standalone + Capacitor)
- **Triple-copy 185,307-tree heap bug:** `src/main.js:52-55,295-296` calls `worker.queryBounds(manifest.bounds)` to pull **all 185,307 decoded tree objects** back to the main thread (`allTrees`), maps them into 185,307 GeoJSON Features, and sends them into MapLibre's worker—creating 3 concurrent copies plus a 30 MB `JSON.parse()` spike. On iOS/Android standalone WebViews, this risks memory-kill crashes.
- **MapLibre v5/v6 context-loss guards:** Needs `webglcontextlost` (`event.preventDefault()`) + `isContextLost` guard around `ResizeObserver` / `map.resize()` + `visibilitychange` `triggerRepaint()` recovery + one-tap *Reload Map* fallback (avoiding MapLibre issues #7022 & #8837).
- **Spatial format roadmap:** `scripts/city/pmtiles.js` already exists in `scripts/` (unwired in `src/`). Deep Research 1 & 2 converge on a **hybrid architecture**: static **PMTiles** vector tiles (served offline via `CacheFirst` + `RangeRequestsPlugin` `206` slicing) for rendering 185k dots + compact **FlatGeobuf** (packed Hilbert R-tree) viewport slices (or slim worker pack) for fast local loop generation & *Where else nearby* queries.

### 5. Capacitor 8 App-Store Readiness Seams
- **Clean layers (no rewrite needed):** `src/core/` and `src/domain/` have zero DOM/MapLibre/Capacitor coupling.
- **Adapter seams needed behind a thin `PlatformAdapter`:**
  - `src/services/geolocation.js` -> `LocationService` (`navigator.geolocation` / `@capacitor/geolocation`; remember Apple requires both `NSLocationWhenInUseUsageDescription` and `NSLocationAlwaysAndWhenInUseUsageDescription` in `Info.plist` for `ion-ios-geolocation`).
  - `src/services/connectivity.js` -> `ConnectivityService` (`navigator.onLine` / `@capacitor/network`).
  - `src/data/{city-loader,data.worker,worker-client}.js` -> `TreeRepository` + `AssetTransport` (web worker vs. native filesystem/SQLite pack store to escape `WKWebView`'s 15%/20% quota).
  - `src/main.js` (`localStorage`, `serviceWorker.register`, `location.reload`, `matchMedia`) + external map URLs (`route-builder.js`, `tree-inspector.js`, `trail-browser.js`) -> `Prefs`, `SystemBars`, `Share`, `Haptics`, `MapHandoff` adapters.
  - **Guideline 4.2 / 4.2.3(ii) readiness:** Bundle shell locally inside `webDir`, disclose optional offline pack sizes before download, prove Airplane Mode utility, and add haptics + native sheet polish + clear App Review Notes.

---

## (d) Outdoor Walker Loop UX Friction Audit

Cross-referenced against `hyperresearch` report [`final_report_urban-canopy-walk-ux-f3a51b.md`](file:///Users/poferraz/.gemini/antigravity/scratch/ai-os-restructure/hyperresearch-vault/research/notes/final_report_urban-canopy-walk-ux-f3a51b.md) (26 sources, `run finish: passed`).

### Tap-by-Tap Baseline Today

| Journey | Current Taps | Key Friction Points Observed |
| --- | ---: | --- |
| **Open -> Reviewed Trail -> External Maps** | **4 taps** (7+ to inspect a tree on the trail) | Initial distances calculate from `VANCOUVER_CENTER`, not GPS; duplicate `Near me` / `Trees near me` buttons (`main.js:110` + `tree-inspector.js:29`); `trail-browser.js` cards show no distance-from-user or seasonal context; `.trail-size-key` pills look clickable but aren't (`trail-browser.js:15-17`); `trail-stop-list` `<li>` rows are **unclickable static text** (`trail-browser.js:56-71`); Google Maps handoff exits the app and loses ORS geometry (and mobile Google Maps URLs cap at **3 intermediate waypoints** / 2,048 chars!). |
| **Open -> Find Nearby Blossoms -> 2-Stop Custom Walk -> Maps** | **9–11 taps** | Tapping **any** filter unconditionally calls `setInventoryMode('all')` (`src/main.js:163`), triggering a **30 MB** fetch (fails offline!); no seasonal/"notable now" filter (genus-only `Flowering families` year-round); filter popover stays open after selection & covers mobile viewport (`app-shell.css:352`); `Filters` button shows no active badge; `Near me` **clears active tree selection** (`main.js:133`); `Add to route` keeps user trapped in `full` sheet (`tree-inspector.js:136-141`), requiring Close -> re-browse -> re-open (+3–4 taps/stop). |

### Structural Chasm: `trail-browser.js` vs. `route-builder.js`
- `trail-browser.js` renders rich `clusterStops` + pre-routed GeoJSON `LineString` + exact km, yet **cannot be edited, forked, or stopped-through**.
- `route-builder.js` holds flat `{id, commonName, latitude, longitude}` stops, calls **`map.setRoute(null)`** (`src/main.js:377`, hiding the route entirely — plus `route-layers.js:12` expects `stop.anchor.longitude`, a shape mismatch!), displays **zero distance or duration estimate**, and lives **only in memory** (wiped on refresh).
- **Missing middle rung:** A **2-tap "Walk Around Me"** generator (15 min / 30 min / Loop) modeled as a prize-collecting Orienteering Problem (1.0–2.1 km effective budget, 350–700 m radius) with block-face corridor clustering (`P_cluster = P_max · (1 + α ln n)`), angular-sector sweep + convex-hull anchors (no zig-zags), and arterial crossing penalties (GDCI: crossings every 80–100 m; avoid >200 m).

### Field-Guide Storytelling Gaps (`src/ui/tree-inspector.js`)
- **`curated: false` hardcoded on all 185,307 records** (`src/data/city-schema.js:26`) -> every tree wears the cold eyebrow `"Municipal background tree"`.
- **Contradictory empty phenology UI (verified in desktop/390/320 PNG snapshots):** Shows `"Seasonal timing not recorded"` pill **plus** an empty 12-month bar **plus** `"Confirm local rules and conditions before harvesting"` even though Vancouver's `evidence-registry.json` is empty.
- **Unused data already in the city pack:** `cultivar` (dropped in `city-schema.js:26`), `trailMembership` (validated then discarded in `data.worker.js:25`), `bloom.colour`, `canopySpreadM` / `canopyProvenance`, `foodSites` (169 sites, completely unused), and `classifyGiant(tree)`.
- **No "Where else nearby?" continuation:** Zero chips for *"More [Species] nearby"*, *"Other trees on this block"*, or *"Part of [Trail Name]"*.
- **No 4-sense ID cues:** Missing Flower · Leaf · Bark · Habit micro-cues and human-scale trunk sizing (per Kew Garden Explorer separation of *Municipal Record* vs *Species Reference*).
- **Unfriendly municipal formatting:** All-caps `"1803 E 1ST AV"` and no neighbourhood label on individual tree cards.

### Outdoor One-Handed Ergonomics & Sunlight Polish
- **Touch targets below 44 px floor:** `.stop-controls button` is `40 px` (`app-shell.css:268`), `.sheet-map-button, .sheet-close` are `42 px` (`app-shell.css:131`), mobile `.icon-button` can shrink horizontally `< 44 px` (`app-shell.css:348`), and MapLibre tree hit radius is `18 px` (`36 px` diameter, `tree-layers.js:58`) — whereas **49% one-handed / 36% cradled / 15% two-handed** field grips and WCAG 2.2 SC 2.5.5 favor `44–48 px` targets plus visible grabber + explicit close button (NN/G).
- **Outdoor sunlight contrast:** Keep matte high-contrast daylight surfaces (`>= 7:1` goal for primary text Outdoors, `>= 3:1` non-text halos around map dots & route lines), and add distinct marker shapes/rings (SC 1.4.1) so phenology and categories never rely on color alone.
- **Visual snapshot check:** At 320 px (`mobile-320-selected-tree-chromium-linux.png`), `Add to route` wraps cleanly across 2 lines, top bar stays unclipped, and contrast is strong—proving the warm paper visual foundation is worth evolving rather than throwing away.

---

## (e) Gate 1 Scoping Decisions & Cross-Reference

See [`2027-summer-systematic-innovation.md`](./2027-summer-systematic-innovation.md) for the full 6-layer innovation portfolio (`P1`–`P14`, 6 causal clusters, 6 spotlight evaluations with Dual Selling-In/Selling-Out + Rickards's Three Questions + *Yes-But* safeguards).

**Decisions needed from you to exit Gate 1 and enter Angle 2 (`docs/architecture/summer-pwa-blueprint.md`):**
1. **Architecture & Bundle Budget:** Do we adopt the **hybrid highlights + local spatial slice / PMTiles** path (and formally allow a right-sized budget update in `bundle-baseline.treeways-build-week.json` for on-demand chunks), or keep the current JSON pack format and strictly fix `coreEntry`/`css` headroom + lazy chunks?
2. **2-Tap "Walk Around Me" Geometry:** Client-side straight-line/corridor loop preview (zero external API, works 100% offline, clearly badged *Generated loop · Not human reviewed*) + compressed **3-corner Google Maps** & **Apple Maps** handoff, or also evaluate a build/proxy street-snapper (Valhalla/OSRM)?
3. **Phenology & Botanical Storytelling Scope:** For `v2.0` Summer launch while `evidence-registry.json` stays empty, should we (a) ship clean **provenance-first species/habit/giant/4-sense structural cues** sourced from a reviewed open licence + suppress empty bloom bars, AND/OR (b) selectively adapt the recovered **Metro Vancouver climate-tier / i-Tree modeled canopy context** with strict *modeled estimate* & *Look, Learn, Never Endorse* framing?
4. **Shortlisted `/systematic-innovation` mechanisms** to weave into the Angle 2 Blueprint (e.g., *P1 Corridor-Cluster Loop Engine*, *P2 Proof-of-Value A2HS Gate*, *P4 Dual-Layer Evidence Card*, *P6 Filter-Local First*, *P9 "One Tree Is a Trailhead"*, *P12 PlatformAdapter Spine*).
5. **Dependabot PRs (#7–#11) & `vercel.json:24`:** Fold the `geolocation=(self)` fix into Angle 4 (Milestone A) and keep Dependabot bumps separated or triage them first?
