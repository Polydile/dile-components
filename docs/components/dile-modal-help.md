---
title: Modal Help
package: '@dile/ui'
element: '&lt;dile-modal-help&gt;'
status: stable
summary: Help dialog component based on dile-modal with pre-built interface. Quick way to provide help messages triggered by button or icon.
tags: feedback
---

# dile-modal-help

This component implements a modal dialog box based on dile-modal but with a pre-built interface for opening it.

It is designed to provide a quick way to offer help messages to users, which open when a button is pressed. The button can have text or be a simple help icon.

Like all dile-components, it can be customized by changing the colors and other styles.

## Install

```bash
npm install @dile/ui @dile/iconlib
```

## Usage

### Import the component

```javascript
import '@dile/ui/components/modal/modal-help.js';
```

## Use the component

To use the component, we can customize the text label or the icon. Additionally, we will introduce the help content to be displayed in the dialog box via a slot.

```html
<dile-modal-help heading="Some information">
  <p>Lorem ipsum dolor sit amet...</p>
  <p>Pariatur vero impedit!</p>
</dile-modal-help>
```

## Properties

- **label**: Button text. With `onlyIcon` it is not shown, but it is the accessible name of the icon button.
- **icon**: Icon of the button: a `"family.name"` string of [dile-iconlib](/icons/dile-iconlib/) (e.g. `icon="material.close"`; import its module, e.g. `@dile/iconlib/material-icons/close.js`), or a Lit template set as a property (`.icon=${closeIcon}`, e.g. an icon of `@dile/icons`). Default: `"material.help"`.
- **heading**: Modal box heading. Up to version 3 it was `title`: renamed because `title` is also the native attribute of the tooltip.
- **onlyIcon**: Boolean. If true the open interface only shows an icon. It is a button that works with the keyboard; set `label` to tell screen readers what the help is about.

## Methods

- **open**: Use it to open the modal box
- **close**: Use it to close the modal box

## Events

This component is implemented using dile-modal, so the events are the same as those found in that component.

## Style customization

The custom properties you can use are the same as those in dile-modal. Additionally, the buttons and icons are customized with the custom properties of their respective components. There are also new CSS variables available for further customization.

Custom property | Description | Default
----------------|-------------|---------
--dile-modal-help-width | Dialog width | 95vw, 85vw from 380px and 65vw from 580px of viewport width
--dile-primary-color | Icon background | #2962FF
--dile-primary-dark-color | Title text color | #303030
--dile-primary-color | Title border bottom | #2962FF
--dile-modal-help-icon-color | Icon color | #fff
--dile-on-primary-color | Text color of the component | #303030

## dile-modal-help demos

### Default modal help box

```html:preview
<script type="module">
import '@dile/ui/components/modal/modal-help.js';
</script>
<dile-modal-help label="Some information" heading="Information modal help">
  <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Minima aut ipsa laborum deserunt, fuga culpa hic quod, dolor nostrum consectetur laudantium dignissimos accusantium et repellendus illum quis aliquam earum ab!</p>
  <p>Pariatur vero impedit repudiandae labore mod!</p>
</dile-modal-help>
```

### Modal help only with icon

```html:preview
<style>
  dile-modal-help.onlyicon {
    --dile-primary-color: var(--dile-secondary-color);
  }
</style>
<dile-modal-help class="onlyicon" onlyIcon>
  <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Minima aut ipsa laborum deserunt, fuga culpa hic quod, dolor nostrum consectetur laudantium dignissimos accusantium et repellendus illum quis aliquam earum ab!</p>
  <p>Pariatur vero impedit repudiandae labore mod!</p>
</dile-modal-help>
```
### Control outside

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class MyComponent extends LitElement {
  render() {
    return html`
      <dile-modal-help label="Openable" id="openable">
      <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Minima aut ipsa laborum deserunt, fuga culpa hic quod, dolor nostrum consectetur laudantium dignissimos accusantium et repellendus illum quis aliquam earum ab!</p>
      <p>Pariatur vero impedit repudiandae labore mod!</p>
    </dile-modal-help>

    <button id="openablebutton" @click="${this.openAndClose}">Open only for 5 seconds</button>
    `
  }
  openAndClose() {
    const openable = this.shadowRoot.getElementById('openable');
    openable.open();
    setTimeout( () => openable.close(), 5000);
  }
}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```
