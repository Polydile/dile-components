---
title: Ajax Form
tags: ajax
element: dile-ajax-form
package: '@dile/crud'
summary: Builds a form that submits itself via Ajax, without writing the HTTP request code.
---

# dile-ajax-form

The `dile-ajax-form` component is designed to create a form that can be automatically submitted via Ajax to the server, without the need to program the HTTP connections.

For its operation, `dile-ajax-form` simply needs to be configured with the appropriate attributes and define the form body in the component's slot.

## Installation

```bash
npm i @dile/crud @dile/ui @dile/iconlib
```

## Usage

Import the dile-ajax-form component.

```javascript
import '@dile/crud/components/ajax-form/ajax-form.js';
```

Use the component.

```html
<dile-ajax-form
  operation="insert"
  endpoint="api/countries"
  actionLabel="Save"
>
  <demo-country-form id="form"></demo-country-form>
</dile-ajax-form>
```

### dile-ajax-form Requirements 

For `dile-ajax-form` to work correctly, the form component provided in the slot needs to have some basic functionalities:

- Allow assigning values to the form fields.
- Allow obtaining a data object with the values of the form fields.
- Display validation errors.

All these functionalities are achieved by applying a mixin to the form found in the `@dile/ui` package called `DileForm`.

You can read the [documentation of the `DileForm` mixin](/mixins/dile-form-mixin/) for more information.

Optionally, the form can implement an async `prepareData()` method. If it exists, `dile-ajax-form` calls it and waits for it to finish before getting the data with `getData()`. This is useful when some value has to be computed asynchronously before sending the form, like the cropped image of [dile-image-uploader](/crud/image-uploader/).

```javascript
async prepareData() {
  this.computedValue = await computeSomethingAsync();
}

adaptDataOut(data) {
  return { ...data, computed: this.computedValue };
}
```

### Frontend validation

Before sending, `dile-ajax-form` calls the `validate()` method of the form, if it has one (every form with the [DileForm mixin](/mixins/dile-form-mixin/#validation) has it). When the form is not valid, the request is not sent: the fields show their errors, the first invalid field gets the focus, the component shows a feedback message and dispatches `dile-ajax-form-invalid`.

`DileForm` checks the `required` fields and the fields' own errors (an impossible date, an incomplete mask...). For rules like `email`, `minLength` or `pattern`, apply the [DileFormValidation](/validation/dile-form-validation-mixin/) mixin of `@dile/validation` to the form. Validation runs before the optional `prepareData()`.

The server keeps validating the data: its errors are shown in the fields as usual (`save-error`). As with the frontend validation, the fields with errors are revealed when they are inside closed containers (`dile-slide-menu`, `dile-accordion-item`...) and the first one gets the focus, with the `focusFirstError()` method of the form, if it has one. See [fields inside collapsed containers](/mixins/dile-form-mixin/#fields-inside-collapsed-containers).

The rules can also come from the component with the `validationSchema` property, which is how [the CRUD configuration](/crud/resource-config/#validation) sets different rules for insert and update with the same form:

```javascript
const ajaxForm = document.querySelector('dile-ajax-form');
ajaxForm.validationSchema = { password: 'required|minLength:8' };
```

The schema is handed to the form with `setValidationSchema(schema, { operation, messages })`. If the form doesn't have that method (it has no `DileFormValidation` mixin), the component logs a warning and the schema is ignored.

> **Note:** forms with fields that validate themselves (`dile-datepicker`, `dile-time-picker`, `dile-input-mask`, `dile-input-phone`, `dile-input-money`, `dile-input-integer`, `dile-input-percentage`, `dile-input-number`) now block the submission of invalid values. Use `skipValidation` to send the data without validating, as before.

> A [Dile Components CLI](/cli/) command can generate the scaffolding for form components suitable for working with ajax-form. You can find the complete information on the [DileForm mixin](/mixins/dile-form-mixin/) documentation page.

### Properties

- **operation**: String, can have two possible values: "insert" or "update".
- **method**: String, the HTTP method to be used when sending form data (e.g., 'get', 'post', 'put', 'patch', 'delete'). This property is only considered if no value has been defined in the `operation` property.
- **endpoint**: String, the URL of the web service with the resource to be inserted or edited.
- **actionLabel**: String, the text that will appear on the form submission button.
- **cancelLabel**: String, the text of the cancel button (see `showCancelButton`). Defaults to a translated "Cancel".
- **data**: Object, the data object that will be sent to the endpoint, which is automatically obtained by querying the form fields.
- **relatedId**: String, the identifier of the record to be edited. This is only used in the case of an update operation.
- **loadOnInit**: Boolean, indicates whether the form should automatically load and display the data of the record with the ID specified in `relatedId`.
- **buttonSmall**: Boolean, where a value of `true` indicates that the button should be smaller.
- **formIdentifier**: String, the identifier (ID attribute) of the form element provided in the slot, which contains the fields from which data will be retrieved or displayed. The default value is "form".
- **setDataOnInit**: Boolean, if `true`, indicates that the component should use the object provided in the `data` property to populate the form fields upon initialization. This can be useful when you have an insert form that you want to prepopulate with specific values in the form fields.
- **responseAdapter**: An object with a series of methods used to adapt the response data from the API used by the form. See the configuration section below for more details.
- **language**: String, the feedback messages language. Available 'en', 'es'. When not set, it is resolved from the page (closest `lang` attribute, `setDefaultLanguage()`, `<html lang>`), falling back to 'en'. When set, it is also handed to the form for its validation messages, if the form has no `language` of its own.
- **sendDataAsFormData**: Boolean, default false. If sendDataAsFormData property is set to true, the `dile-ajax-form` component will send a formData object to the server instead of a JSON object.
- **showCancelButton**: Boolean, default false. If true, this componente renders a cancel button. If the cancel button is pressed the component will dispatch a `form-canceled` custom event.
- **inline**: When this property is set to true, the form is displayed inline (in a row).
- **actionIcon**: Icon shown instead of the text of the submit button, which is still its accessible name, as the `icon` property of `dile-icon`: a `"family.name"` string of [dile-iconlib](/icons/dile-iconlib/) (import its module) or a Lit template.
- **cancelIcon**: Icon shown instead of the text of the cancel button, which is still its accessible name, as the `icon` property of `dile-icon`: a `"family.name"` string of [dile-iconlib](/icons/dile-iconlib/) (import its module) or a Lit template.
- **disableClearAfterInsert**: Boolean, if set to `true`, the form will retain its input values after a successful insert operation. See additional details in the "Form cleanup after insert operations" section below.
- **hideActions**: Boolean, default false. If the hideActions property is set to true, the `dile-ajax-form` component will not display the action buttons. In that case, you need to create your own action buttons and call the `doAction()` method to perform the required action.
- **skipValidation**: Boolean, default false. Sends the form without calling its `validate()` method.
- **validationSchema**: Object, validation rules `{ field: rules }` handed to the form with `setValidationSchema()`. Needs the [DileFormValidation](/validation/dile-form-validation-mixin/) mixin in the form. See [Frontend validation](#frontend-validation).
- **validationMessages**: Object, validation messages handed to the form together with `validationSchema`, e.g. `{ required: 'Mandatory field' }`.

### Methods

- **loadData()**: Loads the data of the item to be edited. The identifier of the item must be specified in the corresponding `relatedId` property.
- **doAction()**: Performs the form submission operation as if the form submission button had been clicked.
- **clearErrors()**: Clears all validation errors that the form or the component itself is displaying.
- **clearFeedback()**: Clears the feedback messages that the form is displaying. This does not include the feedback messages of the form elements.
- **initData()**: Sends the values from the object stored in the component's `data` property to the corresponding form fields.
- **clearForm()**: Clear the form data.
- **validateForm()**: Validates the form as it is done before sending. Returns a promise with `true` when the form can be sent.

### Custom Events

- **dile-ajax-form-get-error**: This event is dispatched when the form encounters an error while receiving data from the server that it needs to display in its fields, based on the item being edited. The detail has two properties: `msg`, with the error message, and `previousDetail`, with the full `ajax-error` detail received via Ajax.
- **dile-ajax-form-loaded**: This event is dispatched when the form has successfully finished loading the data of the resource to be edited. The detail has two properties: `data`, containing the value evaluated as the loaded data, and `previousDetail`, providing the full server response detail, including all originally received fields.
- **save-error**: This event is dispatched when errors are encountered while saving data in the form. The detail contains three pieces of data: `msg`, with the server's message; `validationErrors`, with the validation errors of the response as `{ fieldName: message }`, the same shape as the errors of the frontend validation (the server arrays of messages are flattened to their first message, and it is `{}` when there are no errors); and `previousDetail`, with the complete Ajax response from the server.
- **save-success**: This event is dispatched when the form has been successfully saved. The detail sends three properties: `data`, with the evaluated data from the response; `msg`, with the server's response message; and `previousDetail`, with the complete Ajax response from the server.
- **dile-ajax-form-invalid**: Dispatched when the form is not sent because its `validate()` method found errors. The detail has the `errors` object, `{ fieldName: message }`.
- **form-canceled**: This event is dispatched when the cancel button is pressed. The form data is located in the event `detail.data` and a boolean `detail.isDirty` form state property.

> The component is based on `dile-ajax`, so you can also listen for the custom events documented in that component.

## CSS Custom Properties

You can customize the form using these CSS Custom Properties.

Custom property | Description | Default
----------------|-------------|---------
--dile-ajax-form-actions-margin-top | Margin top on the action button | 1rem
--dile-form-actions-gap | Gap between action buttons | 1.2rem
--dile-form-actions-justify-content | Flex justify content for action buttons | flex-start
--dile-ajax-form-cancel-button-background-color | Cancel button background color style | transparent
--dile-ajax-form-cancel-button-text-color | Cancel button text color style | --dile-on-background-color or #303030
--dile-ajax-form-cancel-button-border-color | Cancel button border color style | transparent
--dile-ajax-form-cancel-button-hover-background-color | Cancel button hover background color style | transparent
--dile-ajax-form-cancel-button-hover-text-color | Cancel button hover text color style | --dile-on-background-color or #303030
--dile-ajax-form-cancel-button-hover-border-color | Cancel button hover border color style | --dile-on-background-color or #303030
--action-icon-color | Color of submit icon button when actionIcon property is defined | --dile-primary-color or #674cdc
--cancel-icon-color | Color of cancel icon button when cancelIcon property is defined | #d74c3c
--inline-gap | Gap between form and action button when form is inline | 1rem

### Attributes for Styling

- **hidefeedback**: When this attribute is set, the form does not display feedback messages. The `display` CSS property of the feedback element is set to `none`.

## Configuration

The `dile-form-ajax` component is designed to adapt to different types of APIs and websites. It can define various types of requests and handle different types of responses.

### Customize the HTTP request

The `dile-ajax-form` component uses [dile-ajax](/crud/ajax/) under the hood to make the request to the server. In turn, `dile-ajax` uses [Axios](https://axios-http.com/) as the library for HTTP connections.

If you need to customize how `dile-ajax-form` uses Axios to make Ajax connections to the server, please refer to the documentation for `dile-ajax`.

### Response Configuration

The `dile-ajax-form` component sends and receives data via HTTP requests to a REST API. To extract the necessary data in each case, the API uses a default behavior that works with typical REST APIs.

To customize the component's behavior, allowing it to adapt to any type of API response, you can pass a custom adapter using the `responseAdapter` property.

```html
<dile-ajax-form
  operation="insert"
  endpoint="customized-api/users"
  .responseAdapter=${customizedResponseAdapter}
>
  <resource-form id="form"></resource-form>
</dile-ajax-form>
```

You can find more information on how to create custom adapters on the [Response Adapter page](/crud/response-adapter/).

## Form Cleanup After Insert Operations

By default, forms are automatically cleared after a successful insert operation. This behavior ensures a clean state for subsequent insertions and avoids unintentional re-submissions of the same data.

### Preventing Automatic Cleanup

If you wish to retain the form's data after an insert operation, you can use the **`disableClearAfterInsert`** property. Setting this property to `true` prevents the automatic cleanup and keeps the form's current values intact.

### Implementing Custom Cleanup

For scenarios requiring a tailored cleanup process, you can override the **`clearData()`** method in the form provided via the slot to the `dile-ajax-form component`. This method is responsible for clearing the form's fields and is invoked automatically when cleanup is required.

The **`clearData()`** method is inherited by the form when it applies the `DileForm` mixin. The default implementation performs a generic cleanup of the form fields. However, you can override it in your custom forms to implement specific behaviors as needed.

#### Example: Overriding `clearData()`

```javascript
import { LitElement } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';

class CustomForm extends DileForm(LitElement) {
  clearData() {
    this.shadowRoot.querySelector('#specificField').value = '';
  }
}

customElements.define('custom-form', CustomForm);
``` 

This flexibility allows you to adapt the cleanup behavior to match your application's requirements.


## dile-ajax demos

### Form Component used on dile-ajax-form

Before we start looking at the demos of `dile-ajax-form`, let's include an example of a form that uses the `DileForm` mixin. This mixin provides all the necessary functionality for easy integration with `dile-ajax-form`.

{% include "componentes-crud/country-form.md" %}

### Insert Ajax demo

```html:preview
<script type="module">
    import '@dile/crud/components/ajax-form/ajax-form.js';
</script>
<dile-ajax-form
  id="ajaxelement"
  operation="insert"
  endpoint="https://timer.escuelait.com/api/countries"
  actionLabel="Save"
>
  <demo-country-form id="form"></demo-country-form>
</dile-ajax-form>
```

### Update form example

```html:preview
<dile-ajax-form
  id="ajaxupdate"
  operation="update"
  relatedId="1"
  loadOnInit
  endpoint="https://timer.escuelait.com/api/countries"
  actionLabel="Save"
>
  <demo-country-form id="form"></demo-country-form>
</dile-ajax-form>
```
