# Treeways

Treeways is a mobile-first, offline-capable outdoor field guide and walking companion for Vancouver’s public trees. Open it with one hand, see notable trees and flowering families around you without a login wall or premature location prompt, start a short walk in two taps or follow a human-reviewed neighbourhood trail, understand what you are looking at, and see where to walk next.

## Instant nearby discovery (no API cost)

The opening view runs entirely offline after one visit on a compact **6,509-tree highlights pack** drawn from Vancouver’s **185,307** public trees (`vancouver.highlights.v2.1.0.json`, 1.9 MB). Search, quick intent filters (**Flowers & blossoms**, **Cherry blossoms**, **Fruit-tree families**, **Maples**, **Big shade & giants**), and local walk generation execute instantly against this local pack — never silently downloading the full inventory on a filter tap. Visitors who want every municipal record can opt in to an explicit, size-disclosed **5.6 MB compressed full-inventory download**. [Highlight selection](src/domain/tree-highlights.js)

Location permission is optional and requested only after a visitor taps **Near me** or chooses a walk around their position. Until then, distances and suggestions centre smoothly on the map view. Updating location refreshes distances without discarding an open tree card.

## Three walk modes, honest provenance

Every walk uses one unified in-app map polyline, clickable stop list, and zero-key **Apple Maps / Google Maps** walking handoff (keeping full loops inside Treeways and clearly disclosing when mobile Google Maps links compress intermediate stops to 3 key corners):

1. **Human-reviewed catalogue trails** — Three trails reviewed and approved by Paulo on July 18, 2026 in Mount Pleasant, Grandview-Woodland, and Kitsilano with pinned OpenRouteService walking geometry. Badged **`Human-reviewed trail`**. [Reviewed trail source](data/cities/vancouver/trails-review.json) · [Build Week record](BUILD_WEEK.md)
2. **2-tap "Walk Around Me" loops** — Client-side density-clustered **15-min** or **30-min** loops assembled around the visitor's position or map centre with anti-zig-zag ordering and static arterial-crossing penalties (`$0` API cost). Badged **`Auto-suggested loop · Not human reviewed`**, with distances explicitly labeled as grid estimates.
3. **Custom stop routes** — Visitor-picked stops or customized copies of a trail or loop. Modifying any reviewed trail immediately removes the human-reviewed badge and labels the copy **`Custom route · Not human reviewed`**.

## Field-guide honesty & safety (*Look, Learn, Never Endorse*)

Treeways separates **City Field Records** (species, cultivar, height, trunk diameter, formatted street block, July 2026 Open Data snapshot) from **general botanical reference cues** (static genus-level habit, bark, and leaf recognition traits).

- While `evidence-registry.json` holds no verified seasonal source, Treeways hides empty bloom timelines and never fabricates live bloom status or harvest readiness.
- Street trees are never endorsed as safe to eat or harvest; fruit-bearing families carry a plain-language *Look, Learn, Never Endorse* notice noting unverified species IDs, urban pollution, and municipal spraying.
- Every tree card acts as a trailhead, linking to nearby sister specimens, block clusters, and matching reviewed trails when present.
- Pedestrian safety, accessibility, right of access, and live street/tree conditions always remain **`unknown`**. [Data provenance](docs/data-provenance.md) · [Trail review guide](docs/trail-review-guide.md)

## Standalone Home Screen PWA & App-Store-ready foundation

- **Frictionless install & native-like feel:** Non-blocking 10-second micro-guide on first visit, followed by contextual post-value **Add to Home Screen** guidance (Android Chromium `beforeinstallprompt`; iOS Safari 17.4–26 *Share → Add to Home Screen* with *Open as Web App* reminder). Standalone launches honour `viewport-fit=cover`, safe-area insets, dynamic Daylight/Dusk `theme-color`, persistent storage requests, and user-controlled service-worker reload prompts that preserve the active camera and walk.
- **Outdoor accessibility:** Daylight-first matte surfaces with a manually selectable Dusk mode, `44–48 px` one-handed targets, non-color marker encoding, reduced-motion fallbacks, and synchronized non-map list parity.
- **Portable architecture:** Domain, walk generation, field-guide logic, and spatial worker modules stay decoupled behind a thin platform adapter so a future Capacitor App Store shell wraps the core without rewriting it. [Privacy](docs/privacy.md)
