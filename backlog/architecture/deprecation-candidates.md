# Components to deprecate during 4.x

## Context

During the review for @dile/ui 4.0 these components were found to overlap with others. Deprecating them only needs a minor (JSDoc `@deprecated`, a note in the docs and the CHANGELOG); removing them waits for the next major. When one is deprecated, add it to `backlog/architecture/remove-4x-deprecated-names.md` ("Deprecated components").

## Candidates

- **`dile-input-number-mask`** (`packages/ui/components/input/input-number-mask.js`): a subset of `dile-input-mask`. Check that `dile-input-mask` covers every option before deprecating, and document the equivalent configuration.
- **`dile-select-ajax`** (`packages/ui/components/select/select-ajax.js`): overlaps with `dile-select-ajax-overlay`. `@dile/crud` uses it: migrate crud first.
- **`dile-social-icon`** (`packages/ui/components/social-icon/`): legacy, covered by `@dile/iconlib` (brand icons of the families it ships).

For each one: compare the APIs, write the migration in its docs page, and stop using it in demos and internal code.
