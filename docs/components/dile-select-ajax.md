---
title: Select Ajax
package: '@dile/ui'
element: '&lt;dile-select-ajax&gt;'
status: stable
summary: Dynamic select component fetching options from JSON API endpoints. Includes search capability with configurable request delay.
tags: forms
---

# dile-select-ajax

This component has the hability to search in a configurable JSON API resource to show the options returned by that resource on the ```<select>``` element.

The component make automatic server calls using Ajax to the URL configured by the ```endpoint``` attribute.

## Alternative: dile-ajax-select-crud

If you need more advanced configuration options for your API requests, such as adding authentication tokens or custom headers, consider using [dile-ajax-select-crud](/crud/ajax-select-crud/) instead. This component is built on top of `dile-select-ajax` but uses axios in place of the native fetch API, providing fine-grained control over request configuration and is particularly useful when you need to:

- Add authentication tokens or custom headers
- Configure advanced request/response interceptors
- Customize request behavior at a detailed level

## Alternative: dile-select-ajax-overlay

If you'd rather show the search results in a floating popup instead of a native `<select>` — so picking an option only takes one click instead of two — use [dile-select-ajax-overlay](/components/dile-select-ajax-overlay/). It covers the exact same properties, methods and events as this component.

## Installation

To install dile-select-ajax component you have to install @dile/dile-select package.

```bash
npm i @dile/ui @dile/iconlib
```

## dile-select Usage

Import the component.

```javascript
import '@dile/ui/components/select/select-ajax.js';
```

Use the component.

```html
<dile-select-ajax 
  id="select1"
  name="post_id"
  label="Post"
  displayProperty="title" 
  endpoint="https://jsonplaceholder.typicode.com/posts"
  delay="500"
></dile-select-ajax>
```

## Properties

- **selectDefaultPlaceholder**: String, allows setting the text for the default option, which represents an empty option after the component has fetched some data. Defaults to `"Select an option..."`, translated to the language of the component.
- **endpoint**: String, the URL of the API endpoint where the data will be fetched for the select options.
- **label**: String, the label text for the select field.
- **value**: String, the value selected by the user in the select field.
- **name**: String, the name attribute for the select field, used in form submissions.
- **disabled**: Boolean, disables the select field when set to `true`, preventing user interaction.
- **required**: Boolean, the label shows the required indicator and the search field gets `aria-required="true"`. See [Required fields](/components/dile-input/#required-fields)
- **errored**: Boolean, indicates if the field has an error state, changing the appearance of the select field to indicate an error.
- **data**: Array, the array of data options that populate the select field. You should not use this property as the component can fetch the data using the endpoint.
- **placeholder**: String, the placeholder text shown when no option is selected and the user has not searched for anything.
- **emptyMessage**: String, the message displayed when there are no available options in the select field, usually because a search on the endpoint has returned no results. Defaults to `"No results found"`, translated to the language of the component.
- **selectedText**: String, the text shown when an option is selected. You should not use this property because it is assigned automatically when the user selects an option.
- **ajaxErrorMessage**: String, the message displayed when an error occurs during an AJAX request to fetch data. Defaults to `"Error loading data"`, translated to the language of the component.
- **ajaxError**: Boolean, indicates if there was an error in the AJAX request, typically used to show an error message or state.
- **queryStringVariable**: String, the name of the query string variable used when sending a request to the endpoint.
- **resultDataProperty**: String, specifies which property in the JSON response contains the data for the select options. Leave blank if the JSON result directly contains the data array.
- **displayProperty**: String, the property in each data object used to display the option text in the select field.
- **idProperty**: String, the property in each data object used as the unique identifier for the options.
- **delay**: Number, the delay in milliseconds before making the request to the API endpoint, often used for search or filtering.
- **static**: Boolean, when set to `true`, disables the search functionality and displays all options when the select is initialized.
- **message**: A custom message to display. It is also set as the accessible description (`aria-description`) of the search input or the generated select, and `errored` sets `aria-invalid` on them.
- **hideErrorOnInput**: Hide error messages and error state if the user interacts with this component.
- **additionalQueryString**: Object with additional query string data to be placed in the request url.

Internal state (`state: true`, no attribute, not part of the public API): `opened` (the results dropdown is open), `keyword` (the current search keyword), `loading` (data is being loaded from the endpoint) and `isSelected` (an option is selected).

## Methods

- **set(value)**: Sets the selected value programmatically. Takes a value parameter that matches the `idProperty` of an item. If the value is provided, the component fetches and displays the selected item's text.
- **clear()**: Clears the current selection, resetting the component to its initial search state. The input field is cleared and ready for a new search.
- **close()**: Closes the dropdown menu when it's open, hiding the results section.

## Events

- **element-changed**: This component implements [DileEmitChangeMixin](https://dile-components.com/mixins/dile-emit-change-mixin/), so element-changed is fired when the value property of the component changes.
- **dile-select-ajax-selected-text-changed**: This event is triggered when the selected element changes. The event detail includes the text of the selected element in the `selectedText` property.

## dile-select-ajax demo

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';
import '@dile/ui/components/select/select-ajax.js';

class MyComponent extends LitElement {
  static get styles() {
    return css`
      :host {
        position: relative;
      }
      dile-select-ajax {
        z-index: 1;
      }
    `
  }

  render() {
    return html`
      <dile-select-ajax 
        id="select1"
        name="country_id"
        label="Country"
        displayProperty="name" 
        endpoint="https://timer.escuelait.com/api/countries"
        delay="500"
        queryStringVariable="keyword"
        resultDataProperty="data"
      ></dile-select-ajax>

      <p id="msg1">Select a value</p>
      <p style="font-size: 0.875rem;">Note that the API only has 30 countries, so the query results may be shorter than actual list of countries.</p>
    `
  }
  firstUpdated() {
    this.shadowRoot.getElementById('select1').addEventListener('element-changed', (e) => {
      let textElement = this.shadowRoot.getElementById('msg1');
      textElement.innerText = "The value selected is: " + e.detail.value;
    });
  }
}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```
