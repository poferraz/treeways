---
type: object
title: Platform Adapter
description: Thin browser/PWA port isolating theme-color, A2HS, storage, and map handoff
cluster: 01_state-and-platform
universe: live
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
entity: src/services/platform.js
---

# Platform Adapter

Port interface (`createWebPlatformAdapter`) isolating browser/PWA APIs (`theme-color`, display-mode, iOS Safari detection, A2HS dismissal/milestone storage, and zero-key Apple/Google map handoff URLs) from core/domain code.

## Why this shape

Keeps `src/core/` and `src/domain/` free of direct browser or Capacitor imports so a future Capacitor 8 App Store shell swaps the adapter without rewriting business logic, while enforcing `$0` API cost for walking handoffs.

## Shape

- `THEME_COLORS`: `{ daylight: '#f3f4fa', dusk: '#0c101a' }` (exact match to Gate 3 Pantone surfaces).
- `buildMapHandoffLinks(walkPlan, origin)`: builds zero-key `appleMapsUrl` and `googleMapsUrl`; compresses intermediate stops evenly to `GOOGLE_MAX_INTERMEDIATE_STOPS = 3` and enforces `GOOGLE_MAX_URL_LENGTH = 2048`, returning `truncatedStops` so UI discloses compression honestly.
- `createWebPlatformAdapter(env)`: encapsulates `getPref`/`setPref`, `getDisplayMode`, `isIosSafari`, and `setSystemThemeColor`; uses `treeways:a2hs-dismissed-until` and `treeways:a2hs-value-count` storage keys.
- `vercel.json` grants `geolocation=(self)` so explicit user location requests work in production.

Citations: `src/services/platform.js:3-160`, `src/services/geolocation.js:1`, `src/services/connectivity.js:1`, `vercel.json`

## Connected to

- **owns:** `THEME_COLORS`, A2HS milestone/dismissal persistence, Apple/Google URL builders
- **owned-by:** `src/main.js` / UI shell
- **joins:** [WalkPlan](../02_walks-and-trails/walk-plan.md) (consumes `walkPlan.stops` + `walkPlan.shape`), [Service Worker & Manifest](sw-lifecycle.md)
- **looks-like-but-is-not:** legacy `googleWalkingDirectionsUrl()` in `src/ui/route-builder.js:15` (drops stops silently without `truncatedStops` disclosure)

## If you change this

- **Hits:** A2HS coach behavior, map handoff disclosure UI, `<meta name="theme-color">` sync, `tests/platform-adapter.test.js`
- **Does not hit:** `src/domain/walk-generator.js` or city pack build scripts

## Surfaces

| Surface | Role |
|---|---|
| `src/main.js` & UI (Angle 5) | reads display mode, theme-color, A2HS gates, and handoff URLs |
| `tests/platform-adapter.test.js` | verifies compression, URL limits, and adapter behavior |

## See

- Source: `src/services/platform.js`
- Source: `src/services/geolocation.js`
- Source: `src/services/connectivity.js`
