---
type: object
title: Data Worker & Spatial Grid
description: Worker-owned tree store, grid index, search, trailMembership, and RPC API
cluster: 03_data-and-map
universe: live
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
entity: src/data/data.worker.js
---

# Data Worker & Spatial Grid

Module Web Worker (`src/data/data.worker.js`) that owns decoded tree arrays, search index, `trailMembership`, and spatial grid index so the main thread never clones or scans 185,307 objects.

## Why this shape

Avoids main-thread jank and 3x memory clones during viewport pan, filter switches, local loop generation, and "Where else nearby" queries. Retaining `pack.trailMembership` unlocks one-tap trail continuation on every tree card.

## Shape

- Worker state: `trees`, `byId`, `searchIndex`, `spatialIndex`, `trails`, `trailMembership`.
- RPC methods in `self.onmessage`:
  - `loadCity(url)` -> returns `{ count, packKind, trails, trailMembershipCount, highlightSelection }`
  - `search`, `getSpeciesMatches`
  - `nearest`, `queryBounds`, `queryViewportFeatures(bounds, intentId, limit = 6509)`, `queryNearby(origin, radiusM = 800, intentId, limit = 12)`
  - `generateWalk(origin, options)` (lazy-imports `src/domain/walk-generator.js`)
  - `getTreeContext(treeId, origin)` (lazy-imports `field-guide.js` + `continuation.js`)
  - `getTree(id)`
- Explicit error serialization preserves `{ name, message, stack, cause }` across `postMessage`.

Citations: `src/data/data.worker.js:7-111`, `src/data/worker-client.js:1`, `src/data/spatial-index.js:16-101`

## Connected to

- **owns:** decoded tree pool, `spatialIndex`, `searchIndex`, `trailMembership` lookup
- **owned-by:** `DataWorkerClient` (`src/data/worker-client.js`)
- **joins:** [City Packs](city-packs.md), [Walk Generator](../02_walks-and-trails/walk-generator.md), [Field Guide & Continuation](../04_ui-and-design/field-guide-card.md), [Map Layers](map-layers.md)
- **looks-like-but-is-not:** [Store & Actions](../01_state-and-platform/store-state.md) (holds only UI state, never full inventory)

## If you change this

- **Hits:** `tests/data-engine.test.js`, `src/main.js` RPC callers, Angle 5 lazy chunk list in `public/sw.js`
- **Does not hit:** CSS tokens or `src/services/platform.js`

## Surfaces

| Surface | Role |
|---|---|
| `src/data/worker-client.js` | promise-based RPC wrapper on main thread |
| `src/main.js` | requests viewport slices, nearby lists, walks, and tree context |

## See

- Source: `src/data/data.worker.js`
- Source: `src/data/worker-client.js`
- Source: `src/data/spatial-index.js`
