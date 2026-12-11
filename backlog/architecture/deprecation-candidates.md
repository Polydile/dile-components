# Components to deprecate during 4.x

## Context

During the review for @dile/ui 4.0 these components were found to overlap with others. Deprecating them only needs a minor (JSDoc `@deprecated`, a note in the docs and the CHANGELOG); removing them waits for the next major. When one is deprecated, add it to `backlog/architecture/remove-4x-deprecated-names.md` ("Deprecated components").

## Candidates

- **`dile-select-ajax`** (`packages/ui/components/select/select-ajax.js`): overlaps with `dile-select-ajax-overlay`. They don't share a base class (`DileSelectAjaxOverlay` extends `DileSelectSearchableBase`). In `@dile/crud`, `DileAjaxSelectCrud` extends `DileSelectAjax`: migrate it first to the overlay version, which crud also has (`DileAjaxSelectCrudOverlay`).
- **`dile-social-icon`** (`packages/ui/components/social-icon/`): legacy. Ready to deprecate: nothing in the library uses it, and its 11 icons (facebook, twitter, linkedin, google, pinterest, youtube, instagram, whatsapp, gmail, snapchat, github) are in `@dile/iconlib` as `tabler.brand-<name>`, in another drawing. Migration: `icon`, `--dile-social-icon-color` and `--dile-social-icon-size` of `dile-social-icon` are `icon`, `--dile-icon-color` and `--dile-icon-size` of `dile-icon`, plus the import of each icon.

Already deprecated: `dile-button-icon` and `dile-input-number-mask`.

For each one: compare the APIs, write the migration in its docs page, and stop using it in demos and internal code.
