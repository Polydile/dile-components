# Right-to-left support for dile-tree-view

## Context

`dile-tree-view` lives in `packages/ui/components/tree-view/` (`src/DileTreeView.js`, `src/DileTreeNode.js`), with its test in `tree-view.spec.js`, its docs in `docs/components/dile-tree-view.md` and its demo in `demos/ui/dile-tree-view.html`. It builds an internal model from `items` or from `<dile-tree-node>` markup (single source of truth), renders everything in its own shadow DOM and follows the WAI-ARIA APG tree view pattern (roving tabindex, `aria-level`/`aria-setsize`/`aria-posinset`, `aria-expanded`, `aria-selected`). Update the test, docs and demo together with the change.

## Problem

`dile-tree-view` uses logical padding, but the keyboard and some styles assume left-to-right.

## Proposal

- In RTL (`dir="rtl"` on the tree or an ancestor; check with `getComputedStyle(this).direction` or `:dir(rtl)`), swap ArrowLeft and ArrowRight, as the APG notes for horizontal arrow keys.
- Mirror the chevron (pointing left when collapsed) and the selection indicator bar, which is an inset `box-shadow` on the left side today.
- Add an RTL case to the test and the demo.
