# Changelog of @dile/utils

Notable changes of the package. Older versions are only recorded in the git history.

## Unreleased

Needs the next version of `@dile/ui` to receive the messages of the form.

### Upgrading from 3.x

#### Language of the page

`dile-country-select`, `dile-phone-prefix-select`, `dile-input-phone` and `dile-time-duration` have no default `language` any more (it was `"en"`). When it is not set, the language is resolved from the page, like the components of `@dile/ui`: the closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English. **On a page with `<html lang="es">`, their country names and texts are now in Spanish.** Set `language="en"` to keep them in English. Reading `language` returns `undefined` until you set it; the language in use is in the new `resolvedLanguage` getter.

### Added

- `dile-datepicker` (and `dile-datetimepicker`) use the messages of the form for their own validation (`'date.beforeMin'` in the `validationMessages` of a `DileForm`) before their default texts. The `validationMessages` property of the datepicker still wins.

### Changed

- Needs `@dile/ui` 4: the fields use `DileEmitChange` / `emitChange()`, the new names of `DileEmmitChange` / `emmitChange()`.
- `dile-datepicker`, `dile-datetimepicker` and `dile-date-range-picker` listen to the `dile-overlay-*` events of `@dile/ui` 4. `dile-datepicker` and `dile-input-phone` dispatch `dile-enter-pressed`, inherited from `dile-input` (the old `enter-pressed` is still dispatched during 4.x, deprecated). Their overlays dispatch `dile-overlay-opened` / `dile-overlay-closed` too, with `overlay-opened` / `overlay-closed` deprecated.
- `dile-datepicker` (and `dile-datetimepicker`): the trigger button no longer reads the legacy `--dile-input-icon-hover-bg` custom property. Use `--dile-datepicker-trigger-hover-background-color`.
- `dile-datepicker` (centered vertically by default): a positive `moveTop` now moves the calendar down, like in the other overlays, after the change of `DileOverlay` in `@dile/ui`. Before, it moved it up: change the sign of `moveTop` to keep the position.

## 3.5.1 - 2026-11-29

### Changed

- `dile-datepicker` uses the language resolution of `@dile/ui` for its validation messages.

## 3.5.0 - 2026-11-29

Frontend validation. Needs `@dile/ui` 3.24.0.

### Added

- `required` property in `dile-country-select`.
- `dile-datepicker` and `dile-input-phone` report their invalid values with `getValidationError()` and take part in the validation of native `<form>` elements (`DileNativeValidity`).
- `dile-country-select` is now form-associated and sends its value in a native `<form>`.
