---
title: Slide Menu
package: '@dile/ui'
element: '&lt;dile-slide-menu&gt;'
status: stable
summary: Menu component with smooth slide animation for show/hide. Includes open, close, toggle methods with customizable label.
tags: menu
---

# dile-slide-menu

This component is designed to show or hide a menu, or any other type of content, with a smooth slide-down and slide-up animation.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/slide-menu/slide-menu.js';
```

Use the component.

```html
<dile-slide-menu label="Options">
  <ul>
    <li><a href="opt1">Option 1</a></li>
    <li><a href="opt2">Option 2</a></li>
    <li><a href="opt3">Option 3</a></li>
  </ul>
</dile-slide-menu>
```

## Properties

- **label**: Menu label. Default: `"Menu"`.
- **openedLabel** (attribute `opened-label`): Optional label that replaces `label` while the menu is opened, e.g. "Hide menu". Without it, `label` is always shown.
- **opened**: Boolean state of the menú (opened / closed).
- **icon**: Icon of the control: a `"family.name"` string of [dile-iconlib](/icons/dile-iconlib/) (e.g. `icon="material.close"`; import its module, e.g. `@dile/iconlib/material-icons/close.js`), or a Lit template set as a property (`.icon=${closeIcon}`, e.g. an icon of `@dile/icons`). Default: `"material.arrow-drop-down"`.

## Methods

- **open()**: open the element
- **close()**: close the element
- **toggle()**: toggle the element

### CSS custom properties

You can customize the component styles using this CSS custom properties.

Custom property | Description | Default
----------------|-------------|---------
--dile-slide-menu-font-size | Font size for the open or close labels | 1em
--dile-slide-menu-color | Label text color | --dile-on-background-color or #303030
--dile-slide-menu-font-weight | Label font weight | bold
--dile-slide-menu-text-decoration | Label text decoration | none
--dile-slide-menu-control-margin | Margin to the controler label | 0 0 0.25rem 0
--dile-slide-menu-closed-transform | Transformation to the icon on closed state | rotate(-90deg)
--dile-slide-menu-opened-transform | Transformation to the icon on opened state | rotate(0deg)
--dile-slide-menu-icon-margin | Icon Margin | 0 0.25rem 0 0
--dile-slide-menu-icon-color | Icon color | --dile-primary-color or #303030
--dile-primary-color | Icon color fallback and focus outline color | #303030
--dile-on-background-color | Label text color fallback | #303030

## Form validation

When a form with the [DileForm mixin](/mixins/dile-form-mixin/#fields-inside-collapsed-containers) shows an error in a field inside a closed menu, or moves the focus to it, the menu opens itself (it listens to the `dile-reveal` event). Its content is `inert` while it is closed, so without opening it the field can't be focused.

## Accessibility

This component is built with accessibility (WCAG 2.1 AA) as a core requirement:

- **Keyboard Navigation**: Fully operable with keyboard. Use Tab to focus the control, then Enter or Space to toggle. When the menu is closed, focus cannot enter the content (inert state).
- **Screen Reader Support**: 
  - The control announces itself as a button with clear name and state
  - `aria-expanded` attribute dynamically updates to communicate open/closed state
  - `aria-controls` associates the control with the content it manages
  - Decorative icon is hidden from assistive tech with `aria-hidden="true"`
  - Content is hidden from screen readers when the menu is closed
- **Visual Focus Indicator**: A clear 2px outline appears around the control when navigated with keyboard
- **Motion Preferences**: Respects `prefers-reduced-motion` system setting; animations are disabled for users who prefer reduced motion
- **Content Management**: When closed, the menu content becomes `inert`, preventing tab navigation and interaction inside

No polyfills required for modern browsers (Chrome 102+, Firefox 112+, Safari 15.1+).

## dile-slide-menu demos

### Regular demo

```html:preview
<style>
  ul.menulist {
    margin: 0 0.5rem;
    font-size: 0.9rem;
  }
  dile-slide-menu {
    --dile-slide-menu-icon-color: var(--dile-secondary-color, #999);
  }
</style>
<dile-slide-menu>
  <ul class="menulist">
    <li><a href="#">Option 1</a></li>
    <li><a href="#">Option 2</a></li>
    <li><a href="#">Option 3</a></li>
  </ul>
</dile-slide-menu>
```

### Opened initial state

```html:preview
<style>
  p.nomargin {
    margin: 0;
  }
</style>
<dile-slide-menu opened>
  <p class="nomargin">
  Lorem ipsum dolor, sit amet consectetur adipisicing elit. Eaque, accusantium, nulla vel neque labore odio beatae perferendis modi possimus temporibus necessitatibus, exercitationem ea veritatis asperiores animi soluta officiis illum magnam.
  </p>
</dile-slide-menu>
```

### Different label when opened

```html:preview
<dile-slide-menu label="Open menu" opened-label="Hide menu">
  <ul class="menulist">
    <li><a href="#">Option 1</a></li>
    <li><a href="#">Option 2</a></li>
    <li><a href="#">Option 3</a></li>
  </ul>
</dile-slide-menu>
```

### Styled menu

```html:preview
<style>
  .styled {
    --dile-on-primary-color: purple;
    --dile-slide-menu-font-size: 0.875rem;
    --dile-slide-menu-font-weight: 300;
  }
  .styled p {
    font-size: 0.875rem;
    padding: 1rem 1.5rem;
    border-radius: 1rem;
    background-color: blueviolet;
    color: #fff;
    width: 360px;
  }
</style>
<dile-slide-menu class="styled">
  <p>
  Lorem ipsum dolor, sit amet consectetur adipisicing elit. Eaque, accusantium, nulla vel neque labore odio beatae perferendis modi possimus temporibus necessitatibus, exercitationem ea veritatis asperiores animi soluta officiis illum magnam.
  </p>
</dile-slide-menu>
```

### Change icon

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';
import { addIcon } from "@dile/icons/index.js";

class MyComponent extends LitElement {
  static get styles() {
    return css`
      :host {
        --dile-slide-menu-icon-color: #f45;
      }
      
      ul {
        margin: 0;
        padding: 0;
      }
      li {
        padding: 0;
        margin: 0 0 0.5rem 0.5rem;
        list-style: none;
      }
      a {
        color: #69c;
      }
    `
  }

  render() {
    return html`
      <dile-slide-menu .icon=${addIcon}>
        <ul>
          <li><a href="#">Option 1</a></li>
          <li><a href="#">Option 2</a></li>
          <li><a href="#">Option 3</a></li>
        </ul>
      </dile-slide-menu>
    `
  }

}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```

