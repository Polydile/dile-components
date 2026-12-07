---
title: Input Percentage
package: '@dile/ui'
element: '&lt;dile-input-percentage&gt;'
status: stable
summary: Percentage value input component extending dile-input. Validates and formats values with percentage symbol display.
tags: input
---

# dile-input-percentage

This component extends from [dile-input](/components/dile-input).

This component is customized to allow only to introduce integer or float percentage values. When the user introduces a value it is validated to suit this requirement. Also the component add a label to the right with a percentage symbol.

## Install

```bash
npm install @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/input/input-percentage.js';
```

Use the component

```html
<dile-input-percentage
  name="discount"
  label="Discount"
></dile-input-percentage>
```

## Properties

The same as [dile-input](/components/dile-input) (including `accessibleLabel`) and:

- **decimalSeparator**: introduces the decimal separator character. Default ".". The field accepts `.` too.

## Value and events

The `value` property is always a normalized string using `.` as decimal separator (`"12.5"`), while the field shows `decimalSeparator`:

- **While typing**, `value` is the number (`12,5` gives `"12.5"`) when the text can be read as a number, or the raw text otherwise. The typed text is not rewritten, so the cursor does not move.
- **On blur**, or by calling `doFormat()`, the number is normalized (`12,50` becomes `"12.5"`). A text that is not a number is left as it is, and an empty field stays empty.

`element-changed` is dispatched once for each value change: while typing and, only if the normalization changes the value, once more on blur.

## Validation

The component validates itself with `getValidationError()`, following the [field validation contract](/mixins/dile-form-mixin/#field-validation-contract) of `DileForm`. A text that is not a number gives "Enter a number." / "Introduce un número.". An empty field has no error: use `required` for that.

The message is in Spanish when the language of the field is `es`, and in English otherwise. The language is the one of the form that contains the field, the closest `lang` attribute, the default language or the document language (see [Language of the messages](/validation/messages/#language-of-the-messages)). The error blocks `DileForm.validate()`, `dile-ajax-form` and native `<form>` submissions (see [DileNativeValidity](/validation/dile-native-validity-mixin/)).

> **Behavior change:** before, a text that was not a number became `"0"` on blur, silently. Now the text is kept, and the form is not submitted until the user fixes it.

## Methods

- **doFormat()**: normalizes the current value. Text that is not a number and empty values are not changed.
- **getValidationError()**: returns the error message of the current value, or `''`. It does not change the field state.

## dile-input-percentage demos

### Regular input

```html:preview
<dile-input-percentage name="tax_withholding" label="Tax withholding" placeholder="Tax withholding"></dile-input-percentage>
```

### Decimal separator ","

```html:preview
<dile-input-percentage decimalSeparator="," name="discount" label="Discount" placeholder="Discount"></dile-input-percentage>
```
