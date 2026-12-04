# Density and indent guides for dile-tree-view

## Context

`dile-tree-view` lives in `packages/ui/components/tree-view/` (`src/DileTreeView.js`, `src/DileTreeNode.js`), with its test in `tree-view.spec.js`, its docs in `docs/components/dile-tree-view.md` and its demo in `demos/ui/dile-tree-view.html`. It builds an internal model from `items` or from `<dile-tree-node>` markup (single source of truth), renders everything in its own shadow DOM and follows the WAI-ARIA APG tree view pattern (roving tabindex, `aria-level`/`aria-setsize`/`aria-posinset`, `aria-expanded`, `aria-selected`). Update the test, docs and demo together with the change.

## Problem

The rows have a single size, and deep trees are hard to follow without visual lines between levels.

## Proposal

- A `density` property (`"comfortable"` default, `"compact"`), consistent with `dile-list` (`density="compact"`), mapped to the row min-height and padding custom properties.
- Optional indent guides (`guides` boolean attribute): a thin vertical line per level, styled with `--dile-tree-view-guide-color` / `--dile-tree-view-guide-width`, using the theme tokens as fallback like the other colors of the component.
