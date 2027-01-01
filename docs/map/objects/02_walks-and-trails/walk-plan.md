---
type: object
title: WalkPlan Contract
description: Unified schema uniting reviewed trails, generated loops, and custom routes
cluster: 02_walks-and-trails
universe: live
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
entity: src/domain/walk-plan.js
---

# WalkPlan Contract

Canonical client-side walk schema (`src/domain/walk-plan.js`) uniting `reviewed` trails, `generated` 2-tap loops, and `custom` stop routes with explicit provenance badges and `unknown` safety fields.

## Why this shape

Earlier code split trails, custom routes, and map polylines into incompatible shapes (causing `stop.anchor.longitude` mismatches and unclickable trail stops). One contract guarantees every walk renders identically on the map and honestly drops the human-reviewed badge whenever edited.

## Shape

- `PROVENANCE_BADGES`: `reviewed` (`Human-reviewed trail`), `generated` (`Auto-suggested loop · Not human reviewed`), `custom` (`Custom route · Not human reviewed`).
- `UNKNOWN_SAFETY_FIELDS`: locks `accessibilityNotes`, `pedestrianPlausibility`, `safetyNotes`, `rightOfAccess`, `liveConditions` to `'unknown'`.
- Estimation constants: `WALK_GRID_FACTOR = 1.32`, `WALK_PACE_M_PER_MIN = 83.3`, `STOP_PAUSE_MIN = 0.75`.
- Constructors & immutable transforms: `fromReviewedTrail`, `fromCustomStops`, `forkAsCustomPlan`, `flipGeneratedLoopDirection`, `reorderPlanStop`, `removePlanStop`, `appendPlanStop`, `buildWalkPolyline`, `estimateGridWalkDistanceM`, `estimateWalkDurationMinutes`.
- `normalizeStopAnchor` (`src/domain/walk-anchor.js:6`) reconciles `{ anchor: { latitude, longitude } }` and flat tree shapes.

Citations: `src/domain/walk-plan.js:7-261`, `src/domain/walk-anchor.js:6`

## Connected to

- **owns:** `PROVENANCE_BADGES`, `UNREVIEWED_DISCLAIMER`, `UNKNOWN_SAFETY_FIELDS`, polyline/distance/duration helpers
- **owned-by:** pure domain layer (`src/domain/`)
- **joins:** [Walk Generator](walk-generator.md) (produces `origin: 'generated'`), [Reviewed Trails](reviewed-trails.md) (converts via `fromReviewedTrail`), [Platform Adapter](../01_state-and-platform/platform-adapter.md) (handoff URLs)
- **looks-like-but-is-not:** legacy `store.route` object (Angle 5 migrates UI/store to `WalkPlan`)

## If you change this

- **Hits:** `src/domain/walk-generator.js`, `src/services/platform.js`, `tests/summer-domain.test.js`, Angle 5 route UI & map layers
- **Does not hit:** `data/cities/vancouver/trails-review.json` (build-time schema v2 stays owned by `src/domain/trails.js`)

## Surfaces

| Surface | Role |
|---|---|
| `src/domain/walk-generator.js` | emits `WalkPlan` loops |
| `src/services/platform.js` | builds Apple/Google URLs from `walkPlan` |
| `tests/summer-domain.test.js` | validates provenance stripping and math |

## See

- Source: `src/domain/walk-plan.js`
- Source: `src/domain/walk-anchor.js`
