# DileFieldWrapper in native forms (DileNativeValidity)

## Problem

`DileFieldWrapper` (`packages/ui/mixins/form/src/DileFieldWrapper.js`) connects an app-specific
wrapper component (e.g. a `my-vat-select` that renders a `dile-select` with `fieldProps(this)`)
with `DileForm`. Wrappers are not form-associated, so inside a plain `<form>` they don't take part
in the native constraint validation and their value is not submitted.

## Idea

When the wrapper declares `static formAssociated = true`:

- attach the internals (`this.internals = this.attachInternals()`) and apply `DileNativeValidity`
  (`packages/ui/mixins/form/src/DileNativeValidity.js`). It already uses `isEmpty()` and
  `getValidationError()`, which the wrapper delegates on the inner field.
- set the form value (`internals.setFormValue(this.value)`) when the value changes.
- point `validityAnchor` to the inner field's control, so `reportValidity()` shows the bubble there.
- check that the inner field (e.g. `dile-select`, itself form-associated) is not counted as a second
  control of the form: it lives in the wrapper's shadow DOM, so it should not be, but test it.

Decide whether this belongs to `DileFieldWrapper` itself (opt-in with `formAssociated`) or to a
documented composition, and add tests next to `DileFieldWrapper.spec.js`. Today the docs
(`docs/mixins/dile-form-mixin.md`, "Wrapping a field") only describe the manual combination.
