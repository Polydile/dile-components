---
title: Input Search
package: '@dile/ui'
element: '&lt;dile-input-search&gt;'
status: stable
summary: Search input component with icon and clear functionality. Emits search events with configurable delay between keystrokes.
tags: forms
---

# dile-input-search

Web Component to create a **customized search input** with the typical search icon and a clear search functionality. Also it provides a "delay" property to wait when a keystroke occurs and when a search is emitted.

This component **does not search anything by itself**. It's only a search user interface you may use to create a search functionality as you need. Instead of making a search **the component emits events** with a keyword to tell others that the user want to perform a search action.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/input/input-search.js';
```

Use the component.

```html
<dile-input-search></dile-input-search>
```

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `delay` | `Number` | `300` | Milliseconds to wait after the last keystroke before dispatching `dile-input-search`. |
| `value` | `String` | `""` | Text typed in the field (the search keyword). Setting it does not dispatch events: use `set()` for that. |
| `placeholder` | `String` | `undefined` | Text displayed when the field is empty. |
| `name` | `String` | `undefined` | Name of the field. It is also its accessible name when there is no `accessibleLabel`. |
| `disabled` | `Boolean` | `undefined` | Disables the field and its button. |
| `readOnly` | `Boolean` | `false` | Makes the field read only. Exposed via `readonly`. |
| `required` | `Boolean` | `undefined` | Sets `aria-required="true"` on the input. This component has no label, so no indicator is shown. |
| `errored` | `Boolean` | `false` | Shows the field in the error state, with the content of the `error` slot, if any, below it. |
| `iconPosition` | `String` | `"right"` | Place of the search icon. With `"right"`, the clear button replaces it when there is a keyword. With `"left"` it is always visible, and the clear button appears on the right when there is a keyword. Exposed via `icon-position`. |
| `accessibleLabel` | `String` | `undefined` | Accessible name of the input, read by screen readers (`aria-label`). When not set, `name` is used, or `searchButtonLabel` if there is no `name`. Exposed via `accessiblelabel`. |
| `accessibleDescription` | `String` | `undefined` | Accessible description of the input (`aria-description`). Useful when the error or help message is rendered outside this component, as `dile-select-ajax` does. Exposed via `accessibledescription`. |
| `searchButtonLabel` | `String` | `"Search"` | Accessible name of the button while the field is empty. The default text is translated to the language of the component. Exposed via `searchbuttonlabel`. |
| `clearButtonLabel` | `String` | `"Clear search"` | Accessible name of the button that clears the field. The default text is translated to the language of the component. Exposed via `clearbuttonlabel`. |

## Methods

Method | Parameters | Description
-------|------------|------------
`set(value)` | `value: string` | Sets the keyword and dispatches `dile-input-search` with it.
`clear()` | *none* | Empties the field and dispatches `dile-input-search`, with an empty keyword, and `dile-input-search-cleared`. Does nothing when the field is already empty.
`focus()` | *none* | Moves the focus to the input.

## Events

Event | Detail | Description
------|--------|------------
`dile-input-search` | `{ keyword }` | Dispatched when there is a new keyword to search: `delay` milliseconds after the user stops typing, and when `set()` or `clear()` are called. Bubbles.
`dile-input-search-cleared` | *none* | Dispatched when the field is cleared with the clear button or the `clear()` method. Bubbles.

```javascript
document.querySelector('dile-input-search').addEventListener('dile-input-search', (e) => {
  console.log('Search:', e.detail.keyword);
});
```

> **Note:** it is not a form field. It doesn't dispatch `element-changed` nor send its value with a form.

## Slots

- **error slot**: error message displayed below the field, only in the `errored` state. When the slot has no content, nothing is shown.

## CSS Custom Properties

You can customize it using CSS Custom Properties.

Custom property | Description | Default
----------------|-------------|---------
--dile-icon-color | Icon color | #888
--dile-icon-size | Icon size | 24px
--dile-input-width | Input element width | 100%
--dile-input-border-width | Input element border width | 1px
--dile-input-border-color | Input element border color | #888
--dile-input-border-radius | Input element border radius | 5px
--dile-input-font-size | Input element font size | 1em
--dile-input-font-family | Font family of the input. The font of the page is not inherited: set its name here, e.g. `'Inter', sans-serif` | The font the browser gives to its inputs
--dile-input-line-height | Input element line height | 1.5em
--dile-input-color | Input text color | #303030
--dile-input-background-color | Color for the background input element | #fff
--dile-input-padding | Padding for the input text | 5px
--dile-input-placeholder-color | Placeholder color | #666
--dile-input-focus-border-color | Border color on focus state | --dile-link-color or #6af
--dile-input-hover-background | Background color of the search / clear button on hover | rgba(0,0,0,0.05)
--dile-input-error-border-color | Border color in the `errored` state, and color of the error message | #c00

## Accessibility

- The input has no visible label. Set `accessibleLabel` to describe what is searched, like "Search products".
- When `errored` is set, the input gets `aria-invalid="true"`, and it is linked to the content of the `error` slot with `aria-describedby`.
- The search and clear button is a real button, reachable with the keyboard. Its name changes with its function: `searchButtonLabel` or `clearButtonLabel`.

## dile-input-search demos

### Default search input

```html:preview
<script type="module">
import { LitElement, html } from 'lit';
import '@dile/ui/components/input/input-search.js';

class InputSearchDemo extends LitElement {
  render() {
    return html`
      <dile-input-search id="search1" @dile-input-search=${this.searchSelected}></dile-input-search>
      <p>
        <button id="clear" @click=${this.clear}>Clear</button>
      </p>
      <div id="message1">Message...</div>
    `
  }
  searchSelected(e) {
    let keyword = e.detail.keyword;
    keyword = keyword ? 'Search is performed. Keyword is: ' + keyword : 'The keyword is cleared';
    this.shadowRoot.getElementById('message1').innerText = keyword;
  }
  clear() {
    this.shadowRoot.getElementById('search1').clear();
  }
}
customElements.define('input-search-demo', InputSearchDemo);
</script>
<input-search-demo></input-search-demo>
```

### Styled search interface

```html:preview
<style>
  .styled {
    --dile-input-border-radius: 0;
    --dile-input-border-color: #e553e3;
    --dile-input-border-width: 4px;
    --dile-input-line-height: 2.5rem;
    --dile-input-background-color: #333;
    --dile-input-placeholder-color: #999;
    --dile-input-color: #fff;
    --dile-input-width: 300px;
    --dile-icon-size: 32px;
    --dile-icon-color: #c923c6;
  }
</style>
<dile-input-search 
  id="search2"
  class="styled" 
  placeholder="Search..."
></dile-input-search>
```
