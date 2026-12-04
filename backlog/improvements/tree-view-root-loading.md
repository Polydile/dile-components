# Loading state for the whole dile-tree-view

## Context

`dile-tree-view` lives in `packages/ui/components/tree-view/` (`src/DileTreeView.js`, `src/DileTreeNode.js`), with its test in `tree-view.spec.js`, its docs in `docs/components/dile-tree-view.md` and its demo in `demos/ui/dile-tree-view.html`. It builds an internal model from `items` or from `<dile-tree-node>` markup (single source of truth), renders everything in its own shadow DOM and follows the WAI-ARIA APG tree view pattern (roving tabindex, `aria-level`/`aria-setsize`/`aria-posinset`, `aria-expanded`, `aria-selected`). Update the test, docs and demo together with the change.

## Problem

Only lazy branches have a loading state. When the app is fetching the root nodes, the tree shows nothing (or `emptyText`, which is wrong while loading).

## Proposal

- A `loading` boolean property, reflected, like `dile-list` (`packages/ui/components/list/src/DileList.js`): shows a spinner (and optional `loadingText`) instead of the nodes or the empty text, with `aria-busy="true"` on the tree.
- Decide whether the existing nodes stay visible behind the spinner (refresh) or are hidden (first load), as `dile-list` does.
- Reuse the `--dile-tree-view-spinner-*` properties or add `--dile-tree-view-loading-*` ones.
