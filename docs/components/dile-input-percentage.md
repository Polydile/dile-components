---
title: Input Percentage
package: '@dile/ui'
element: '&lt;dile-input-percentage&gt;'
status: stable
summary: Text field for percentages, with a % sign next to the input. Normalizes the number when leaving the field and reports invalid text as a validation error.
tags: input
---

# dile-input-percentage

Text field for percentages, with or without decimals. It shows a `%` sign on the right side of the input (`labelRight`). A text that is not a number is left as it is and reported as a validation error.

It extends [dile-input](/components/dile-input/), so it has all its properties, methods, events and styles.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/input/input-percentage.js';
```

Use the component.

```html
<dile-input-percentage
  name="discount"
  label="Discount"
></dile-input-percentage>
```

> **Note:** like every `dile-input` derivative, it supports `accessibleLabel` to give the input an accessible name when there is no visible `label`. See [Labels in table-like forms](/components/dile-input/#labels-in-table-like-forms).

## Properties

The same as [dile-input](/components/dile-input/#properties), and:

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `decimalSeparator` | `String` | `"."` | Decimal separator shown in the field. The field accepts `.` too. Exposed via `decimalseparator`. |

## Value

The `value` property is always a normalized string using `.` as decimal separator (`"12.5"`), while the field shows `decimalSeparator`:

- **While typing**, `value` is the number (`12,5` gives `"12.5"`) when the text can be read as a number, or the raw text otherwise. The typed text is not rewritten, so the cursor does not move.
- **On blur**, or by calling `doFormat()`, the number is normalized (`12,50` becomes `"12.5"`). A text that is not a number is left as it is, and an empty field stays empty.

`element-changed` is dispatched once for each value change: while typing and, only if the normalization changes the value, once more on blur.

## Validation

The component validates itself with `getValidationError()`, following the [field validation contract](/mixins/dile-form-mixin/#field-validation-contract) of `DileForm`. A text that is not a number gives "Enter a number." / "Introduce un número.". An empty field has no error: use `required` for that.

The message is in Spanish when the language of the field is `es`, and in English otherwise. The language is the one of the form that contains the field, the closest `lang` attribute, the default language or the document language (see [Language of the messages](/validation/messages/#language-of-the-messages)). The error blocks `DileForm.validate()`, `dile-ajax-form` and native `<form>` submissions (see [DileNativeValidity](/validation/dile-native-validity-mixin/)).

> **Behavior change:** before, a text that was not a number became `"0"` on blur, silently. Now the text is kept, and the form is not submitted until the user fixes it.

## Methods

Method | Parameters | Description
-------|------------|------------
`doFormat()` | *none* | Normalizes the current value. Text that is not a number and empty values are not changed.
`getValidationError()` | *none* | Returns the error message of the current value, or `''` when it is valid. It does not change the field state.

It also has the [dile-input methods](/components/dile-input/#methods), like `focus()` and `clearError()`.

## Events

The same as [dile-input](/components/dile-input/#events), like `element-changed`, `input` and `dile-enter-pressed`.

## CSS Custom Properties

It uses the [dile-input custom properties](/components/dile-input/#css-custom-properties).

## dile-input-percentage demos

### Regular input

```html:preview
<script type="module">
  import '@dile/ui/components/input/input-percentage.js';
</script>
<dile-input-percentage name="tax_withholding" label="Tax withholding" placeholder="Tax withholding"></dile-input-percentage>
```

### Decimal separator ","

```html:preview
<dile-input-percentage decimalSeparator="," name="discount" label="Discount" placeholder="Discount"></dile-input-percentage>
```
