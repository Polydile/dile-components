# Frontend validation: follow-ups

Frontend validation was implemented in five phases (November 2026):

1. `required` in the `@dile/ui` fields, with the indicator.
2. `DileForm.validate()`.
3. The optional `@dile/validation` package (`DileFormValidation` mixin).
4. Integration in the `@dile/crud` submission flows and `config.validation`.
5. Native validity of form-associated fields (the `DileNativeValidity` mixin).

The docs are the reference for the result:

- `docs/mixins/dile-form-mixin.md` (Validation section)
- `docs/mixins/dile-form-validation-mixin.md`
- `docs/mixins/dile-native-validity-mixin.md`
- `docs/crud/ajax-form.md` (Frontend validation)
- `docs/_includes/resource-config/validation.md`

Design decisions kept from the original analysis, to respect in any follow-up:

- **No imports of `@dile/validation`**: `@dile/ui` and `@dile/crud` never import it. They detect `form.validate()`, `form.validator.validateField()` and `form.setValidationSchema()` by duck typing.
- **Errors shape**: `{ field: message }`, with `items.0` for array fields. It is the same shape `showErrors()` uses for server errors.
- **Order per field**: `required`, then the field's `getValidationError()`, then the rules. The first error wins.
- **Error display**: fields report errors with `getValidationError()`, which never touches `errored` / `message`. The form shows the errors.
- **Emptiness**: the default criterion is `isEmptyValue()`: `null`, `undefined`, `[]` and whitespace-only strings are empty, `false` is a value. A field can override it with `isEmpty()`.
- **Single-field ajax components** (`dile-ajax-switch`, `dile-ajax-select-crud`, inline editors...): decided to leave them without client validation. They send one value without a `DileForm`, and the server validates it.

## Pending items

- **Release notes for the next version**:
  - `@dile/crud` forms with a datepicker, time-picker, input-mask or input-phone now block the submit of invalid values on the client. The escape hatches are `novalidate` on the form and `skipValidation` on `dile-ajax-form`.
  - In plain `<form>` elements, Dile fields with `required` or invalid own values now block the native submit.
  - `@dile/crud` and `@dile/utils` need the new `@dile/ui` version (`DileNativeValidity`).
  - `dile-wheel-picker`, `dile-order-switch`, `dile-rating-scale-question`, `dile-country-select` and `dile-select-ajax-simple` are now form-associated: inside a native `<form>` they send their value.
  - `DileForm` restores the help text a field had in `message` when its error is cleared, and has a new `skip-hidden` attribute. Without it, an invalid hidden field writes a console warning.
  - `@dile/validation`: schema entries accept `when` (conditional rules), and live validation revalidates errored fields whose `required` / disabled state changes in a render. It needs the new `@dile/ui` version.

- **Programmatic changes do not revalidate dependent fields**: when code changes a field value (e.g. `setData()` or a handler that fills the province from the postal code), the fields that depend on it are not revalidated, because live validation only reacts to fields the user touched (`_touchedFields` in `packages/validation/mixins/DileFormValidation.js`). An errored dependent field keeps a stale error until the user touches it or the form validates. Possible fix: in `_onValidationChange`, revalidate the dependents of an untouched field too, but only those that show an error. Found testing the customer form of the GES app (ges-front, `fct-customer-form.js`).
- **CRUD handler operations force `static validations`**: with `handler` operations, `config.validation` is not handed to the form, so apps declare rules in the form class. Look at whether the CRUD can call `setValidationSchema()` for handler operations too (`packages/crud`, where `config.validation` is applied).
