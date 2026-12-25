---
title: Input Icon
package: '@dile/ui'
element: '&lt;dile-input-icon&gt;'
status: stable
summary: Input field with customizable icon button using dile-iconlib icons. Supports callback functions and custom event listeners.
tags: input
---

# dile-input-icon

Input form field with a configurable icon button. The icon can be customized using any icon from the `dile-iconlib` library, and the icon button action can be controlled via a callback function or by listening to custom events.

This component inherits all properties, events, and styles from the [dile-input](/components/dile-input/) component.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/input/input-icon.js';
```

Import the icon you want to use.

```javascript
import '@dile/iconlib/lucide-icons/trash-2.js';
```

Use the component.

```html
<dile-input-icon
  name="input_name"
  label="Input Label"
  placeholder="Type something..."
  icon="lucide.trash-2"
></dile-input-icon>
```

## Properties

The same as [dile-input](/components/dile-input/#properties), and:

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `icon` | `String` | `""` | Icon of the button, in `"family.name"` format (e.g. `"lucide.trash-2"`). When empty, no button is rendered. See [Icon families](#icon-families). |
| `onIconClick` | `Function` | `null` | Callback that receives the component instance when the icon button is clicked. See [Using callbacks](#using-callbacks). Set it as a property. |
| `iconLabel` | `String` | `""` | Accessible name of the icon button, read by screen readers (e.g. `"Clear field"`). Without it, the button uses the `tooltip` text, or a generic "Icon action button". Always set it (or `tooltip`) so the purpose of the button is announced. Exposed via `iconlabel`. |
| `tooltip` | `String` | `""` | Text of the tooltip shown on the icon button. When empty, there is no tooltip. |
| `tooltipPosition` | `String` | `"top"` | Position of the tooltip: `"top"`, `"bottom"`, `"left"` or `"right"`. Exposed via `tooltipposition`. |
| `tooltipFadeIn` | `Boolean` | `false` | Shows the tooltip with a fade-in animation. Exposed via `tooltipfadein`. |
| `tooltipArrow` | `Boolean` | `false` | Shows an arrow in the tooltip, pointing to the icon button. Exposed via `tooltiparrow`. |

## Icon families

The icon format follows the `dile-iconlib` standard as documented in [dile-iconlib](/icons/dile-iconlib/): `"family.name"`

Supported icon families:
- `lucide` — Lucide Icons
- `material` — Material Design Icons
- `fontawesome` — Font Awesome
- `phosphor` — Phosphor Icons
- `tabler` — Tabler Icons
- `remixicon` — Remix Icon

For example, `"lucide.trash-2"`, `"material.delete"` or `"fontawesome.trash"`. Import the module of each icon you use.

## Using callbacks

You can define a callback function to handle icon button clicks. The callback receives the component instance, giving you access to all its properties and methods.

```javascript
const input = document.querySelector('dile-input-icon');

input.onIconClick = (component) => {
  console.log('Icon clicked!');
  console.log('Current value:', component.value);
  // Modify the component as needed
  component.value = '';
};
```

### Toggle password visibility

```javascript
import '@dile/ui/components/input/input-icon.js';
import '@dile/iconlib/lucide-icons/eye.js';
import '@dile/iconlib/lucide-icons/eye-off.js';

const input = document.querySelector('dile-input-icon');
let isVisible = false;

input.onIconClick = (component) => {
  isVisible = !isVisible;
  component.icon = isVisible ? 'lucide.eye-off' : 'lucide.eye';
  component.type = isVisible ? 'text' : 'password';
};

input.type = 'password';
input.icon = 'lucide.eye';
```

### Clear input value

```javascript
const input = document.querySelector('dile-input-icon');
input.icon = 'lucide.trash-2';

input.onIconClick = (component) => {
  component.value = '';
};
```

## Methods

The same as [dile-input](/components/dile-input/#methods).

## Events

Event | Detail | Description
------|--------|------------
`dile-input-icon-clicked` | `{ icon, value }` | Dispatched when the icon button is clicked, before calling `onIconClick`. `icon` is the icon of the button and `value` the current value of the input. Bubbles.

```javascript
const input = document.querySelector('dile-input-icon');

input.addEventListener('dile-input-icon-clicked', (e) => {
  console.log('Icon clicked!');
  console.log('Icon:', e.detail.icon);
  console.log('Value:', e.detail.value);
});
```

It also dispatches the [dile-input events](/components/dile-input/#events), like `element-changed`.

## CSS Custom Properties

The icon button can be customized with these properties, besides the [dile-input custom properties](/components/dile-input/#css-custom-properties).

Custom property | Description | Default
----------------|-------------|---------
--dile-input-icon-padding | Button padding | --dile-input-padding or 5px
--dile-input-icon-margin | Button margin | 0 5px
--dile-input-icon-color | Icon color | --dile-on-background-color or #303030
--dile-input-icon-background-color | Button background color | transparent
--dile-input-icon-width | Button width | auto (min 32px)
--dile-input-icon-height | Button height | auto (min 32px)
--dile-input-icon-border-radius | Button border radius | --dile-input-border-radius or 5px
--dile-input-icon-transition | Button transition | background-color 0.2s
--dile-input-icon-hover-background-color | Button background color on hover | rgba(0, 0, 0, 0.05)
--dile-input-icon-active-background-color | Background color of the pressed button | rgba(0, 0, 0, 0.1)
--dile-input-icon-size | Icon size | 20px

## dile-input-icon demos

### Clear on icon click

```html:preview
<script type="module">
import '@dile/iconlib/lucide-icons/trash-2.js';
import '@dile/ui/components/input/input-icon.js';
import { LitElement, html, css } from 'lit';

class ClearExample extends LitElement {
  static get styles() {
    return css`
      :host {
        --dile-input-icon-color: #06f;
      }
    `;
  }
    
  render() {
    return html`
      <dile-input-icon 
        id="clear-input"
        name="text" 
        label="Clear on click" 
        placeholder="Type something..."
        icon="lucide.trash-2">
      </dile-input-icon>
    `;
  }

  connectedCallback() {
    super.connectedCallback();
    setTimeout(() => {
      const input = this.shadowRoot.querySelector('dile-input-icon');
      input.onIconClick = (component) => {
        component.value = '';
      };
    }, 0);
  }
}
customElements.define('clear-example', ClearExample);
</script>
<clear-example></clear-example>
```

### Icon with different styles

```html:preview
<script type="module">
import '@dile/iconlib/lucide-icons/plus.js';
</script>
<style>
  .styled-icon {
    --dile-input-icon-size: 28px;
    --dile-input-icon-color: #0066cc;
    --dile-input-icon-hover-background-color: #e6f2ff;
    --dile-input-icon-active-background-color: #cce5ff;
  }
</style>
<dile-input-icon 
  class="styled-icon"
  name="styled" 
  label="Styled icon button" 
  placeholder="Type something..."
  icon="lucide.plus">
</dile-input-icon>
```

### Multiple icon families

```html:preview
<script type="module">
import '@dile/iconlib/lucide-icons/heart.js';
import '@dile/iconlib/material-icons/favorite.js';
import '@dile/iconlib/fontawesome-icons/heart.js';
</script>

<div style="display: flex; gap: 1rem; flex-wrap: wrap;">
  <dile-input-icon 
    name="lucide" 
    label="Lucide" 
    placeholder="lucide.heart"
    icon="lucide.heart"
    style="flex: 1; min-width: 200px;">
  </dile-input-icon>
  
  <dile-input-icon 
    name="material" 
    label="Material" 
    placeholder="material.favorite"
    icon="material.favorite"
    style="flex: 1; min-width: 200px;">
  </dile-input-icon>
  
  <dile-input-icon 
    name="fontawesome" 
    label="Font Awesome" 
    placeholder="fontawesome.heart"
    icon="fontawesome.heart"
    style="flex: 1; min-width: 200px;">
  </dile-input-icon>
</div>
```

### Icon with tooltip

```html:preview
<dile-input-icon 
  name="with-tooltip" 
  label="Clear input" 
  placeholder="Hover over the icon"
  icon="lucide.trash-2"
  tooltip="Click to clear the input"
  tooltipFadeIn
  tooltipArrow>
</dile-input-icon>
```

### Tooltip with different positions

```html:preview
<script type="module">
import '@dile/iconlib/lucide-icons/info.js';
</script>

<div style="display: flex; gap: 2rem; flex-wrap: wrap; padding: 2rem;">
  <dile-input-icon 
    name="top" 
    label="Top tooltip" 
    placeholder="Hover the icon"
    icon="lucide.info"
    tooltip="Top position"
    tooltipPosition="top"
    tooltipFadeIn
    tooltipArrow
    style="flex: 1; min-width: 200px;">
  </dile-input-icon>
  
  <dile-input-icon 
    name="bottom" 
    label="Bottom tooltip" 
    placeholder="Hover the icon"
    icon="lucide.info"
    tooltip="Bottom position"
    tooltipPosition="bottom"
    tooltipFadeIn
    tooltipArrow
    style="flex: 1; min-width: 200px;">
  </dile-input-icon>
  
  <dile-input-icon 
    name="left" 
    label="Left tooltip" 
    placeholder="Hover the icon"
    icon="lucide.info"
    tooltip="Left position"
    tooltipPosition="left"
    tooltipFadeIn
    tooltipArrow
    style="flex: 1; min-width: 200px;">
  </dile-input-icon>
  
  <dile-input-icon 
    name="right" 
    label="Right tooltip" 
    placeholder="Hover the icon"
    icon="lucide.info"
    tooltip="Right position"
    tooltipPosition="right"
    tooltipFadeIn
    tooltipArrow
    style="flex: 1; min-width: 200px;">
  </dile-input-icon>
</div>
```

### Tooltip without arrow

```html:preview
<dile-input-icon 
  name="tooltip-no-arrow" 
  label="No arrow" 
  placeholder="Hover the icon"
  icon="lucide.info"
  tooltip="This tooltip has no arrow"
  tooltipFadeIn>
</dile-input-icon>
```

### Tooltip with callback and dynamic changes

```html:preview
<script type="module">
setTimeout(() => {
  const input = document.getElementById('tooltip-callback-input');
  let clickCount = 0;
  
  input.onIconClick = (component) => {
    clickCount++;
    component.tooltip = `You clicked ${clickCount} time${clickCount !== 1 ? 's' : ''}!`;
  };
}, 100);
</script>

<dile-input-icon 
  id="tooltip-callback-input"
  name="tooltip-callback" 
  label="Dynamic tooltip" 
  placeholder="Click the icon"
  icon="lucide.info"
  tooltip="Click me!"
  tooltipFadeIn
  tooltipArrow>
</dile-input-icon>
```
