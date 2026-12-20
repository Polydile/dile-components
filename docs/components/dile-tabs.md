---
title: Tabs
package: '@dile/ui'
element: '&lt;dile-tabs&gt;'
status: stable
summary: Tab navigation component with optional icons and index or attribute-based selection. Supports URL hash linking and integration with page components.
tags: menu
---

# dile-tabs

Web Component to create easily a generic tabs interface.

In this package there are two components, to implement a singular tab item and a complete group of tabs. You could use this component with more complex component to create a navigation between several options. 

It is possible, for example, to use dile-tabs with a [dile-pages](/components), to change the view of the component when one tab is selected.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/tabs/tabs.js';
```

Use the component

```html
<dile-tabs selected="2">
  <dile-tab>One</dile-tab>
  <dile-tab>Two</dile-tab>
  <dile-tab>Three</dile-tab>
  <dile-tab>Four</dile-tab>
</dile-tabs>
```

## Properties

- **selected**: This property sets the currently selected tab of the interface. By default the selected value need to be an integer, specifying th index of the selected tab (starting at 0 for the first tab, 1 for the second...).
- **attrForSelected**: This property tells the ```<dile-tabs>``` component which attribute need to match the ```selected``` property to set the active tab. By default ```atrrForSelected``` is ```undefined```. In that case the ```selected``` property should be an integer and match to the index of the tab. If you set ```atrrForSelected``` with a value, then the ```selected``` property will be matched with the value of the attribute named in ```attrForSelected```.
- **selectorId** (optional): A property to link this component to a dile-pages component and change automaticaly the page when this component updates. The dile-pages component also needs to have a selectorId attribute with the same value. When a form shows an error in a field inside a hidden page, `dile-pages` selects that page and its tab (see [fields inside collapsed containers](/mixins/dile-form-mixin/#fields-inside-collapsed-containers)).
- **hashSelection**: Boolean property. Connects the tabs component with the URL hash. When the component detects changes in the URL hash, it automatically changes its selected tab. Additionally, when a tab is selected, the component updates the URL hash.
- **collapseLabels**: Boolean property, `false` by default. Exposed via `collapse-labels`. Shows only the icons of the tabs while their labels don't fit in one row. See [only icons without enough room](#only-icons-without-enough-room).

### dile-tab properties

- **href**: Optional. When set, the tab renders a native link (`<a>`) pointing to this URL, so clicking it performs a classic browser navigation. A click with a modifier key (Ctrl, Cmd, Shift or Alt), like the one that opens the link in a new browser tab, doesn't select the tab. The tab keeps exactly the same look as any other tab.
- **icon**: Optional. Icon shown before the label: a `"family.name"` string of [dile-iconlib](/icons/dile-iconlib/) (e.g. `"lucide.clock"`, importing its module), or a Lit template set as a property (`.icon=${clockIcon}`). See [tabs with icons](#tabs-with-icons).
- **iconOnly**: Boolean, `false` by default. Exposed via `icon-only`. Shows only the icon of the tab; it is ignored without an `icon`. `dile-tabs` manages it when it has `collapse-labels`.
- **target**: Optional. The `target` attribute for the link (e.g. `_blank`). Only used when `href` is set.
- **tabbable**: Boolean, `true` by default. If the tab is in the tab sequence of the page. `dile-tabs` manages it, keeping it `true` on only one of its tabs.
- **controls**: Optional. The id of the panel controlled by the tab, used to link them for assistive technologies (`aria-controls`). The panel must be in the same DOM scope as the tab.
- **controlsElement**: Optional, property only. The panel element controlled by the tab. Takes precedence over `controls`. `dile-pages` sets it automatically in `tabpanels` mode.

## More complex example

The next example show how to use the attrForSelected property.

```html
<dile-tabs selected="posts" attrForSelected="name">
  <dile-tab name="users">Users</dile-tab>
  <dile-tab name="posts">Posts</dile-tab>
  <dile-tab name="articles">Articles</dile-tab>
  <dile-tab name="faq">FAQ</dile-tab>
  <dile-tab name="contact">Contact</dile-tab>
</dile-tabs>
```

## Tabs with icons

Set the `icon` attribute on each `dile-tab`, in the `"family.name"` format of [dile-iconlib](/icons/dile-iconlib/), and import the modules of the icons.

```javascript
import '@dile/ui/components/tabs/tabs.js';
import '@dile/iconlib/lucide-icons/clock.js';
import '@dile/iconlib/lucide-icons/building.js';
```

```html
<dile-tabs selected="0">
  <dile-tab icon="lucide.clock">My time</dile-tab>
  <dile-tab icon="lucide.building">Management</dile-tab>
</dile-tabs>
```

The icon has the color of the text of the tab, also when it is selected, unless you set its own color with the CSS custom properties. It is hidden from screen readers, so always write a label.

## Only icons without enough room

By default the labels are always shown. Add the `collapse-labels` attribute to show only the icons while the labels don't fit in one row:

```html
<dile-tabs selected="0" collapse-labels>
  <dile-tab icon="lucide.clock">My time</dile-tab>
  <dile-tab icon="lucide.building">Management</dile-tab>
</dile-tabs>
```

There is no breakpoint to set: the tabs measure the room they have in their container, and the labels come back as soon as they fit. They measure again when the container is resized or when the tabs or their labels change.

- All the tabs collapse at the same time, except the ones without an `icon`, which keep their label.
- The container has to limit the width of the tabs. In one with `width: max-content`, they always have room.
- The hidden labels are still read by screen readers, and are shown as a tooltip on hover.

The collapsed tabs have the `icon-only` attribute, so you can give them other styles:

```css
dile-tab[icon-only] {
  --dile-tab-padding: 8px;
  --dile-tab-icon-size: 1.5em;
}
```

To decide yourself when the labels are hidden, don't use `collapse-labels` and set `icon-only` on each `dile-tab`.

## Tabs as links

Set the `href` attribute on each `dile-tab` to use the tabs as a navigation menu with regular links. Set `selected` on `dile-tabs` to mark the tab of the current page.

```html
<dile-tabs attrForSelected="name" selected="posts">
  <dile-tab name="users" href="/users">Users</dile-tab>
  <dile-tab name="posts" href="/posts">Posts</dile-tab>
  <dile-tab name="docs" href="https://example.com/docs" target="_blank">Docs</dile-tab>
</dile-tabs>
```

## Events

### dile-selected-changed:

When ```selected``` property changes by a user interaction inside the ```<dile-tabs>``` component, it dispatch the ```dile-selected-changed``` custom event. You will recive the new selected value in the selected attribute in the ```detail``` event object property.

The detail object has this properties:

```javascript
{
  selected: "tab_name"
  selectorId: "selector_id"
}
```

- The ```selected``` attribute is the tab name. Usually you will use this value. It can be the tab index or the value defined by the attribute with the ```attrForSelected``` name.
- The ```selectorId``` attribute is the value of the ```selectorId``` component property.

## Methods

### changeSelectedTo(elem)

This method allows you to programmatically change the selected tab. It updates the ```selected``` property and dispatches the ```dile-selected-changed``` event.

**Parameters:**
- `elem` (String or Number): The new selected value. This can be either a tab index (when `attrForSelected` is not defined) or the attribute value (when `attrForSelected` is defined).

**Example:**

```javascript
const tabsComponent = document.querySelector('dile-tabs');
// Change to second tab (index 1)
tabsComponent.changeSelectedTo(1);

// Or if using attrForSelected
tabsComponent.changeSelectedTo('posts');
```

## CSS custom properties

You can customize the tabs using the CSS custom properties bellow.

Custom property | Description | Default
----------------|-------------|---------
--dile-tab-text-color | The tab text color | var(--dile-on-primary-color) fallback to #666
--dile-tab-background-color | The tab background color | var(--dile-primary-color) fallback to #eee
--dile-tab-selected-text-color | The selected tab text color | var(--dile-on-primary-dark-color) fallback to #000
--dile-tab-selected-background-color | The selected tab background color | var(--dile-primary-dark-color) fallback to #888
--dile-tab-padding | Content padding of the tab | 8px 12px 6px 12px
--dile-tab-selected-line-height | Defines selected tab line height | 5px
--dile-tab-selected-line-color | Defines selected tab line color | var(--dile-secondary-color) fallback to #333
--dile-tab-border-radius | Tab top-left & top-right border radius | 4px
--dile-tab-bottom-border-radius | Tab bottom-left & bottom-right border radius. Use it with `--dile-tab-selected-line-height: 0` | 0
--dile-tab-margin | Margin of each tab, which separates it from the others | 0 3px
--dile-tab-border | Unselected tab border | none
--dile-tab-selected-border | Selected tab border | none
--dile-tab-selected-box-shadow | Selected tab box shadow | none
--dile-tab-font-weight | Tab font weight | normal
--dile-tab-selected-font-weight | Selected tab font weight | var(--dile-tab-font-weight) fallback to normal
--dile-tab-font-size | Tab font size | 1rem
--dile-tab-text-transform | Tab text transform | uppercase
--dile-tab-icon-size | Icon size, relative to the tab font size by default | 1.25em
--dile-tab-icon-gap | Space between the icon and the label | 0.5em
--dile-tab-icon-color | Icon color | var(--dile-tab-text-color), then var(--dile-on-primary-color) fallback to #666
--dile-tab-selected-icon-color | Icon color of the selected tab | var(--dile-tab-selected-text-color), then var(--dile-on-primary-dark-color) fallback to #000
--dile-tab-focus-ring-width | Width of the keyboard focus ring | 2px
--dile-tab-focus-ring-color | Color of the keyboard focus ring | currentColor
--dile-tab-focus-ring-offset | Offset of the keyboard focus ring. Negative values draw it inside the tab | -2px

## Accessibility

The component follows the [WAI-ARIA tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) with manual activation: `dile-tabs` has the `tablist` role, each tab the `tab` role and the selected one `aria-selected="true"`. The arrows only move the focus, so `dile-selected-changed` isn't dispatched and links aren't followed until the user activates the tab.

Key | Action
----|-------
Tab | Moves the focus to the selected tab (or to the first one if there is no selection). The tabs are only one stop in the tab sequence, and the next Tab leaves them
Arrow Right / Arrow Left | Moves to the next / previous tab, wrapping at the ends. They are swapped in right to left pages
Home / End | Moves to the first / last tab
Enter / Space | Selects the focused tab and, if it has a `href`, follows the link

Give the group a name with `aria-label`:

```html
<dile-tabs aria-label="Account sections" selected="0">
  <dile-tab>Profile</dile-tab>
  <dile-tab>Billing</dile-tab>
</dile-tabs>
```

### Linking tabs and panels

The element with the `tab` role is inside the shadow DOM of `dile-tab`, so a regular `aria-controls="id"` can't reach the panel. Use the `controls` attribute (or the `controlsElement` property) instead: the tab links its panel with ARIA element reflection, in the browsers that support it.

When the panels are a `dile-pages` linked by `selectorId`, add its `tabpanels` attribute and the link is done for you: each page gets `role="tabpanel"` and `aria-labelledby` pointing to its tab, and each tab controls its page.

```html
<dile-tabs aria-label="Account sections" selectorId="account" selected="0">
  <dile-tab>Profile</dile-tab>
  <dile-tab>Billing</dile-tab>
</dile-tabs>
<dile-pages tabpanels selectorId="account" selected="0">
  <section>Profile content</section>
  <section>Billing content</section>
</dile-pages>
```

## dile-tabs demo

### Simple Example 

In this example we are using the selected element index. Try it with the keyboard: move with the arrows, Home and End, and select with Enter or Space.

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class MyComponent extends LitElement {

  render() {
    return html`
      <dile-tabs id="select1">
        <dile-tab>One</dile-tab>
        <dile-tab>Two</dile-tab>
        <dile-tab>Three</dile-tab>
        <dile-tab>Four</dile-tab>
      </dile-tabs>
      <p id="msg1"></p>
    `
  }
  firstUpdated() {
    this.shadowRoot.getElementById('select1').addEventListener('dile-selected-changed', (e) => {
      let textElement = this.shadowRoot.getElementById('msg1');
      textElement.innerText = "The value selected is: " + e.detail.selected;
    });
  }
}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```

### Selection by name Example 

In this example we are using the selected ```name``` attribute in the dile-tab.

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class SecondComponent extends LitElement {

  static get styles() {
    return css`
      :host {
        --dile-tab-text-color: #ccc;
        --dile-tab-background-color: transparent;
        --dile-tab-selected-text-color: #396;
        --dile-tab-selected-background-color: transparent;
        --dile-tab-selected-line-color: #396;
      }
    `
  }

  render() {
    return html`
      <dile-tabs id="select2" attrForSelected="name" selected="users">
        <dile-tab name="users">Users</dile-tab>
        <dile-tab name="posts">Posts</dile-tab>
        <dile-tab name="articles">Articles</dile-tab>
      </dile-tabs>
      <p id="msg1">The value selected is: users</p>
    `
  }
  firstUpdated() {
    this.shadowRoot.getElementById('select2').addEventListener('dile-selected-changed', (e) => {
      let textElement = this.shadowRoot.getElementById('msg1');
      textElement.innerText = "The value selected is: " + e.detail.selected;
    });
  }
}
customElements.define('second-component', SecondComponent);
</script>
<second-component></second-component>
```

### dile-tabs with dile-pages demo

Using dile-tabs in association with a dile-pages element.

```html:preview
<style>
main.selectionlayout {
  display: flex; 
  flex-direction: column;
  row-gap: 1.8rem;
  --dile-tab-selected-background-color: #333;
  --dile-tab-background-color: #ddd;
  --dile-tab-border-radius: 0;
  --dile-tab-selected-line-color: orange;
  --dile-tab-selected-line-height: 3px;
  --dile-tab-selected-text-color: orange;
  --dile-tab-text-transform: none;
}
main.selectionlayout dile-tabs {
  margin-top: 0.4rem;
  width: 150px
}
main.selectionlayout dile-pages div {
  margin: 0;
  padding: 0;
}
main.selectionlayout dile-pages h2 {
  margin-top: 0;
}
</style>
<main class="selectionlayout">
  <dile-tabs id="select2" attrForSelected="name" selectorId="selector" selected="home">
    <dile-tab name="home">Home</dile-tab>
    <dile-tab name="about">About</dile-tab>
    <dile-tab name="contact">Contact</dile-tab>
  </dile-tabs>
  <dile-pages tabpanels attrForSelected="name" selectorId="selector" selected="home">
    <div name="home">
      <h2>Homepage</h2>
      <p>I am the home page content...</p>
    </div>
    <div name="about">
      <h2>About</h2>
      <p>I am the about page content...</p>
    </div>
    <div name="contact">
      <h2>Contact</h2>
      <p>I am the contact page content...</p>
    </div>
  </dile-pages>
</main>
```

### Tabs as links

Each tab navigates to its `href` like a regular link, keeping the tab styles.

```html:preview
<dile-tabs attrForSelected="name" selected="tabs">
  <dile-tab name="tabs" href="#tabs-as-links">Tabs</dile-tab>
  <dile-tab name="lit" href="https://lit.dev" target="_blank">Lit</dile-tab>
  <dile-tab name="mdn" href="https://developer.mozilla.org" target="_blank">MDN</dile-tab>
</dile-tabs>
```

### Tabs with icons demo

```html:preview
<script type="module">
import '@dile/iconlib/lucide-icons/clock.js';
import '@dile/iconlib/lucide-icons/building.js';
</script>
<dile-tabs selected="0">
  <dile-tab icon="lucide.clock">My time</dile-tab>
  <dile-tab icon="lucide.building">Management</dile-tab>
</dile-tabs>
```

### Segmented control style

With rounded bottom corners, no selection line and a transparent background, the tabs look like a segmented control. The grey box is only a container of the page with a background.

```html:preview
<style>
.segmented {
  display: inline-block;
  padding: 4px;
  border: 1px solid #e0e2ea;
  border-radius: 12px;
  background-color: #f1f2f7;
  --dile-tab-text-color: #4b5563;
  --dile-tab-background-color: transparent;
  --dile-tab-selected-text-color: #14401f;
  --dile-tab-selected-background-color: #fff;
  --dile-tab-selected-line-height: 0;
  --dile-tab-border-radius: 8px;
  --dile-tab-bottom-border-radius: 8px;
  --dile-tab-margin: 0;
  --dile-tab-padding: 8px 14px;
  --dile-tab-font-size: 0.9rem;
  --dile-tab-font-weight: 500;
  --dile-tab-selected-font-weight: 700;
  --dile-tab-text-transform: none;
}
html.dark-theme .segmented {
  border-color: #555;
  background-color: #222;
  --dile-tab-text-color: #ccc;
  --dile-tab-selected-text-color: #fff;
  --dile-tab-selected-background-color: #444;
}
</style>
<div class="segmented">
  <dile-tabs selected="0" aria-label="Sections">
    <dile-tab icon="lucide.clock">My time</dile-tab>
    <dile-tab icon="lucide.building">Management</dile-tab>
  </dile-tabs>
</div>
```

### Only icons without enough room demo

Drag the corner of the dashed box to resize it.

```html:preview
<style>
.resizable {
  width: 400px;
  max-width: 100%;
  box-sizing: border-box;
  padding: 10px;
  border: 1px dashed #999;
  overflow: hidden;
  resize: horizontal;
}
</style>
<div class="resizable">
  <dile-tabs selected="0" collapse-labels aria-label="Collapsible sections">
    <dile-tab icon="lucide.clock">My time</dile-tab>
    <dile-tab icon="lucide.building">Management</dile-tab>
  </dile-tabs>
</div>
```
