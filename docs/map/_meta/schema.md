# System Map Schema (`_meta/schema.md`)

Closed node types and frontmatter rules for `docs/map/`.

## Node types

| `type:` | Location | Template | Purpose |
|---|---|---|---|
| `object` | `objects/<cluster>/<slug>.md` | `_templates/object.md` | A durable module, contract, data pack, or UI surface |
| `process` | `processes/<slug>.md` | `_templates/process.md` | A repeatable runtime or verification movement |
| `effect` | `effects/CONTEXT.md` | router table | First-order change-impact router ("if editing X, open Y") |

## Required frontmatter

### `object`
```yaml
---
type: object
title: "{Human Name}"
description: "{Short one-line summary for _index.md}"
cluster: "{01_state-and-platform | 02_walks-and-trails | 03_data-and-map | 04_ui-and-design}"
universe: live | leftover | ghost
status: stub | verified | stale
verified_commit: "11b054e"
verified_date: "2027-01-01"
entity: "{primary owning file path}"
---
```

### `process`
```yaml
---
type: process
title: "{Human Name}"
description: "{Short one-line summary for _index.md}"
status: stub | verified | stale
verified_commit: "11b054e"
verified_date: "2027-01-01"
consumes: ["../objects/.../card.md"]
produces: ["../objects/.../card.md"]
---
```

## Required sections

- **Object cards:** one-sentence summary, `## Why this shape`, `## Shape` (with `Citations:`), `## Connected to`, `## If you change this` (`Hits:` / `Does not hit:`), `## Surfaces`, `## See`.
- **Process cards:** one-sentence summary, `## Input → Movement → Output`, `## Why this shape`, `## Steps` (citing `path:line`), `## If you change this`, `## Surfaces`, `## See`.

## Grounding & link rules
- Cite repository source files in backticks (e.g., `` `src/domain/walk-plan.js:80` ``), not under `## Inputs`, so `docs/map/_tools/links.py` validates map-internal markdown links and `consumes:` / `produces:` paths strictly.
- Use `kebab-case` filenames and cluster prefixes `01_`–`04_`.
