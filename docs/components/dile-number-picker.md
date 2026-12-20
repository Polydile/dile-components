---
title: Number Picker
package: '@dile/ui'
element: '&lt;dile-number-picker&gt;'
status: stable
summary: Integer selection component with increment/decrement buttons. Supports step, min, max, leading zeros, and digit display configuration.
tags: forms
---

# dile-number-picker

Web Component for selecting integer numbers.
Provides an input with buttons to increment/decrement the value and allows configuration for step, min, max, leading zeros formatting and digits display.

```html
<dile-number-picker></dile-number-picker>
```

> This component is based on another component called `dile-number-picker-element`, which is not currently documented. However, it might be useful if you need a more minimalistic input without labels or messages, for example, when integrating it as a data entry interface within other components.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/number-picker/number-picker.js';
```

Use the component.

```html
<dile-number-picker
  value="10"
  step="5"
  min="0"
  max="100"
  digits="3"
  leadingZeros
></dile-number-picker>
```

## Properties

* **value**: The current value of the input.
* **step**: Defines the increment/decrement step. Default is `1`.
* **min**: Minimum allowed value. If no value is provided for this property, no minimum value will be enforced.
* **max**: Maximum allowed value. If no value is provided for this property, no maximum value will be enforced.
* **digits**: Number of digits to display (used with `leadingZeros`).
* **leadingZeros**: If true, the value will be formatted with leading zeros up to the defined digits.
* **disabled**: Disables the component and prevents user interaction.
* **required**: When true, the label shows the required indicator and the inner input gets `aria-required="true"`. See [Required fields](/components/dile-input/#required-fields)
* **focusOnStart**: When true, the input will get focus automatically after rendering.
* **name**: Name for the input to use in the form submits.
* **label**: Label displayed. It is also the accessible name of the inner input.
* **accessibleLabel**: Accessible name of the inner input when there is no visible `label`.
* **message**: Message displayed. It is also set as the accessible description (`aria-description`) of the inner input, so screen readers read it on focus.
* **errored**: When `errored` is set to true the component shows an error state and the inner input gets `aria-invalid="true"`.
* **hideErrorOnInput**: Removes error state when the user interacts with the element changing it's value.


## Keyboard

The input is a `spinbutton`: the up and down arrow keys add or subtract `step`, like the arrow icons. Screen readers announce the value and its limits.

## Methods

* **focus()**: Focuses the input element.
* **clear()**: Clears the value and sets to `0`.
* **clearError()**: Clears the errored state.

## Events

- **dile-number-picker-value-changed**: Dispatched when the value changes (typing, the arrow icons or keys, or setting `value`), and also once on the first render with the initial value. It is dispatched once per change: input that formats to the same value (for example a letter, which is removed) does not dispatch it again. Bubbles and is composed.
  The event detail is the new formatted value as a `String` (with leading zeros when `leadingZeros` is set), not a `Number`: use `Number(e.detail)` if you need a number.

```javascript
numberPicker.addEventListener('dile-number-picker-value-changed', (e) => {
  console.log('New value:', e.detail);
});
```

- **element-changed**:  The ```element-changed``` event is dispatched when value on the input changes. In the event detail will emit the element ```name``` and ```value```properties.


## Styling

| Custom property                            | Description                              | Default |
| ------------------------------------------ | ---------------------------------------- | ------- |
--dile-input-label-font-size | Font size for the label | 1em
--dile-input-label-color | Color for the label text | #59e
--dile-input-label-font-weight | Label text font weight | normal
--dile-input-label-margin-bottom | Label marging bottom | 4px
--dile-required-indicator | Text of the required indicator (a CSS string, with quotes) | "*"
--dile-required-indicator-color | Color of the required indicator | inherit
--dile-required-indicator-margin | Space between the label and the required indicator | 0.2em
--dile-required-indicator-font-weight | Font weight of the required indicator | inherit
--dile-input-message-padding-top | Space from input to message | 4px
--dile-input-message-font-size | Message font size | 0.875rem
--dile-input-message-color | Message text color | #888
--dile-input-message-error-color | Message text color on errored state | #c00
--dile-number-picker-icon-size     | Size of the increment/decrement icons       | 16px           
--dile-number-picker-icon-color    | Color of the icons                          | #888           
--dile-number-picker-padding       | Padding inside the input                    | 0.15rem 0.25rem
--dile-number-picker-width         | Width of the input field                    | 48px           
--dile-input-border-radius         | Border radius of the input                  | 5px            
--dile-input-border-width          | Border width of the input                   | 1px            
--dile-input-border-color          | Border color of the input                   | #888           
--dile-input-font-size             | Font size of the input text                 | 1em            
--dile-input-background-color      | Background color of the input               | #fff           
--dile-input-color                 | Color of the input text                     | #303030        
--dile-input-error-border-color    | Border color when `errored` state is active | #c00           
--dile-input-disabled-background-color | Background when the input is disabled | #f5f5f5
--dile-input-disabled-border-color | Border color when the input is disabled     | #eee           
--dile-input-disabled-color | Text color when disabled | Soft tone of `--dile-input-color`


## dile-number-picker demos

### Regular component

```html:preview
<script type="module">
  import '@dile/ui/components/number-picker/number-picker.js';
</script>
<dile-number-picker></dile-number-picker>
```

### Disabled component

```html:preview
<dile-number-picker disabled></dile-number-picker>
```

### Leading zeros

```html:preview
<dile-number-picker leadingZeros value="6"></dile-number-picker>
```

### 3 digits with leading zeros and step 10

```html:preview
<dile-number-picker digits="3" leadingZeros step="10"></dile-number-picker>
```

### 3 digits with step 50 and focus on start

```html:preview
<dile-number-picker focusOnStart digits="3" step="50"></dile-number-picker>
```

### Min 3 max 6

```html:preview
<dile-number-picker min="3" max="6"></dile-number-picker>
```

### Min 0 max 24 with leading zeros and step 5

```html:preview
<dile-number-picker min="0" max="24" leadingZeros step="5" digits="2"></dile-number-picker>
```