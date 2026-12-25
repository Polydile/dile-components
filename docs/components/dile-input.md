---
title: Input
package: '@dile/ui'
element: '&lt;dile-input&gt;'
status: stable
summary: Text field with label, message, error state, addons and native form integration. Base component of the specialized inputs (money, number, mask, icon...).
tags: forms
---

# dile-input

Text field Web Component with label, message, error state and customizable design. It works inside native forms and [DileForm](/mixins/dile-form-mixin/) components, and it is the base of a family of [specialized inputs](#derived-components).

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/input/input.js';
```

Use the component.

```html
<dile-input
  name="input_name"
  label="Text to the label"
  value="Text to the input"
  placeholder="Some text"
  disabled
  errored
></dile-input>
```

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `name` | `String` | `""` | Name of the field, used by the forms and in the `element-changed` detail. It helps identify which input triggered an event. |
| `label` | `String` | `""` | Text of the label, shown above the input. |
| `accessibleLabel` | `String` | `undefined` | Accessible name of the input for screen readers, applied as `aria-label` only when there is no visible `label`. See [Labels in table-like forms](#labels-in-table-like-forms). Exposed via `accessiblelabel`. |
| `type` | `String` | `"text"` | Type of the input: `text`, `password`, `email`, `number`, `tel`, `url`, `search`, `date`, `time`, `datetime`, `datetime-local`, `month` or `week`. Any other value renders a `text` input. |
| `value` | `String` | `""` | Text of the input. Every change dispatches `element-changed`. |
| `placeholder` | `String` | `""` | Text displayed when the input is empty. |
| `disabled` | `Boolean` | `false` | Disables the input. |
| `required` | `Boolean` | `false` | Shows the required indicator in the label and sets `aria-required="true"` on the input. See [Required fields](#required-fields). |
| `readonly` | `Boolean` | `undefined` | Makes the input read only. |
| `errored` | `Boolean` | `undefined` | Shows the input and the message with the error style. |
| `message` | `String` | `undefined` | Feedback or error message, displayed below the input. |
| `hideErrorOnInput` | `Boolean` | `undefined` | Clears the error (`errored` and `message`) when the user types. Exposed via `hideerroroninput`. |
| `autocomplete` | `String` | `undefined` | Value of the native `autocomplete` attribute (`"email"`, `"name"`, `"new-password"`...). The input uses `"on"` when it is not set. Ignored with `disableAutocomplete`. |
| `disableAutocomplete` | `Boolean` | `false` | Disables the native autocomplete of the input. Exposed via `disableautocomplete`. |
| `inputMode` | `String` | `undefined` | Virtual keyboard shown on touch devices: `none`, `text`, `decimal`, `numeric`, `tel`, `search`, `email` or `url`. Without it, the browser chooses the keyboard from `type`. See [Virtual keyboard](#virtual-keyboard). Exposed via `inputmode`. |
| `selectOnFocus` | `Boolean` | `undefined` | Selects the content of the input every time it gets the focus. Exposed via `selectonfocus`. |
| `focusOnStart` | `Boolean` | `undefined` | Moves the focus to the input after the first render. Exposed via `focusonstart`. |
| `labelRight` | `String` | `""` | Text placed on the right side of the input, like a unit. Exposed via `labelright`. |
| `addonStart` | `String` | `""` | Text shown in a box joined to the start of the input (left in left-to-right pages), like `@` or `https://`. See [Addons](#addons). Exposed via `addonstart`. |
| `addonEnd` | `String` | `""` | Text shown in a box joined to the end of the input (right in left-to-right pages), like `@example.com` or `€`. Exposed via `addonend`. |

## Labels in table-like forms

In compact forms where the labels are shown once in a shared header (e.g. invoice lines), the inputs of each row have no `label`. Use `accessibleLabel` so screen readers still announce what each field is. `placeholder` is not a substitute: it is not reliably announced and disappears when typing.

```html
<div role="row">
  <dile-input name="concept" accessibleLabel="Concept"></dile-input>
  <dile-input-integer name="units" accessibleLabel="Units"></dile-input-integer>
  <dile-input-money name="price" accessibleLabel="Price"></dile-input-money>
</div>
```

All components extending `dile-input` (`dile-input-money`, `dile-input-number`, `dile-input-integer`, `dile-input-percentage`, `dile-input-icon`, `dile-input-mask`, `dile-input-number-mask`, `dile-input-phone`...) inherit this property.

## Addons

`addonStart` and `addonEnd` show a short text in a box joined to the input, sharing its border. They are optional and independent of `label`, so a field can have both, and can be used together.

```html
<dile-input name="user" accessibleLabel="Username" placeholder="Username" addonStart="@"></dile-input>
<dile-input name="recipient" label="Recipient" placeholder="Recipient's username" addonEnd="@example.com"></dile-input>
<dile-input name="site" label="Your site" addonStart="https://" addonEnd=".com"></dile-input>
```

They follow the direction of the page: with `dir="rtl"`, `addonStart` is on the right. The input is linked to the addons with `aria-describedby`, so screen readers read them with the field. Unlike `labelRight`, which is plain text next to the input, the addons are part of the field box. Style them with the `--dile-input-addon-*` custom properties or the `addon-start` and `addon-end` parts.

## Virtual keyboard

Use the standard `inputmode` attribute to choose the keyboard that phones and tablets show for the field, without changing its `type`. For example, a PIN field with the numeric keyboard and the digits hidden:

```html
<dile-input name="pin" type="password" inputmode="numeric" label="PIN"></dile-input>
```

In a Lit template it can be set with the attribute or with the `inputMode` property (`.inputMode=${mode}`).

It only suggests a keyboard: it does not restrict what can be typed, so validate the value too.

The components extending `dile-input`, like `dile-password`, `dile-input-icon` or `dile-input-mask`, inherit it. `dile-input-number` (`decimal`) and `dile-input-phone` (`tel`) always use their own keyboard and ignore it.

## Required fields

Add the `required` attribute to mark a field as mandatory. The label shows an indicator (an asterisk by default) and the inner input gets `aria-required="true"`, so screen readers announce it.

```html
<dile-input name="email" label="Email" required></dile-input>
```

The component does not show an error by itself. Forms built with [DileForm](/mixins/dile-form-mixin/#validation) check required fields with `validate()` and show the errors. In a native `<form>`, an empty required field is invalid and the form is not sent (see [Form Integration](#form-integration)).

The indicator is shared by every Dile form field with a `label`, such as `dile-textarea`, `dile-select` or `dile-checkbox`, and it is configured with the same custom properties:

Custom property | Description | Default
----------------|-------------|---------
--dile-required-indicator | Text of the indicator (a CSS string, with quotes) | "*"
--dile-required-indicator-color | Color of the indicator | inherit (the label color)
--dile-required-indicator-margin | Space between the label and the indicator | 0.2em
--dile-required-indicator-font-weight | Font weight of the indicator | inherit

```css
:root {
  --dile-required-indicator: "(required)";
  --dile-required-indicator-color: var(--dile-input-message-error-color, #c00);
}
```

To add the same indicator to your own components, include `requiredIndicatorStyles` (or `labelStyles`, which already contains it), add the `field-label` class to the main label and reflect a `required` property:

```javascript
import { requiredIndicatorStyles } from '@dile/ui/components/input/index.js';
```

## Form Integration

This component is a form-associated element, meaning it integrates seamlessly with native HTML forms. The input value is automatically synchronized with the form state.

- **Reset**: when the owner `<form>` is reset, the value goes back to the `value` attribute (or to an empty string when there is no attribute, as native inputs do) and the error is cleared.
- **Disabled fieldset**: inside a disabled `<fieldset>` (or form), the native input and any button of the component are disabled, without changing the `disabled` property.
- **Validation**: the field takes part in the validation of the form, like a native input: with `required` and no value it is invalid (`valueMissing`), and the components with their own validation, like `dile-input-mask` or `dile-datepicker`, are invalid with their error (`customError`). The form is not sent while a field is invalid, unless it has `novalidate`. The field exposes `validity`, `validationMessage`, `willValidate`, `checkValidity()`, `reportValidity()` and `setCustomValidity()`. After the user leaves an invalid field, or tries to submit the form, the field gets the `user-invalid` attribute, useful for styles because browsers don't apply `:user-invalid` to custom elements. See [DileNativeValidity](/validation/dile-native-validity-mixin/).

These behaviors are inherited by all the components extending `dile-input`.

## Methods

Method | Parameters | Description
-------|------------|------------
`focus(options)` | `options: FocusOptions` (optional) | Moves the focus to the input. Accepts the options of the native `focus()`. Called before the first render, it waits until the input exists.
`clearError()` | *none* | Removes the errored state and clears the message.
`checkValidity()` | *none* | Returns whether the field is valid, like in a native input. See [DileNativeValidity](/validation/dile-native-validity-mixin/).
`reportValidity()` | *none* | Like `checkValidity()`, and the browser also shows the error.
`setCustomValidity(message)` | `message: string` | Marks the field as invalid with a custom message. An empty string removes it.

## Events

Event | Detail | Description
------|--------|------------
`element-changed` | `{ name, value }` | Dispatched when `value` changes, by the user or from code. Bubbles.
`input` | *none* | Native event of the inner input, dispatched on every keystroke.
`dile-enter-pressed` | *none* | Dispatched when the user presses Enter in the input. Does not bubble. Up to version 3 it was `enter-pressed`: the old name is still dispatched during 4.x (deprecated) and will be removed in the next major version.

```javascript
const inputField = document.querySelector('dile-input');

inputField.addEventListener('element-changed', (e) => {
  console.log('The field', e.detail.name, 'has now the value', e.detail.value);
});

inputField.addEventListener('input', (e) => {
  console.log('input event named', e.target.name, 'has value:', e.target.value);
});

inputField.addEventListener('dile-enter-pressed', (e) => {
  console.log('dile-enter-pressed event, value:', e.target.value);
});
```

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-input-section-width | Width of the field (label, input and message) | 100%
--dile-input-border-width | Input element border width | 1px
--dile-input-border-color | Input element border color | #888
--dile-input-border-radius | Input element border radius | 5px
--dile-input-error-border-color | Input element border on errored property = true | #c00
--dile-input-focus-border-color | Input element border on focus | --dile-link-color or #6af
--dile-input-focus-ring-width | Width of the focus outline | 3px
--dile-input-focus-ring-color | Color of the focus outline | rgba(102, 170, 255, 0.5)
--dile-input-disabled-background-color | Input element background when disabled | #f5f5f5
--dile-input-disabled-border-color | Input element border when disabled | #eee
--dile-input-disabled-color | Text color when disabled | Soft tone of --dile-input-color
--dile-input-disabled-placeholder-color | Placeholder color when disabled | Soft tone of --dile-input-placeholder-color
--dile-input-font-size | Input element font size | 1em
--dile-input-line-height | Input element line height | 1.5em
--dile-input-label-font-size | Font size for the label | 1em
--dile-input-label-color | Color for the label text | --dile-on-background-color or #59e
--dile-input-label-font-weight | Label text font weight | normal
--dile-input-label-margin-bottom | Label margin bottom | 4px
--dile-input-background-color | Color for the background input element | #fff
--dile-input-error-background-color | Color for the background on a errored input element | --dile-input-background-color or #fff
--dile-input-padding | Padding for the input text | 5px
--dile-input-color | Input text color | #303030
--dile-input-placeholder-color | Placeholder color | #666
--dile-input-text-align | Input text align | left
--dile-input-message-padding-top | Space from input to message | 4px
--dile-input-message-font-size | Message font size | 0.875rem
--dile-input-message-color | Message text color | #888
--dile-input-message-error-color | Message text color on errored state | #c00
--dile-input-label-right-margin-left | Separation between input and text placed on its right side | 10px
--dile-input-label-right-font-size | Text placed on the right side size | 1.2em
--dile-input-addon-background-color | Background color of the addons | #f3f4f6
--dile-input-addon-color | Text color of the addons | --dile-input-color or #303030
--dile-input-addon-padding | Padding of the addons | 5px 12px
--dile-input-addon-font-size | Font size of the addons | --dile-input-font-size or 1em
--dile-input-addon-border-color | Border color of the addons | --dile-input-border-color or #888

The required indicator has its own custom properties: see [Required fields](#required-fields).

## CSS Parts

Part | Element
-----|--------
addon-start | The `addonStart` box
addon-end | The `addonEnd` box

## Accessibility

- With `label`, the `<label for>` names the input. Without it, use `accessibleLabel`.
- When `errored` is true, the input gets `aria-invalid="true"`.
- When `required` is true, the input gets `aria-required="true"`. The visual indicator is decorative.
- When there is a `message`, the input is linked to it with `aria-describedby`, so screen readers read the message together with the field. The `addonStart` and `addonEnd` texts are linked the same way.

{% include "input-family-grid.html" %}

## Extending dile-input

Components extending `DileInput` should reuse its templates instead of copying the native `<input>`, so they keep the accessibility and form features. The render is built from these getters, which can be overridden:

- **labelTemplate**: the visible label.
- **fieldStartTemplate**: content before the input, inside the field row (empty by default).
- **inputTemplate**: the native input. Customize it through `inputType`, `inputModeValue`, `computeValue(value)`, `computeAutocomplete()` and the handlers `_input(e)`, `doKeydown(e)`, `doBlur(e)` and `doFocus(e)`.
- **inputGroupTemplate**: the input joined to its addons. Without addons it returns `inputTemplate`. The addons are rendered by `addonTemplate(text, position)`.
- **fieldEndTemplate**: content after the input, inside the field row, like an action button (empty by default).
- **labelRightTemplate**: the `labelRight` text.
- **messageTemplate**: the message (from `DileFieldMessage`).

Override the handlers instead of adding listeners to the native input in `firstUpdated()`: the template keeps them working when the component is moved in the DOM. `element-changed` is dispatched automatically whenever `value` changes, so handlers only need to set `value`.

Use the **isDisabled** getter (true with `disabled` or inside a disabled fieldset) for any extra control.

```javascript
import { html } from 'lit';
import { DileInput } from '@dile/ui/components/input/index.js';

class MyCopyInput extends DileInput {
  get fieldEndTemplate() {
    return html`<button type="button" ?disabled=${this.isDisabled} @click=${this.copy}>Copy</button>`;
  }
  copy() {
    navigator.clipboard.writeText(this.value);
  }
}
```

## dile-input demos

### Default input

```html:preview
<script type="module">
  import '@dile/ui/components/input/input.js';
</script>
<dile-input 
  name="name" 
  label="Name" 
  placeholder="Write your name"
></dile-input>
```

### Input with addons

```html:preview
<dile-input name="user" accessibleLabel="Username" placeholder="Username" addonStart="@"></dile-input>
<dile-input name="recipient" accessibleLabel="Recipient's username" placeholder="Recipient's username" addonEnd="@example.com"></dile-input>
<dile-input name="site" label="Your site" placeholder="mysite" addonStart="https://" addonEnd=".com"></dile-input>
```

### PIN with the numeric keyboard

Open it on a phone or a tablet to see the numeric keyboard.

```html:preview
<dile-input name="pin" type="password" inputmode="numeric" label="PIN"></dile-input>
```

### Table form with a shared header

```html:preview
<div style="display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 0.5rem; align-items: end;">
  <strong aria-hidden="true">Concept</strong>
  <strong aria-hidden="true">Units</strong>
  <strong aria-hidden="true">Price</strong>
  <dile-input name="concept1" accessibleLabel="Concept, line 1" value="Web design"></dile-input>
  <dile-input name="units1" accessibleLabel="Units, line 1" value="2"></dile-input>
  <dile-input name="price1" accessibleLabel="Price, line 1" value="300"></dile-input>
  <dile-input name="concept2" accessibleLabel="Concept, line 2" value="Hosting"></dile-input>
  <dile-input name="units2" accessibleLabel="Units, line 2" value="1"></dile-input>
  <dile-input name="price2" accessibleLabel="Price, line 2" value="120"></dile-input>
</div>
```

### Focus functionality

```html:preview
<script type="module">
import { LitElement, html } from 'lit';

class InputFocusDemo extends LitElement {
  
  render() {
    return html`
      <dile-input 
        id="address" 
        name="address" 
        label="Address" 
        disableAutocomplete 
        labelRight="..."
        message="This input has other properties..."
      ></dile-input>
      <button id="focus">Set focus on input</button>
    `
  }
  firstUpdated() {
    this.shadowRoot.getElementById('focus').addEventListener('click', () => {
      this.shadowRoot.getElementById('address').focus();
    });
  }
}
customElements.define('input-focus-demo', InputFocusDemo);
</script>
<input-focus-demo></input-focus-demo>
```

### Errored input

```html:preview
<dile-input 
  name="name" 
  label="Name" 
  errored
  message="Errored message"
></dile-input>
```

### Disabled input

```html:preview
<dile-input name="plan" label="Plan" value="Professional" disabled></dile-input>
<dile-input name="coupon" label="Coupon" placeholder="Not available in this plan" disabled></dile-input>
<dile-input name="domain" label="Domain" value="mysite" addonStart="https://" addonEnd=".com" disabled></dile-input>
```

### Required input

```html:preview
<dile-input name="fullname" label="Full name" required></dile-input>
<dile-input name="nickname" label="Nickname"></dile-input>
<style>
  .custom-required {
    --dile-required-indicator: "(required)";
    --dile-required-indicator-color: var(--dile-input-message-error-color, #c00);
    --dile-required-indicator-margin: 0.4em;
  }
</style>
<dile-input class="custom-required" name="email" label="Email" required></dile-input>
```

### Styled input

```html:preview
<style>
.styled {
  --dile-input-label-color: #6d3d6c;
  --dile-input-label-font-weight: bold;
  --dile-input-border-radius: 0;
  --dile-input-border-color: #6d3d6c;
  --dile-input-border-width: 3px;
  --dile-input-label-margin-bottom: 0.5rem;
  --dile-input-line-height: 2.5rem;
}
html.dark-theme .styled {
  --dile-input-border-color:rgb(168, 81, 166);
  --dile-input-label-color: rgb(184, 116, 183);
}
</style>
<dile-input class="styled" name="name" label="Name" placeholder="Write your name" disableAutocomplete></dile-input>
```
