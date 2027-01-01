# Treeways System Map - Walking Contract

One job: let an agent answer *"what is X"*, *"how does flow Y move"*, and *"what else moves if I change Z"* in two hops under ~8,000 tokens without reading the whole repository.

## Inputs
- Reference (every run): `_meta/schema.md`

Do NOT load: `node_modules/`, `dist/`, `data/cities/vancouver/` JSON dumps, or all object clusters at once. Load only the entry file, the target cluster index or `effects/CONTEXT.md`, and the 1–3 cards needed for the current task.

## Protocol
1. Open [AGENTS.md](AGENTS.md) to check the **live / leftover / ghost** status and name collisions.
2. Jump to the relevant card or index (added in Slice 2) and cite `path:line` anchors against the live source files.
3. **Code wins:** if a card or older doc disagrees with source code, trust the source code and mark or update the card.
4. Regenerate any changed folder's `_index.md` via `python3 -I docs/map/_tools/index.py <folder>`. Never hand-edit `_index.md`.

## Outputs
- Verified `object` cards (`docs/map/objects/<cluster>/*.md`)
- Verified `process` cards (`docs/map/processes/*.md`)
- Change-impact router (`docs/map/effects/CONTEXT.md`)

## Check
Run `python3 -I docs/map/_tools/links.py` (must exit `0` with `0 broken`). Every card claiming `status: verified` must carry `verified_commit`, `verified_date`, and real `path:line` citations.
