# Changelog of @dile/utils

Notable changes of the package. Older versions are only recorded in the git history.

## 3.5.1 - 2026-11-29

### Changed

- `dile-datepicker` uses the language resolution of `@dile/ui` for its validation messages.

## 3.5.0 - 2026-11-29

Frontend validation. Needs `@dile/ui` 3.24.0.

### Added

- `required` property in `dile-country-select`.
- `dile-datepicker` and `dile-input-phone` report their invalid values with `getValidationError()` and take part in the validation of native `<form>` elements (`DileNativeValidity`).
- `dile-country-select` is now form-associated and sends its value in a native `<form>`.
