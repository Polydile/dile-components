---
title: Rating
package: '@dile/ui'
element: '&lt;dile-rating&gt;'
status: stable
summary: Accessible star rating form field from 0 (undefined) to a configurable number of stars, with half stars, keyboard support, clearing and a read-only mode.
tags: feedback
---

# dile-rating

Web Component to create a rating user interface with stars. It can show a rating (read-only) or let the user pick one with the pointer or the keyboard, and it works as a form field.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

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

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `Number` | `0` | Rating from 0 to `max`. `0` means an undefined rating. Float values are displayed rounding each star to the nearest empty, half or full star (see `halfThreshold` and `fullThreshold`). Values out of range are displayed as 0 or `max`, and a non-numeric value as 0. Reflected as an attribute. |
| `max` | `Number` | `5` | Number of stars, and highest rating. |
| `readonly` | `Boolean` | `false` | Shows the rating without letting the user change it. Reflected as an attribute. Up to version 3 it was `disableChanges`. |
| `disabled` | `Boolean` | `false` | The user cannot change the rating and it is not focusable. A disabled ancestor `<fieldset>` disables it too. Reflected as an attribute. |
| `allowClear` | `Boolean` | `false` | Clicking the selected star again, or pressing Delete / Backspace, resets the rating to `0`. Without it, a rating cannot be removed once set. Exposed via `allowclear`. |
| `allowHalf` | `Boolean` | `false` | Lets the user pick half stars: the first half of a star selects `n - 0.5`, and the arrow keys move in steps of 0.5. Exposed via `allowhalf`. |
| `halfThreshold` | `Number` | `0.25` | Minimum fill of a star (from 0 to 1) to show it as a half star. |
| `fullThreshold` | `Number` | `0.75` | Minimum fill of a star (from 0 to 1) to show it as a full star. |
| `name` | `String` | `undefined` | Name of the field, sent in `element-changed` and used as the form field name. |
| `label` | `String` | `undefined` | Label shown above the stars. It is also the accessible name of the rating. |
| `accessibleLabel` | `String` | `undefined` | Accessible name when there is no visible `label`. Exposed via `accessiblelabel`. |
| `required` | `Boolean` | `false` | Shows the required indicator in the label and sets `aria-required`. A rating of `0` is empty. |
| `message` | `String` | `undefined` | Help or error message shown below the stars. |
| `errored` | `Boolean` | `false` | Shows the message with the error style and sets `aria-invalid`. |
| `hideErrorOnInput` | `Boolean` | `false` | Clears the error and the message when the user picks a rating. Exposed via `hideerroroninput`. |

With the default thresholds, `2.2` shows 2 stars, `2.3` and `2.7` show 2.5 stars and `2.8` shows 3 stars. Change them when a star must be fuller (or emptier) to count as half or full.

## Methods

- **clear()**: Sets the rating to `0`. `DileForm` calls it when it clears its fields.
- **isEmpty()**: Returns `true` when the rating is `0` (or not a number).
- **focus()**: Moves the focus to the stars.
- **clearError()**: Clears the error state and the message.

## Form integration

- In a [DileForm](/mixins/dile-form-mixin/#validation), `validate()` checks `required` and shows the error below the stars.
- The component is a form-associated element: inside a native `<form>` its value is sent with its `name` (nothing when it is `0`), an empty required rating blocks the submit and a form reset restores the initial value. See [DileNativeValidity](/validation/dile-native-validity-mixin/).
- A `readonly` or `disabled` rating is not validated.

## Events

- **dile-rating-selected**: Dispatched when the user picks a rating with the pointer or the keyboard (never with `readonly` or `disabled`). `detail`: `{ value }`, the new rating, from 0 (cleared with `allowClear`) to `max`.
- **element-changed**: Dispatched when the value changes after the first render, by the user or programmatically. `detail`: `{ name, value }`.

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-rating-gap | Space between the stars | 0
--dile-star-color | Star color | #FFA41C
--dile-star-size | Star size | 32px
--dile-rating-undefined-color | Star color on undefined rating | #ddd
--dile-rating-hover-color | Star color while the pointer previews a rating | --dile-star-color
--dile-rating-focus-ring-width | Width of the keyboard focus ring | 2px
--dile-rating-focus-ring-color | Color of the keyboard focus ring | currentColor
--dile-rating-focus-ring-offset | Space between the stars and the focus ring | 2px

The label and the message use the [dile-input](/components/dile-input/) custom properties: `--dile-input-label-*`, `--dile-input-message-*` and `--dile-required-indicator*`.

## Accessibility

- An interactive rating has the `slider` role, with `aria-valuenow`, `aria-valuemax` and a translated `aria-valuetext` like "3 of 5" (or "No rating").
- Keyboard: Right / Up arrows increase the rating, Left / Down decrease it (reversed in RTL), Home and End go to the lowest and highest rating, and Delete / Backspace clear it with `allowClear`. Without `allowClear` the keyboard does not go below one step.
- A `readonly` rating has the `img` role and an accessible name like "Quality: 4 of 5". It is not focusable.
- Give it a name with `label` or, when there is no visible label, `accessibleLabel`.

## dile-rating demos

### Default rating user interface

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';
import '@dile/ui/components/rating/rating.js';

class MyComponent extends LitElement {
  static properties = { value: { type: Number } };

  render() {
    return html`
      <dile-rating accessibleLabel="Rating" @dile-rating-selected=${e => this.value = e.detail.value}></dile-rating>
      <p>The rating is ${this.value ?? 0}</p>
    `
  }
}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```

### Read-only rating

```html:preview
<dile-rating value="3" readonly accessibleLabel="Average rating"></dile-rating>
```

### Half stars, clearing and a custom number of stars

```html:preview
<dile-rating label="Half stars" allowHalf value="2.5"></dile-rating>
<dile-rating label="Click the selected star again to clear it" allowClear value="3"></dile-rating>
<dile-rating label="Ten stars" max="10" value="7"></dile-rating>
```

### Form field

```html:preview
<dile-rating label="Rate the service" name="service" required hideErrorOnInput errored message="Pick a rating"></dile-rating>
```

### Custom rounding thresholds

With `halfThreshold="0.5"` and `fullThreshold="0.9"`, a value of `3.4` shows 3 stars (the fourth is only 0.4 filled) and `3.85` shows 3.5 stars.

```html:preview
<dile-rating value="3.4" halfThreshold="0.5" fullThreshold="0.9" readonly></dile-rating>
<dile-rating value="3.85" halfThreshold="0.5" fullThreshold="0.9" readonly></dile-rating>
```

### Styled rating

```html:preview
<style>
  .styled {
    --dile-star-color: #36c;
    --dile-rating-hover-color: #9bf;
    --dile-star-size: 18px;
  }
</style>
<dile-rating value="3" class="styled" accessibleLabel="Styled rating"></dile-rating>
```
