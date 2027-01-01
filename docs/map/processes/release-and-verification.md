---
type: process
title: Release & Verification
description: Required static, unit, build, bundle, and Playwright gates before committing milestones
status: verified
verified_commit: "11b054e"
verified_date: "2027-01-01"
consumes: ["../objects/02_walks-and-trails/reviewed-trails.md", "../objects/01_state-and-platform/sw-lifecycle.md"]
produces: ["../objects/03_data-and-map/city-packs.md"]
---

# release-and-verification

Runs Treeways' required offline-safe verification gates from `CONTRIBUTING.md`, `package.json`, and `.agents/hooks.json` before committing a milestone.

## Input → Movement → Output

Source edits trigger quiet typecheck and Vitest runs on Stop; milestone gates additionally verify published trails, production build + SW injection, bundle budgets, and Playwright suites. Output is verified green stdout and a clean commit on `feat/summer-pwa-retake` (<= 15 uncommitted files per batch).

## Why this shape

Catches trail-provenance drift, broken TypeScript JSDoc contracts, missing SW precache entries, and bundle bloat before shipping or updating visual baselines.

## Steps

1. Trail provenance gate: `npm run city:validate-published` (`package.json:37`, compares `trails-review.json` with both committed packs).
2. Typecheck & quiet unit tests: `npm run check --silent && npx vitest run --reporter=dot` (`package.json:26`, `AGENTS.md`).
3. Production build & SW version injection: `npm run build` (`vite build && node scripts/inject-sw-version.js`, `package.json:17`).
4. Bundle budget check: `npm run check:bundle` (`package.json:41`).
5. System Map integrity: `python3 -I docs/map/_tools/links.py` (must report `0 broken`).
6. Browser suites (Angle 5/6): `npm run test:e2e`, `npm run test:a11y`, `npm run test:offline`, `npm run test:visual` (`package.json:20-24`).

## If you change this

- **Hits:** CI workflows, `.agents/hooks.json` Stop hook, release gate receipts in `docs/release-gates/`
- **Does not hit:** runtime bundle code

## Surfaces

| Surface | Role |
|---|---|
| `CONTRIBUTING.md` | canonical contributor gate checklist |
| `.agents/hooks.json` | enforces 15-file warning and Stop-hook checks |

## See

- Objects: [Reviewed Trails](../objects/02_walks-and-trails/reviewed-trails.md), [Service Worker & Manifest](../objects/01_state-and-platform/sw-lifecycle.md)
- Source: `CONTRIBUTING.md`, `package.json`, `.agents/hooks.json`
