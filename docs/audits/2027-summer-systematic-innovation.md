# Treeways — 2027 Summer PWA Retake: Systematic Innovation Portfolio

**Method:** `/systematic-innovation` v2.0.0 — **Quick Mode** (full 6-layer standard portfolio; no hard word cap; zero invented percentages or effect sizes)  
**Grounded inputs:** [`2027-summer-retake-audit.md`](./2027-summer-retake-audit.md), `scout-{1,2,3}` reports, `final_report_pwa-map-native-capacitor-7d0189.md` (25 sources), and `final_report_urban-canopy-walk-ux-f3a51b.md` (26 sources).  
**Scope boundary:** Ideation only — keeps options open for human selection at Gate 1; no automatic winner declared, no sprint backlog, no code/DB edits.

---

## Layer 1: Innovation Brief

1. **Desired change:** Turn Treeways from a technically solid but high-friction municipal tree viewer (4 taps to uneditable trails, 9–11 taps + 30 MB download to filter & route, broken prod geolocation, raw municipal cards) into an effortless, native-feeling, outdoor-ready mobile PWA that answers *"What is notable around me right now, take me on a 15–30 min walk, explain what I'm looking at, and show me where to go next"* in 1–2 taps today and wraps cleanly into Capacitor tomorrow.
2. **Beneficiary:** Outdoor walkers in Vancouver (curious neighbourhood strollers, blossom seekers, shade seekers, accessibility-conscious visitors using list/screen-reader modes), plus the maintainer who needs a sustainable, licence-clean, Capacitor-ready codebase.
3. **Current insufficiency:** Opening the app defaults to map-centre distances with `All public trees` hiding behind a 30 MB fetch; `trail-browser.js` and `route-builder.js` leave a dead zone with no fast nearby loop generator; `tree-inspector.js` exposes raw municipal fields while hiding existing pack data (`trailMembership`, `cultivar`, `foodSites`, `classifyGiant`) and contradicting empty phenology records; PWA standalone chrome & offline updates lack safe-area `viewport-fit=cover`, iOS 26 coaching, and `waiting`-worker recovery; and `vercel.json:24` disables `geolocation=()`.
4. **Existing strengths:** Pure `src/core/` and `src/domain/` layers; verified July 2026 Vancouver OGL snapshot (185,307 trees, 6,509 highlights pack); 3 human-reviewed ORS trails with SHA-256 provenance gate; warm paper OKLCH Daylight palette; MapLibre v6 + WebGL fallback tests; 7-job CI suite.
5. **Preservation requirements:** Protect every `PRODUCT.md` and `docs/data-provenance.md` invariant while replacing outdated delivery vehicles (see Preservation Inventory below).
6. **Nonnegotiable constraints:** Tight mobile bundle budgets (`coreEntry` 18,500 B / `css` 15,500 B baseline — any expansion requires explicit owner approval); zero backend/accounts/telemetry/auth wall; no premature geolocation prompt before user intent; external basemaps/Google Maps require connectivity while saved city data works offline; Apple App Store Guideline 4.2 / 4.2.3(ii) compatibility for future Capacitor packaging; Open Government Licence – Vancouver attribution; zero unverified foraging, live-bloom, safety, or accessibility claims.
7. **Success signals *(prospective / inferred — not baseline metrics)*:** Fewer taps from open to started walk (target: 2 taps for instant loop); zero accidental 30 MB downloads when filtering locally or offline; `Near me` functioning in production on HTTPS & standalone Home Screen icons; readable daylight contrast (WCAG 2.2 AA floor, AAA text goal) and full non-map list parity across `320–1280 px`; clean Airplane Mode reopen of saved packs and routes; `PlatformAdapter` seam isolating all Capacitor-swappable APIs.
8. **Dominant frame:** *"Municipal inventory viewer with optional trail tabs and a manual route builder"* — treating Treeways as a database search interface with pins pasted on a map, rather than a **calm outdoor walking instrument** driven by time budget, local density, and sensory curiosity.

### Core Tension
Treeways must feel instantaneous, abundant, and richly informative to a one-handed walker in bright sunlight **without** fabricating live bloom data, downloading 30 MB onto mobile cellular connections, endorsing unsafe street-tree foraging, or cluttering a tiny bundle with heavy framework chrome.

### Preservation Inventory & Legacy Delivery Vehicle Separation

| Protected Invariant (*must stay intact*) | Replaceable Legacy Delivery Vehicle (*can change*) |
| --- | --- |
| **Map-first spatial continuity & non-map list parity** | Current `peek` sheet hiding nearby results below 160 px fold; static unclickable trail stop `<li>` rows |
| **Honest botanical & phenology provenance** (no fake live bloom sensors; exact species/licence matching) | Showing an empty 12-month bar + harvesting disclaimer when `evidence-registry.json` is empty |
| **Look, Learn, Never Endorse safety boundary** (no unsafe street-tree edibility/foraging advice) | Hardcoding raw `"edible"` strings or hiding ethnobotanical history behind generic caution boilerplate |
| **Human-reviewed vs. generated walk distinction** (`NOT HUMAN REVIEWED` gate per `docs/trail-review-guide.md`) | Forcing walkers to choose only between 3 static trails OR 9–11-tap manual pin picking |
| **Optional, user-intent-gated location** (no cold-boot prompt) | Clearing the active tree selection on `Near me` click; duplicate toolbar + sheet `Near me` buttons |
| **Daylight-first outdoor readability & WCAG 2.2 AA/AAA** (`44–48 px` targets, non-color coding, reduced motion) | Hiding Dusk toggle below `540 px`; hardcoded light `.review-notice` card; `40–42 px` tight buttons |
| **Offline-first local city data & zero backend/accounts** | Pulling 185k objects across `postMessage` into 3 heaps; triggering a 30 MB JSON fetch on every filter tap |
| **Verified media/attribution discipline** | Unverified stock photography or leaving `curated: false` cold labels on every record |

### Material Assumptions *(explicitly labeled)*
- `evidence-registry.json` remains empty until a licence-compatible botanical source passes review; proposals must work gracefully both **with empty registry** and **when approved records are added later**.
- No live crowd-sourced bloom backend or paid runtime routing SLA exists in `v2.0`; client-side heuristics and static/offline artifacts carry primary load.
- Target release covers Vancouver first, keeping the city-manifest contract portable to future cities.

### Negative-Space Trope Quarantine (Initial Fluency Depletion)
Excluded from the numbered portfolio below:
1. **First-paint modal / sticky top-banner "Install App!" nagware** (violates `web.dev` timing guidance and blocks the map canvas).
2. **Crowdsourced social check-ins, bloom-reporting accounts, gamified badges, or walking streaks** (violates `PRODUCT.md` zero-account / non-gamified invariants).
3. **Shortest-path pin-dropper lists or generic "Chat with a Tree" LLM wrappers** (repackages raw municipal fields as gimmicks, risks hallucinating edibility/safety/bloom claims, and bloats mobile bundles).

---

## Layer 2: System Snapshot & Mechanism Ledger

**Key actors & flows:** Walker (one-handed, outdoor glare, variable connectivity) ↔ App shell (`index.html`, `sw.js`, `manifest.webmanifest`, `bottom-sheet.js`) ↔ Spatial engine (`data.worker.js`, `city-schema.js`, MapLibre v6) ↔ Data & Review pipeline (`vancouver.highlights` 1.9 MB, `vancouver.v2.1.0` 30 MB, `trails-review.json`, empty `evidence-registry.json`) ↔ External handoff (Google Maps / Apple Maps) ↔ Future Capacitor 8 store shell.

| ID & Title | Reasoning Cell | Intervention point | Changed System Variable | Causal lever | Stage of Action | Feedback Loop Shifted |
| --- | --- | --- | --- | --- | --- | --- |
| **P1: Corridor-Cluster Loop Engine** | System Dynamics | `src/domain/` walk generator | Candidate count & path geometry | Diminishing-return clustering + angular-sector sweep | Pre-walk selection | Breaks dead zone between static trails & manual pins |
| **P2: Proof-of-Value A2HS Gate** | System Dynamics | `src/ui/` + `manifest.webmanifest` | Install prompt timing & retention | Delayed trigger coupled to first saved/generated walk | Post-value milestone | Replaces banner fatigue with eviction-protection motivation |
| **P3: Graceful `WAITING` Reload Handoff** | System Dynamics | `public/sw.js` + shell boot | Update control vs. state loss | Explicit user-triggered `SKIP_WAITING` + URL/camera snapshot | App foregrounding | Eliminates mid-walk split-brain & stale manifest lock |
| **P4: Record-vs-Reference Split Card** | Human Value | `src/ui/tree-inspector.js` | User trust & perceived honesty | Visual separation of municipal facts vs. species reference | Inspection | Converts "empty dataset" shame into transparent botanical literacy |
| **P5: Season-Resilient 4-Sense Cue Strip** | Human Value | Species guide schema & inspector | Engagement outside bloom window | Multi-sense cueing (Flower · Leaf · Bark · Habit) + trunk scale | Outdoor standing glance | Decouples year-round delight from 14-day bloom peak |
| **P6: Filter-Local-First Tiered Search** | Operational Reality | `src/main.js` + `src/data/` | Network payload & offline resilience | Highlights-first local filtering + explicit opt-in full-pack button | Discovery / filtering | Breaks accidental 30 MB fetch & triple-heap OOM spike |
| **P7: Hybrid Static-Render / Local-Slice** | Operational Reality | `scripts/city/` + `src/data/` | RAM footprint & spatial query latency | Vector-tile/PMTiles display + Hilbert R-tree viewport slice | Startup & local query | Replaces 3× 185k object clones with bounded viewport reads |
| **P8: Trail-to-Route Unification Bridge** | Operational Reality | `src/ui/trail-browser.js` ↔ `route-builder.js` | Stop editability & map visibility | Shared canonical `WalkPlan` schema + live map polyline | Planning & editing | Eliminates dead-end trail rows & invisible manual routes |
| **P9: "One Tree Is a Trailhead" Pivot** | Boundary Reframing | `tree-inspector.js` + `data.worker.js` | Session continuity after 1 tree | Expose discarded `trailMembership` + same-species/block chips | Post-inspection | Turns terminal tree card into continuous spatial exploration |
| **P10: 3-Corner Handoff Compression** | Boundary Reframing | `src/services/map-handoff.js` | External URL cap vs. loop integrity | Split in-app polyline overview from 3-corner Maps handoff | Walk navigation | Avoids silent Google Maps mobile 3-waypoint truncation |
| **P11: Time-Budget Mode Picker (Invert Search)** | Contrarian | Home `peek` sheet | Entry mental model | Replace species-search entry with *15 min / 30 min / Loop* buttons | Cold open (`peek`) | Shifts burden from "know tree names" to "have 20 minutes" |
| **P12: `PlatformAdapter` Spine** | Boundary Reframing | `src/services/` + `src/data/` | Coupling to browser/PWA shell | Dependency inversion behind narrow port interface | Architecture seam | Protects core domain across Web, Standalone PWA, & Capacitor 8 |
| **P13: Empty-Registry Honesty Subtraction** | Contrarian (Subtraction) | `src/ui/tree-inspector.js` | Clutter & false-implication risk | Hide unpopulated bloom bars & foraging boilerplate when null | Rendering | Eliminates misleading UI noise & saves CSS/DOM overhead |
| **P14: Arterial-Aware Corridor Scoring** | Mechanism Transfer | `src/domain/` loop scorer | Real-world pedestrian comfort | Impedance-weighted graph partitioning (from urban transit/circuit routing) | Walk ordering | Prevents stressful arterial criss-crossing without live traffic |

---

## Layer 3: Complete Possibility Portfolio (`P1`–`P14`)

> Every candidate preserves all Layer 1 invariants and avoids quarantined tropes. Zero fabricated effect sizes.

### P1 — Corridor-Cluster Loop Engine
- **Intended value:** Generates cohesive, non-zig-zag 15–30 min walking loops around the user's location or map center in 2 taps.
- **Category:** Adjacent | **Originating lens:** System Dynamics | **Tag:** *Diminishing-Return Spatial Aggregation*
- **Intervention point:** `src/domain/` walk generator (consuming local viewport slice inside `350–700 m` radius = `1.0–2.1 km` walking budget at `5.0–5.1 km/h`).
- **Causal chain:** Group same-species block faces into single corridor nodes (`P_cluster = P_max * (1 + α ln n)`) → sweep 3–5 adjacent angular sectors anchored on outer convex-hull centroids → produce diverse loop options (clockwise/CCW) with zero backtracking and clear `Generated loop · Not human reviewed` provenance badge.
- **Causal lever:** Spatial aggregation + polar-sector ordering (prize-collecting Orienteering heuristic).
- **Preserve check:** Keeps `trails-review.json` human-reviewed trails completely separate and distinctly badged; uses zero live bloom/safety claims; runs client-side with zero backend or accounts; offers identical ordered-list parity.
- **Key Assumption & Failure Mode:** Assumes municipal tree coordinates reflect accessible street frontages; could route past construction, steep hills, or private cul-de-sacs without a pedestrian street graph.
- **System-fit/receptivity note:** *Mission-orientated* (single repo/owner). Resistance: *"Generated loops aren't walked by a human"* → mitigated by explicit `NOT HUMAN REVIEWED` / `Auto-suggested from municipal records` badge and safety disclaimer. Unknown: optimal `α` value on dense *Prunus* avenues in Mount Pleasant.

### P2 — Proof-of-Value A2HS Gate (Eviction-Shield Framing)
- **Intended value:** Increases Home Screen installation cleanly on both Android Chromium and iOS Safari 17.4–26 without annoying first-time visitors.
- **Category:** Sustaining | **Originating lens:** System Dynamics | **Tag:** *Temporal Gating + Liability Reversal*
- **Intervention point:** Post-milestone trigger inside `src/ui/` paired with upgraded `public/manifest.webmanifest` (`id`, `scope`, split `any`/`maskable` icons, `narrow`/`wide` `screenshots`, `shortcuts`).
- **Causal chain:** Suppress automatic mini-infobar (`preventDefault` on `beforeinstallprompt`) → hold install/iOS Share-sheet coach (including iOS 26 *"keep Open as Web App enabled"* tip) until the walker generates a loop, saves a route, or inspects multiple nearby trees → frame installation honestly as *"Open offline faster & help protect saved city data from browser cleanup"* with persistent cooldown dismissal.
- **Causal lever:** Event-coupled timing + Safari/ITP storage-eviction liability flipped into install value proposition.
- **Preserve check:** Zero first-paint blocking modals; map stays 100% accessible without installing; zero accounts/telemetry; works cleanly under `display-mode: standalone` detection.
- **Key Assumption & Failure Mode:** Users who open only once to check a single tree never see the prompt (acceptable trade-off); iOS 26 users may still flip *Open as Web App* off, requiring graceful tab fallback.
- **System-fit/receptivity note:** *Mission-orientated*. Resistance: *"We might miss casual installs"* → balanced by keeping a quiet persistent *Install / Add to Home Screen* row in the menu/drawer.

### P3 — Graceful `WAITING` Reload Handoff & Unversioned Manifest Hygiene
- **Intended value:** Prevents silent mid-walk breakage when deploying new versions and stops `/cities/vancouver/manifest.json` and `/cities/registry.json` from locking stale forever in `DATA_CACHE`.
- **Category:** Sustaining | **Originating lens:** System Dynamics | **Tag:** *State-Preserving Atomic Cutover*
- **Intervention point:** `public/sw.js` (`install`/`activate`/`fetch` handlers + `response.ok` guard + `'/'` nav fallback + precaching `trail-browser.js`, `registry.json`, icons) and `src/main.js` lifecycle listener.
- **Causal chain:** Remove unconditional `skipWaiting()` → trigger `registration.update()` on `visibilitychange` + check `registration.waiting` on boot → show compact non-blocking *"App update ready — Reload"* pill → user tap sends `SKIP_WAITING`, waits for `controllerchange`, and reloads directly onto persisted camera center/zoom/route/filter URL state.
- **Causal lever:** Explicit state-boundary separation between background asset staging and foreground runtime cutover.
- **Preserve check:** Preserves active walk/selection offline; respects offline-first promise; adds tiny JS footprint inside existing worker registration path.
- **Key Assumption & Failure Mode:** On long-lived iOS standalone sessions, users might ignore the update toast indefinitely; mitigated by showing pack/app mismatch notices only if schema versions diverge.
- **System-fit/receptivity note:** *Mission-orientated*. Resistance: *"Extra click to update"* → zero forced interruption while standing outdoors checking a map.

### P4 — Record-vs-Reference Split Card (Kew / USA-NPN Pattern)
- **Intended value:** Builds deep outdoor credibility by cleanly separating what the City actually measured from general species traits and modeled estimates.
- **Category:** Adjacent | **Originating lens:** Human Value | **Tag:** *Epistemic Boundary Partition*
- **Intervention point:** `src/ui/tree-inspector.js` layout and microcopy contract (adapted from recovered `content-guidelines.md` + Kew Garden Explorer pattern).
- **Causal chain:** Render two distinct visual bands: *(1) City Field Record* (common name, full Latin name **including `cultivar`**, title-cased street block, trunk DBH in human scale, height, snapshot date, `Source: City of Vancouver Open Data`) and *(2) Species Reference & Timing* (explicitly labeled *General species guide — no live bloom sensor*, conditional on verified licence data in `evidence-registry.json`, plus *Look, Learn, Never Endorse* street-tree notice) → users instantly distinguish verified specimen facts from seasonal context.
- **Causal lever:** Trust-preserving attribution separation (replacing the cold `"Municipal background tree"` label currently stamped on all 185,307 records).
- **Preserve check:** Strict `docs/data-provenance.md` compliance; never fabricates bloom certainty, live condition, or edibility; keeps `curated` vs. municipal distinction honest.
- **Key Assumption & Failure Mode:** Requires keeping species-reference copy empty/plain until a licence-compatible open source enters `evidence-registry.json`; could feel sparse initially if not paired with P5/P9/P13.
- **System-fit/receptivity note:** *Negotiative* (editorial honesty vs. consumer-app warmth). *Yes-but* guard: *"Users still want to know if cherries are blooming"* → display honest seasonal likelihood band once licensed, never fake live confirmation.

### P5 — Season-Resilient 4-Sense Cue Strip + Trunk Scale
- **Intended value:** Makes any tree card fascinating in July, November, or February — not only during a 2-week cherry blossom window.
- **Category:** Adjacent | **Originating lens:** Human Value | **Tag:** *Temporal Resilience Reframing*
- **Intervention point:** Species metadata schema (only from licence-approved sources) + `src/ui/tree-inspector.js` quick-read (`half`) sheet detent.
- **Causal chain:** Pair four ultra-brief sensory recognition cues (**Flower · Leaf · Bark · Habit**, 10–18 words each) with human-scale trunk comparison (e.g., *Trunk ~55 cm across — roughly arm-hug width*) and `classifyGiant()` recognition badge → walkers can confirm what they are standing under year-round using bark and silhouette even when leaves or blossoms are gone.
- **Causal lever:** Multi-modal observation substitution (year-round structural cues replace brittle seasonal cues).
- **Preserve check:** Zero hallucinated copy (cues only populate from reviewed/licensed reference records); zero unverified foraging guidance; keeps `1/2`-detent sheet scannable in sunlight (`44 px` targets, `>= 7:1` daylight text goal).
- **Key Assumption & Failure Mode:** Authoring or licensing verified 4-sense copy for 1,357 species is non-trivial; mitigate by covering top ~40–60 Vancouver canopy/blossom/maple/giant species first and gracefully hiding absent cues.
- **System-fit/receptivity note:** *Mission-orientated* (phased content curation). Unknown: best open-licence botanical source passing `evidence-registry.json` review (re-evaluating public-domain/CC-BY botanical floras).

### P6 — Filter-Local-First Tiered Search & Explicit Full-Pack Download
- **Intended value:** Eliminates the hidden 30 MB download trap when a walker taps *Flowering families* on cellular data or offline, keeping core discovery instant.
- **Category:** Constraint Removal | **Originating lens:** Operational Reality | **Tag:** *Two-Tier Demand Gate*
- **Intervention point:** `src/main.js:162-171` (`setInventoryMode`), `src/ui/filters.js`, and `src/ui/search.js`.
- **Causal chain:** Run all filters and searches **against the cached 6,509-tree highlights pack immediately** (auto-closing the filter surface after selection and displaying an active-filter chip + count) → offer a single transparent opt-in action (*"Search all 185,307 City trees — 5.6 MB download"*) that checks `navigator.storage.estimate()` and reports progress before fetching `vancouver.v2.1.0.json` (Guideline 4.2.3(ii) aligned!).
- **Causal lever:** Lazy-threshold decoupling between instant local action and heavy optional payload.
- **Preserve check:** Full 185,307 inventory remains reachable; highlights pack already contains all flowering/fruit-family highlights, measured giants, and all 1,034 reviewed-trail trees; makes offline filtering actually work today!
- **Key Assumption & Failure Mode:** Users looking for one obscure block-specific non-highlight tree must tap one extra button to pull the full pack — clearly signaled by *"Showing highlights · Load all 185k trees (5.6 MB gz)"*.
- **System-fit/receptivity note:** *Mission-orientated*. Resistance: *"Highlights might miss a tree right in front of me"* → solved once paired with P7 (viewport slice/tiles) and clear count disclosure.

### P7 — Hybrid Vector-Display / Local-Slice Spatial Architecture
- **Intended value:** Removes the 3× 185,307-object heap clone across worker, main thread, and MapLibre — keeping mobile WebViews and Capacitor shells cool and crash-free while supporting instant local filtering across all 185k trees.
- **Category:** Disruptive (architectural) | **Originating lens:** Operational Reality | **Tag:** *Read/Query Plane Separation*
- **Intervention point:** `scripts/city/` build pipeline (existing unused `pmtiles.js`), `src/data/`, and `public/sw.js` (`RangeRequestsPlugin` `206` byte-range handler).
- **Causal chain:** Render all 185k static specimen points via a compact **PMTiles v3** vector-tile pyramid (cached as `200 OK` + sliced into `206 Partial Content` offline via `RangeRequestsPlugin`, replacing MapLibre GeoJSON cloning) → feed local loop generation, *Where else nearby*, and species filters via a tiny **FlatGeobuf packed Hilbert R-tree** viewport bounding-box slice (~1.2 km² square) — dropping main-thread `allTrees` duplication entirely.
- **Causal lever:** Plane decoupling (GPU display stream vs. local spatial-query slice).
- **Preserve check:** Same July 2026 OGL snapshot, same deterministic SHA-256 verification, zero backend/server needed (static hosting supports HTTP `Range`). Must pass bundle budget & offline SW `206` tests.
- **Key Assumption & Failure Mode:** Requires verifying CDN/Vercel `Accept-Ranges: bytes` support, updating `scripts/city/` build pipeline, and avoiding precaching the full archive on initial boot (opt-in offline pack download).
- **System-fit/receptivity note:** *Negotiative* (higher Angle 4 engineering scope vs. staying on `highlights.json` for `v2.0`). Worth checking whether to sequence as Angle 4A (quick P6 fix) vs. full P7 migration.

### P8 — Trail-to-Route Unification Bridge (`WalkPlan` Contract)
- **Intended value:** Closes the structural chasm between static reviewed trails (`trail-browser.js`) and invisible manual routes (`route-builder.js`) so every walk behaves consistently on the map and in the list.
- **Category:** Sustaining | **Originating lens:** Operational Reality | **Tag:** *Schema Unification & Bug Fix*
- **Intervention point:** `src/domain/walk-plan.js` (canonical stop shape fixing the `stop.longitude` vs. `stop.anchor.longitude` mismatch), `src/ui/trail-browser.js`, `src/ui/route-builder.js`, and `src/main.js` (`updateRoute` + `localStorage`/Prefs persistence).
- **Causal chain:** Unify human-reviewed trails, 2-tap generated loops, and custom stop lists behind one `WalkPlan` schema (preserving `origin: 'reviewed' | 'generated' | 'custom'`) → make trail stop rows clickable (panning map & opening stop specimens), render live polylines + distance/time estimates for custom routes, persist in-progress walks across reloads, and allow *"Customize a copy"* from any reviewed trail (immediately switching provenance badge from `Human-reviewed` to `Custom copy`).
- **Causal lever:** Single canonical representation eliminating two forked UI/map pipelines.
- **Preserve check:** Strict provenance preservation — editing a single stop on a human-reviewed trail immediately strips the `Human-reviewed` badge and marks the copy `Custom / Not human reviewed`.
- **Key Assumption & Failure Mode:** Straight-line custom route legs must be explicitly labeled *"Approximate straight-line distance"* so users don't mistake them for street-snapped walking paths.
- **System-fit/receptivity note:** *Mission-orientated*. Resistance: *"Could blur reviewed trail approval?"* → prevented structurally by immutable `reviewed` badge locked to matching `trails-review.json` hash.

### P9 — "One Tree Is a Trailhead" Continuation Loop
- **Intended value:** Turns every inspected specimen from a dead end into the effortless start of the next 5-minute stroll ("Where else can I go?").
- **Category:** Adjacent | **Originating lens:** Boundary Reframing | **Tag:** *Dead-End Reversal*
- **Intervention point:** `src/data/data.worker.js:25` (stop discarding validated `pack.trailMembership`!) and bottom section of `src/ui/tree-inspector.js`.
- **Causal chain:** Expose existing `trailMembership` links + fast local spatial queries on the specimen card as three 1-tap chips: *(1) More [Species] nearby (e.g., 3 within 350 m NE)*, *(2) Nearby highlights on this block*, *(3) Part of [Reviewed Trail Name]* (or *"Build a 20-min loop from here"*) → walkers sustain discovery naturally without returning to Search or Filters.
- **Causal lever:** Hidden-asset activation + post-detail graph continuation.
- **Preserve check:** Zero new external data required (`trailMembership` already exists and is validated in `city-schema.js:32`!); full keyboard/screen-reader focus management; distances formatted per `content-guidelines.md` (`m` / `km` + plain-language bearing).
- **Key Assumption & Failure Mode:** Sparse neighbourhoods may have zero same-species neighbours nearby; gracefully fall back to *"Closest notable trees"* or *"Nearest reviewed trail"*.
- **System-fit/receptivity note:** *Mission-orientated*. Lowest structural friction, immediate payoff using data already downloaded to the client.

### P10 — Split In-App Overview + 3-Corner Maps Handoff
- **Intended value:** Solves Google Maps mobile's hard **3-intermediate-waypoint cap** (2,048-char URL limit) while offering seamless iOS Apple Maps / Android Google Maps handoff.
- **Category:** Sustaining | **Originating lens:** Boundary Reframing | **Tag:** *Platform-Limit Boundary Partition*
- **Intervention point:** `src/services/map-handoff.js` (replacing duplicated external URL builders across `trail-browser.js`, `route-builder.js`, and `tree-inspector.js`).
- **Causal chain:** Keep full polyline, all stops, and ordered text instructions inside Treeways (works offline after load!) → when handing off to external turn-by-turn, detect platform (`Apple Maps` / `Google Maps`), compress loops `> 3` intermediate stops down to the **3 defining corners (25%, 50%, 75%)** for Google Maps mobile URLs (or repeated `waypoint` params on iOS 18.4+ Apple Maps, verified on device), and label transparently: *"Full loop inside Treeways; 3 key corners sent to Google Maps."*
- **Causal lever:** Separating *curated spatial story* (owned in-app) from *turn-by-turn navigation* (delegated within exact provider limits).
- **Preserve check:** Honest disclosure of compressed handoff; zero un-SLA'd runtime routing API calls; zero loss of ORS polyline geometry inside the app.
- **Key Assumption & Failure Mode:** Apple Maps unified `/directions` multi-waypoint format needs real iOS device testing before shipping; legacy `saddr`/`daddr`/`dirflg=w` works as safe single-leg fallback.
- **System-fit/receptivity note:** *Mission-orientated*. Directly addresses real mobile URL failures uncovered in Deep Research 2.

### P11 — Time-Budget Mode Picker (Invert the Search Entry)
- **Intended value:** Lets first-time outdoor walkers start a joyful walk in **2 taps** even when they don't know a single tree name.
- **Category:** Disruptive (UX) | **Originating lens:** Contrarian | **Tag:** *Entry-Model Inversion*
- **Intervention point:** Home `peek` bottom sheet (`src/ui/tree-inspector.js` + `src/ui/bottom-sheet.js`), deduplicating the redundant `Trees near me` button against the toolbar `Near me` button.
- **Causal chain:** Replace the generic welcome header + hidden below-fold list with a compact single-thumb intent strip directly inside `peek`: **quick intent chips** (*Blossoms & Flowers · Fruit Families · Maples · Big Shade*) paired with **duration pills** (*15 min · 30 min · Trails*) → tapping intent + duration triggers `Near me` (if granted/requested) or map-centre fallback and immediately renders a ready-to-walk loop + synchronized accessible list.
- **Causal lever:** Reversing the entry question from *"Which species name do you know?"* to *"How many minutes do you want to walk?"*
- **Preserve check:** Preserves `Search` combobox in the top bar for name lookup; preserves non-premature geolocation (only triggers after explicit intent tap, falls back cleanly to map centre if denied); `44–48 px` targets; full list parity.
- **Key Assumption & Failure Mode:** Cramming too many chips into `320 px` breaks glanceability; cap visible row to horizontally scrollable `44 px` chips with clear scroll affordance and test `200%` text zoom.
- **System-fit/receptivity note:** *Negotiative* (layout balance on `320 px` mobile `peek` sheet vs. keeping map open). Resolves the #1 prompt goal: *"Press a couple buttons, here is a route for you."*

### P12 — `PlatformAdapter` Spine (Web PWA ↔ Capacitor 8)
- **Intended value:** Makes future iOS App Store and Google Play packaging via Capacitor 8 a thin shell wrap rather than a rewrite — and clears Apple Guideline 4.2 / 4.2.3(ii) cleanly.
- **Category:** Sustaining (architectural) | **Originating lens:** Boundary Reframing | **Tag:** *Port-and-Adapter Decoupling*
- **Intervention point:** `src/services/platform.js` (new narrow interface) wrapping `geolocation.js`, `connectivity.js`, `map-handoff.js`, `storage`/`prefs`, `haptics`, `share`, `system-bars` (`--safe-area-inset-*` fallback chain), `update-prompt`, and `TreeRepository` (`data/worker-client.js`).
- **Causal chain:** Keep `src/core/`, `src/domain/`, and MapLibre layer code free of `window`/`Capacitor`/`localStorage`/`navigator.serviceWorker` imports → Web/Standalone PWA adapter binds browser APIs + `viewport-fit=cover` + SW update toast; Capacitor 8 adapter binds `@capacitor/geolocation` (with both required `Info.plist` usage strings), `@capacitor/preferences`, native filesystem/SQLite packs, `SystemBars` (`insetsHandling: "css"`), and haptics → same app core ships to Web, Home Screen, and App Store.
- **Causal lever:** Dependency inversion isolating OS-specific lifecycle/storage/permission quirks behind one testable boundary.
- **Preserve check:** Keeps bundle tiny (pure JS interface with tree-shaken Web adapter only — zero Capacitor npm packages bundled in web PWA!); makes mocking unit tests for `geolocation`/`connectivity`/`main.js` trivial.
- **Key Assumption & Failure Mode:** Over-abstracting speculative native plugins adds dead code; restrict the adapter strictly to the ~7 real seams identified in Scout 2.
- **System-fit/receptivity note:** *Mission-orientated*. Aligns directly with the user's explicit App Store future goal and closes scout-2's untested `services/` gap.

### P13 — Empty-Registry Honesty Subtraction
- **Intended value:** Immediately removes visual clutter, contradictory copy, and wasted DOM/CSS bytes on every tree card when botanical enrichment is absent.
- **Category:** Constraint Removal | **Originating lens:** Contrarian (Subtraction) | **Tag:** *Honest Absence / Subtraction*
- **Intervention point:** `src/ui/tree-inspector.js:180-183,228-256` (`createPhenology` + harvesting caution copy).
- **Causal chain:** Conditionally suppress the empty 12-month grey timeline bar and the harvesting disclaimer when `tree.bloom === null && tree.harvest === null` (replacing both with one calm line: *"Seasonal timing not yet recorded for this species."* plus an optional link to `docs/data-provenance.md` / data note) → removes visual contradiction observed in desktop/390/320 PNG snapshots and lowers outdoor cognitive load immediately.
- **Causal lever:** Subtraction of misleading placeholder chrome.
- **Preserve check:** Never weakens safety/foraging guardrails — if any tree *does* carry harvest/edible metadata, the *Look, Learn, Never Endorse* warning renders prominently alongside it.
- **Key Assumption & Failure Mode:** Might make cards look shorter until P4/P5/P9 populate rich structural facts (`cultivar`, `classifyGiant`, `trailMembership`, `More nearby`, 4-sense cues).
- **System-fit/receptivity note:** *Mission-orientated*. Zero risk, instant clarity win, helps save CSS/DOM headroom.

### P14 — Arterial-Aware Corridor Scoring *(Mechanism Transfer)*
- **Intended value:** Makes generated 15–30 min walking loops feel calm, shady, and genuinely pleasant outdoors instead of darting across 6-lane arterial roads.
- **Category:** Adjacent | **Originating lens:** Mechanism Transfer (two-node abstract structure: *high-impedance barrier edges partition a local utility graph into low-cost contiguous pockets; solver maximizes intra-pocket dwell before paying barrier-crossing penalty*) — stripped from urban micro-mobility / PCB differential routing jargon.
- **Intervention point:** `src/domain/` loop scorer + optional precomputed build-time barrier attribute (arterial street-name/corridor tag from open OSM metadata or static Vancouver arterial list in `scripts/city/`).
- **Causal chain:** Tag candidate stops with a simple street/block-side or corridor key → add a virtual time penalty inside the loop budget whenever consecutive stops cross a designated major arterial corridor (echoing GDCI crossing guidance: 80–100 m comfortable spacing, avoid >200 m gaps) → loops hug calm residential blocks and park edges first before returning.
- **Causal lever:** Barrier-crossing impedance inside a prize-collecting loop objective.
- **Preserve check:** Uses zero live traffic feeds, zero accounts, zero runtime routing SLA; keeps safety copy strictly `'unknown'` (never labels a generated route *"pedestrian-safe"* or *"accessible"*).
- **Key Assumption & Failure Mode:** Street-name proxies miss unmarked medians/signals; test against real Vancouver arterials (Broadway, 4th Ave, Main St, Commercial Dr, King Edward) during Angle 4 verification.
- **System-fit/receptivity note:** *Mission-orientated* (optional enhancement layered onto P1).

---

## Layer 4: Possibility Spotlights *(Contrasting Signals — Not Finalists)*

| Signal | Candidate | Dual Selling-In (Internal/Maintainer) & Selling-Out (Walker) | Rickards's Three Questions (1985, Ch. 8, p. 160) | Boundary Mode | Causal *Yes-But* Safeguard |
| --- | --- | --- | --- | --- | --- |
| **Strongest Strategic Fit** | **P11 — Time-Budget Mode Picker** + **P1 — Corridor-Cluster Loop Engine** | **Selling-In:** Pure `src/domain/` logic, directly solves the prompt's 2-tap loop vision with zero backend cost. **Selling-Out:** Walkers with 15 minutes and zero tree knowledge tap twice and start strolling past dense blocks. | New? Yes (missing middle rung). Fits core mission? Yes. Available resources? Yes (local data + pure JS). | *Mission-orientated* | *"Yes, but generated loops aren't human-reviewed"* → immutable `Generated loop · Not human reviewed` provenance badge keeps reviewed catalogue trails sacred. |
| **Lowest Structural Friction** | **P13 — Empty-Registry Honesty Subtraction** + **P9 — "One Tree Is a Trailhead"** | **Selling-In:** Uses `trailMembership` already validated inside `city-schema.js` and removes contradictory UI observed in snapshots; shrinks CSS/DOM noise. **Selling-Out:** Cleaner cards + instant 1-tap *"More nearby / Part of trail"* discovery. | New? Yes to UI. Fits core mission? Yes. Available resources? Yes (zero new data needed). | *Mission-orientated* | *"Yes, but some trees sit alone"* → graceful fallback chip to *"Closest notable trees"* or *"Nearest reviewed trail"*. |
| **Highest Potential Upside** | **P7 — Hybrid Vector-Display / Local-Slice (PMTiles + FlatGeobuf)** | **Selling-In:** Permanently resolves the 3× 185k heap clone & prepares the exact offline architecture needed for Capacitor 8 Guideline 4.2. **Selling-Out:** Instant city-wide panning & offline filtering across all 185,307 trees without 30 MB JSON stalls. | New? Partially (`pmtiles.js` exists in `scripts/`). Fits mission? Yes. Available resources? Needs Angle 4 build-pipeline effort & Vercel `Range` verification. | *Negotiative* (scope/budget trade-off vs. P6) | *"Yes, but PMTiles fails offline with `206` errors"* → warm whole archive as `200 OK` + slice via `RangeRequestsPlugin`, gated by `test:offline`. |
| **Boldest Departure** | **P2 — Proof-of-Value A2HS Gate (Eviction-Shield)** | **Selling-In:** Avoids first-paint banner backlash and directly explains Safari's real storage-eviction physics honestly. **Selling-Out:** Gets native-feel full-screen Home Screen app (incl. iOS 26 *Open as Web App* tip) precisely when value is proven. | New? Yes (zero A2HS today). Fits mission? Yes. Available resources? Yes (tiny JS + manifest polish). | *Mission-orientated* | *"Yes, but people dismiss install prompts forever"* → cooldown dismissal + quiet persistent menu entry + never re-nag on load. |
| **Most Important Uncertainty** | **P5 — Season-Resilient 4-Sense Cue Strip** | **Selling-In:** Elevates field-guide craft across all 4 seasons rather than 2 weeks of spring cherry hype. **Selling-Out:** Helps walkers identify bark, leaf, and crown silhouette right now without guessing. | New? Yes. Fits mission? Yes. Available resources? **Unknown** — blocked until a licence-compatible open botanical source passes `evidence-registry.json` review. | *Negotiative* (licence & editorial curation) | *"Yes, but empty `evidence-registry.json` leaves it blank"* → hide absent cues cleanly (P13) and start with a small reviewed top-40 canopy/blossom list once licence is cleared. |
| **Best Hybrid** | **P8 — Trail-to-Route Unification Bridge** + **P10 — 3-Corner Handoff Compression** | **Selling-In:** Fixes the hidden `stop.anchor.longitude` mismatch and consolidates 3 duplicate Google Maps URL builders into 1 adapter. **Selling-Out:** Reviewed trails become explorable stop-by-stop; custom routes actually appear on the map with distance and honest Maps handoff. | New? Yes. Fits mission? Yes. Available resources? Yes (small domain refactor + unit tests). | *Mission-orientated* | *"Yes, but editing a reviewed trail could fake approval"* → immutable hash-locked `reviewed` badge automatically downgrades to `Custom copy` on first edit. |

---

## Layer 5: Connections and Tensions

### Synergistic Bundles
- **Bundle A — Instant Outdoor Loop (MVP-tight, zero data-pipeline rewrite):** `P11` (Time-Budget `peek`) + `P1` (Corridor-Cluster Loop) + `P6` (Filter-Local-First) + `P8` (Unified `WalkPlan`) + `P10` (3-Corner Handoff) + `P9` (One Tree Is a Trailhead) + `P13` (Empty-Registry Subtraction). Ships effortless 2-tap walking loops on top of the existing 1.9 MB highlights pack while cutting 30 MB accidental fetches.
- **Bundle B — Native-Feel PWA & Capacitor Spine:** `P2` (A2HS Gate + manifest `screenshots`/`shortcuts` + iOS 26 coaching) + `P3` (`WAITING` SW Update + `sw.js` hardening) + `P12` (`PlatformAdapter` Spine + `viewport-fit=cover` + `--safe-area-inset-*` + WebGL context-loss guards + `vercel.json` `geolocation=(self)` fix). Directly turns Treeways into a resilient Home Screen app ready for Capacitor 8 later.
- **Bundle C — Deep Scale & Field-Guide Depth (Optional Upgrade):** `P7` (PMTiles + FlatGeobuf viewport slice, superseding `P6`'s highlights cap) + `P4`/`P5` (Record-vs-Reference Split + 4-Sense Cues once open-licence data is cleared) + `P14` (Arterial-Aware Corridor Scoring).

### Mutually Exclusive Paths & Trade-Offs
- **`P6` (highlights-first JSON) vs. `P7` (PMTiles + FlatGeobuf):** `P6` ships fastest with zero build-pipeline churn and stays inside existing static JSON tooling; `P7` solves the root 185k-point scaling/memory problem for Capacitor & offline use but demands a bigger Angle 4 milestone and `RangeRequestsPlugin` testing. *(Hybrid sequencing: `P6` immediately if you want summer launch speed, or `P7` right away if city-wide offline perfection matters more.)*
- **Rich UI features vs. strict `203 B CSS` / `604 B JS` budget headroom:** Combining `P1`+`P2`+`P8`+`P9`+`P11` requires either lazy-loaded ES chunks (`onDemandWalk`, `onDemandA2HS`) or an explicit owner decision in Angle 2 to raise the baseline budgets modestly while keeping Lighthouse `>= 0.90` a11y/BP/SEO and mobile perf strong.
- **Phenology warmth vs. strict empty `evidence-registry.json`:** Do **not** compromise `docs/data-provenance.md` to fill `P4`/`P5`; either clear a licence-compatible open source (e.g., documented municipal/CC-BY flora) or ship clean structural/taxonomic cues + `P13` subtraction first.

---

## Layer 6: User-Directed Continuation (Feeds Gate 1 -> Angle 2)

Choose your direction before Angle 2 (`docs/architecture/summer-pwa-blueprint.md`) begins:
1. **Pick a bundle mix** — e.g., **Bundle A + B** (fast, lean `v2.0` Summer PWA) vs. **Bundle A + B + P7** (PMTiles + FlatGeobuf upgrade now) vs. selectively adding **P14** (arterial penalties) or **P4/P5** (open-licence botanical cues).
2. **Stress-test any assumption** — e.g., ask for a deeper pass on *how* `P1` clusters Mount Pleasant blossoms or *how* `P7` handles Vercel HTTP `Range` headers offline.
3. **Request bounded experiments** — if you want reversible pre-build probes (e.g., testing `P1` loop outputs on 3 real Vancouver origins or measuring `PMTiles` vs. `highlights.json` archive sizes on mobile).
4. **Lock Angle 1 approval** to open Angle 2 (Product Blueprint, IA, Mermaid user-journey & state diagrams, screen-by-screen wireframe specs, and updated draft `PRODUCT.md`).
