---
title: Input Search
package: '@dile/ui'
element: '&lt;dile-input-search&gt;'
status: stable
summary: Search input component with icon and clear functionality. Emits search events with configurable delay between keystrokes.
tags: forms
---

# dile-input-search

Web Component to create a **customized search input** with the tipical search icon and a clear search functionality. Also it provides a "delay" property to wait when a keystroke occurs and when a search is emitted.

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

- **delay**: Miliseconds the component waits between when a keystroke occurs and when a search keyword is emitted.
- **placeholder**: Placeholder text
- **value**: The text typed into the input search component (the search keyword). Setting it does not dispatch events: use `set()` for that
- **disabled**: The component is disabled
- **readOnly**: The input is read only (attribute `readonly`)
- **required**: The input gets `aria-required="true"`. This component has no label, so no indicator is shown
- **name**: Name for this input search field
- **errored**: Shows the field in the error state. The content of the `error` slot, if any, is displayed below it.
- **accessibleLabel**: Accessible name of the input, read by screen readers (`aria-label`). When not set, `name` is used, or `searchButtonLabel` if there is no `name`.
- **accessibleDescription**: Accessible description of the input (`aria-description`). Useful when the error or help message is rendered outside this component, as `dile-select-ajax` does. When `errored` is set, the input also gets `aria-invalid="true"`.
- **searchButtonLabel**: Accessible name of the button while the field is empty. Defaults to `"Search"`, translated to the language of the component.
- **clearButtonLabel**: Accessible name of the button that clears the field. Defaults to `"Clear search"`, translated to the language of the component.

> **Note:** these accessible texts used to be fixed in Spanish ("Buscar", "Limpiar búsqueda", "Búsqueda"). Now they default to English: set `searchButtonLabel` and `clearButtonLabel` to translate them.

- **iconPosition**: Place of the search icon (attribute `icon-position`). With `"right"`, the default, the clear button replaces it when there is a keyword. With `"left"` it is always visible, and the clear button appears on the right when there is a keyword.

## Methods

- **set(value)**: Set the search value and emit a dile-input-search event with the new value.
- **focus()**: Set the focus on the input element
- **clear()**: Clear the input element and emit a dile-input-search with the empty value. Also emit a dile-input-search-cleared event

## Custom events

- **dile-input-search**: A search is performed with a new keyword. The event detail is an object like this:

```javascript
{
  keyword: "the text searched"
}
```

- **dile-input-search-cleared**: The search element is cleared because the user has clicked on the clear icon or `clear()` method has called. 
- **dile-input-search**: The user changes the input content. In the event detail will emit the input element content as the ```keyword``` property.

## Slots

- **error**: error message displayed below the field, only in the `errored` state. When the slot has no content, nothing is shown.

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

## dile-input-search demos

### Default search input

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class MyComponent extends LitElement {
  static get styles() {
    return css`
      
    `
  }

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
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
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