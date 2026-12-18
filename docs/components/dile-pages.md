---
title: Pages
package: '@dile/ui'
element: '&lt;dile-pages&gt;'
status: stable
summary: Page switching component displaying selected child element. Supports index or attribute-based selection with animation transitions.
tags: utils
---

# dile-pages

This component can be used to display some content or other based on it's property values.

> The original idea comes from the Polymer catalog. If you known themm the short explanation would be "Simple iron-pages adaptation for Lit".

This custom element is used to show one of several "pages". The pages are the direct children elements of the component. In brief, this component only shows one of it's children elements, and is able to interchange the active children with a simple animation.

Note: **Be careful if you are using this component to display the main views of a big application**, because it **is not developed with lazy load in mind**. If you want to use lazy load for the diferent pages, it would be better to look for another solution.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/pages/pages.js';
```

Use the component.

```html
<dile-pages selected="1">
  <div> View 1</div>
  <div> View 2</div>
</dile-pages>
```

## Properties

You can use this properties to configure the current active page:

- **selected**: A string to select the active page.
- **attrForSelected** (optional): A string with the attribute name in the page elements to match with "selected" property.
- **selectorId** (optional): A property to link this component to a selector interface like [dile-tabs](/components/dile-tabs/) or [dile-selector](/components/dile-selector/).   The linked selector component also needs to have a selectorId attribute with the same value.
- **showDisplay** (optional): A display value to set to the element that is shown. Default is 'block';
- **tabpanels** (optional): Boolean, `false` by default. Tabs mode: every page gets `role="tabpanel"` (and a generated `id` if it has none). If there is a [dile-tabs](/components/dile-tabs/) with the same `selectorId` in the same DOM scope, each page gets `aria-labelledby` pointing to its `dile-tab`, and each tab is linked to its page as `aria-controls`. Pages and tabs are matched by `attrForSelected` value, or by index.

> If you don't provide a value to attrForSelected property, "selected" will be matched to the index of the children element (selected=0 corresponds to the first page, selected=1 to the second... )

## Example

In the example bellow the active page will be the third: the div with the attribute ```name="page3"```.

```html
<dile-pages selected="page3" attrforselected="name">
  <div name="page1">
    <h2>Page 1</h2>
    <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Unde excepturi atque, et quaerat vero saepe maiores, maxime dolore officiis earum cumque temporibus tenetur, possimus deserunt magni itaque! Reiciendis, assumenda quo?</p>
  </div>
  <div name="page2">
    <h2>Page 2</h2>
    <ul>
      <li>item 1</li>
      <li>item 2</li>
      <li>item 3</li>
    </ul>
    <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Unde excepturi atque, et quaerat vero saepe maiores, maxime dolore officiis earum cumque temporibus tenetur, possimus deserunt magni itaque! Reiciendis, assumenda quo?</p>
  </div>
  <div name="page3">
    <h2>Page three</h2>
    <p>Just another page</p>
  </div>
</dile-pages>
```

The next example will show the third children, the div element with the H2 heading "Page three". 

```html
<dile-pages selected="2">
  <span>
    <h2>Page 1</h2>
  </span>
  <article>
    <h2>Page 2</h2>
  </article>
  <div>
    <h2>Page three</h2>
  </div>
</dile-pages>
```

Note in the previous code that you can use any tag as page.

## Adding or removing pages

Pages can be added, removed or moved at any time. The new ones are hidden unless they match `selected`, and in `tabpanels` mode they are linked to their tabs.

If the pages change, use `attrForSelected`. Without it `selected` is an index, so inserting or removing a page before the current one changes the page that is shown.

## Methods

- **linkTabs()**: Applies again the tabs mode semantics (or removes them if `tabpanels` is `false`). It runs automatically on start up and when `tabpanels`, `attrForSelected` or `selectorId` change, and when pages are added or removed, so call it only if you add or remove tabs later.
- **initializeExternalPages(htmlElements)**: Replaces the pages with the given HTML string, and shows the selected one.

## Form validation

When a form with the [DileForm mixin](/mixins/dile-form-mixin/#fields-inside-collapsed-containers) shows an error in a field inside a hidden page, or moves the focus to it, `dile-pages` selects that page (it listens to the `dile-reveal` event). When the pages are linked to a `dile-tabs` with `selectorId`, the tab is selected too and `dile-selected-changed` is dispatched. With errors in several pages, only the page of the first errored field is selected.

## Accessibility

When the pages are the panels of a `dile-tabs`, set the `tabpanels` attribute to follow the [WAI-ARIA tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/):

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

## dile-pages demos

### Select pages with regular buttons

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class MyComponent extends LitElement {
  
  render() {
    return html`
      <p>
        <button id="showpage1">Show page 1</button>
        <button id="showpage2">Show page 2</button>
        <button id="showpage3">Show page 3</button>
      </p>
      <dile-pages selected="page1" attrforselected="name">
        <div name="page1">
          <h2>Page 1</h2>
          <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Unde excepturi atque, et quaerat vero saepe maiores, maxime dolore officiis earum cumque temporibus tenetur, possimus deserunt magni itaque! Reiciendis, assumenda quo?</p>
        </div>
        <div name="page2">
          <h2>Page 2</h2>
          <ul>
            <li>item 1</li>
            <li>item 2</li>
            <li>item 3</li>
          </ul>
          <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Unde excepturi atque, et quaerat vero saepe maiores, maxime dolore officiis earum cumque temporibus tenetur, possimus deserunt magni itaque! Reiciendis, assumenda quo?</p>
        </div>
        <div name="page3">
          <h2>Page three</h2>
          <p>Just another page</p>
        </div>
      </dile-pages>
    `
  }
  firstUpdated() {
    this.shadowRoot.getElementById('showpage1').addEventListener('click', () => {
      this.shadowRoot.querySelector('dile-pages').selected="page1";
    });
    this.shadowRoot.getElementById('showpage2').addEventListener('click', () => {
      this.shadowRoot.querySelector('dile-pages').selected="page2";
    });
    this.shadowRoot.getElementById('showpage3').addEventListener('click', () => {
      this.shadowRoot.querySelector('dile-pages').selected="page3";
    });
  }
}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```

### Select pages with tabs

```html:preview
<dile-tabs selectorId="selector1" selected="0">
  <dile-tab>One</dile-tab>
  <dile-tab>Two</dile-tab>
</dile-tabs>
<hr>
<dile-pages tabpanels selectorId="selector1">
  <section name="one">
    <p>
      Page one...
    </p>
    Lorem ipsum...
  </section>
  <section name="two">
    <p>
      Page two...
    </p>
    Other page...
  </section>
</dile-pages>
```