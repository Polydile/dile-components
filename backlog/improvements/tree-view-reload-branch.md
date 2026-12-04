# reloadBranch() for dile-tree-view

## Context

`dile-tree-view` lives in `packages/ui/components/tree-view/` (`src/DileTreeView.js`, `src/DileTreeNode.js`), with its test in `tree-view.spec.js`, its docs in `docs/components/dile-tree-view.md` and its demo in `demos/ui/dile-tree-view.html`. It builds an internal model from `items` or from `<dile-tree-node>` markup (single source of truth), renders everything in its own shadow DOM and follows the WAI-ARIA APG tree view pattern (roving tabindex, `aria-level`/`aria-setsize`/`aria-posinset`, `aria-expanded`, `aria-selected`). Update the test, docs and demo together with the change.

## Problem

Once a lazy branch is loaded it keeps its children forever. There is no way to refresh one branch (e.g. after the server data changed) without rebuilding all `items`.

## Proposal

- A `reloadBranch(value)` method that puts a branch back to "not loaded" (children dropped, `lazy` kept) and, if the branch is expanded and visible, loads it again through the usual path (`dile-tree-view-load`, `loadChildren`, `aria-busy`, `dile-tree-view-load-error`).
- With `items`, assign a new array without mutating the app's objects (same approach as `setChildren`). With markup, remove the child `dile-tree-node` elements and the `loaded` attribute.
- Keep the selection and the expanded state of the descendants (they apply again if the same values come back).
- If a load is already in flight for that branch, do not start a second one.

The ajax tree idea (`backlog/component-ideas/crud-tree-view.md`) depends on this method.
