---
type: process
title: Cold Open & Discovery
description: Zero-tap highlights boot into peek sheet, intent filter, and worker viewport query
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
consumes: ["../objects/03_data-and-map/city-packs.md", "../objects/01_state-and-platform/sw-lifecycle.md"]
produces: ["../objects/03_data-and-map/data-worker.md", "../objects/03_data-and-map/map-layers.md", "../objects/04_ui-and-design/app-shell-and-sheet.md"]
---

# cold-open-and-discovery

Opens Treeways offline-first with the 6,509-tree highlights pack, paints the map and `peek` sheet with zero login or GPS prompts, and runs intent filters locally in the worker.

## Input → Movement → Output

The browser requests the precached app shell and `vancouver.highlights.v2.1.0.json` via `public/sw.js`. `src/data/data.worker.js` decodes the pack into `spatialIndex`, `searchIndex`, and `trailMembership`, returning only viewport/nearby slices to the main thread. MapLibre renders clustered pins and `bottom-sheet.js` opens in `peek` without triggering geolocation.

## Why this shape

Avoids cold-boot permission walls, multi-megabyte surprise downloads, and main-thread stalls from cloning 185k tree records on every filter tap.

## Steps

1. Service worker serves precached shell (network-first navigation with offline fallback to `'/'`) and cache-first highlights pack (`public/sw.js:67-115`).
2. `DataWorkerClient` calls `loadCity(url)` so worker populates `trees`, `byId`, `searchIndex`, `spatialIndex`, `trails`, and `trailMembership` (`src/data/data.worker.js:35-51`).
3. MapLibre mounts `MapController` with WebGL recovery hooks and clustered `trees` source (`src/map/map-controller.js:10-55`, `src/map/tree-layers.js:3-59`).
4. Filter/pan changes invoke `queryViewportFeatures` and `queryNearby` in the worker (`src/data/data.worker.js:53-73`), never touching the network.
5. Full 185,307-tree pack loads only after explicit user opt-in on `inventoryToggle` (`src/ui/app-shell.js:51-67`).

## If you change this

- **Hits:** startup latency, `tests/e2e/offline.spec.js`, `tests/data-engine.test.js`, `npm run check:bundle`
- **Does not hit:** `src/domain/walk-generator.js` or `trails-review.json`

## Surfaces

| Surface | Role |
|---|---|
| `src/main.js` | orchestrates boot, worker RPC, and map painting |
| `public/sw.js` | guarantees offline availability |

## See

- Objects: [City Packs](../objects/03_data-and-map/city-packs.md), [Data Worker](../objects/03_data-and-map/data-worker.md), [Map Layers](../objects/03_data-and-map/map-layers.md)
- Source: `src/data/data.worker.js`, `public/sw.js`, `src/ui/app-shell.js`
