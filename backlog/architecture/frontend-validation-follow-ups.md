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

## Pending items

- **Debounce for async rules**: with `validate-on="input"`, an async rule (for example a server check) runs on every change. Stale results are already discarded; a debounce option is missing.
- **File rules**: rules for `dile-drop-file` and the image uploader (type, size, dimensions), reusing `validateImageFile` from `packages/crud/lib/image/`.
- **Single-field ajax components** (`dile-ajax-switch`, `dile-ajax-select-crud`, inline editors...): they send one value without a `DileForm`, so they do not validate on the client. Decide whether they should take a `validations` attribute.
- **`crud-cli`**: it could emit `config.validation` from the backend validation rules (Laravel form requests).
- **CRUD demo with `config.validation`**: only the docs show it. Add it to a board game demo config, with different rules for insert and update. Also add a demo action with rules.
- **ajax-form, confirmed-ajax-form and steps-form demos**: they only show server errors. Add `required` fields or `DileFormValidation` to show client validation.
- **Fields that are not form-associated**: `dile-wheel-picker`, `dile-rating-scale-question`, `dile-order-switch`, `dile-select-ajax-simple` and `dile-country-select` (in `@dile/utils`). They do not take part in native forms, and therefore not in native validation either. `dile-input-message` is only a display element.
  - Make them form-associated with `DileNativeValidity` if native form support is needed.
  - `dile-rating-scale-question` also needs `errored` / `message` to show errors in a `DileForm`.
- **`dile-editor` rich view**: `aria-required` is only on the Markdown textarea. The rich design view (`dile-editor-markdown`) does not get it.
- **`:user-invalid`**: Chrome does not apply it to form-associated custom elements, so there is no native "touched and invalid" styling for Dile fields in plain forms. A component-level attribute (for example `user-invalid`, set after blur or a submit attempt) could fill the gap.
- **Release notes for the next version**:
  - `@dile/crud` forms with a datepicker, time-picker, input-mask or input-phone now block the submit of invalid values on the client. The escape hatches are `novalidate` on the form and `skipValidation` on `dile-ajax-form`.
  - In plain `<form>` elements, Dile fields with `required` or invalid own values now block the native submit.
  - `@dile/crud` needs the new `@dile/ui` version.
