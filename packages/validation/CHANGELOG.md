# Changelog of @dile/validation

Notable changes of the package.

## 0.2.1 - 2026-12-10

- The npm package no longer includes the test files.

## 0.2.0 - 2026-12-07

### Added

- `prohibitedUnless` rule, like Laravel's `prohibited_unless`: the field must be empty unless another field has one of the values (`prohibitedUnless:vat,0`).
- Spanish rules, registered when importing `@dile/validation/rules/spain.js`: `spanishFiscalId` (NIF, NIE and CIF with their control) and `spanishPostalCode` (province codes and, optionally, the province of another field). Both can be limited to Spain with a country field. Exports `spanishFiscalIdError()`, `spanishPostalCodeError()` and `SPANISH_PROVINCES`.
- Banking rules, registered when importing `@dile/validation/rules/banking.js`: `iban` (`iban:sepa` for countries of the SEPA scheme), `bic` and `sepaMandateReference`. Exports `ibanError()`, `isValidBic()`, `sepaMandateReferenceError()` and `SEPA_COUNTRY_CODES`.
- `{input}` placeholder in the messages: the value of the field, like `:input` in Laravel.
- `messageKey()` of the rules receives the validation context as third argument, so a rule can choose its message from other fields.

## 0.1.5 - 2026-11-30

### Added

- `gt`, `gte`, `lt` and `lte` rules. Like in Laravel, the parameter is a number (`gt:0`) or the name of another field (`gt:start`), whose label is shown in the message. They compare numbers, like `min` and `max`.
- Rules can define `messageVars(params, context)` to add or replace placeholders of their message.

### Fixed

- Leaving a field without changing its value removed the error it showed when the client rules did not reproduce it: errors of the server (`unique`, `exists`...) or shown with `showError()`. Now the error stays until the value changes.

## 0.1.3 - 2026-11-30

Needs `@dile/ui` 3.26.0.

### Added

- Conditional rules: a schema entry `{ rules, when }` checks its rules only when `when(context)` returns `true`, like `exclude_unless` or `Rule::when()` in Laravel. The fields read with `valueOf()` in the condition are dependencies of the field. `Validator.validate()` honors `when` too.

### Changed

- Live validation waits for the pending render of the form, so it uses the attributes the form sets after a change (for example, `?required=${this.isCompany}`).
- After a render, the form validates again the fields with an error whose `required`, disabled or hidden (`skip-hidden`) state changed. The error of a field that is no longer required disappears.
- A value changed from code (`setData()`, a handler...) validates again the dependent fields that show an error.

## 0.1.2 - 2026-11-29

### Added

- New built-in `decimal:min,max` rule, with the semantics of Laravel.
- Live validation of dependent fields. The fields read with `valueOf()` are detected automatically. Other dependencies can be declared with `dependsOn` in the schema or with the `validate-depends-on` attribute.
- `registerMessages()` messages apply to the `required` attribute.

### Changed

- The messages use the language resolution of `@dile/ui` (`setDefaultLanguage()`), read through `Symbol.for('dile.defaultLanguage')`, so the package stays dependency-free.
- Live validation in `eager` and `input` modes keeps validating fields with `hideErrorOnInput`. The error stays until the new value is valid, without flickering.

## 0.1.1 - 2026-11-29

First public version: the `Validator` class, the built-in rules (including the file rules `file`, `fileType`, `maxFileSize`, `minFileSize`, `image` and the image dimension rules), English and Spanish messages, `registerRule()` / `registerMessages()`, and the `DileFormValidation` mixin with live validation (`validateOn`, `validateDebounce`).
