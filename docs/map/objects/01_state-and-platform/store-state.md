---
type: object
title: Store & Actions
description: Frozen Redux-style app state container and action creators
cluster: 01_state-and-platform
universe: live
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
entity: src/core/store.js
---

# Store & Actions

Single frozen state container (`createStore`) and action creators (`actions`) holding UI, filter, sheet, route, location, and theme state in memory.

## Why this shape

`Object.freeze` enforces immutable transitions so subscribers only fire when a reducer returns a new state object, keeping UI panels, map layers, and accessibility status synchronized without a framework.

## Shape

- `createStore(initialState)` returns `{ getState, subscribe, dispatch }` with reducer actions: `CITY_LOADED`, `SELECT_TREE`, `SET_FILTERS`, `SET_SHEET`, `SET_ROUTE`, `SET_ROUTE_STOPS`, `SET_LOCATION`, `SET_THEME`, `SET_STATUS`.
- `actions` exports `selectTree`, `setFilters`, `setRouteStops`, `setRoute`, `setSheet`.
- Note: `state.route` still holds the legacy pre-Angle-5 route object shape until Angle 5 wires `WalkPlan` through `src/main.js`.

Citations: `src/core/store.js:1-5`, `src/core/actions.js:1`

## Connected to

- **owns:** active `city`, `selectedTreeId`, `filters`, `sheet`, `route`, `location`, `theme`, status flags
- **owned-by:** `src/main.js` app bootstrap
- **joins:** [WalkPlan](../02_walks-and-trails/walk-plan.md) (Angle 5 target for `route`), [Platform Adapter](platform-adapter.md) (`theme`)
- **looks-like-but-is-not:** `src/data/data.worker.js` internal `trees`/`spatialIndex` state (worker owns the dataset; main-thread store never holds 185k tree records)

## If you change this

- **Hits:** `src/main.js` subscribers, UI panels wired to `dispatch`, `src/core/actions.js`
- **Does not hit:** `src/data/spatial-index.js` or `src/domain/*` pure functions

## Surfaces

| Surface | Role |
|---|---|
| `src/main.js` | creates store, subscribes UI/map updates, dispatches actions |
| `tests/` | unit-tests reducer/state transitions |

## See

- Source: `src/core/store.js`
- Source: `src/core/actions.js`
