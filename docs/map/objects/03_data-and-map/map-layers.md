---
type: object
title: Map Controller & Layers
description: MapLibre wrapper with WebGL context-loss recovery, clusters, and route layers
cluster: 03_data-and-map
universe: live
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
entity: src/map/map-controller.js
---

# Map Controller & Layers

MapLibre GL controller (`MapController`) and GeoJSON layer modules managing WebGL context-loss recovery, clustered tree markers, hit areas, user location marker, and active walk polylines/stops.

## Why this shape

Separating map rendering from domain/UI state keeps GPU layers declarative, avoids duplicate `setFeatureState` errors during WebGL suspend/resume on mobile Safari, and lets `route-layers.js` paint any `WalkPlan` polyline uniformly.

## Shape

- `MapController`: creates `MapLibreMap` (`DEFAULT_STYLE`, `VANCOUVER_CENTER`, zoom `12`, `antialias: false`), handles `webglcontextlost` (`preventDefault()`, `isContextLost = true`) and `webglcontextrestored` (`resize()`, `triggerRepaint()`).
- `addTreeLayers(map)`: adds clustered GeoJSON source `trees` (`clusterMaxZoom: 13`, `clusterRadius: 34`) with category counts (`flower_count`, `fruit_count`, `both_count`, `large_count`, `other_count`), `trees-clusters`, `trees-cluster-count`, and `trees-hit-area` (`circle-radius: 18`).
- `addRouteLayers(map)` / `setRouteData(map, routeData)`: renders `route-line` and `route-stops`. Note: `tree-layers.js` and `route-layers.js` currently still use pre-Angle-5 hex colors (`#9a5a3a`, `#c95f78`, `#4e7b59`) pending Angle 5 Pantone alignment.

Citations: `src/map/map-controller.js:10-100`, `src/map/map-style.js:1`, `src/map/tree-layers.js:3-93`, `src/map/route-layers.js:2-3`

## Connected to

- **owns:** `MapLibreMap` instance, `trees`/`route`/`route-stops` sources, WebGL recovery flags
- **owned-by:** `src/main.js`
- **joins:** [Data Worker & Spatial Grid](data-worker.md) (supplies viewport GeoJSON slices), [Design Tokens](../04_ui-and-design/design-tokens.md) (Angle 5 Pantone palette target)
- **looks-like-but-is-not:** `public/sw.js` (external basemap tiles bypass SW cache untouched)

## If you change this

- **Hits:** `tests/tree-layers.test.js`, `tests/route-layers.test.js`, `tests/e2e/visual.spec.js`, Angle 5 Dusk/Daylight contrast
- **Does not hit:** `src/domain/walk-generator.js` or city pack schemas

## Surfaces

| Surface | Role |
|---|---|
| `src/main.js` | pushes viewport features, selected tree ID, location fix, and route geometry |
| `tests/tree-layers.test.js` / `tests/route-layers.test.js` | unit-tests layer specs and updates |

## See

- Source: `src/map/map-controller.js`
- Source: `src/map/tree-layers.js`
- Source: `src/map/route-layers.js`
