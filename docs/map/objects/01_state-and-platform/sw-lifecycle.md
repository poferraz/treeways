---
type: object
title: Service Worker & Manifest
description: Offline shell precache, WAITING update handoff, and city-data cache routing
cluster: 01_state-and-platform
universe: live
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
entity: public/sw.js
---

# Service Worker & Manifest

Versioned service worker (`public/sw.js`) and web app manifest providing offline-first cold opens, network-first unversioned city JSON, cache-first versioned packs, and user-controlled `SKIP_WAITING` reloads.

## Why this shape

Silent `skipWaiting()` mid-walk breaks lazy chunks and discards camera/walk state; holding the new worker in `waiting` until the UI sends `{ type: 'SKIP_WAITING' }` keeps active walks intact. Separating unversioned manifests (network-first) from versioned packs (cache-first) prevents stale registry bugs without wasting bandwidth.

## Shape

- Caches: `SHELL_CACHE = 'urban-canopy-shell-v2-${SW_VERSION}'`, `DATA_CACHE = 'urban-canopy-data-v2'`.
- Precached `DATA`: `/cities/registry.json`, `/cities/vancouver/manifest.json`, `/cities/vancouver/vancouver.highlights.v2.1.0.json`.
- `UNVERSIONED_DATA` + `/^\/cities\/[^/]+\/manifest\.json$/` use network-first with `response.ok` guard and cache fallback.
- Navigations use network-first, falling back to cached request, `'/'` (`ignoreSearch: true` for offline `/?tree=...` deep links), or `'/index.html'`.
- External origins (map tiles/styles/fonts) pass through untouched.
- `activate` prunes stale caches and calls `clients.claim()`.

Citations: `public/sw.js:1-134`, `public/manifest.webmanifest`, `scripts/inject-sw-version.js`

## Connected to

- **owns:** `SHELL_CACHE`, `DATA_CACHE`, offline navigation fallback, `SKIP_WAITING` message listener
- **owned-by:** build step `npm run build` (`vite build && node scripts/inject-sw-version.js`)
- **joins:** [Platform Adapter](platform-adapter.md) (standalone PWA update pill), `src/data/city-loader.js`
- **looks-like-but-is-not:** `vite.config.js` dev server (does not execute injected `SW_VERSION` shell manifest)

## If you change this

- **Hits:** `scripts/inject-sw-version.js` (`{{SHELL_ASSETS}}`), `tests/sw-lifecycle.test.js`, `tests/manifest.test.js`, `tests/e2e/offline.spec.js`
- **Does not hit:** `src/domain/*` pure logic or city data compilation scripts

## Surfaces

| Surface | Role |
|---|---|
| `scripts/inject-sw-version.js` | injects `SW_VERSION` and `SHELL` list at build time |
| `src/main.js` (Angle 5) | checks updates on `visibilitychange` and posts `SKIP_WAITING` on user Reload tap |
| `tests/sw-lifecycle.test.js` | verifies `WAITING`, `response.ok`, and cache routing |

## See

- Source: `public/sw.js`
- Source: `public/manifest.webmanifest`
- Source: `scripts/inject-sw-version.js`
