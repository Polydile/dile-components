---
title: Icon
package: '@dile/ui'
element: '&lt;dile-icon&gt;'
status: stable
summary: Icon container used by many components. Accepts a dile-iconlib family.name string, or any Lit template, raw SVG or image.
tags: icons
---

# dile-icon

`dile-icon` is the original, **legacy** icon component of dile-components: a lightweight container that renders whatever icon you hand it through its `icon` property.

> **Legacy component — still relevant, but no longer the default choice.**
>
> What makes `dile-icon` different from the other icon components is that it doesn't tie you to any icon set: the `icon` property accepts any Lit template, raw SVG or `<img>`, so you can drop in your own artwork. The trade-off is that the ready-made catalog it draws from — the [`@dile/icons`](/icons/material-icons-legacy/) package — is a small, curated selection of Material icons, not a full library.
>
> It stays important because a large part of the dile-components design system depends on it internally: many UI components (buttons, chips, menus, feedback, CRUD, …) use `dile-icon` to paint their icons, so it isn't going away.
>
> For new application code, prefer the modern icon components: [`dile-iconlib`](/icons/dile-iconlib/) and [`dile-icon-badge`](/icons/dile-icon-badge/). They port the most popular open-source icon libraries — [Lucide](/icons/lucide-icons/), [Material Icons](/icons/material-icons/), [Font Awesome](/icons/fontawesome-icons/), [Phosphor](/icons/phosphor-icons/), [Tabler](/icons/tabler-icons/) and [Remix Icon](/icons/remixicon-icons/) — to Web Components, with thousands of tree-shakeable icons and a shared theming API. See the [icons overview](/icons/) for the full picture.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/icon/icon.js';
```

The `icon` property accepts two kinds of values:

- A `"family.name"` string of [dile-iconlib](/icons/dile-iconlib/), which works in plain HTML. Import the module of the icon: when it is missing, the console names the module to import.

```html
<script type="module">
  import '@dile/iconlib/material-icons/apps.js';
</script>
<dile-icon icon="material.apps"></dile-icon>
```

- A Lit template, set as a property, for example an icon of `@dile/icons`:

```html
<dile-icon .icon="${appsIcon}"></dile-icon>
```

Usualy the provided icon will be a lit-html template.

```javascript
const appsIcon = html`<svg class="dile-icon" xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 0 24 24" width="24px" fill="#000000"><path d="M0 0h24v24H0z" fill="none"/><path d="M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z"/></svg>`;
```

There are some icons in the [@dile/icons package](/icons/material-icons-legacy/). So, you can use them easily in your components.

```javascript
import { closeIcon } from '@dile/icons';

// Late, in render method
html`<dile-icon .icon="${closeIcon}"></dile-icon>`
```
Also is possible to use any image or SVG you have.

```javascript
html`<dile-icon .icon=${html`<img src="./images/loto.png">`}></dile-icon>`
```

### Properties

- **icon**: The icon: a `"family.name"` string of [dile-iconlib](/icons/dile-iconlib/) (e.g. `icon="material.close"`; import its module, e.g. `@dile/iconlib/material-icons/close.js`), or a Lit template set as a property (`.icon=${closeIcon}`, e.g. an icon of `@dile/icons`).

### Styling attributes

- **rounded**: Create a icon background rounded. It is only a styling attribute, not a property.

### CSS Custom Properties

You can customize it using CSS Custom Properties.

Custom property | Description | Default
----------------|-------------|---------
--dile-icon-size | Icon size | 24px
--dile-icon-color | Icon color | #888
--dile-icon-rounded-background-color | Background color when rounded | #eee
--dile-icon-rounded-padding | Padding around the icon when rounded | 0.5rem

## dile-icon demos

### Icons demo

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';
import { appsIcon, descriptionIcon, starIcon } from "@dile/icons/index.js";

class MyComponent extends LitElement {
  static get styles() {
    return css`
      :host {
        display: flex;
        align-items: center;
      }
    `
  }

  render() {
    return html`
      <dile-icon class="apps" .icon=${appsIcon}></dile-icon>
      <dile-icon class="description" .icon=${descriptionIcon}></dile-icon>
      <dile-icon class="star" .icon=${starIcon}></dile-icon>
    `
  }
}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```

### Styled icons

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';
import { homeIcon, helpIcon, receiptIcon } from "@dile/icons/index.js";

class OtherComponent extends LitElement {
  static get styles() {
    return css`
      :host {
        display: flex;
        align-items: center;
        column-gap: 0.5rem;
      }
      .styled {
        --dile-icon-color: red;
        --dile-icon-size: 32px;
      }
      .styled2 {
        --dile-icon-color: #990099;
        --dile-icon-size: 18px;
      }
      .styled3 {
        --dile-icon-color: blue;
        --dile-icon-size: 40px;
      }
    `
  }

  render() {
    return html`
      <dile-icon id="icon1" .icon=${homeIcon} class="styled">Polydile</dile-icon>
      <dile-icon id="icon2" .icon=${helpIcon} class="styled2">Polydile</dile-icon>
      <dile-icon id="icon3" .icon=${receiptIcon} class="styled3">Polydile</dile-icon>
    `
  }

}
customElements.define('other-component', OtherComponent);
</script>
<other-component></other-component>
```

### Using an image as icon

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class OtherComponentIcon extends LitElement {
  static get styles() {
    return css`
      :host {
        display: flex;
        align-items: center;
        column-gap: 0.5rem;
      }
      .styled {
        --dile-icon-color: red;
        --dile-icon-size: 32px;
      }
      .styled2 {
        --dile-icon-color: #990099;
        --dile-icon-size: 18px;
      }
      .styled3 {
        --dile-icon-color: blue;
        --dile-icon-size: 40px;
      }
    `
  }

  render() {
    return html`
       <dile-icon .icon=${html`<img src="/images/loto.png">`}></dile-icon>
    `
  }

}
customElements.define('other-component-icon', OtherComponentIcon);
</script>
<other-component-icon></other-component-icon>
```
