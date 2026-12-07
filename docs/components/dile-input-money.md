---
title: Input Money
package: '@dile/ui'
element: '&lt;dile-input-money&gt;'
status: stable
summary: Currency input component extending dile-input. Validates and formats monetary values with customizable decimal separator support.
tags: input
---

# dile-input-money

This component extends from [dile-input](/components/dile-input).

This component is customized to introduce money values, with cents. When the user leaves the field, an amount is formatted; a text that is not an amount is left as it is and reported as a validation error.

## Install

```bash
npm install @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/input/input-money.js';
```

Use the component

```html
<dile-input-money
  name="Price"
  label="Price"
></dile-input-money>
```

> **Note:** like every `dile-input` derivative, it supports `accessibleLabel` to give the input an accessible name when there is no visible `label`. See [Labels in table-like forms](/components/dile-input/#labels-in-table-like-forms).

## Properties

The same as [dile-input](/components/dile-input) and:

- **decimalSeparator**: introduces the decimal separator character. Default ".". The field accepts `.` too.
- **decimals**: number of decimals of the amount. Default `2`.
- **roundDecimals**: rounds the amount to `decimals` on blur. Default `true`. Set `roundDecimals="false"` (or the property to `false`) to keep the decimals as typed: an amount with more than `decimals` decimals is then a validation error.

## Value and events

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

- **doFormat()**: formats the current value with `decimals` decimals. Text that is not an amount and empty values are not changed.
- **set(value)**: sets the value and formats it.
- **getValidationError()**: returns the error message of the current value, or `''`. It does not change the field state.

## Custom style

By default, this input component aligns the input text to the right. if you want to align to the left you may use ```--dile-input-text-align``` CSS custom property.

The component reads ```--dile-input-money-text-align``` first, so you can align only this component without changing the other inputs.

Custom property | Description | Default
----------------|-------------|---------
--dile-input-money-text-align | Text alignment of the input | --dile-input-text-align or right

## dile-input-money demos

### Regular input

```html:preview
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
