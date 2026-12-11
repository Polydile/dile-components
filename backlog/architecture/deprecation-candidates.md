# Components to deprecate during 4.x

## Context

During the review for @dile/ui 4.0 these components were found to overlap with others. Deprecating them only needs a minor (JSDoc `@deprecated`, a note in the docs and the CHANGELOG); removing them waits for the next major. When one is deprecated, add it to `backlog/architecture/remove-4x-deprecated-names.md` ("Deprecated components").

## Candidates

- **`dile-select-ajax`** (`packages/ui/components/select/select-ajax.js`): overlaps with `dile-select-ajax-overlay`. They don't share a base class (`DileSelectAjaxOverlay` extends `DileSelectSearchableBase`). In `@dile/crud`, `DileAjaxSelectCrud` extends `DileSelectAjax`: migrate it first to the overlay version, which crud also has (`DileAjaxSelectCrudOverlay`).

Already deprecated: `dile-button-icon`, `dile-input-number-mask` and `dile-social-icon`.

For each one: compare the APIs, write the migration in its docs page, and stop using it in demos and internal code.
