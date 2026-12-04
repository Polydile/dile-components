# Readable truncated labels in dile-tree-view

## Context

`dile-tree-view` lives in `packages/ui/components/tree-view/` (`src/DileTreeView.js`, `src/DileTreeNode.js`), with its test in `tree-view.spec.js`, its docs in `docs/components/dile-tree-view.md` and its demo in `demos/ui/dile-tree-view.html`. It builds an internal model from `items` or from `<dile-tree-node>` markup (single source of truth), renders everything in its own shadow DOM and follows the WAI-ARIA APG tree view pattern (roving tabindex, `aria-level`/`aria-setsize`/`aria-posinset`, `aria-expanded`, `aria-selected`). Update the test, docs and demo together with the change.

## Problem

Long labels are cut with an ellipsis (`.label` uses `text-overflow: ellipsis`), and there is no way to read the full text with the mouse.

## Proposal

- Set `title` on the label only when it is actually truncated (compare `scrollWidth` and `clientWidth`, e.g. on pointer enter), or always when a `showTitles` option is on.
- Alternatively, an option to wrap long labels instead of truncating them (`--dile-tree-view-label-white-space`).
- Screen readers already get the full label through `aria-labelledby`; keep it that way.
