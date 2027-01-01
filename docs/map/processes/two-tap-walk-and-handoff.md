---
type: process
title: Two-Tap Walk & Handoff
description: Generate or load a WalkPlan offline, render polyline, and hand off via zero-key URLs
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
consumes: ["../objects/02_walks-and-trails/walk-generator.md", "../objects/02_walks-and-trails/reviewed-trails.md", "../objects/03_data-and-map/data-worker.md"]
produces: ["../objects/02_walks-and-trails/walk-plan.md", "../objects/01_state-and-platform/platform-adapter.md", "../objects/03_data-and-map/map-layers.md"]
---

# two-tap-walk-and-handoff

Turns an intent + duration tap (or reviewed trail pick) into a canonical `WalkPlan`, draws one unified polyline on MapLibre, and builds zero-key Apple Maps / Google Maps walking links.

## Input → Movement → Output

From either a user fix or map centre, the worker lazily imports `walk-generator.js` to assemble a non-zig-zag loop (or converts a human-reviewed trail via `fromReviewedTrail`). The resulting `WalkPlan` feeds `setRouteData` on the map and `buildMapHandoffLinks` in `platform.js`. Output is an interactive in-app walk with honest provenance badges and optional external turn-by-turn links (with `truncatedStops` disclosure when Google compresses loops `> 3` intermediate stops).

## Why this shape

Keeps runtime API cost at `$0`, prevents silent loss of intermediate loop stops in mobile Google Maps URLs, and strips `human-reviewed` status immediately on any custom stop edit (`forkAsCustomPlan`).

## Steps

1. Worker receives `generateWalk(origin, options)` and lazily imports `generateWalkAroundOrigin` (`src/data/data.worker.js:100-103`).
2. `generateWalkAroundOrigin` filters by intent, penalizes `ARTERIAL_CORRIDORS`, orders monotonically, and returns `origin: 'generated'` with `UNREVIEWED_DISCLAIMER` (`src/domain/walk-generator.js:75-120`).
3. Reviewed trails convert via `fromReviewedTrail(trail)` preserving `routed-ors` geometry and `PROVENANCE_BADGES.reviewed` (`src/domain/walk-plan.js:80-112`).
4. Any stop reorder/remove/append routes through `forkAsCustomPlan` (`src/domain/walk-plan.js:164`) to remove the human-reviewed badge.
5. `buildMapHandoffLinks(walkPlan, origin)` builds Apple Maps + 3-corner-capped Google Maps URLs (`src/services/platform.js:58-96`).

## If you change this

- **Hits:** `tests/summer-domain.test.js`, `tests/platform-adapter.test.js`, `tests/route-layers.test.js`, Angle 5 `pantone-03` screen
- **Does not hit:** `data/cities/vancouver/trails-review.json` or `city:validate-published`

## Surfaces

| Surface | Role |
|---|---|
| `src/domain/walk-plan.js` | owns canonical walk schema and provenance rules |
| `src/services/platform.js` | owns external map handoff URLs |

## See

- Objects: [WalkPlan](../objects/02_walks-and-trails/walk-plan.md), [Walk Generator](../objects/02_walks-and-trails/walk-generator.md), [Platform Adapter](../objects/01_state-and-platform/platform-adapter.md)
- Source: `src/domain/walk-plan.js`, `src/domain/walk-generator.js`, `src/services/platform.js`
