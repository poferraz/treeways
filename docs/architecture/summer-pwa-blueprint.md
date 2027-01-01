# Treeways — Summer PWA Retake: Angle 2 Product Blueprint & Architecture

**Status:** Angle 2 deliverable — **structural blueprint only (no visual reskinning, colors, or code edits yet).**  
**Branch / Baseline:** `feat/summer-pwa-retake` atop `aa1d294` (Angle 1 audit committed).  
**Cost invariant:** **$0 external API cost.** Every runtime feature executes 100% client-side on static assets/city packs, with zero-key deep-link URL handoffs to Apple Maps and Google Maps. No runtime Valhalla, OSRM, OpenRouteService, Mapbox, Google Directions, or LLM API calls.  
**Paired deliverable:** Draft [`PRODUCT.md`](../../PRODUCT.md).

---

## 1. Locked Gate 1 Architectural Decisions

Selected innovation bundle from [`2027-summer-systematic-innovation.md`](../audits/2027-summer-systematic-innovation.md): **`Bundle A + B + P14`** ($0 API cost).

| Innovation ID | Decision | Structural Outcome in `v2.0` |
| --- | --- | --- |
| **`P11`** | Time-budget & intent `peek` entry | Replace cold species-search home card with 1-thumb intent chips + `15 min` / `30 min` / `3 Trails` pills. |
| **`P1`** | Client-side Corridor-Cluster Loop Engine | Generate 3–5 stop non-zig-zag loops purely in `src/domain/walk-generator.js` (`0` API cost, works offline). |
| **`P14`** | Static Arterial-Impedance Scoring | Penalize crossings of designated Vancouver arterial corridors via normalized `tree.address` matching (`0` API cost). |
| **`P6`** | Filter-Local-First + Opt-In Full Pack | Run search, filters, and loops on cached 6,509-tree highlights (`0` bytes fetched); gate 185,307-tree pack (`5.6 MB gz`) behind explicit size-disclosed button. |
| **`P8`** | Unified `WalkPlan` Contract | One canonical schema uniting `reviewed` trails, `generated` loops, and `custom` routes; fixes `stop.anchor.longitude` mismatch and enables live map polylines + clickable trail stops. |
| **`P10`** | Split In-App Overview + 3-Corner Handoff | Keep full polyline and stop list inside Treeways offline; compress loops `> 3` intermediate stops to 3 defining corners for Google Maps mobile URLs (plus Apple Maps handoff). |
| **`P4`** | Record-vs-Reference Split Card | Separate verified City specimen facts (preserving `cultivar`, formatted street block, human-scale trunk size) from general genus traits; replace generic `"Municipal background tree"` eyebrow. |
| **`P9`** | "One Tree Is a Trailhead" Continuation | Stop discarding `pack.trailMembership` in `data.worker.js`; expose *sister specimens*, *nearby cluster / 15-min loop from here*, and *trail membership*. |
| **`P13`** | Empty-Registry Honesty Subtraction | Hide empty 12-month bloom bar and harvesting disclaimer whenever `bloom === null && harvest === null`; keep *Look, Learn, Never Endorse* street-tree notice on fruit-bearing families. |
| **`P2`** | Post-Value Eviction-Shield A2HS Coach | Non-blocking 10-second micro-guide + contextual install prompt after real value (Chromium `beforeinstallprompt`; iOS 17.4–26 *Share -> Add to Home Screen + keep "Open as Web App" on*). |
| **`P3`** | Graceful `WAITING` SW Update Handoff | Remove silent `skipWaiting()`; check updates on `visibilitychange`; show reload pill restoring camera/filter/walk state; fix precache, `response.ok`, and unversioned manifest staleness. |
| **`P12`** | `PlatformAdapter` Spine | Isolate geolocation, connectivity, storage, system bars, haptics, share, install/update prompts, and map handoff behind one port interface for zero-rewrite Capacitor 8 wrapping. |
| **Header Fix** | `vercel.json:24` | Change `Permissions-Policy` from `geolocation=()` to `geolocation=(self)` in Angle 4 (Milestone A). |

**Explicitly deferred for `v2.x` (out of scope for `v2.0` Summer Launch):**
- **`P7` (Full PMTiles + FlatGeobuf binary pipeline rewrite):** Documented as the future multi-city scale upgrade once `P6` + worker-owned spatial grid index remove the current 3× 185k-object main-thread clone.
- Runtime paid routing/tile/LLM APIs, user accounts, crowdsourced bloom feeds, and unverified edibility/live-bloom claims.

---

## 2. End-to-End User Journeys & Tap Budgets

### Tap-Count Improvement Target

| Core Walker Task | `HEAD` (`f287e7a`) | `v2.0` Blueprint Target | Network / API Cost |
| --- | ---: | ---: | --- |
| Open app -> see nearby notable trees | Scroll/expand `peek` (1–2 taps) | **0 taps** (intent chips + preview inside `peek`) | `0` extra bytes (precached 1.9 MB) |
| Start a curated neighbourhood trail | 4 taps (stops unclickable) | **2–3 taps** (`3 Trails` -> trail card; clickable stops) | `0` API cost (static ORS geometry) |
| Generate a 15- or 30-min local blossom walk | **N/A** (9–11 taps manual + 30 MB fetch) | **2 taps** (intent chip -> `15 min` / `30 min`) | `0` bytes / `$0` API cost |
| Inspect a tree -> jump to sister specimen / trail | Not supported (dead end) | **1 tap** (*"Where else nearby"* chip) | `0` bytes (local worker query) |
| Hand off walk to Apple Maps / Google Maps | 1 tap (Google only, drops >3 stops silently) | **1 tap** (platform-aware + 3-corner notice) | `$0` (zero-key URL scheme) |

### Journey 1 — First-Time Mobile Web Visitor -> Instant Value -> A2HS & Standalone Launch

```mermaid
flowchart TD
    A["Cold open mobile web (0 taps)"] --> B["Mount precached highlights map + peek sheet (no modal, no GPS prompt)"]
    B --> C["Dismissible 10-sec micro-guide pill (non-blocking)"]
    B --> D["Walker takes action: Intent / 2-tap walk / Inspect tree"]
    D --> E{"Value milestone reached? (Walk generated, 2nd stop saved, or 3rd tree read)"}
    E -- "No" --> D
    E -- "Yes" --> F{"Already standalone or dismissed < 14d?"}
    F -- "Yes" --> G["Continue uninterrupted (quiet menu item remains)"]
    F -- "No" --> H{"Platform detection"}
    H -- "Android Chromium (beforeinstallprompt)" --> I["Contextual A2HS card: faster offline open + eviction-shield framing"]
    H -- "iOS Safari 17.4-26" --> J["Visual Share -> Add to Home Screen coach + keep 'Open as Web App' on"]
    H -- "Other browser" --> G
    I --> K["Standalone Home Screen launch (display-mode: standalone, viewport-fit=cover)"]
    J --> K
    K --> L["Dynamic Daylight/Dusk theme-color + silent navigator.storage.persist() request"]
```

- **No cold-boot walls:** Zero login, zero geolocation prompt before explicit intent, zero first-paint install banner.
- **10-second micro-guide:** One compact dismissible strip above the `peek` sheet explaining *"Pick a mood + 15 min for a nearby walk, or tap any tree."* Auto-retires permanently after dismissal or first completed walk.

### Journey 2 — Returning Installed PWA Walker (Offline, SW Update & WebGL Recovery)

```mermaid
sequenceDiagram
    participant U as Walker (Standalone PWA)
    participant A as App Shell (main.js)
    participant SW as Service Worker (sw.js)
    participant W as Data Worker (grid index)
    participant M as MapLibre Canvas

    U->>A: Open Home Screen icon
    A->>SW: Request shell + trail-browser + icons + highlights pack
    SW-->>A: Serve precached assets (offline-ready immediately)
    A->>W: loadCity(highlights.json) + retain trailMembership
    W-->>A: Ready summary + viewport GeoJSON slice (no allTrees clone)
    A->>M: Paint map + restore saved WalkPlan / camera state

    Note over U,SW: Foreground resume (visibilitychange -> visible)
    A->>SW: registration.update()
    SW-->>A: New worker enters 'waiting' state (never auto-skipWaiting)
    A-->>U: Show non-blocking pill: "Update ready — Reload"
    U->>A: Tap Reload
    A->>SW: postMessage({ type: 'SKIP_WAITING' })
    SW-->>A: controllerchange event
    A->>A: Reload restoring URL/session camera + filter + WalkPlan

    Note over U,M: GPU suspend/resume hazard
    M-->>A: webglcontextlost (event.preventDefault())
    A->>A: Pause ResizeObserver resize + animations (isContextLost = true)
    A->>M: On visible & !isContextLost, single deferred resize() + triggerRepaint()
    A-->>U: If recovery fails after timeout, show 1-tap "Reload Map" fallback
```

- **Unversioned JSON fix:** `/cities/registry.json` and `/cities/vancouver/manifest.json` switch to network-first / stale-while-revalidate with `response.ok` guard; versioned pack filenames (`vancouver.highlights.v2.1.0.json`) remain cache-first.
- **Precache completeness:** Precaches `assets/trail-browser.js` (and any new lazy UI chunks), `/cities/registry.json`, `/icon.svg`, `/icon-192.png`, `/icon-512.png`, and `/apple-touch-icon.png`. Navigation fallback resolves offline deep links (`/?tree=...`) to `'/'`.

### Journey 3 — "Around Me" Intent Discovery & Geolocation State Machine

```mermaid
stateDiagram-v2
    [*] --> IdleMapCentre: Cold open (VANCOUVER_CENTER)
    IdleMapCentre --> LocatingUserIntent: User taps Near me OR duration pill
    LocatingUserIntent --> GrantedLiveOrigin: Fix received (<= 10s, coarse OK)
    LocatingUserIntent --> FallbackMapCentre: Denied / timeout / unavailable
    GrantedLiveOrigin --> LocatingUserIntent: User taps Re-locate
    FallbackMapCentre --> LocatingUserIntent: User retries Near me (only if not hard-denied)

    state "Discovery Tier (orthogonal)" as Tier {
        [*] --> HighlightsLocal: 6,509 trees (0 bytes, offline-safe)
        HighlightsLocal --> ConfirmFullPack: User taps "Load all 185,307 trees (5.6 MB)"
        ConfirmFullPack --> FullPackLoaded: User confirms + storage.estimate() OK
        ConfirmFullPack --> HighlightsLocal: Cancel / offline / low storage
    }
```

- **Canonical intent chips:**
  1. `All highlights` (default)
  2. `Flowers & blossoms` (`PRUNUS`, `MALUS`, `MAGNOLIA`, `CORNUS`)
  3. `Cherry blossoms` (`commonName` matches `CHERRY` within `PRUNUS`)
  4. `Fruit-tree families` (`MALUS`, `PYRUS`, `PRUNUS`, `FICUS`)
  5. `Maples` (`ACER`)
  6. `Big shade & giants` (`classifyGiant(tree).isGiant || isLargeRecordedTree(tree)`)
- **Two fixes over `HEAD`:**
  1. Selecting an intent chip filters **locally** on the 6,509 highlights pack (`0` network bytes, works offline), auto-closes any filter popover, and displays the active chip count clearly.
  2. Triggering `Near me` while inspecting a tree **never clears the active tree selection** — it updates distance/bearing relative to live position and offers a non-destructive toast (*"Location updated — distances refreshed"*).
  3. Single canonical `Near me` control in the top bar (removing the duplicate sheet button).

### Journey 4 — 2-Tap "Walk Around Me" vs. Reviewed Trails vs. Custom Stop Editing -> Handoff

```mermaid
flowchart LR
    T0["Peek sheet: Intent chip (default: Notable nearby)"] --> T1{"Tap 2: Walk choice"}
    T1 -- "15 min" --> G1["WalkGenerator: ~1.1 km / 380m radius / 3-4 stops"]
    T1 -- "30 min" --> G2["WalkGenerator: ~2.1 km / 700m radius / 4-5 stops"]
    T1 -- "3 Trails" --> R1["Reviewed catalogue sorted by distance from active origin"]

    G1 --> WP1["WalkPlan (origin: 'generated') badge: Auto-suggested loop · Not human reviewed"]
    G2 --> WP1
    R1 --> WP2["WalkPlan (origin: 'reviewed') badge: Human-reviewed trail (pinned ORS polyline)"]

    WP1 -- "Flip CW/CCW" --> WP1
    WP1 -- "Add/remove/reorder stop" --> WP3["WalkPlan (origin: 'custom') badge: Custom route · Not human reviewed"]
    WP2 -- "Customize a copy" --> WP3

    WP1 --> HO["In-app map polyline + clickable stop list + zero-key Maps handoff"]
    WP2 --> HO
    WP3 --> HO
    HO --> AM["Apple Maps URL (iOS) — native walking directions"]
    HO --> GM["Google Maps URL — max 3 intermediate corners (25/50/75%) disclosed clearly"]
```

| Dimension | Reviewed Trail (`origin: 'reviewed'`) | Generated Loop (`origin: 'generated'`) | Custom Route (`origin: 'custom'`) |
| --- | --- | --- | --- |
| **Source** | `trails-review.json` (Paulo-reviewed) | Client-side `walk-generator.js` (`$0` API) | Manual picking or edited copy of reviewed/generated |
| **Badge (immutable rule)** | `Human-reviewed trail` | `Auto-suggested loop · Not human reviewed` | `Custom route · Not human reviewed` |
| **Map geometry** | Pinned ORS `LineString` | Ordered cluster-to-cluster polyline + stop rings | Ordered stop polyline + stop pins (fixes `setRoute(null)`) |
| **Distance label** | Pinned routed distance (`km`) | `~X.X km est. (grid)` (`1.32×` factor disclosed) | `~X.X km est. (grid)` (`1.32×` factor disclosed) |
| **Stop interaction** | Clickable -> pan map & inspect member trees | Clickable -> pan map, flip CW/CCW, inspect/remove | Clickable -> pan map, move earlier/later, remove |
| **Safety/access wording** | `unknown` (strict `trails.js` rules) | `unknown` (same `UNSUPPORTED_CLAIM` discipline) | `unknown` |
| **Persistence** | Bundled in city pack | Session / Prefs (`PlatformAdapter`) | Persisted in Prefs across reloads |

### Journey 5 — Field-Guide Storytelling Inspector & "Where Else Can I Go?"

```mermaid
flowchart TD
    S0["Select tree (map pin, list row, trail stop, or search result)"] --> S1["Half detent (standing glance, 20-40s)"]
    S1 --> H1["Record eyebrow + Common Name + italic Genus species 'Cultivar'"]
    S1 --> H2["Title-cased street block + distance & bearing + 3 actions: 15-min loop here / Add to walk / Directions"]
    S1 --> H3["Quick Recognition Strip (Habit · Bark · Leaf · Family cue, genus-level static reference)"]
    S1 --> S2["Expand to Full detent (bench read)"]
    S2 --> F1["City Field Record: human-scale height + DBH + giant badge + snapshot source"]
    S2 --> F2{"Has verified bloom/harvest in evidence-registry?"}
    F2 -- "Yes" --> F3["Honest climatological band (unverified live) + caution"]
    F2 -- "No (empty registry)" --> F4["Suppress empty 12-mo bar & harvest boilerplate (P13) + single honest note"]
    S2 --> F5["Fruit family? -> 'Look, Learn, Never Endorse' street-tree notice"]
    S2 --> F6["Where Else Can I Go? (P9): Sister specimens / Nearby block cluster / Exact trailMembership jump"]
```

---

## 3. Application & Bottom-Sheet State Machine

```mermaid
stateDiagram-v2
    [*] --> MapPeek: Boot complete (mobile < 768px)
    MapPeek --> MapTab: Drag handle down / tap Map / pan map
    MapTab --> MapPeek: Tap "Explore" tab / drag up
    MapPeek --> SheetHalf: Pick intent loop / tap tree / select trail
    SheetHalf --> SheetFull: Drag handle up / tap "More detail"
    SheetFull --> SheetHalf: Drag handle down / tap "Less detail"
    SheetHalf --> MapPeek: Tap Close (X) -> restore trigger focus
    SheetFull --> MapPeek: Tap Close (X) -> restore trigger focus

    state "View Mode inside Sheet / Side Inspector" as View {
        HomeDiscover --> TrailsList
        TrailsList --> ActiveWalk
        HomeDiscover --> ActiveWalk
        HomeDiscover --> TreeDetail
        ActiveWalk --> TreeDetail
        TreeDetail --> ActiveWalk: Back / Walk from here
        TreeDetail --> HomeDiscover: Close
    }

    state "Non-Map Accessible List Parity" as Parity {
        [*] --> SyncedHidden
        SyncedHidden --> SyncedListOpen: Toggle Map | List
        SyncedListOpen --> SyncedHidden: Toggle back (focus restored)
    }
```

### Revived Interaction & Motion Invariants (`00e3206^:docs/design/`)
- **Critically damped spring:** `mass: 1`, `stiffness: 420`, `damping: 42` (`~280 ms`, velocity-aware, clamped to snap points, zero bounce).
- **Timings:** press/hover/focus `140 ms`; search/filter reveal `240 ms`; inspector swap `180 ms` opacity-only; map selection `easeTo` `500 ms`; route fit `600 ms` max; route line reveal `420 ms`.
- **Reduced motion:** immediate sheet/inspector snaps, opacity fades `<= 100 ms`, camera ease only on explicit `"Show on map"` (`180 ms`), zero pulse/spring/dash animation.
- **Handle-only drag & gesture separation:** `36 px` directional drag advances one snap point; sheet content keeps native vertical scroll; touching/panning the map collapses the sheet to the `54 px` tab before pan/pinch continues.
- **Search combobox:** `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `150 ms` debounce, grouped results (`species -> nearby specimens -> trails/neighbourhoods`, max 5/group), never silently jumps to specimen #0.
- **Stale-response guard:** every walk/route render checks `stopOrderVersion` so outdated async results never overwrite newer edits.
- **Viewport matrix:**
  - Mobile `320–767 px`: single-row `48 px` top bar + `map (54px) / peek / half / full` sheet.
  - Short landscape (`height < 560 px`): compact `56 px` summary bar.
  - Tablet `768–1023 px`: `400 px` left inspector (collapses to `64 px` summary rail); no bottom sheet unless `< 560 px` tall.
  - Desktop `>= 1024 px`: `420 px` (`380–440 px` clamp) left inspector + `64 px` collapsed rail; `>= 640 px` visible map at `1280 px` width.
  - `200%` text zoom: top controls wrap cleanly to 2 rows with zero clipping.

---

## 4. Screen-by-Screen Structural Wireframes *(No Visual Styling Yet)*

### Screen 1 — Mobile Cold Open (`390px` & `320px`)

```text
+------------------------------------------+  <- --inset-top
| [Treeways] [Search trees...    ] [Near] [:] |  48px bar, 44px min targets
+------------------------------------------+     ([:] menu: Dusk/Daylight, Install,
|  (i) Pick a mood + 15 min for a walk [x] |      All 185k pack, Offline status)
|                                          |
|           MAP CANVAS (primary)           |  Dual-encoded markers (shape + ring)
|        desaturated, low label noise      |  >= 3:1 halos, 44px effective tap feel
|                                          |
|                      [List] [Re-center]  |  Floats above sheet, right safe inset
+------------------------------------------+
|  =========== (drag handle) ============  |  Nonmodal peek sheet (~210px on 390px)
|  Explore nearby   (6,509 highlights)     |  aria-live polite status summary
|  [All] [Blossoms] [Cherries] [Fruit] ->  |  Horizontal scroll, 44px chip height
|  [ 15 min walk ] [ 30 min ] [ 3 Trails ] |  2-tap walk pills (primary action row)
|  1. Kwanzan Cherry · 120 m NW            |  First synchronized list preview row
+------------------------------------------+  <- --inset-bottom
```

*At `320px`:* Top bar drops search text placeholder to compact icon+label trigger (`Search`), keeps `44px` hit width on every control, and allows `15 min` / `30 min` / `Trails` pills to wrap or scroll horizontally with zero clipping.

### Screen 2 — Contextual A2HS Install Coach & SW Update Toast

```text
Chromium (after value milestone):            iOS Safari 17.4-26 (after value milestone):
+------------------------------------+       +------------------------------------+
| Add Treeways to Home Screen    [x] |       | Keep Treeways on Home Screen   [x] |
| Opens offline faster and helps     |       | 1. Tap Share (square + arrow)      |
| keep saved Vancouver data ready.   |       | 2. Choose "Add to Home Screen"     |
| [ Not now ]     [ Install app ]    |       | 3. Keep "Open as Web App" ON       |
+------------------------------------+       | [ Got it — don't remind for 14d ]  |
                                             +------------------------------------+
SW Update Toast (bottom, above sheet):
+------------------------------------+
| New app version ready   [ Reload ] |  Restores camera + active filter + WalkPlan
+------------------------------------+
```

### Screen 3 — Active Unified `WalkPlan` Sheet (`half` detent)

```text
+------------------------------------------+
|           MAP (route polyline            |  Top ~48% viewport; camera bottom-padded
|        + numbered stop rings 1..4)       |  so full loop stays centered
+------------------------------------------+
|  =========== (drag handle) ============  |
|  [Auto-suggested loop · Not reviewed]    |  OR [Human-reviewed trail]
|  Blossoms nearby · ~1.1 km est. · 15 min |  4 stops · est. grid walking distance
|  [Flip loop] [Customize] [X Close]       |  44px targets; Customize -> 'custom'
|  --------------------------------------  |
|  1. E 10th Ave block (14 trees)      [>] |  Clickable! Pans map + opens member list
|  2. Fraser St corner (11 trees)      [>] |
|  3. Guelph Park edge (9 trees)       [>] |
|  4. Return toward start (120 m)      [>] |
|  --------------------------------------  |
|  [ Apple Maps ]   [ Google Maps (3)* ]   |  *Note: "3 key corners sent to Maps"
+------------------------------------------+  <- --inset-bottom
```

### Screen 4 — Field-Guide Storytelling Inspector (`half` glance / `full` read)

```text
+------------------------------------------+
|  =========== (drag handle) ============  |
|  Flowering family · Reviewed trail tree  |  Meaningful eyebrow (never raw "background")
|  Kwanzan Cherry                          |  Common name (primary heading)
|  Prunus serrulata 'Kwanzan'              |  Italic scientific + cultivar preserved
|  1803 E 1st Ave · 240 m north-west   [X] |  Title-cased block + plain bearing
|  [15-min loop here] [+ Walk] [Directns]  |  44px row (wraps cleanly at 320px/200%)
|  --- Quick Recognition (Genus guide) --- |  Clearly labeled static family cues
|  Habit: Vase-shaped · Bark: Horizontal   |  Year-round cues (Flower/Leaf/Bark/Habit)
|  lenticels · Leaf: Serrated bronze-green |  [Hide when cue unavailable]
|  --- City Field Record (full detent) --- |
|  Height: 11.4 m (3-storey building)      |  Human-scale comparison
|  Trunk: 43 cm DBH (arm-span hug)         |  + Giant badge if classifyGiant()
|  Source: City of Vancouver Open Data     |  July 2026 snapshot · ID #100
|  Seasonal timing not yet recorded.       |  (Empty 12-mo bar suppressed — P13!)
|  (!) Street trees are not verified safe  |  Look, Learn, Never Endorse (fruit/edible
|      to eat or harvest.                  |  families only)
|  --- Where else can I go? (P9) --------- |
|  [3 more Kwanzan Cherry · 180 m NE  >]   |  Sister specimens
|  [Part of Mount Pleasant Trail      >]   |  Exact pack.trailMembership jump
|  [8 trees on this block · View list >]   |  Nearby cluster
+------------------------------------------+
```

### Screen 5 — Tablet (`768px`) & Desktop (`1280px`) Side Inspector + `64px` Rail

```text
+-------------------------------------------------------------------+
| [Treeways]  [Search trees...         ]  [Near me] [List] [Dusk] [:] |
+----------------------+--------------------------------------------+
| Left Inspector       |                                            |
| (400px tab / 420px   |                MAP CANVAS                  |
|  desk, clamp 380-440)|        (>= 640px wide at 1280px)           |
|  [Collapse -> 64px]  |                                            |
|                      |                                            |
|  Intent / 2-tap walk |                          [Re-center]       |
|  OR Active WalkPlan  |                          [+][-]            |
|  OR Field-Guide Card |                                            |
+----------------------+--------------------------------------------+
Collapsed 64px rail shows: [Expand] [Active filter badge] [Walk count] [Dusk]
```

---

## 5. Exact Domain, Data & Platform-Adapter Contracts

All `src/domain/` and `src/core/` modules stay **100% pure JS** (zero DOM, zero `window`, zero `Capacitor`, zero network calls).

### 5.1 `src/domain/walk-plan.js` *(New pure module)*

```js
/**
 * @typedef {'reviewed' | 'generated' | 'custom'} WalkOrigin
 * @typedef {{ latitude: number, longitude: number, treeId?: string | null }} WalkAnchor
 * @typedef {{
 *   id: string,
 *   label: string,
 *   anchor: WalkAnchor,
 *   memberTreeIds: string[],
 *   themeTreeIds: string[],
 *   radiusM?: number
 * }} WalkStop
 * @typedef {{
 *   id: string,
 *   origin: WalkOrigin,
 *   title: string,
 *   themeId: string,
 *   shape: 'loop' | 'point-to-point',
 *   stops: WalkStop[],
 *   geometry: { type: 'LineString', coordinates: [number, number][] },
 *   distanceM: number,
 *   distanceKind: 'routed-ors' | 'estimated-grid',
 *   durationMinutesEst: number,
 *   provenanceBadge: string,
 *   disclaimer: string,
 *   sourceTrailId: string | null,
 *   stopOrderVersion: number
 * }} WalkPlan
 */

export function fromReviewedTrail(trail) {}
export function fromCustomStops(stops, options = {}) {} // normalizes {latitude, longitude} -> anchor
export function forkAsCustomPlan(walkPlan, stopOrderVersion) {} // strips 'reviewed' badge immediately
export function reorderPlanStop(walkPlan, fromIndex, toIndex) {} // increments stopOrderVersion, sets origin: 'custom'
export function estimateGridWalkDistanceM(stops, shape = 'loop', gridFactor = 1.32) {}
export function buildWalkPolyline(stops, shape = 'loop') {} // straight-line connector GeoJSON
```

### 5.2 `src/domain/walk-generator.js` *(New pure $0-API module)*

```js
export const ARTERIAL_CORRIDORS = Object.freeze([
  'BROADWAY', 'W 4TH AV', 'E 4TH AV', 'MAIN ST', 'COMMERCIAL DR',
  'CAMBIE ST', 'GRANVILLE ST', 'BURRARD ST', 'OAK ST', 'KNIGHT ST',
  'KING EDWARD AV', 'HASTINGS ST', 'GEORGIA ST', 'KINGSWAY', 'FRASER ST',
  'VICTORIA DR', 'NANAIMO ST', 'MACDONALD ST', 'ARBUTUS ST', 'DUNBAR ST',
  '41ST AV', '49TH AV', '12TH AV', 'POWELL ST', 'CORDOVA ST'
]);

/**
 * Generates a cohesive 15- or 30-min walking loop around origin with zero external APIs.
 * @param {Array<object>} trees - Filtered candidate trees from worker grid slice
 * @param {{ latitude: number, longitude: number }} origin
 * @param {{ durationMinutes?: 15 | 30, themeId?: string, direction?: 'cw' | 'ccw' }} options
 * @returns {import('./walk-plan.js').WalkPlan | null}
 */
export function generateWalkAroundOrigin(trees, origin, options = {}) {}
```

**Algorithmic parameters:**
- **Budget:** `15 min` -> `380 m` search radius (`~1.1 km` target grid walk, `3–4` stops); `30 min` -> `700 m` search radius (`~2.1 km` target grid walk, `4–5` stops). Pace: `5.0 km/h` (`83.3 m/min`) + `45 s` pause per stop.
- **Corridor clustering:** Reuse `buildDensityClusters` cell-bucket idea (`radiusM: 60–70 m`), scored by diminishing returns: `score = themeBoost * (1 + 0.35 * Math.log(cluster.totalTreeCount)) + giantBonus + diversityBonus`.
- **Anti-zig-zag ordering:** Polar-bin candidates into 6 angular sectors (`60°`) around `origin`; seed 2 outer convex-hull anchors; traverse adjacent sectors in `cw` or `ccw` order.
- **Arterial crossing penalty (`P14`):** If two consecutive stops list different sides or cross an `ARTERIAL_CORRIDORS` token in `tree.address`, add a `+60 s` virtual budget penalty so residential pockets stay grouped together.
- **Sparse-area fallback:** If fewer than 3 dense clusters exist inside radius, automatically relax cluster minimum to individual notable highlight trees inside `radius * 1.25` (max `900 m`) so the button never dead-ends on quiet blocks.
- **Mandatory provenance:** `origin: 'generated'`, `distanceKind: 'estimated-grid'`, `provenanceBadge: 'Auto-suggested loop · Not human reviewed'`.

### 5.3 `src/domain/field-guide.js` *(New pure $0-API module)*

```js
export const RECORD_ROLES = Object.freeze({
  reviewedTrail: 'Reviewed trail tree',
  giant: 'Measured giant',
  flowering: 'Flowering family',
  fruit: 'Fruit-tree family',
  maple: 'Maple canopy',
  publicTree: 'Public street tree'
});

/**
 * Pure static botanical genus cues (morphological recognition only — zero live bloom dates or edibility advice).
 * Covers top 26 Vancouver genera: PRUNUS, ACER, MALUS, MAGNOLIA, CORNUS, QUERCUS, TILIA, ULMUS,
 * FRAXINUS, BETULA, FAGUS, PLATANUS, CERCIDIPHYLLUM, GINKGO, THUJA, PSEUDOTSUGA, CEDRUS,
 * AESCULUS, CRATAEGUS, PYRUS, SORBUS, LIQUIDAMBAR, LIRIODENDRON, CATALPA, ROBINIA, FICUS.
 */
export const GENUS_RECOGNITION_NOTES = Object.freeze({ /* habit, bark, leaf, familyNote */ });

export function formatStreetBlock(address) {} // '1803 E 1ST AV' -> '1803 E 1st Ave'
export function classifyRecordRole(tree, trailIds = []) {}
export function formatHumanScaleSize(tree) {} // height storeys + trunk arm-span + classifyGiant()
export function shouldShowPhenologyTimeline(tree) {} // false when bloom == null && harvest == null (P13)
export function shouldShowStreetTreeCaution(tree) {} // true for fruit/edible-associated genera
export function buildFieldGuideProfile(tree, trailIds = [], origin = null) {}
```

### 5.4 `src/domain/continuation.js` *(New pure module)*

```js
/**
 * Computes "Where else can I go?" suggestions purely from local worker data.
 * @returns {{
 *   sisterSpecimens: Array<{ id, commonName, address, distanceM, bearingText }>,
 *   nearbyBlockCluster: { count: number, treeIds: string[], radiusM: number } | null,
 *   matchingTrails: Array<{ id, name, distanceToTrailheadM }>,
 *   nearestTrailhead: { id, name, distanceM } | null
 * }}
 */
export function selectNextDestinations(tree, nearbyTrees, trails, trailIds, origin) {}
```

### 5.5 `src/data/` Upgrades *(Zero City-Pack Schema Breakage)*

- **`src/data/city-schema.js`:** Preserve `cultivar: species.cultivar || null` on normalized tree objects. Keep **`pack.schemaVersion === 2`** and the **9-element tuple** untouched so `vancouver.highlights.v2.1.0.json`, `vancouver.v2.1.0.json`, and `npm run city:validate-published` remain 100% backward-compatible.
- **`src/data/spatial-index.js`:** Replace flat linear `O(N)` array scan with a **~100 m cell-bucket spatial grid** exposing `createSpatialIndex(trees)`, `queryRadius(index, origin, radiusM, filterFn)`, `queryBounds(index, bounds, filterFn)`, and `nearest(index, point, limit, filterFn)`.
- **`src/data/data.worker.js` & `src/data/worker-client.js`:**
  - Retain `trailMembership = pack.trailMembership ?? {}` inside worker state (currently dropped!).
  - Add worker RPC methods so **`src/main.js` stops cloning `allTrees` (185,307 objects) across `postMessage`**:
    - `queryViewportFeatures(bounds, filterId, limit)` -> returns lightweight GeoJSON FeatureCollection slice for MapLibre
    - `queryNearby(origin, radiusM, filterId, limit)` -> returns sorted summary list rows
    - `generateWalk(origin, options)` -> runs `generateWalkAroundOrigin` inside worker
    - `getTreeContext(treeId, origin)` -> returns `{ tree, trailIds, fieldGuide, nextDestinations }`
    - `getSpeciesMatches(query, origin, limit)` -> grouped combobox matches

### 5.6 `src/services/platform.js` *(`PlatformAdapter` Spine — Web PWA & Future Capacitor 8)*

```js
/**
 * Thin port interface isolating all browser/PWA/native APIs from src/core/ and src/domain/.
 * Zero Capacitor imports in the web bundle; native app swaps createCapacitorAdapter().
 */
export function createWebPlatformAdapter(env = {}) {
  return {
    getDisplayMode(),                  // 'standalone' | 'browser'
    isIosSafari(),                     // UA + !standalone check for Share-sheet coach
    getLocation(options),              // wraps navigator.geolocation (user-intent only)
    watchConnectivity(cb),             // wraps online/offline events + navigator.onLine
    getPref(key, fallback),            // safe try/catch localStorage wrapper
    setPref(key, value),               // safe try/catch localStorage wrapper
    estimateStorage(),                 // navigator.storage?.estimate()
    requestPersistentStorage(),        // navigator.storage?.persist()
    setSystemThemeColor(hex, mode),    // updates <meta name="theme-color"> dynamically
    triggerHaptic(kind),               // no-op on web; @capacitor/haptics on native
    canShare(), sharePayload(payload), // navigator.share fallback
    installCoach: { init, canPrompt, promptInstall, isDismissed, dismissForDays },
    swUpdates: { register, onUpdateWaiting, applyWaitingUpdate },
    buildMapHandoffLinks(walkPlan, origin) // returns { appleMapsUrl, googleMapsUrl, truncatedStops, totalIntermediateStops }
  };
}
```

- **Google Maps mobile cap guardrail (`P10`):** When intermediate stops exceed `3`, compress evenly to indices at ~25%, 50%, and 75% (respecting the `2,048`-char URL limit) and return `truncatedStops > 0` so the UI displays *"Full loop inside Treeways; 3 key corners sent to Google Maps."*
- **Apple Maps handoff:** Legacy `https://maps.apple.com/?saddr=...&daddr=...&dirflg=w` fallback for single leg; multi-stop unified `/directions` URL kept behind a feature check verified on iOS device testing.

---

## 6. Bundle-Budget Strategy & Provenance Guardrails

### Lazy-Chunk Splitting & Proposed Baseline Update (`docs/release-gates/bundle-baseline.treeways-build-week.json`)

Because `HEAD` has only **604 B** `coreEntry` headroom and **203 B** `css` headroom, we split secondary UI into lazy `import()` chunks **and** propose a modest, transparent baseline cap adjustment (to be finalized in Angle 4 after measuring exact gzip output):

| Bucket | Current Baseline / Cap (gz B) | Proposed `v2.0` Strategy & Target Cap (gz B) | Rationale |
| --- | --- | --- | --- |
| `coreEntry` (`index.js`, `data.worker-*.js`) | 17,896 / **18,500** | Keep lean (**<= 23,500** cap; move coach, trails, walk builder, & extended genus notes out!) | Fits `PlatformAdapter`, grid index, `walk-plan`, `field-guide` core, SW update toast, & `webglcontextlost` guard. |
| `onDemandWalk` (`trail-browser.js`, `walk-generator.js`) | 1,840 / **2,500** (`trail-browser` only) | Lazy chunk (**<= 6,500** cap) | Loads on first tap of `15 min`, `30 min`, `3 Trails`, or `Walk` capsule. |
| `onDemandCoach` (A2HS walkthrough + full 26-genus notes) | — (new) | Lazy chunk (**<= 4,500** cap) | Never downloaded on cold boot unless inspector or install coach opens. |
| `css` (`index.css`) | 15,297 / **15,500** | Trim redundant styles + propose **<= 18,500** cap | Covers `--inset-*` safe-area tokens, Dusk `.review-notice` fix, intent chips, A2HS card, & 44–48 px targets. |
| `cityData` / `fullCityData` / `defaultThirdParty` | Unchanged | **Unchanged** (350 KB / 5.6 MB / 465 KB) | Zero city-pack format bloat; zero added third-party npm runtime dependencies! |

### Provenance & Safety Checklist
- [x] `pack.schemaVersion === 2` and 9-tuple format unchanged (`npm run city:validate-published` stays green).
- [x] `evidence-registry.json` remains empty until a licence-compatible open botanical source passes review.
- [x] Every generated loop and custom route displays `Not human reviewed` and keeps `accessibilityNotes`, `pedestrianPlausibility`, `safetyNotes`, `rightOfAccess`, and `liveConditions` strictly `unknown`.
- [x] Editing any reviewed trail calls `forkAsCustomPlan()`, immediately stripping the `Human-reviewed trail` badge.
- [x] Genus recognition notes are strictly morphological (habit, bark, leaf, family trait) — zero live bloom dates, zero foraging recipes, zero `"safe to eat"` claims.
- [x] Fruit-bearing genera always show the *Look, Learn, Never Endorse* street-tree notice.
- [x] Zero external API keys or runtime API calls anywhere in `src/`.
