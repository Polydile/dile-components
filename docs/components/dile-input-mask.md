---
title: Input Mask
package: '@dile/ui'
element: '&lt;dile-input-mask&gt;'
status: stable
summary: Masked input component supporting letter and number patterns. Automatically formats input according to defined mask patterns.
tags: input
---

# dile-input-mask

Text field that formats what the user types with a mask of letters, digits and fixed text, like an IBAN, a phone or a product code. The value stays clean, without the formatting characters, ready to be sent to the backend.

It extends [dile-input](/components/dile-input/), so it has all its properties, methods, events and styles.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/input/input-mask.js';
```

Use the component.

```html
<dile-input-mask
  name="iban"
  label="IBAN"
  placeholder="Enter your IBAN"
  mask="AA00 0000 0000 0000 0000 0000"
></dile-input-mask>
```

## Properties

The same as [dile-input](/components/dile-input/#properties), and:

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `mask` | `String` | `""` | Pattern that defines the format, like `"AA00 0000 0000 0000 0000 0000"`. It needs at least one position to fill (`A`, `a`, `X`, `x` or `0`). See [Mask syntax](#mask-syntax). |
| `value` | `String` | `""` | The value **without the formatting characters**. This is what a form sends. Typing `ES9121` with the mask above gives `"ES9121"`. |
| `maskedValue` | `String` | `""` | Read only. The value **with the mask applied**, as shown in the field: `"ES91 21"` in the same example. Exposed via `maskedvalue`. |
| `minChars` | `Number` | `undefined` | Minimum number of characters (letters and digits, without separators) of a complete value. By default, all the positions of the mask. Use it for values of variable length, like an IBAN: `mask="AA00 XXXX XXXX XXXX XXXX XXXX XXXX XXX" minChars="15"`. Exposed via `minchars`. |
| `lazySeparators` | `Boolean` | `false` | Shows each separator only when the next block starts filling, instead of as soon as the previous one is complete. See [Lazy separators](#lazy-separators). Exposed via `lazyseparators`. |
| `language` | `String` | `""` | Language of the error messages: `"en"`, `"es"`, `"fr"`, `"de"` or `"ca"`. Without it, they follow the language of the form, the default language set with `setDefaultLanguage()` or the `lang` attribute of the document. See [Language of the messages](/validation/messages/#language-of-the-messages). |
| `validationMessages` | `Object` | `{}` | Messages of the validation of the field, by reason: `invalid` (a character breaks the mask) and `incomplete` (fewer characters than the mask or `minChars`). They win over the messages of the form. Exposed via `validationmessages`. |

## Mask syntax

The mask pattern defines which characters are expected at each position:

- **`A`** (uppercase letter): Accepts only letters (a-z, A-Z) and transforms to UPPERCASE
- **`a`** (lowercase letter): Accepts only letters (a-z, A-Z) and transforms to lowercase
- **`X`** (uppercase alphanumeric): Accepts letters or digits; letters transform to UPPERCASE
- **`x`** (lowercase alphanumeric): Accepts letters or digits; letters transform to lowercase
- **`0`** (digit): Accepts only digits (0-9)
- **Other characters**: Fixed text, like separators or a prefix (`+34 000 000 000`). It is shown in the input, but it is never part of `value`
- **`\`** (backslash): Makes the next character fixed text. Use it for the characters above: `+3\0 000`, `E\xt 000`. In a JavaScript string, write it twice: `'+3\\0 000'`

### Fixed letters and digits

The fixed text can have letters and digits, like a phone prefix. The user types only the rest, and `value` doesn't include the prefix: with `mask="+34 000 000 000"`, typing `612345678` shows `+34 612 345 678` and `value` is `612345678`.

A pasted text can come with the prefix or without it. The prefix is removed when it comes with its symbols (`+34612345678`), or when the text doesn't fit in the mask with it (`34612345678`). Otherwise, the digits are part of the value: `345678901` is a whole number. A value set from code must not include the prefix.

### Masks of digits

When all the positions of the mask are digits (`0`), like a phone or a card number, letters can't be typed and are removed from the pasted text. In masks that also have letters, a character of the wrong kind is accepted while typing and the error is shown on blur.

### Lazy separators

With `lazySeparators`, separators (like `-`, `/`, or spaces) are only added when the user begins typing the next block, not immediately. This is especially useful for **variable-length formats** like IBANs:

```html
<!-- Pattern with lazy separators -->
<dile-input-mask mask="AA-XXXX-0000" lazySeparators></dile-input-mask>
```

Typing behavior:
- User types `ES` → Displays: `ES` (no separator yet)
- User types `ESW` → Displays: `ES-W` (separator added when next block starts)
- User types `ESWSWQ` → Displays: `ES-WSWQ`
- User types `ESWSWQ0` → Displays: `ES-WSWQ-0` (second separator added)

By default, without `lazySeparators`, each separator appears as soon as the previous block is complete (`ES-` when typing just `ES`). In both modes, deleting a separator with Backspace also deletes the character before it.

### Case transformation

```html
<!-- Uppercase letters only -->
<dile-input-mask mask="AA00 0000"></dile-input-mask>
<!-- User types: ab123456 → Display: AB12 3456, Value: AB123456 -->

<!-- Lowercase letters only -->
<dile-input-mask mask="aa00 aa"></dile-input-mask>
<!-- User types: AB12CD → Display: ab12 cd, Value: ab12cd -->

<!-- Letters or digits -->
<dile-input-mask mask="AA-XXXX-0000"></dile-input-mask>
<!-- User types: es12ab5678 → Display: ES-12AB-5678, Value: ES12AB5678 -->
```

### Mask examples

| Mask | Format | Use Case | Max Input |
|------|--------|----------|-----------|
| `AA00 0000 0000 0000 0000 0000` | ES91 2100 0418 4502 0005 1332 | IBAN (Spain) | 24 chars |
| `AA00 XXXX XXXX XXXX XXXX XXXX XXXX XXX` with `minChars="15"` | DE89 3704 0044 0532 0130 00 | IBAN (any SEPA country) | 15 to 31 chars |
| `AA-XXXX-0000-0000` | ES-AB12-0000-0000 | Code with several blocks | 14 chars |
| `AA0 0AA` | SW1 1AA | UK Postcode | 6 chars |
| `(000) 000-0000` | (555) 123-4567 | US Phone | 10 chars |
| `+34 000 000 000` | +34 612 345 678 | Phone with a fixed prefix | 9 chars |
| `AA-0000-AA` | AB-1234-XY | Product Code (letters only) | 8 chars |
| `Xx-0000-Xx` | Ab-1234-Xy | Product Code (flexible alphanumeric) | 8 chars |
| `0000-AA-AA` | 2024-EX-PI | License Plate | 8 chars |

## Validation

While the user types, the component never shows an error, so there are no premature messages. The value is checked at two moments:

- **On blur**, it shows an error only when a character breaks the mask, like a digit in the position of a letter (`9ES...` in an IBAN). The message says which position is wrong. An incomplete value (`ES91`) shows no error. When the value is valid, the error of the mask is cleared; other errors, like the ones of the server, are kept.
- **When a form validates**, an incomplete value is an error too: it must fill every position of the mask, or at least `minChars` characters. The message describes the expected format in the language of the field, e.g. "Invalid format. Expected: 2 letters, 2 digits and 27 letters or digits (from 15 to 31 characters)." It applies to [DileForm](/mixins/dile-form-mixin/#validation) and to native forms (see [DileNativeValidity](/validation/dile-native-validity-mixin/)).

When an error is cleared, the help text that the field had in `message` is shown again.

Use `getValidationError()` to check the value yourself without showing the error:

```javascript
const input = document.querySelector('dile-input-mask');

input.addEventListener('element-changed', () => {
  const error = input.getValidationError();
  console.log(error || `Valid value: ${input.value}`);
});
```

## Language of the messages

The component supports multiple languages for validation error messages:

| Language | Code | Example Error Message |
|----------|------|----------------------|
| English (default) | `en` | Position 1: expected a letter but got "9" |
| Spanish | `es` | Posición 1: se esperaba una letra pero recibió "9" |
| French | `fr` | Position 1 : lettre attendue mais reçu "9" |
| German | `de` | Position 1: Buchstabe erwartet, aber "9" erhalten |
| Catalan | `ca` (or `cat`) | Posició 1: s'esperava una lletra però va rebre "9" |

The language can be changed at any time:

```javascript
const input = document.querySelector('dile-input-mask');

// Change language dynamically
input.language = 'es'; // Switch to Spanish error messages
input.language = 'fr'; // Switch to French error messages
```

The language only affects the messages of the validation. Other texts, like `label`, `placeholder` or `message`, are managed by your application.

## Reading the value on submit

```html
<form id="myForm">
  <dile-input-mask 
    name="iban"
    label="IBAN"
    mask="AA00 0000 0000 0000 0000 0000"
  ></dile-input-mask>
  <button type="submit">Submit</button>
</form>

<script>
document.getElementById('myForm').addEventListener('submit', (e) => {
  e.preventDefault();
  
  const ibanInput = document.querySelector('dile-input-mask');
  
  // Get clean value for backend (no formatting characters)
  const cleanIBAN = ibanInput.value;
  console.log('Sending to backend:', cleanIBAN);
  // Output: "ES9121000418450200051332" (no spaces)
  
  // Get formatted version for display
  console.log('User sees:', ibanInput.maskedValue);
  // Output: "ES91 2100 0418 4502 0005 1332" (with spaces)
  
  // Submit the clean value
  fetch('/api/account', {
    method: 'POST',
    body: JSON.stringify({ iban: cleanIBAN })
  });
});
</script>
```

## Methods

Method | Parameters | Description
-------|------------|------------
`getValidationError({ messages })` | `messages: Object` (optional) | Returns the error message when the value breaks the mask (reason `invalid`) or is incomplete (reason `incomplete`), or `''` when it is valid. An empty value is valid. It doesn't change the state of the field. [DileForm](/mixins/dile-form-mixin/#validation) uses it, passing in `messages` the messages of the form for the field by reason (`'iban.incomplete'` in its `validationMessages`). The `validationMessages` property of the field still wins.

It also has the [dile-input methods](/components/dile-input/#methods), like `focus()` and `clearError()`.

## Events

The same as [dile-input](/components/dile-input/#events), like `element-changed`, `input` and `dile-enter-pressed`. The `value` in the detail of `element-changed` has no fixed text of the mask.

The value is checked on the native `blur` event, so you can read the result there:

```javascript
const input = document.querySelector('dile-input-mask');

input.addEventListener('blur', () => {
  if (input.errored) {
    console.log('Invalid format:', input.message);
  }
});
```

## CSS Custom Properties

It uses the [dile-input custom properties](/components/dile-input/#css-custom-properties):

```css
dile-input-mask {
  --dile-input-label-color: #333;
  --dile-input-border-color: #ccc;
  --dile-input-border-width: 2px;
  --dile-input-focus-ring-color: rgba(102, 170, 255, 0.5);
  --dile-input-error-border-color: #c00;
  --dile-input-padding: 8px;
  --dile-input-font-size: 1.1em;
}
```

## Migrating from dile-input-number-mask

`dile-input-number-mask` is deprecated and will be removed in the next major version. Replace it with `dile-input-mask`, with the same `mask`:

```html
<!-- Before -->
<dile-input-number-mask name="phone" label="Phone" mask="00 000-00-00"></dile-input-number-mask>

<!-- Now -->
<dile-input-mask name="phone" label="Phone" mask="00 000-00-00" lazySeparators minChars="1"></dile-input-mask>
```

- Import `@dile/ui/components/input/input-mask.js` instead of `input-number-mask.js`.
- `lazySeparators` shows each separator when the next digit is typed, like `dile-input-number-mask`. Without it, separators appear as soon as the previous block is complete.
- `minChars="1"` accepts incomplete values. Remove it to let the form validation ask for all the digits of the mask, which `dile-input-number-mask` never did.
- The letters `A`, `a`, `X` and `x` are positions of the mask. Write a backslash before them to use them as fixed text: `Ext 000` is now `E\xt 000`.
- `value`, `maskedValue`, the events, the methods and the CSS custom properties are the same.

## dile-input-mask demos

### IBAN

IBANs have a different length in each country (24 characters in Spain, 22 in Germany, up to 31 in the SEPA area). Use a mask with the longest length and `minChars` with the shortest one:

```html:preview
<script type="module">
import '@dile/ui/components/input/input-mask.js';
</script>
<dile-input-mask 
  name="iban"
  label="International Bank Account Number (IBAN)"
  placeholder="e.g., ES91 2100 0418 4502 0005 1332"
  mask="AA00 XXXX XXXX XXXX XXXX XXXX XXXX XXX"
  minChars="15"
  lazySeparators
  message="Country code (2 letters) + check digits (2) + account (11 to 27 letters or digits)"
></dile-input-mask>
```

The mask only checks the format of each position. To check the check digits or the country, add the `iban` rule of [@dile/validation](/validation/rules-reference/#spanish-and-banking-rules).

### IBAN with error messages in Spanish

```html:preview
<dile-input-mask 
  name="iban-es"
  label="IBAN (con mensajes en español)"
  placeholder="e.g., ES91 2221 2345 6789 0123 4567"
  mask="AA00 0000 0000 0000 0000 0000"
  language="es"
  message="Código de país (2 letras) + Dígitos de control (2) + IBAN (22 dígitos)"
></dile-input-mask>
```

### UK Postcode

```html:preview
<dile-input-mask 
  name="postcode"
  label="UK Postcode"
  placeholder="e.g., SW1 1AA"
  mask="AA0 0AA"
></dile-input-mask>
```

### Product code

```html:preview
<dile-input-mask 
  name="product"
  label="Product Code"
  placeholder="e.g., AB-1234-XY"
  mask="AA-0000-AA"
  message="Format: 2 letters - 4 digits - 2 letters"
></dile-input-mask>
```

### Phone or card number

```html:preview
<dile-input-mask
  name="phone"
  label="Phone"
  placeholder="12 345-67-89"
  mask="00 000-00-00"
  lazySeparators
></dile-input-mask>
<dile-input-mask
  name="card"
  label="Card number"
  placeholder="16 digits"
  mask="0000 0000 0000 0000"
  lazySeparators
></dile-input-mask>
```

### Phone with a fixed prefix

With `lazySeparators`, the prefix appears when the user types the first digit, so the placeholder is visible in the empty field. Without it, the prefix is always visible.

```html:preview
<dile-input-mask
  name="mobile"
  label="Mobile"
  placeholder="+34 612 345 678"
  mask="+34 000 000 000"
  lazySeparators
></dile-input-mask>
```

### License plate

```html:preview
<dile-input-mask 
  name="plate"
  label="License Plate"
  placeholder="e.g., 2024-EX-PI"
  mask="0000-AA-AA"
></dile-input-mask>
```

### Variable length with lazy separators

For inputs where users may enter variable amounts of data, use `lazySeparators` to avoid showing trailing separators:

```html:preview
<dile-input-mask 
  name="flexible-code"
  label="Flexible Product Code (with lazy separators)"
  placeholder="e.g., ES-WSWQ-0000 or ES-W"
  mask="AA-XXXX-0000"
  lazySeparators
  message="Format: 2 letters - up to 4 alphanumeric - up to 4 digits"
></dile-input-mask>
```

See how they work in [Lazy separators](#lazy-separators).
