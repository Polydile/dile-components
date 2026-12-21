---
title: Ajax Combobox
tags: 'Crud extras'
element: dile-ajax-combobox
package: '@dile/crud'
status: experimental
summary: Combobox that searches its options in an API while typing, with one or several values as chips, using the configured Axios instance.
---

# dile-ajax-combobox

A [dile-combobox](/components/dile-combobox/) whose options come from an API endpoint. The user types, the component requests the matching items with the [configured Axios instance](/crud/axios-configuration/), and chooses one value, or several with `multiple`. Use it for relations with too many elements to load them all in the page, like the client of an invoice or the tags of a post.

The requests follow the conventions of [dile-ajax-select-crud](/crud/ajax-select-crud/) (`endpoint`, `queryStringVariable`, `resultDataProperty`...). Everything else is the one of `dile-combobox`: chips, keyboard, `max`, `select-all`, `creatable`, forms and validation.

## Installation

```bash
npm i @dile/crud @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/crud/components/ajax-combobox/ajax-combobox.js';
```

Use the component.

```html
<dile-ajax-combobox
  name="country_id"
  label="Country"
  endpoint="/api/countries"
  resultDataProperty="data"
></dile-ajax-combobox>
```

Don't put `dile-menu-item` elements inside it: the component creates the options from the results.

## Requests

- **Search**: `GET {endpoint}?q={text}`, with `additionalQueryString` and the page size (`pageParamName` and `maxResults`) when set. It is requested `delay` milliseconds after the user stops typing, and when the panel opens without results. The responses of old searches are discarded.
- **Text of a value**: `GET {endpoint}/{id}`, for the values set from outside (the initial `value`, the data of a form...). It reads the `data` property of the response, or the body itself. Change it with `getSelectItem`.
- **Texts of several values**: with `idsQueryStringVariable="ids"`, one request `GET {endpoint}?ids=1,2,3` for all of them, read like a search.

The server filters the options, so they are all shown, in its order. The words typed are still highlighted in them, and the best match is highlighted for Enter.

The text of a chosen value is kept when a new search replaces the options. Until its text arrives, a chip shows the value.

## Properties

All the [dile-combobox](/components/dile-combobox/#properties) properties, plus:

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `endpoint` | `String` | `undefined` | URL of the API. |
| `queryStringVariable` | `String` | `"q"` | Query string variable with the searched text. |
| `additionalQueryString` | `Object` | `undefined` | Other query string parameters sent in the searches. |
| `resultDataProperty` | `String` | `undefined` | First-level property of the response of a search with the array of items. Without it, the body is the array. |
| `getSelectResultList` | `Function` | `undefined` | `(body) => array`, extracts the items from the response of a search. It has priority over `resultDataProperty`. |
| `getSelectItem` | `Function` | `undefined` | `(body) => item`, extracts the item from the response of `{endpoint}/{id}`. By default, `body.data`, or the body. |
| `idsQueryStringVariable` | `String` | `undefined` | Gets the items of several values in one request, with this query string variable. |
| `idProperty` | `String` | `"id"` | Property of each item with its value. |
| `displayProperty` | `String` | `"name"` | Property of each item with its text. |
| `optionRenderer` | `Function` | `undefined` | `(item) => template` with the content of each option. The `displayProperty` is still its text in the field, the chips and for screen readers. |
| `maxResults` | `Number` | `undefined` | Number of results requested, sent in `pageParamName` when both are set. |
| `pageParamName` | `String` | `undefined` | Query string parameter with `maxResults`. |
| `delay` | `Number` | `300` | Milliseconds without typing before searching. |
| `minChars` | `Number` | `0` | Minimum number of characters to search. With `0`, opening the panel shows the first results. Exposed via `min-chars`. |
| `minCharsMessage` | `String` | `"Type at least 2 characters to search"`, translated | Message while the text is shorter than `minChars`. Exposed via `min-chars-message`. |
| `ajaxErrorMessage` | `String` | `"Error loading data"`, translated | Message shown in the panel when the search fails. Exposed via `ajax-error-message`. |

`filter` shows all the options, and `loading` is set by the component.

## Methods

All the `dile-combobox` methods, plus:

- **refresh()**: Searches the current text again, for example after creating an element in the server.
- **addItems(items)**: Adds items that the component knows without requesting them, like the one just created, so a value shows its text at once. They are not shown as options.

The getter **selectedItems** returns the known items of the current values, with all their properties.

## Events

The events of [dile-combobox](/components/dile-combobox/#events): `dile-combobox-changed`, `element-changed`, `dile-combobox-search`, `dile-combobox-create`...

## Creating elements

With `creatable`, the user can choose a row to create the typed text. Create the element in the server and add its id to the value. With `addItems()` its text is shown at once; without it, the component requests it.

```javascript
combobox.addEventListener('dile-combobox-create', async (e) => {
  const response = await axiosInstance.post('/api/tags', { name: e.detail.text });
  const tag = response.data.data;
  combobox.addItems([tag]);
  combobox.value = [...combobox.value, String(tag.id)];
});
```

## Configuring Axios

The requests use the Axios instance of `@dile/crud`. To set the base URL, tokens or headers, see the [Axios Configuration guide](/crud/axios-configuration/).

## dile-ajax-combobox demos

### Multiple values

```html:preview
<script type="module">
  import '@dile/crud/components/ajax-combobox/ajax-combobox.js';
</script>
<dile-ajax-combobox
  multiple
  name="countries"
  label="Countries"
  placeholder="Search countries..."
  endpoint="https://timer.escuelait.com/api/countries"
  queryStringVariable="keyword"
  resultDataProperty="data"
  value="22"
></dile-ajax-combobox>
```

### One value, from two characters

```html:preview
<dile-ajax-combobox
  name="country_id"
  label="Country"
  min-chars="2"
  endpoint="https://timer.escuelait.com/api/countries"
  queryStringVariable="keyword"
  resultDataProperty="data"
></dile-ajax-combobox>
```
