---
title: Input Money
package: '@dile/ui'
element: '&lt;dile-input-money&gt;'
status: stable
summary: Text field for amounts of money. Formats the value with a configurable number of decimals and decimal separator, and reports invalid amounts as validation errors.
tags: input
---

# dile-input-money

Text field for amounts of money, with a configurable number of decimals. When the user leaves the field, an amount is formatted; a text that is not an amount is left as it is and reported as a validation error.

It extends [dile-input](/components/dile-input/), so it has all its properties, methods, events and styles.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/input/input-money.js';
```

Use the component.

```html
<dile-input-money
  name="Price"
  label="Price"
></dile-input-money>
```

> **Note:** like every `dile-input` derivative, it supports `accessibleLabel` to give the input an accessible name when there is no visible `label`. See [Labels in table-like forms](/components/dile-input/#labels-in-table-like-forms).

## Properties

The same as [dile-input](/components/dile-input/#properties), and:

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `decimalSeparator` | `String` | `"."` | Decimal separator shown in the field. The field accepts `.` too. Exposed via `decimalseparator`. |
| `decimals` | `Number` | `2` | Number of decimals of the amount. An invalid number falls back to `2`. |
| `roundDecimals` | `Boolean` | `true` | Rounds the amount to `decimals` on blur. Set `roundDecimals="false"` (or the property to `false`) to keep the decimals as typed: an amount with more than `decimals` decimals is then a validation error. Exposed via `rounddecimals`. |

## Value

The `value` property is always a normalized string using `.` as decimal separator, while the field shows `decimalSeparator`:

- **While typing**, `value` is the number (`10,5` gives `"10.5"`) when the text can be read as a number, or the raw text otherwise. The typed text is not rewritten, so the cursor does not move, and live validation rules like `numeric` or `decimal` work before the blur.
- **On blur**, or by calling `doFormat()` or `set(value)`, an amount is formatted with `decimals` decimals (`12,5` becomes `"12.50"`). A text that can't be read as an amount (`doce`, `1.234,5`) is left as it is. An empty field stays empty.

`element-changed` is dispatched once for each value change: while typing and, only if the formatting changes the value, once more on blur.

## Validation

The component validates itself with `getValidationError()`, following the [field validation contract](/mixins/dile-form-mixin/#field-validation-contract) of `DileForm`:

- A text that is not an amount: "Enter a valid amount." / "Introduce un importe válido.".
- With `roundDecimals="false"`, an amount with more than `decimals` decimals: "Enter an amount with up to 2 decimals." / "Introduce un importe con 2 decimales como máximo.".
- An empty field has no error: use `required` for that.

The message is in Spanish when the language of the field is `es`, and in English otherwise. The language is the one of the form that contains the field, the closest `lang` attribute, the default language or the document language (see [Language of the messages](/validation/messages/#language-of-the-messages)). The error blocks `DileForm.validate()`, `dile-ajax-form` and native `<form>` submissions (see [DileNativeValidity](/validation/dile-native-validity-mixin/)).

> **Behavior change:** before, a text that was not a number became `"0.00"` on blur, so it passed every validation rule and a `0` amount was saved. Now the text is kept, and the form is not submitted until the user fixes it.

## Methods

Method | Parameters | Description
-------|------------|------------
`doFormat()` | *none* | Formats the current value with `decimals` decimals. Text that is not an amount and empty values are not changed.
`set(value)` | `value: string \| number` | Sets the value and formats it.
`getValidationError()` | *none* | Returns the error message of the current value, or `''` when it is valid. It does not change the field state.

It also has the [dile-input methods](/components/dile-input/#methods), like `focus()` and `clearError()`.

## Events

The same as [dile-input](/components/dile-input/#events), like `element-changed`, `input` and `dile-enter-pressed`.

## CSS Custom Properties

By default, the text of the input is aligned to the right. Use `--dile-input-money-text-align` to align only this component, or `--dile-input-text-align` to align all the inputs.

Custom property | Description | Default
----------------|-------------|---------
--dile-input-money-text-align | Text alignment of the input | --dile-input-text-align or right

It uses the [dile-input custom properties](/components/dile-input/#css-custom-properties) too.

## dile-input-money demos

### Regular input

```html:preview
<script type="module">
  import '@dile/ui/components/input/input-money.js';
</script>
<dile-input-money name="price" label="Price" placeholder="Price"></dile-input-money>
```

### Decimal separator ","

```html:preview
<dile-input-money decimalSeparator="," name="price" label="Importe" placeholder="Introduce el importe" disableAutocomplete></dile-input-money>
```

### Without rounding

Write `12,345` and leave the field: the amount is not rounded and the field is invalid.

```html:preview
<dile-input-money roundDecimals="false" decimalSeparator="," name="unit_price" label="Unit price"></dile-input-money>
```
