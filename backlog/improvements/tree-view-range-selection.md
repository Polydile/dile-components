# Range selection in dile-tree-view multiple mode

## Context

`dile-tree-view` lives in `packages/ui/components/tree-view/` (`src/DileTreeView.js`, `src/DileTreeNode.js`), with its test in `tree-view.spec.js`, its docs in `docs/components/dile-tree-view.md` and its demo in `demos/ui/dile-tree-view.html`. It builds an internal model from `items` or from `<dile-tree-node>` markup (single source of truth), renders everything in its own shadow DOM and follows the WAI-ARIA APG tree view pattern (roving tabindex, `aria-level`/`aria-setsize`/`aria-posinset`, `aria-expanded`, `aria-selected`). Update the test, docs and demo together with the change.

## Problem

In `selection="multiple"`, nodes can only be toggled one by one. The APG tree view pattern recommends extra keys for multi-select trees.

## Proposal

- Shift+Down / Shift+Up: move the focus and toggle the selection of the next / previous node.
- Shift+Space: select all nodes from the last selected node to the focused one (visible nodes in display order).
- Ctrl+Shift+Home / Ctrl+Shift+End: select from the focused node to the first / last visible node.
- Ctrl+A (Cmd+A on macOS): select all visible, non-disabled nodes (toggle off if all are already selected).
- Shift+click selects a range; Ctrl/Cmd+click toggles one node (the current plain click behaviour).
- Disabled nodes are skipped. One `dile-tree-view-selection-changed` event per action, not per node.
- Update the keyboard table in the docs.
