---
type: object
title: Reviewed Trails
description: Schema v2 human-reviewed trail compiler, provenance guard, and membership builder
cluster: 02_walks-and-trails
universe: live
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
entity: src/domain/trails.js
---

# Reviewed Trails

Schema v2 compiler and provenance validator (`compileReviewedTrails`, `validateTrailMembership`) enforcing human-review integrity for Treeways' 3 published Vancouver neighbourhood trails.

## Why this shape

Prevents accidental publication of AI-named reviews, unverified safety/edibility claims, drifted tree anchors, or broken `trailMembership` indexes between `data/cities/vancouver/trails-review.json` and the committed city packs.

## Shape

- Cluster rules: `3-5` stops per trail, `>= 8` member trees and `>= 3` theme trees per stop, radius `60-75m`.
- `UNSUPPORTED_CLAIM` regex rejects `accessible`, `safe`, `walkable`, `edible`, `bloom`, `harvest`, `permission`, `open to the public` in narrative copy.
- `validateHumanReview` requires `review.status === 'human-reviewed'`, rejects `ai|agent|model` reviewer names, and checks ISO date + `sourceSnapshotSha256`.
- Locks `accessibilityNotes`, `pedestrianPlausibility`, `safetyNotes`, `rightOfAccess`, `liveConditions` to `'unknown'`.
- `validateTrailMembership` verifies exact parity between compiled trails and the `treeId -> trailId[]` lookup map.

Citations: `src/domain/trails.js:3-172`, `data/cities/vancouver/trails-review.json`, `scripts/city/validate-published-trails.js`

## Connected to

- **owns:** `EMPTY_TRAIL_SOURCE`, `orderedClusterStops`, `compileReviewedTrails`, `validateTrailMembership`
- **owned-by:** city build pipeline + runtime validation
- **joins:** [WalkPlan Contract](walk-plan.md) (`fromReviewedTrail`), `docs/trail-review-guide.md`
- **looks-like-but-is-not:** [Walk Generator](walk-generator.md) (generated loops never enter `trails-review.json` or carry `human-reviewed`)

## If you change this

- **Hits:** `npm run city:validate-published`, `tests/publish-reviewed-trails.test.js`, `tests/reviewed-trail-import.test.js`, `tests/published-packs.test.js`
- **Does not hit:** client-side `generateWalkAroundOrigin` loops or `WalkPlan` custom routes

## Surfaces

| Surface | Role |
|---|---|
| `scripts/city/validate-published-trails.js` | gates committed packs against `trails-review.json` |
| `src/domain/walk-plan.js` | reads `orderedClusterStops(trail)` |

## See

- Source: `src/domain/trails.js`
- Source: `data/cities/vancouver/trails-review.json`
- Source: `docs/trail-review-guide.md`
