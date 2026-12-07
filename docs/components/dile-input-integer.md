---
title: Input Integer
package: '@dile/ui'
element: '&lt;dile-input-integer&gt;'
status: stable
summary: Integer-only input component extending dile-input. Validates and formats values to ensure only whole numbers are accepted.
tags: input
---

# dile-input-integer

This component extends from [dile-input](/components/dile-input).

The main difference is that `dile-input-integer` is meant for integer values. When the user leaves the field, an integer is normalized (`+007` becomes `7`); any other text, including a number with decimals, is left as it is and reported as a validation error.

## Install

```bash
npm install @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/input/input-integer.js';
```

Use the component

```html
<dile-input-integer
  name="units"
  label="Units"
></dile-input-integer>
```

> **Note:** like every `dile-input` derivative, it supports `accessibleLabel` to give the input an accessible name when there is no visible `label`. See [Labels in table-like forms](/components/dile-input/#labels-in-table-like-forms).

## Value and events

The `value` property is always a normalized string. While typing, it is the integer (`+05` gives `"5"`) when the text is an integer, or the raw text otherwise; the typed text is not rewritten, so the cursor does not move. On blur, the integer is shown normalized. A text that is not an integer (`abc`, `12.7`) is left as it is, and an empty field stays empty.

`element-changed` is dispatched once for each value change: while typing and, only if the normalization changes the value, once more on blur.

## Validation

The component validates itself with `getValidationError()`, following the [field validation contract](/mixins/dile-form-mixin/#field-validation-contract) of `DileForm`. A text that is not an integer gives "Enter a whole number." / "Introduce un número entero.". An empty field has no error: use `required` for that.

The message is in Spanish when the language of the field is `es`, and in English otherwise. The language is the one of the form that contains the field, the closest `lang` attribute, the default language or the document language (see [Language of the messages](/validation/messages/#language-of-the-messages)). The error blocks `DileForm.validate()`, `dile-ajax-form` and native `<form>` submissions (see [DileNativeValidity](/validation/dile-native-validity-mixin/)).

> **Behavior change:** before, `12.7` became `12` and a text that was not a number became `0` on blur, silently. Now the text is kept, and the form is not submitted until the user fixes it.

## Methods

- **doFormat()**: normalizes the current value. Text that is not an integer and empty values are not changed.
- **getValidationError()**: returns the error message of the current value, or `''`. It does not change the field state.

## Custom style

By default, this input component aligns the input text to the right. if you want to align to the left you may use ```--dile-input-text-align``` CSS custom property.

The component reads ```--dile-input-integer-text-align``` first, so you can align only this component without changing the other inputs.

Custom property | Description | Default
----------------|-------------|---------
--dile-input-integer-text-align | Text alignment of the input | --dile-input-text-align or right

## Further informations

All the properties, events, methods, custom properties, are the same. Please check [dile-input](/components/dile-input) for more information.

## dile-input-integer demo

### Regular integer input

```html:preview
<dile-input-integer name="quantity" label="Quantity" placeholder="Quantity"></dile-input-integer>
```

### Text align to the left

```html:preview
<style>
.alignleft {
  --dile-input-text-align: left;
}
</style>

<dile-input-integer class="alignleft" name="quantity" label="Quantity" placeholder="Quantity"></dile-input-integer>
```