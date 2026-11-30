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
- **CRUD `handler` operations**: the CRUD does not hand `config.validation` to them. A handler is the developer's own code, so whether and how it validates on the client (static `validations` of its form, `setValidationSchema()` or nothing) is up to the developer.
- **Single-field ajax components** (`dile-ajax-switch`, `dile-ajax-select-crud`, inline editors...): decided to leave them without client validation. They send one value without a `DileForm`, and the server validates it.
