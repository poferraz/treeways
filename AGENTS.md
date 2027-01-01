# Treeways contributor instructions

Mobile-first, offline-capable urban canopy & blossom walk PWA for Vancouver's public trees. Read only the entry files your task needs.

## Where things live

| File / Folder | What it holds |
|---|---|
| [PRODUCT.md](PRODUCT.md) | Live product contract, walk modes, honesty rules, and PWA promise |
| [DESIGN.md](DESIGN.md) | Locked Gate 3 Pantone Open Coastal Canopy Atlas tokens & UI spec |
| [docs/map/AGENTS.md](docs/map/AGENTS.md) | ICM System Map: live/leftover/ghost inventory, object/process cards, change-impact router |
| [docs/architecture/summer-pwa-blueprint.md](docs/architecture/summer-pwa-blueprint.md) | Angle 2 architectural blueprint & Angle 4/5 milestones |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Required checks and offline city-rebuild workflow |
| [docs/trail-review-guide.md](docs/trail-review-guide.md) | Rules for editing published human-reviewed trails |
| [docs/release-gates/](docs/release-gates/) | Recorded milestone & release verification receipts |

## Route by task

| Task | Start here |
|---|---|
| Map architecture, module boundaries, or change impact | [docs/map/AGENTS.md](docs/map/AGENTS.md) |
| Angle 5 UI/CSS/PWA implementation | [DESIGN.md](DESIGN.md) + [docs/map/AGENTS.md](docs/map/AGENTS.md) |
| Published trail changes | [docs/trail-review-guide.md](docs/trail-review-guide.md) + `npm run city:validate-published` |
| Running checks & building | [CONTRIBUTING.md](CONTRIBUTING.md) |

## Commits, hooks, and review

- Use the checks in [CONTRIBUTING.md](CONTRIBUTING.md) and the recorded [release gates](docs/release-gates/).
- Commit each verified milestone as one coherent change or a short sequence of changes.
- Push the verified work to its branch on `origin` at session end. The default branch is `main`.
- The `PostToolUse` hook in `.agents/hooks.json` warns when the working tree has more than 15 uncommitted files, and the `Stop` hook runs quiet `npx vitest run --reporter=dot` and `npm run check --silent`. If the milestone has passed its checks, commit the completed work. Work in progress can stay in the working tree.
- Use quiet reporters during edit-test loops: `npx vitest run --reporter=dot` and `npx playwright test --reporter=dot`.

The maintainer has authorized commits at completed milestone gates and pushes to the working branch. Other commits require the maintainer’s direction.
