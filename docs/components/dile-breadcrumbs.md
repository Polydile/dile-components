---
title: Breadcrumbs
package: '@dile/ui'
element: '&lt;dile-breadcrumbs&gt;'
status: stable
summary: Navigation breadcrumbs component supporting array-based and HTML markup approaches. Customizable separators and links for hierarchical navigation.
tags: feedback
---

# dile-breadcrumbs

Web Component to create a customizable breadcrumbs interface.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import "@dile/ui/components/breadcrumbs/breadcrumbs.js";
```

You can use the component in two ways:

### 1) Use breadcrumbs providing a items array

```html
<dile-breadcrumbs items='[{"text": "Home", "href": "index.html"},{"text": "News", "href": "news.html"}]'></dile-breadcrumbs>
```

### 2) Use breadcrumbs providing a simple HTML markdown

```html
<dile-breadcrumbs>
  <dile-breadcrumbs-item href="/">Home</dile-breadcrumbs-item>
  <dile-breadcrumbs-item href="/news">News</dile-breadcrumbs-item>
  <dile-breadcrumbs-item>Lit course launched</dile-breadcrumbs-item>
</dile-breadcrumbs>
```

## Properties

### dile-breadcrumbs

- **separator**: The character or string that separate each item
- **items**: object array, where each item defines the 'text' and, optionally, the 'href' and the 'name' (see `dile-breadcrumbs-item`). If you are using the ```items``` array, then the markup of the component with ```<dile-breadcrumbs-item>``` is ignored.

### dile-breadcrumbs-item

- **href**: Optional href for the links
- **name**: Optional name for the item. When the name property is used, the item is displayed as a link but it is a button, also usable with the keyboard: instead of navigating to a location, the element dispatches the custom event `dile-breadcrumbs-click`.

### Events

- **dile-breadcrumbs-click**: Custom event dispatched when the user click on a breadcrumb item that has a defined `name` property. You would use this event when you want to handle the click event on the breadcrumb item to do a custom navigation procedure, diferent to a regular link item.

## CSS Custom Properties

You can customize it using CSS Custom Properties.

Custom property | Description | Default
----------------|-------------|---------
--dile-breadcrumbs-separator-width | Space between the separator and the text |  0.5rem 
--dile-breadcrumbs-text-decoration | Text decoration for the links and named items | none
--dile-breadcrumbs-text-color | Text color for the separator | --dile-on-background-color or #303030
--dile-breadcrumbs-font-size | Breadcrumbs text font size | 1rem
--dile-breadcrumbs-link-color | Color for the links and named items | --dile-link-color or #39c

## Breadcrumbs demo

### Regular breadcrumbs created with markdown

```html:preview
<dile-breadcrumbs>
  <dile-breadcrumbs-item href="/">Home</dile-breadcrumbs-item>
  <dile-breadcrumbs-item href="/components/">Components</dile-breadcrumbs-item>
  <dile-breadcrumbs-item>dile-breadcrumbs</dile-breadcrumbs-item>
</dile-breadcrumbs>
```

### Regular breadcrumbs created with JSON

```html:preview
<dile-breadcrumbs items='[{"text": "Home", "href": "/"},{"text": "How to use", "href": "/how-to-use"}]'></dile-breadcrumbs>
```

### Styled breadcrumbs and custom separator

```html:preview
<style>
  .styled {
    --dile-breadcrumbs-separator-width: 1rem; 
    --dile-breadcrumbs-text-decoration: underline;
    --dile-breadcrumbs-link-color:  #cc5099;
    --dile-breadcrumbs-font-size: 1.3rem;
  }
</style>
<dile-breadcrumbs
  items='[
    {"text": "Home EscuelaIT", "href": "https://escuela.it"},
    {"text": "Courses", "href": "https://escuela.it/cursos"},
    {"text": "Lit Course"}
  ]'
  separator="»"
  class="styled"
></dile-breadcrumbs>
```

### Breadcrumbs without href created with JSON

Is also posible to create breadcrumbs without href attribute. In this case you can name the breadcrumbs sections you want and listen to ```dile-breadcrumbs-click``` events to receibe the name of the item clicked.

```html:preview
<script type="module">
import { LitElement, html } from 'lit';

class MyComponent extends LitElement {
  render() {
    return html`
      <dile-breadcrumbs id="named" items='[{"text": "Home", "name": "home"},{"text": "Articles", "name": "articles"},{"text": "Not named"}]'></dile-breadcrumbs>
      <p style="margin-bottom: 0">
        Click on any breadcrumb section
      </p>
    `;
  }
  firstUpdated() {
    this.shadowRoot.getElementById('named').addEventListener(
      'dile-breadcrumbs-click', 
      (e) => this.shadowRoot.querySelector('p').innerText = 'You have clicked on ' + e.detail.name
    )
  }
}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```