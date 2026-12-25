---
title: Input Number Mask
package: '@dile/ui'
element: '&lt;dile-input-number-mask&gt;'
status: stable
summary: "Deprecated: use dile-input-mask, which also accepts masks of digits. Numeric input with automatic formatting via mask patterns. Separates user editable values from formatted display values."
tags: input
---

# dile-input-number-mask

A web component that creates a customized numeric input field with automatic formatting applied via a mask pattern. The component separates the user-editable value (clean numbers) from the displayed value (formatted with mask characters).

> **Deprecated in version 4.** Use [dile-input-mask](/components/dile-input-mask/#migrating-from-dile-input-number-mask), which accepts the same masks. `dile-input-number-mask` still works during 4.x and will be removed in the next major version.

It extends [dile-input](/components/dile-input/), so it has all its properties, methods, events and styles.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/input/input-number-mask.js';
```

Use the component.

```html
<dile-input-number-mask
  name="phone"
  label="Phone Number"
  placeholder="Enter your number"
  mask="00 000-00-00"
></dile-input-number-mask>
```

## Properties

The same as [dile-input](/components/dile-input/#properties), and:

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `mask` | `String` | `""` | Format of the field. Each `0` is a position for a digit, and any other character is fixed text: `"00 000-00-00"` takes 9 digits and `"0000 0000 0000 0000"`, 16. |
| `value` | `String` | `""` | The digits, **without the mask**. This is what a form sends. With the mask `"00 000-00-00"`, typing `121234567` gives `"121234567"`. |
| `maskedValue` | `String` | `""` | Read only. The value **with the mask**, as shown in the field: `"12 123-45-67"` in the same example. Exposed via `maskedvalue`. |

## Behavior

### Cursor position

The component automatically maintains intuitive cursor positioning:
- Cursor stays aligned with digit positions when formatting is applied
- Users can edit at any cursor position, not just at the end
- Text selection and replacement work naturally
- Copy/paste operations are supported (non-numeric characters are automatically filtered)

### Accepted characters

Only numeric characters (0-9) are allowed:
- Non-numeric keypresses are prevented
- Paste operations containing non-numeric characters are cleaned automatically
- The component respects the maximum number of digits defined by the mask

### Mask examples

| Mask | Input | maskedValue | value | Use Case |
|------|-------|-------------|-------|----------|
| `00 000-00-00` | 121234567 | 12 123-45-67 | 121234567 | Phone (9 digits) |
| `0000 0000 0000 0000` | 1111222233334444 | 1111 2222 3333 4444 | 1111222233334444 | Credit card |
| `000-00-0000` | 123456789 | 123-45-6789 | 123456789 | US SSN format |
| `+00 (000) 000-00-00` | 121234567890 | +12 (123) 456-78-90 | 121234567890 | International phone |

## Reading the value on submit

```javascript
const form = document.querySelector('form');
const phoneInput = form.querySelector('dile-input-number-mask');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  
  // Get the clean numeric value for your backend
  const phoneNumber = phoneInput.value;
  console.log('Sending to backend:', phoneNumber); // e.g., "121234567"
  
  // The maskedValue is only for display
  console.log('User sees:', phoneInput.maskedValue); // e.g., "12 123-45-67"
});
```

## Methods

The same as [dile-input](/components/dile-input/#methods), like `focus()` and `clearError()`.

## Events

The same as [dile-input](/components/dile-input/#events), like `element-changed`, `input` and `dile-enter-pressed`. The `value` in the detail of `element-changed` has no mask separators.

```javascript
const input = document.querySelector('dile-input-number-mask');

input.addEventListener('dile-enter-pressed', () => {
  console.log('User pressed Enter');
  console.log('Value (without mask):', input.value);
});

input.addEventListener('input', (e) => {
  console.log('Current masked display:', input.maskedValue);
  console.log('Current raw value:', input.value);
});
```

## CSS Custom Properties

It uses the [dile-input custom properties](/components/dile-input/#css-custom-properties):

```css
dile-input-number-mask {
  --dile-input-label-color: #333;
  --dile-input-border-color: #ccc;
  --dile-input-border-width: 2px;
  --dile-input-focus-ring-color: rgba(102, 170, 255, 0.5);
  --dile-input-error-border-color: #c00;
  --dile-input-padding: 8px;
  --dile-input-font-size: 1.1em;
}
```

## dile-input-number-mask demos

### Phone number

```html:preview
<script type="module">
import '@dile/ui/components/input/input-number-mask.js';
</script>
<dile-input-number-mask 
  name="phone"
  label="Phone Number" 
  placeholder="Enter your 9-digit phone number" 
  mask="00 000-00-00"
></dile-input-number-mask>
```

### Card number with a message

```html:preview
<dile-input-number-mask 
  name="card"
  label="Credit Card Number"
  placeholder="16-digit card number"
  mask="0000 0000 0000 0000"
  message="Enter a valid 16-digit card number"
></dile-input-number-mask>
```

### Pre-filled value

```html:preview
<dile-input-number-mask 
  label="Account Number" 
  value="123456789"
  mask="00 000-00-00"
></dile-input-number-mask>
```

### Disabled

```html:preview
<dile-input-number-mask 
  label="Disabled account" 
  value="121234567"
  mask="00 000-00-00"
  disabled
></dile-input-number-mask>
```
