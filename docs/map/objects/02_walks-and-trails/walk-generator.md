---
type: object
title: Walk Generator
description: Zero-API-cost client-side 15- and 30-min loop engine with arterial penalties
cluster: 02_walks-and-trails
universe: live
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
entity: src/domain/walk-generator.js
---

# Walk Generator

Pure client-side corridor-cluster loop generator (`generateWalkAroundOrigin`) that builds 15- or 30-minute loops around a map centre or user fix offline at `$0` external API cost.

## Why this shape

Replaces manual 9–11 tap route building and avoids paid runtime routing APIs by clustering local trees, penalizing arterial street crossings via normalized `tree.address` tokens, and ordering stops monotonically (`cw` / `ccw`) to prevent zig-zagging.

## Shape

- `ARTERIAL_CORRIDORS`: 25 frozen Vancouver arterial street names (`BROADWAY`, `MAIN ST`, `COMMERCIAL DR`, `CAMBIE ST`, etc.) matched via `extractArterialCorridor(address)`.
- `DURATION_CONFIG`: `15` min (`radiusM: 380, maxStops: 4, minStops: 3`), `30` min (`radiusM: 700, maxStops: 5, minStops: 4`); expands radius up to `1000m` with sparse fallback when pool is thin.
- Always emits `origin: 'generated'` with `UNREVIEWED_DISCLAIMER` and `UNKNOWN_SAFETY_FIELDS`; never emits `human-reviewed`.

Citations: `src/domain/walk-generator.js:15-120`

## Connected to

- **owns:** `ARTERIAL_CORRIDORS`, `DURATION_CONFIG`, `extractArterialCorridor`, `generateWalkAroundOrigin`
- **owned-by:** pure domain layer; lazily imported by `src/data/data.worker.js:100`
- **joins:** [WalkPlan Contract](walk-plan.md) (output shape), `src/domain/tree-categories.js` (`matchesIntentFilter`), `src/domain/trail-clusters.js` (`buildDensityClusters`)
- **looks-like-but-is-not:** `scripts/city/route-pilots.js` (build-time OpenRouteService script for human-reviewed trails only)

## If you change this

- **Hits:** `data.worker.js` `generateWalk` RPC, `tests/summer-domain.test.js`, Angle 5 2-tap loop UI
- **Does not hit:** published `trails-review.json` or `city:validate-published`

## Surfaces

| Surface | Role |
|---|---|
| `src/data/data.worker.js` | lazily imports and executes `generateWalk` off main thread |
| `tests/summer-domain.test.js` | verifies loop generation, arterial extraction, and unreviewed badges |

## See

- Source: `src/domain/walk-generator.js`
