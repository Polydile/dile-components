---
title: Rating
package: '@dile/ui'
element: '&lt;dile-rating&gt;'
status: stable
summary: Star rating component that displays and selects a rating from 0 (undefined) to 5 stars. Supports float values with half-star display and a read-only mode.
tags: feedback
---

# dile-rating

Web Component to create a rating user interface with stars.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

This component can display an interface to rating products, making ratings from 1 to 5 stars. A value of 0 means an undefined rating.

## Usage

Import the component.

```javascript
import '@dile/ui/components/rating/rating.js';
```

Use the component.

```html
<dile-rating value="5"></dile-rating>
```

## Properties

- **value**: Number from 0 to 5 to initialize rating interface. The default is 0, which means an undefined rating. The component allows float values and rounds each star to the nearest possibility by default: empty, half or complete (change the thresholds with `halfThreshold` and `fullThreshold`). For example, `2.2` shows 2 stars, `2.3` and `2.7` show 2.5 stars and `2.8` shows 3 stars. Values out of range are displayed as 0 or 5, and a non-numeric value as 0 (undefined).
- **readonly**: Boolean, shows the rating without letting the user change it. Reflected as an attribute. Up to version 3 it was `disableChanges`.
- **halfThreshold**: Number from 0 to 1, the minimum fill of a star to show it as a half star. Default `0.25`.
- **fullThreshold**: Number from 0 to 1, the minimum fill of a star to show it as a full star. Default `0.75`.

## Events

- **dile-rating-selected**: the dile-rating-selected custom event occurs when the user selects a rating. The event detail has a "value" property to inform the new value.

## CSS Custom Properties

You can customize it using these CSS Custom Properties:

Custom property | Description | Default
----------------|-------------|---------
--dile-rating-gap | Space between the stars | 0
--dile-star-color | Star color | #FFA41C
--dile-star-size | Star size | 32px
--dile-rating-undefined-color | Star color on undefined rating | #ddd

## dile-rating demos

### Default rating user interface

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';
import '@dile/ui/components/rating/rating.js';

class MyComponent extends LitElement {

  render() {
    return html`
      <dile-rating id="rating1"></dile-rating>
      <p id="msg1"></p>
    `
  }
  firstUpdated() {
    let textElement = this.shadowRoot.getElementById('msg1');
    let rating = this.shadowRoot.getElementById("rating1");
    textElement.textContent = "The rating is " + rating.value;
    rating.addEventListener('dile-rating-selected', function(e) {
      textElement.textContent = "The rating is " + e.detail.value;
    });
  }
}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```

## Read-only rating

```html:preview
<dile-rating id="rating2" value="3" readonly></dile-rating>
```

## Custom rounding thresholds

With `halfThreshold="0.5"` and `fullThreshold="0.9"`, a value of `3.4` shows 3 stars (the fourth is only 0.4 filled) and `3.85` shows 3.5 stars.

```html:preview
<dile-rating value="3.4" halfThreshold="0.5" fullThreshold="0.9" readonly></dile-rating>
<dile-rating value="3.85" halfThreshold="0.5" fullThreshold="0.9" readonly></dile-rating>
```

## Styled rating

```html:preview
<style>
  .styled {
    --dile-star-color: #36c;
    --dile-star-size: 18px;
  }
</style>
<dile-rating id="rating3" value="3" class="styled"></dile-rating>
```