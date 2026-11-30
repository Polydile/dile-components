# Changelog of @dile/editor

Notable changes of the package. Older versions are only recorded in the git history.

## 3.1.1 - 2026-11-29

No changes of its own: updated dependencies.

## 3.1.0 - 2026-11-29

Frontend validation. Needs `@dile/ui` 3.24.0.

### Added

- `required` property in `dile-editor`. It takes part in `DileForm.validate()` and in the validation of native `<form>` elements.
- The rich text view sets `role="textbox"`, `aria-multiline` and `aria-required`.
