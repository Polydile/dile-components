---
title: Radio Group
package: '@dile/ui'
element: '&lt;dile-radio-group&gt;'
status: stable
summary: Radio button group component ensuring single selection. Includes dile-radio subcomponent with customizable labels and values.
tags: forms
---

# dile-radio-group

Web Components to create a customizable radio buttons interface. 

There are two components in this package:

- ```dile-radio-group```: allows to create a group of radio buttons. In a group only is possible to select one radio button at same time.
- ```dile-radio```: to create each radio button on the group

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the components.

```javascript
import '@dile/ui/components/radio-group/radio-group.js';
```

Usually, it's not necessary to import the dile-radio component individually, as it is implicitly imported along with dile-radio-group. However, if you need to import it for any reason, you would do so with the following code:

```javascript
import '@dile/ui/components/radio-group/radio.js';
```

Use the components.

```html
<dile-radio-group name="interested" label="Are you interested in this subject?">
  <dile-radio label="Yes" value="yes"></dile-radio>
  <dile-radio label="Some interested" value="some"></dile-radio>
  <dile-radio label="Not at all" value="not"></dile-radio>
</dile-radio-group>
```

## Properties

### For dile-radio-group component

- **disabled**: The radio buttons are disabled.
- **required**: when true, the label shows the required indicator and the radio group gets `aria-required="true"`. See [Required fields](/components/dile-input/#required-fields)
- **name**: element name
- **label**: Text label for the group
- **value**: The selected radio value
- **message**: Text message to display below the radio group (typically for validation errors)
- **errored**: Boolean property to indicate the radio group is in error state
- **hideErrorOnInput**: Boolean property to automatically clear the error message when the user selects a value

### For dile-radio component

- **selected**: Boolean, true if its selected
- **label**: label for the radio element
- **value**: value for this radio element
- **disabled**: Boolean, disables the radio. Set by the group from its own `disabled`. Reflected.
- **tabbable**: Boolean, whether the radio is in the tab order (roving tabindex). Managed by the group.
- **decorative**: Boolean, visual only: the radio is hidden from assistive technologies, not focusable and not interactive. Used when another element plays the `radio` role (e.g. `dile-radio-group-dialog`). Reflected.

## Custom events

### dile-radio-group custom events 

- **element-changed**: The ```element-changed``` event is dispatched when value on the input changes. In the event detail will emit the element ```name``` and ```value```properties.
- **dile-radio-group-changed**: Is dispatched when the value changes. In the event detail will emit the element ```name``` and ```value```properties.

### dile-radio custom events 

- **dile-radio-selected**: New radio button selected. In this event the detail object contains ```value```and  ```label```properties.

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-input-label-font-size | Font size for the label | 1em
--dile-input-label-color | Color for the label text | --dile-on-background-color or #59e
--dile-input-label-font-weight | Label text font weight | normal
--dile-input-label-margin-bottom | Label marging bottom | 4px
--dile-required-indicator | Text of the required indicator (a CSS string, with quotes) | "*"
--dile-required-indicator-margin | Space between the label and the required indicator | 0.2em
--dile-required-indicator-color | Color of the required indicator | inherit
--dile-required-indicator-font-weight | Font weight of the required indicator | inherit
--dile-input-message-padding-top | Space above the message | 4px
--dile-input-message-font-size | Message font size | 0.875rem
--dile-input-message-color | Message text color | #888
--dile-input-message-error-color | Message text color on errored state | #c00
--dile-radio-disabled-icon-color | Color for the icon when it is disabled | #ccc
--dile-radio-space-between-label-and-icon | Separation label on radios | 0.4rem
--dile-radio-icon-size | Radio icon size | 1.2rem
--dile-radio-icon-color | Radio icon color | --dile-on-background-color or #303030
--dile-radio-label-font-size | Radio label text size | 1rem
--dile-radio-label-color | Radio label text color |--dile-on-background-color or #303030
--dile-radio-selected-icon-color | Radio icon color | --dile-radio-icon-color or --dile-on-background-color or #303030
--dile-radio-selected-label-color | Radio label selected text color | --dile-radio-label-color or --dile-on-background-color or #303030
--dile-radio-focus-outline | Outline of the radio when it has the keyboard focus | 2px solid #4A90E2

## dile-radio-group demos

### Default dile-radio-group

```html:preview
<script type="module">
import '@dile/ui/components/radio-group/radio-group.js';
import { LitElement, html, css } from 'lit';

class MyComponent extends LitElement {

  render() {
    return html`
      <dile-radio-group id="group" name="interested" label="Are you interested in this subject?">
        <dile-radio label="Yes" value="yes"></dile-radio>
        <dile-radio label="Some interested" value="some"></dile-radio>
        <dile-radio label="Not at all" value="not"></dile-radio>
      </dile-radio-group>
      <p id="message">Select one value</p>
    `
  }
  firstUpdated() {
    this.shadowRoot.getElementById('group').addEventListener('dile-radio-group-changed', (e) => {
      this.shadowRoot.getElementById('message').innerText = 'Element ' + e.detail.name + ' has value: ' + e.detail.value;
    });
  }
}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```

### Value initialized

```html:preview
<dile-radio-group value="red" name="favorite-color" label="Select your favorite color">
  <dile-radio label="Yellow" value="yellow"></dile-radio>
  <dile-radio label="Red" value="red"></dile-radio>
  <dile-radio label="Green" value="Green"></dile-radio>
</dile-radio-group>
```

### Disabled radio buttons

```html:preview
<dile-radio-group name="transport" label="Prefered transport" disabled>
  <dile-radio label="Car" value="car"></dile-radio>
  <dile-radio label="Bus" value="bus"></dile-radio>
</dile-radio-group>
```

### Styled radio buttons

```html:preview
<style>
.styled {
  --dile-input-label-color: #114611;
  --dile-input-label-font-weight: bold;
  --dile-radio-icon-color: #20e073; 
  --dile-radio-selected-icon-color: #0c758c; 
  --dile-radio-label-font-size: 1.2rem;
  --dile-radio-icon-size: 28px;
  --dile-radio-label-color: #288ea5;
  --dile-radio-selected-label-color: #184a2e;
}
html.dark-theme .styled {
  --dile-input-label-color: #a5d6a7;
  --dile-radio-selected-icon-color: #4dd0e1;
  --dile-radio-label-color: #6cc5da;
  --dile-radio-selected-label-color: #a5d6a7;
}
.styled dile-radio {
  margin: 0.4rem 0;
}
</style>
<dile-radio-group name="transport" label="Prefered transport" class="styled">
  <dile-radio label="Car" value="car"></dile-radio>
  <dile-radio label="Bus" value="bus"></dile-radio>
  <dile-radio label="Train" value="train"></dile-radio>
</dile-radio-group>
```

### Radio group with message and error state

```html:preview
<script type="module">
import '@dile/ui/components/radio-group/radio-group.js';
import { LitElement, html, css } from 'lit';

class MyComponent extends LitElement {
  render() {
    return html`
      <dile-radio-group 
        id="group" 
        name="terms" 
        label="Do you accept the terms and conditions?" 
        .hideErrorOnInput="${true}">
        <dile-radio label="Yes, I accept" value="accept"></dile-radio>
        <dile-radio label="No, I don't accept" value="reject"></dile-radio>
      </dile-radio-group>
      <button @click="${this.validate}">Validate</button>
    `
  }

  validate() {
    const group = this.shadowRoot.getElementById('group');
    if (!group.value) {
      group.message = 'You must select an option';
      group.errored = true;
    } else if (group.value === 'reject') {
      group.message = 'You must accept the terms to continue';
      group.errored = true;
    } else {
      group.message = '';
      group.errored = false;
    }
  }
}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```
