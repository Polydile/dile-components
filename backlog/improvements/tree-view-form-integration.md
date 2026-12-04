# Form integration for dile-tree-view

## Context

`dile-tree-view` lives in `packages/ui/components/tree-view/` (`src/DileTreeView.js`, `src/DileTreeNode.js`), with its test in `tree-view.spec.js`, its docs in `docs/components/dile-tree-view.md` and its demo in `demos/ui/dile-tree-view.html`. It builds an internal model from `items` or from `<dile-tree-node>` markup (single source of truth), renders everything in its own shadow DOM and follows the WAI-ARIA APG tree view pattern (roving tabindex, `aria-level`/`aria-setsize`/`aria-posinset`, `aria-expanded`, `aria-selected`). Update the test, docs and demo together with the change.

## Problem

`dile-tree-view` cannot be used as a form field: picking a category or a folder inside a form needs the developer to copy the value into a hidden input by hand.

## Proposal

- `name` property and form association (`static formAssociated = true`, `ElementInternals.setFormValue`), so the value is sent by native forms. In multiple mode, send one entry per value.
- Work with `DileForm` (`packages/ui/mixins/form/`): check how other fields (e.g. `dile-select`, `dile-radio-group`) expose `name`, `value`, `errored` and `message`, and follow the same contract.
- Frontend validation following the design in `AGENTS.md` ("Frontend validation design"): `required` support through the field's `isEmpty()` (an empty array or no value is empty), errors shown by the form, never imported from `@dile/validation`.
- Reset support (`formResetCallback`) back to the initial value.
- Visual error state (`errored`, `message`), consistent with the other fields.
