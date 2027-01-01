---
type: object
title: City Packs
description: Default 6,509-tree highlights pack vs opt-in 185,307-tree complete pack
cluster: 03_data-and-map
universe: live
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
entity: src/data/city-loader.js
---

# City Packs

Two-tier static city data contract loading a compact precached highlights pack (`vancouver.highlights.v2.1.0.json`, 6,509 trees, 1.9 MB) by default and gating the full 185,307-tree pack (`5.6 MB gz`) behind explicit user opt-in.

## Why this shape

Guarantees instant offline discovery at `0` extra bytes without silently downloading multi-megabyte inventories on filter taps or mobile connections.

## Shape

- `loadCityManifest(cityId, signal)` fetches `/cities/${cityId}/manifest.json` and validates with `validateManifest`.
- `loadCityRegistry(signal)` fetches `/cities/registry.json`.
- `selectTreeHighlights(trees, options)` picks representative trees across `400m` coverage cells, `70m` density areas (`>= 8` trees), flowering/fruit families, and up to `600` measured large trees.
- `decodeTreePack(pack)` and `validateTreePack(pack)` unpack tuple-encoded packs inside the worker.
- Pinned Vancouver source snapshots live locally in `data/cities/vancouver/`; published packs live under `public/cities/vancouver/`.

Citations: `src/data/city-loader.js:2-3`, `src/data/city-schema.js:6-7`, `src/data/tree-pack.js:3-7`, `src/domain/tree-highlights.js:3-51`

## Connected to

- **owns:** city registry/manifest loading, pack decoding, highlight selection algorithm
- **owned-by:** static assets in `public/cities/vancouver/` and build scripts in `scripts/city/`
- **joins:** [Data Worker](data-worker.md) (fetches & decodes off main thread), [Service Worker & Manifest](../01_state-and-platform/sw-lifecycle.md) (cache routing), [Reviewed Trails](../02_walks-and-trails/reviewed-trails.md)
- **looks-like-but-is-not:** `data/cities/vancouver/` raw snapshots (build-time inputs only, never fetched by runtime browser)

## If you change this

- **Hits:** `npm run city:validate-published`, `tests/city-pipeline.test.js`, `tests/published-packs.test.js`, `public/sw.js` `DATA` precache list
- **Does not hit:** `src/domain/walk-generator.js` or `src/services/platform.js`

## Surfaces

| Surface | Role |
|---|---|
| `src/data/data.worker.js` | fetches and decodes the active pack URL |
| `src/main.js` | initiates highlights boot and explicit full-pack upgrade |

## See

- Source: `src/data/city-loader.js`
- Source: `src/data/city-schema.js`
- Source: `src/domain/tree-highlights.js`
