---
title: Item delete
tags: operations
element: dile-crud-item-delete
package: '@dile/crud'
summary: Deletes a specific record from a resource, with a confirmation dialog first.
---

# dile-crud-item-delete

The `dile-crud-item-delete` component is designed to delete a specific record from any resource in a REST API.

This component does not provide any functionality for selecting the record to be deleted; instead, its `delete(itemId)` method must be invoked to trigger the deletion process for the item whose identifier is provided as an argument.

To prevent accidental deletions, a dialog box is displayed to the user before making the Ajax request to delete the record. The user must confirm the deletion request to proceed.


## Installation

```bash
npm i @dile/crud @dile/ui @dile/iconlib
```

## Usage

Import the dile-crud-item-delete component.

```javascript
import '@dile/crud/components/item-delete/crud-item-delete.js';
```
Use the component.

```html
<dile-crud-item-delete
  endpoint="api/countries"
></dile-crud-item-delete>
<script>
  document.querySelector('dile-crud-item-delete').delete(1);
</script>
```

### properties

- **endpoint**: String, the endpoint of the API resource from which the record will be deleted (without the id)
- **relatedId**: String, the identifier of the specific record to be deleted.
- **responseAdapter**: Object, optional. The configuration object for the API, used to retrieve a delete operation error message (for more info visit the [response adapter page](/crud/response-adapter/)).
- **confirmMessage**: String, the message displayed in the confirmation dialog before the deletion is processed.
- **cancelLabel**: String, the label for the cancel button in the confirmation dialog.
- **acceptLabel**: String, the label for the accept button in the confirmation dialog.
- **method**: String, the HTTP method for the request, default is "delete".
- **confirmMessageTemplate**: Function, optional (property only, no attribute). `(item) => string | TemplateResult` that computes the confirmation message from the item being deleted. It is only used when `delete()` receives an item. A `TemplateResult` is rendered as HTML.

The confirmation message is resolved in this order:

1. `confirmMessageTemplate(item)`, when the function is set and `delete()` received an item.
2. `confirmMessage`.
3. The `delete_confirm_message` translation.
4. `'Are you sure?'`.

### Methods

- **delete(itemId, item = null)**: Performs the delete operation, first displaying a confirmation dialog to the user. The optional `item` is passed to `confirmMessageTemplate` to compute the message; it is cleared after the deletion succeeds or fails, or when the dialog is cancelled. Calling `delete(itemId)` without item works as before.

```javascript
const deleteElement = document.querySelector('dile-crud-item-delete');
deleteElement.confirmMessageTemplate = (item) => html`Delete the tag <strong>${item.name}</strong>?`;
deleteElement.delete(tag.id, tag);
```

When used inside `dile-crud`, the item is passed automatically and the template is taken from the [`templates.deleteConfirmMessage`](/crud/resource-config/#templates) configuration property.

### Events

- **delete-success**: This event is dispatched when a delete operation is successfully completed. The event detail is `{ msg, previousDetail }`: the message of the API response (read with the response adapter) and the detail of the `ajax-success` event of the `dile-ajax` component.
- **delete-error**: This event is dispatched when a delete operation results in a server error. The event detail includes an error message and the previous detail provided by the `dile-ajax` component.

## Configuration

To properly implement this component, we recommend familiarizing yourself with the configuration processes described in the [CRUD library documentation](/crud/).

## Examples

### Full selection and deletion example

This is a complete example of selecting an item in a select field and deleting it. The data is retrieved using a `dile-ajax` component and displayed via a basic `dile-select`.

The example demonstrates the entire flow of selecting the item in order to then use the `dile-crud-item-delete` component. It illustrates that the process of selecting the item is actually much more labor-intensive than the deletion itself.

```html:preview
<script type="module">
import '@dile/crud/components/item-delete/crud-item-delete.js'
import '@dile/crud/components/ajax/ajax.js';
import '@dile/ui/components/select/select.js';
import '@dile/ui/components/button/button.js';
import { LitElement, html, css } from 'lit';

class DemoDelete extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      countries: { type: Array },
    };
  }

  constructor() {
    super();
    this.countries = [];
  }

  firstUpdated() {
    this.elselect = this.shadowRoot.querySelector('dile-select')
    this.elajax = this.shadowRoot.getElementById('elajax');
    this.elajax.generateRequest();
  }

  render() {
    return html`
      <dile-crud-item-delete
        endpoint="https://timer.escuelait.com/api/countries"
        @delete-success="${this.deleteSuccess}"
      ></dile-crud-item-delete>
      <dile-ajax
        id="elajax"
        url="https://timer.escuelait.com/api/countries"
        method="get"
        @ajax-success=${this.ajaxSuccess}
      ></dile-ajax>
      <dile-select label="Country to delete">
        <select slot="select">
          <option value="0">Select a country</option>
          ${this.countries.map(country => html`<option value="${country.id}">${country.name}</option>`)}
        </select>
      </dile-select>
      <dile-button @click="${this.delete}">Delete</dile-button>
    `;
  }

  ajaxSuccess(e) {
    this.countries = e.detail.data;
  }

  delete() {
    let id = this.elselect.value;
    if(id != 0) {
      this.shadowRoot.querySelector('dile-crud-item-delete').delete(id);
    }
  }

  deleteSuccess() {
    this.elajax.generateRequest();
    this.elselect.value = 0;
  }
}
customElements.define('demo-delete', DemoDelete);
</script>
<demo-delete></demo-delete>
```
