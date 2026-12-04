# Virtualization for very large dile-tree-view trees

## Context

`dile-tree-view` lives in `packages/ui/components/tree-view/` (`src/DileTreeView.js`, `src/DileTreeNode.js`), with its test in `tree-view.spec.js`, its docs in `docs/components/dile-tree-view.md` and its demo in `demos/ui/dile-tree-view.html`. It builds an internal model from `items` or from `<dile-tree-node>` markup (single source of truth), renders everything in its own shadow DOM and follows the WAI-ARIA APG tree view pattern (roving tabindex, `aria-level`/`aria-setsize`/`aria-posinset`, `aria-expanded`, `aria-selected`). Update the test, docs and demo together with the change.

## Problem

`dile-tree-view` renders every visible node. Trees with thousands of expanded nodes will be slow to render and to update.

## Proposal

- Only consider it if a real use case appears.
- Render the flat list of visible nodes (the component already computes it in `_visibleEntries()`) with a virtualizer such as `@lit-labs/virtualizer`, keeping `role="tree"`, `aria-level`, `aria-setsize`, `aria-posinset` and `aria-expanded` on each rendered treeitem (with a flat list, nested `role="group"` elements are not used, and these attributes become mandatory).
- Keyboard navigation must scroll the focused node into view; type-ahead and Home/End work on the model, not on the rendered rows.
- Measure before and after with a large demo tree.
