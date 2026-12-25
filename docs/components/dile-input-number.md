---
title: Input Number
package: '@dile/ui'
element: '&lt;dile-input-number&gt;'
status: stable
summary: Text field for decimal numbers. Normalizes the decimal separator and applies min, max, step and number of decimals when leaving the field.
tags: input
---

# dile-input-number

Text field for decimal numbers. You choose the decimal separator, and if the user types the other one (`.` or `,`) the component replaces it automatically. It can also apply a minimum, a maximum, a step and a number of decimals.

`value` is always stored in canonical format, with `.` as decimal separator. The `decimalSeparator` property only affects what users see in the field.

It extends [dile-input](/components/dile-input/), so it has all its properties, methods, events and styles.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/input/input-number.js';
```

Use the component.

```html
<dile-input-number
  name="amount"
  label="Amount"
></dile-input-number>
```

> **Note:** like every `dile-input` derivative, it supports `accessibleLabel` to give the input an accessible name when there is no visible `label`. See [Labels in table-like forms](/components/dile-input/#labels-in-table-like-forms).

## Properties

The same as [dile-input](/components/dile-input/#properties), and:

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `decimalSeparator` | `String` | `"."` | Decimal separator shown in the field: `.` or `,`. Any other value is treated as `.`. Exposed via `decimalseparator`. |
| `allowNegative` | `Boolean` | `true` | Allows the minus sign at the beginning of the value. As it is `true` by default, set the property to `false` from JavaScript (`.allowNegative=${false}` in Lit) to forbid it. Exposed via `allownegative`. |
| `min` | `Number` | `null` | Minimum value. A lower number is replaced by `min` on blur, silently. |
| `max` | `Number` | `null` | Maximum value. A higher number is replaced by `max` on blur, silently. |
| `step` | `String` | `"any"` | Jump size to round the value on blur, counting from `min` (or `0`). `"any"` disables it. |
| `decimals` | `Number` | `null` | Number of decimal positions kept on blur. Extra decimals are rounded silently. |
| `normalizeOn` | `String` | `"input"` | When the decimal separator is normalized: `"input"` (while typing) or `"blur"` (when the field loses the focus). Any other value falls back to `"input"`. Exposed via `normalizeon`. |

## Value and validation

The field only accepts digits, one decimal separator and, with `allowNegative`, a leading `-`: other characters are removed while typing. `value` is always the number with `.` as decimal separator.

`min`, `max`, `step` and `decimals` change the number on blur without any error. Use the rules of [DileFormValidation](/validation/dile-form-validation-mixin/) (`min`, `max`, `decimal`) if the user must be told instead.

The component validates itself with `getValidationError()`, following the [field validation contract](/mixins/dile-form-mixin/#field-validation-contract) of `DileForm`: a value that is not a number (an incomplete `-` or `.`, or a text set from code) gives "Enter a number." / "Introduce un número.". An empty field has no error: use `required` for that.

The message is in Spanish when the language of the field is `es`, and in English otherwise. The language is the one of the form that contains the field, the closest `lang` attribute, the default language or the document language (see [Language of the messages](/validation/messages/#language-of-the-messages)). The error blocks `DileForm.validate()`, `dile-ajax-form` and native `<form>` submissions (see [DileNativeValidity](/validation/dile-native-validity-mixin/)).

> **Behavior change:** before, a text that was not a number became an empty value on blur, silently. Now it is kept, and the form is not submitted until the user fixes it.

## Methods

Method | Parameters | Description
-------|------------|------------
`getValidationError()` | *none* | Returns the error message of the current value, or `''` when it is valid. It does not change the field state.

It also has the [dile-input methods](/components/dile-input/#methods), like `focus()` and `clearError()`.

## Events

The same as [dile-input](/components/dile-input/#events), like `element-changed`, `input` and `dile-enter-pressed`.

## CSS Custom Properties

By default, the text of the input is aligned to the right. Use `--dile-input-number-text-align` to align only this component, or `--dile-input-text-align` to align all the inputs.

Custom property | Description | Default
----------------|-------------|---------
--dile-input-number-text-align | Text alignment of the input | --dile-input-text-align or right

It uses the [dile-input custom properties](/components/dile-input/#css-custom-properties) too.

## dile-input-number demos

### Regular number input

```html:preview
<script type="module">
  import '@dile/ui/components/input/input-number.js';
</script>
<dile-input-number name="amount" label="Amount" placeholder="12.75"></dile-input-number>
```

### Decimal separator ","

```html:preview
<dile-input-number decimalSeparator="," name="amount_eu" label="Importe" placeholder="12,75"></dile-input-number>
```

### Constraints with min, max, step and decimals

```html:preview
<dile-input-number min="1" max="10" step="0.25" decimals="2" name="range_amount" label="Range amount" placeholder="1.00 - 10.00"></dile-input-number>
```

### Normalize separator on blur

```html:preview
<dile-input-number decimalSeparator="," normalizeOn="blur" name="lazy_amount" label="Amount" placeholder="Write 12.75"></dile-input-number>
```
