---
title: Smooth Scroll
package: '@dile/utils'
element: '&lt;dile-smooth-scroll&gt;'
status: stable
summary: Smooth scrolling API component for document and element sections. Provides methods for smooth scroll to top, bottom, or position.
tags: utils
---

# dile-smooth-scroll

Web Component to create smooth scrolls on the page document or in a element scrolling section.

This package also provides a mixin to implement scrollin API functions to any component you create.

<dile-info-box heading="Just need a smooth-scrolling anchor link?">
  For a plain <code>&lt;a href="#section"&gt;</code> you don't need this component at all — add
  <code>scroll-behavior: smooth</code> to your CSS (ideally inside
  <code>@media (prefers-reduced-motion: no-preference)</code> so it respects that accessibility
  setting) and the browser animates the jump natively, with no JavaScript. Reach for
  <code>dile-smooth-scroll</code> when you need to trigger a scroll <strong>programmatically</strong>
  from code instead — after a button click, a form validation error, scrolling a section that has
  its own scrolling area, or chaining it with other logic.
</dile-info-box>

## Installation

```bash
npm i @dile/utils @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/utils/components/smooth-scroll/smooth-scroll.js';
```

Use the component

```html
<dile-smooth-scroll id="scrollComponent"></dile-smooth-scroll>
```

This component is not representational, actually provides a simple scroll API. So, you can call it's methods to create smooth scrolls in various ways. 

For example:

```javascript
// This method do a smooth scroll to the bottom of the document.
document.getElementById('scrollComponent').smoothScrollToBottom();

// This method do a smooth scroll to the top of the document.
document.getElementById('scrollComponent').smoothScrollToTop();
```

The component also has an `index.js` entry point that exports the component class and the mixins, in case you want to extend or register it yourself:

```javascript
import {
  DileSmoothScroll,              // the component class
  DileSmoothScrollMixin,         // document scrolling mixin
  DileSmoothScrollElementMixin,  // element scrolling mixin
} from '@dile/utils/components/smooth-scroll/index.js';
```

### Reduced motion

All the methods respect the user's **reduce motion** system setting. When `prefers-reduced-motion: reduce` matches, the scroll jumps instantly (`behavior: "auto"`) instead of animating. The `smoothScrollBehavior()` helper, exported by `@dile/utils/mixins/smooth-scroll/index.js`, returns the behavior in use (`"smooth"` or `"auto"`) if you need it in your own scroll calls.

> It is important to note that the component uses the Javascript native scroll API. If you need to run this component in browsers that do not support it, you will need to use a polyfill. You can find the information about [compatibility of the scroll API in Caniuse](https://caniuse.com/#feat=element-scroll-methods).

## API methods

- **smoothScrollToTop()**: Scrolls the entire document to the top.
- **smoothScrollToBottom()**: Scrolls the entire document to the bottom.
- **smoothScroll(top, left)**: Scrolls the entire document to top & left position.
- **smoothScrollBy(top, left)**: Scrolls the entire document by top & left values.
- **smoothScrollElementIntoView(element, options)**: Scrolls the entire document to the position of the element passed by argument. `options` is optional, with the alignment options of the native `scrollIntoView()`: `{ block, inline }`.
- **smoothElementScrollTop(element)**: Scrolls a section with it's own scrolling area to the top.
- **smoothElementScrollBottom(element)**: Scrolls a section with it's own scrolling area to the bottom.
- **smoothElementScroll(element, top, left)**: Scrolls a section with it's own scrolling area to the top & left position.
- **smoothElementScrollBy(element, top, left)**: Scrolls a section with it's own scrolling area by top & left values.

## properties

- **scrollToElementOnInit**: when the scrollToElementOnInit property is set with an element ID, during the initialization progress of the component the page will scroll to the position of the element ID configured.
 
## Mixins

In this package you will find two mixins to implement the scrolling API into any component. We separate the scrolling API into two mixins because usually you only need one or other.

- [DileSmoothScrollMixin](/mixins/dile-smooth-scroll-mixin)
- [DileSmoothScrollElementMixin](/mixins/dile-smooth-scroll-element-mixin)

## dile-smooth-scroll demos

### Scroll to top example

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';
import '@dile/utils/components/smooth-scroll/smooth-scroll.js'; 

class MyComponent extends LitElement {

  render() {
    return html`
      <dile-smooth-scroll></dile-smooth-scroll>
      <button id="scrolltotop">Scroll to top</button>
    `
  }
  firstUpdated() {
    this.shadowRoot.getElementById('scrolltotop').addEventListener('click', (e) => {
      this.shadowRoot.querySelector('dile-smooth-scroll').smoothScrollToTop();
    });
  }
}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```

### Section scroll demo

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class SecondComponent extends LitElement {
  static get styles() {
    return css`
      #withScroll {
        background-color: #efefef;
        border-radius: 4px;
        margin: 20px 0 0;
        max-width: 300px;
        max-height: 200px;
        overflow: scroll;
        padding: 30px 50px;
        color: #303030;
      }
      #withScroll h2 {
        margin-top: 0;
      }
    `
  }
  render() {
    return html`
      <dile-smooth-scroll></dile-smooth-scroll>

      <div id="withScroll">
        <h2>Block with it's own scroll</h2>
        <p>Lorem ipsum dolor sit amet consectetur, adipisicing elit. Similique praesentium nisi eius vitae architecto dolor
          nesciunt ipsam delectus sint laboriosam ut sunt ex ipsa reprehenderit quod labore, earum a veritatis.</p>
        <p>Incidunt natus mollitia commodi? Asperiores voluptatum laborum nesciunt, minima cum qui aspernatur fugiat natus
          recusandae quisquam quo a omnis praesentium, magnam repudiandae quis, ipsam consectetur est porro sapiente aperiam
          odit.</p>
      </div>

      <p>
        <button id="scrollDownSection"> Scroll section 120px down</button>
        <button id="scrollUpSection"> Scroll section 120px up</button>
      </p>
    `
  }
  firstUpdated() {
    let element = this.shadowRoot.getElementById('withScroll');
    this.shadowRoot.getElementById('scrollDownSection').addEventListener('click', (e) => {
      this.shadowRoot.querySelector('dile-smooth-scroll').smoothElementScrollBy(element, 120, 0);
    });
    this.shadowRoot.getElementById('scrollUpSection').addEventListener('click', (e) => {
      this.shadowRoot.querySelector('dile-smooth-scroll').smoothElementScrollBy(element, -120, 0);
    });
  }
}
customElements.define('second-component', SecondComponent);
</script>
<second-component></second-component>
```