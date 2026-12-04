# Links and an activate event for dile-tree-view

## Context

`dile-tree-view` lives in `packages/ui/components/tree-view/` (`src/DileTreeView.js`, `src/DileTreeNode.js`), with its test in `tree-view.spec.js`, its docs in `docs/components/dile-tree-view.md` and its demo in `demos/ui/dile-tree-view.html`. It builds an internal model from `items` or from `<dile-tree-node>` markup (single source of truth), renders everything in its own shadow DOM and follows the WAI-ARIA APG tree view pattern (roving tabindex, `aria-level`/`aria-setsize`/`aria-posinset`, `aria-expanded`, `aria-selected`). Update the test, docs and demo together with the change.

## Problem

Navigation trees (admin menus, documentation sidebars) need nodes that navigate, and an action distinct from selection: today Enter and click only select.

## Proposal

- An optional `href` (and `target`) per node. Check the APG "Navigation Treeview" example: the treeitem itself can be the link, or the row contains an `<a>` with the treeitem semantics kept.
- A `dile-tree-view-activate` event on Enter, on double click, and on click for `href` nodes, with `{ value, node }`, so apps can route without full page loads (cancelable to prevent the default navigation).
- Optional `current` value marked with `aria-current="page"`.
- Keep Space for selection and Enter for activation when both exist; document the change in the keyboard table.
