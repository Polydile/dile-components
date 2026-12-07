# Changelog of @dile/editor

Notable changes of the package. Older versions are only recorded in the git history.

## Unreleased

### Changed

- `@dile/ui` is now a peer dependency, no longer in `dependencies`: install it in your project (`npm i @dile/ui`), so the app shares one copy and its custom elements are registered once.
- Needs `@dile/ui` 4. The `language` of `dile-editor` has no default value any more (it was `"en"`): when it is not set, it is resolved from the page (closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English). On a page with `<html lang="es">` the interface is now in Spanish. Set `language="en"` to keep it in English.
- Needs `@dile/ui` 4: `dile-editor` uses `DileEmitChange` / `emitChange()`, the new names of `DileEmmitChange` / `emmitChange()`. If you extend `dile-editor` and override `emmitChange()`, rename your override to `emitChange()`.

## 3.1.1 - 2026-11-29

No changes of its own: updated dependencies.

## 3.1.0 - 2026-11-29

Frontend validation. Needs `@dile/ui` 3.24.0.

### Added

- `required` property in `dile-editor`. It takes part in `DileForm.validate()` and in the validation of native `<form>` elements.
- The rich text view sets `role="textbox"`, `aria-multiline` and `aria-required`.
