---
type: object
title: Field Guide & Continuation
description: Record-vs-reference profile engine, honesty rules, and pre-Angle-5 inspector UI
cluster: 04_ui-and-design
universe: live
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
entity: src/domain/field-guide.js
---

# Field Guide & Continuation

Domain engine (`field-guide.js`, `continuation.js`) turning a single tree record into a Record-vs-Reference card with honest caution rules and *"Where else nearby"* continuation links. **Status note:** the domain engine is **live** (Angle 4); `src/ui/{tree-inspector,route-builder,trail-browser}.js` remain **leftover** UI renderers awaiting Angle 5 wiring.

## Why this shape

Separates verified municipal specimen data (species, cultivar, height, DBH, street block) from general genus recognition cues, hides empty phenology bars (`P13`), refuses edibility endorsements, and turns every tree card into a trailhead (`P9`).

## Shape

- `buildFieldGuideProfile(tree, trailIds, origin)` returns `roleEyebrow`, `scientificDisplay` (drops `'NONE'`, cleans hybrid `'×'`), `streetBlock`, `distanceM`, `bearing`, `size` (storeys / hug scale), `recognition` (`GENUS_RECOGNITION_NOTES`), `showPhenologyTimeline` (hidden when no verified bloom/harvest exists), `showStreetTreeCaution`, `cautionCopy` (*Look, Learn, Never Endorse*), and `trailIds`.
- `selectNextDestinations(tree, nearbyTrees, trails, trailIds, origin)` returns `sisterSpecimens` (up to 5), `nearbyBlockCluster` (`<= 120m`, `>= 2` peers), `matchingTrails`, and `nearestTrailhead`.
- Legacy UI files still mounted by `src/main.js`: `src/ui/tree-inspector.js` (`renderNearbyInspector`, `renderTreeInspector`, `renderSourceInfo`), `src/ui/route-builder.js`, `src/ui/trail-browser.js`.

Citations: `src/domain/field-guide.js:10-151`, `src/domain/continuation.js:14-78`, `src/ui/tree-inspector.js:5-194`

## Connected to

- **owns:** `RECORD_ROLES`, `STREET_TREE_CAUTION_COPY`, `buildFieldGuideProfile`, `selectNextDestinations`
- **owned-by:** pure domain layer; called inside `data.worker.js:76-89` (`getTreeContext`)
- **joins:** [Data Worker & Spatial Grid](../03_data-and-map/data-worker.md), [App Shell & Bottom Sheet](app-shell-and-sheet.md)
- **looks-like-but-is-not:** `data/cities/vancouver/evidence-registry.json` (source of verified seasonal evidence; currently empty)

## If you change this

- **Hits:** `tests/summer-domain.test.js`, `data.worker.js` `getTreeContext`, Angle 5 inspector UI & `pantone-04`/`pantone-05` screens
- **Does not hit:** `src/domain/trails.js` or `city:validate-published`

## Surfaces

| Surface | Role |
|---|---|
| `src/data/data.worker.js` | lazily imports both modules inside `getTreeContext` |
| `src/ui/tree-inspector.js` | Angle 5 target to consume `fieldGuide` & `nextDestinations` |

## See

- Source: `src/domain/field-guide.js`
- Source: `src/domain/continuation.js`
- Source: `src/ui/tree-inspector.js`
