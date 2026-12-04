# expandToLevel() and persisted expanded state for dile-tree-view

## Context

`dile-tree-view` lives in `packages/ui/components/tree-view/` (`src/DileTreeView.js`, `src/DileTreeNode.js`), with its test in `tree-view.spec.js`, its docs in `docs/components/dile-tree-view.md` and its demo in `demos/ui/dile-tree-view.html`. It builds an internal model from `items` or from `<dile-tree-node>` markup (single source of truth), renders everything in its own shadow DOM and follows the WAI-ARIA APG tree view pattern (roving tabindex, `aria-level`/`aria-setsize`/`aria-posinset`, `aria-expanded`, `aria-selected`). Update the test, docs and demo together with the change.

## Problem

Apps often want the first levels open by default, and to keep the branches the user opened between visits.

## Proposal

- `expandToLevel(level)`: expands every loaded branch down to that level (1 = roots), collapsing deeper ones; no lazy loads are started for hidden levels. An `expand-level` attribute could apply it on first render.
- Optional persistence: a `persistKey` property; when set, `expanded` is saved to `localStorage` under that key on every change and restored on connect (before the initial `expanded` attribute and node flags are applied, or merged with them; decide and document).
- Restored lazy branches load through the existing path (expanded and visible lazy branches already load on their own).
