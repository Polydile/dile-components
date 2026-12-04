# Default language for dile-tree-view texts

## Context

`dile-tree-view` lives in `packages/ui/components/tree-view/` (`src/DileTreeView.js`, `src/DileTreeNode.js`), with its test in `tree-view.spec.js`, its docs in `docs/components/dile-tree-view.md` and its demo in `demos/ui/dile-tree-view.html`. It builds an internal model from `items` or from `<dile-tree-node>` markup (single source of truth), renders everything in its own shadow DOM and follows the WAI-ARIA APG tree view pattern (roving tabindex, `aria-level`/`aria-setsize`/`aria-posinset`, `aria-expanded`, `aria-selected`). Update the test, docs and demo together with the change.

## Problem

`dile-tree-view` has one built-in text, `emptyBranchText` (`"Empty"`), always in English. Apps must set `empty-branch-text` on every tree to translate it (this is the current workaround).

## Proposal

- Read the default language of `@dile/ui` the same way other localized components do (e.g. `dile-date-range-picker` in `packages/utils/components/datepicker/`, and `Symbol.for('dile.defaultLanguage')`), with a `language` property to override it.
- Provide translations at least for en, es, ca, fr and de (the languages the date range picker supports).
- An explicit `emptyBranchText` / `emptyText` still wins over the translation.
- If other texts are added later (loading, no matches, checkbox labels), they go through the same mechanism.
