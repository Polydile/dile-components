# Checkbox (cascading) selection for dile-tree-view

## Context

`dile-tree-view` lives in `packages/ui/components/tree-view/` (`src/DileTreeView.js`, `src/DileTreeNode.js`), with its test in `tree-view.spec.js`, its docs in `docs/components/dile-tree-view.md` and its demo in `demos/ui/dile-tree-view.html`. It builds an internal model from `items` or from `<dile-tree-node>` markup (single source of truth), renders everything in its own shadow DOM and follows the WAI-ARIA APG tree view pattern (roving tabindex, `aria-level`/`aria-setsize`/`aria-posinset`, `aria-expanded`, `aria-selected`). Update the test, docs and demo together with the change.

## Problem

Multiple selection in `dile-tree-view` is flat: selecting a branch does not select its descendants, and a branch does not show that only some of its children are selected. Nested category filters (one of the main use cases of the component) need a checkbox tree: checking a parent checks all its descendants, and a parent with some checked descendants shows a mixed state.

## Proposal

- A new selection mode, e.g. `selection="checkbox"`, that renders a checkbox-like indicator in each row (built in the shadow DOM, not a real `<input>`).
- Use `aria-checked="true|false|mixed"` on the treeitems instead of `aria-selected`, as the APG recommends for this case, with `aria-multiselectable="true"` on the tree.
- Checking or unchecking a branch applies to all its loaded descendants; parents recompute their state (checked, unchecked or mixed) from their children.
- Decide and document what `value` contains: only the leaves, or the checked branches and leaves (an option such as `checkboxValue="leaves|all|top"` may be needed).
- Lazy branches: decide what happens to children loaded after the parent was checked (they should inherit the checked state).
- Disabled nodes keep their state and are skipped by the cascade.
- Keep `dile-tree-view-selection-changed` as the single selection event.
