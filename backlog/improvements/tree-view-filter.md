# Client-side filtering for dile-tree-view

## Context

`dile-tree-view` lives in `packages/ui/components/tree-view/` (`src/DileTreeView.js`, `src/DileTreeNode.js`), with its test in `tree-view.spec.js`, its docs in `docs/components/dile-tree-view.md` and its demo in `demos/ui/dile-tree-view.html`. It builds an internal model from `items` or from `<dile-tree-node>` markup (single source of truth), renders everything in its own shadow DOM and follows the WAI-ARIA APG tree view pattern (roving tabindex, `aria-level`/`aria-setsize`/`aria-posinset`, `aria-expanded`, `aria-selected`). Update the test, docs and demo together with the change.

## Problem

Big trees are hard to browse without a way to filter them. Apps would have to rebuild `items` themselves to hide nodes, losing the expanded state.

## Proposal

- A `filter` property (string): visible nodes are the ones whose label matches, plus all their ancestors, which are shown expanded while the filter is active (without changing `expanded`, so clearing the filter restores the previous state).
- Optional `filterFunction(node, filter) => boolean` for custom matching (e.g. accent-insensitive).
- Highlight the matched text in the label (with a `part` so it can be styled).
- Lazy branches that are not loaded are not searched; document it. Server-side search belongs to the ajax tree idea (`backlog/component-ideas/crud-tree-view.md`).
- Show `emptyText` (or a separate `noMatchesText`) when nothing matches.
- Keyboard navigation and type-ahead work on the filtered visible nodes. Keep the tab stop valid when the focused node is filtered out.
