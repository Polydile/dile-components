---
title: Ajax Select Crud
tags: 'Crud extras'
element: dile-ajax-select-crud
package: '@dile/crud'
summary: Searches and selects records from a REST API through Axios-powered Ajax requests.
---

# dile-ajax-select-crud

The `dile-ajax-select-crud` component is a tool to select elements with ajax searches. 

Is based on [dile-select-ajax](/components/dile-select-ajax/) component but configured to use [dile-ajax](/crud/ajax/) in replacement of the navigator fetch Javascript interface. The `dile-ajax` service is built on top of [Axios](https://axios-http.com/), which provides a higher degree of control over requests and responses compared to native fetch.

## Alternative: dile-ajax-select-crud-overlay

If you'd rather show the search results in a floating popup instead of a native `<select>` — so picking an option only takes one click instead of two — use [dile-ajax-select-crud-overlay](/crud/ajax-select-crud-overlay/). It covers the exact same properties, methods and events as this component.

## Installation

```bash
npm i @dile/crud @dile/ui @dile/iconlib
```

## Usage

Import the dile-ajax-select-crud component.

```javascript
import '@dile/crud/components/ajax-select-crud/ajax-select-crud.js';
```

Use the component.

```html
<dile-ajax-select-crud
    id="countryselect"
    idProperty="id"
    name="country_id"
    label="Country"
    endpoint="https://timer.escuelait.com/api/countries" 
    queryStringVariable="keyword"
    placeholder="Search country"
    resultDataProperty="data"
    displayProperty="name"
    selectDefaultPlaceholder="Select country..."
></dile-ajax-select-crud>
```

### Properties

`dile-ajax-select-crud` is a specialization of [`dile-select-ajax`](/components/dile-select-ajax/), so it offers all the properties documented for that component.

In addition, `dile-ajax-select-crud` introduces these additional properties:

- **maxResults**: Number, defines the maximum number of results that can be returned in a single request.
- **pageParamName**: String, the name of the parameter used to indicate the page size in the request (corresponding to the `maxResults` property).
- **getSelectResultList**: Object, a function that takes the full response and returns the list of selected results. This is used to extract the correct data from the JSON response object. 

### Custom Events

Refer to the [dile-select-ajax documentation](/components/dile-select-ajax/#events) for information about custom events, as `dile-ajax-select-crud` inherits all events from that component.

### Adapting API Responses When Fetching a List

The `dile-ajax-select-crud` component can adapt to different API response formats when fetching a list of elements to display in the select field. There are two mechanisms available to achieve this adaptation:

#### getSelectResultList Property

This is the primary mechanism, and it will be used even if other access mechanisms are defined. It is also the most versatile.

It consists of a property of the component to which a function should be assigned, giving us full freedom to define where the list of elements returned by the API is located.

The provided function receives the raw JSON response from the server, and it simply needs to return the array of items.

Suppose the server returns a JSON response like this:

```json
{
    "message": "Some message",
    "data": {
        "result": {
            "countItems": 2,
            "data": [ { "id": 1, "name": "Foo" }, { "id": 2, "name": "Bar" } ]
        }
    }
}
```

As you can see, the array with the list of items to be used in the select field is located at `data.result.data`. In this case, we could configure the function like this:

```html
<dile-ajax-select-crud
    endpoint="/api/categories" 
    .getSelectResultList=${(response) => response.data.result.data}
></dile-ajax-select-crud>
```

#### resultDataProperty Property

This mechanism has lower priority and exists because it is inherited from the `dile-select-ajax` component. It can be used in simpler cases.

You can simply specify a string with the name of the property where the list is located in the API response. This is useful for a response like this:

```json
{
    "message": "Some message",
    "data": [ { "id": 1, "name": "Foo" }, { "id": 2, "name": "Bar" } ]
}
```

In this case, we can configure the component like this:

```html
<dile-ajax-select-crud
    endpoint="https://timer.escuelait.com/api/countries" 
    resultDataProperty="data"
></dile-ajax-select-crud>
```

#### If No Configuration is Set, It Assumes the API Returns an Array

If neither of the above methods is configured, the component assumes that the entire JSON response contains the array of elements for the select field.

This will only work when the server response looks like this:

```json
[ { "id": 1, "name": "Foo" }, { "id": 2, "name": "Bar" } ]
```

## Configuring Axios

Since `dile-ajax-select-crud` uses Axios internally through `dile-ajax`, you can configure the Axios instance to suit your project's needs. For detailed information on how to set up authentication tokens, custom headers, interceptors, and other advanced configurations, refer to the [Axios Configuration guide](/crud/axios-configuration/).

## dile-ajax-select-crud example

```html:preview
<script type="module">
    import { LitElement, html, css } from 'lit';
    import '@dile/crud/components/ajax-select-crud/ajax-select-crud.js';

    export class DileSelectAjaxCrudDemo extends LitElement {
        static styles = [
            css`
            :host {
                display: block;
            }
            `
        ];

        render() {
            return html`
                <dile-ajax-select-crud
                    id="countryselect"
                    idProperty="id"
                    name="country_id"
                    label="País"
                    endpoint="https://timer.escuelait.com/api/countries" 
                    queryStringVariable="keyword"
                    placeholder="Buscar país"
                    .getSelectResultList="${(response) => response.data}"
                    displayProperty="name"
                    selectDefaultPlaceholder="Seleccionar país..."
                ></dile-ajax-select-crud>
            `;
        }
    }
    customElements.define('dile-select-ajax-crud-demo', DileSelectAjaxCrudDemo);

</script>
<dile-select-ajax-crud-demo></dile-select-ajax-crud-demo>
```