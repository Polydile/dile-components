---
title: Form
tags: formData
element: DileForm
package: '@dile/ui'
summary: Adds getData, setData, validation and other form automations to your custom elements.
---

# DileForm

Mixins to apply more functionality to forms in order to generate some automatisms and avoid to duplicate code when you use forms in your applications.

## Installation

```bash
npm i @dile/ui
```

## Usage

To use DileFormMixin you only need to extend your custom element class with the mixin.

```javascript
import { DileForm } from '@dile/ui/mixins/form';

class MyElement extends DileForm(LitElement) {
  // your custom element code...
}
```

## Create a form using the CLI

Dile Components provides a CLI that offers the essential scaffolding for a form component, where the DileForm mixin is applied.

Once the [CLI is installed](/cli/), you can create form components with this command:

```bash
dile g-form <component-name>
```

This command will create the component in the folders defined in `dile.config.js` or, by default, in `src/components` if no configuration file exists. Additionally, it's possible to generate the form with examples of various components already included, to facilitate the integration of diverse form fields.

To see the complete help for this command, run it like this:

```bash
dile g-form --help
```

### Form element requirements

This mixin apply some methods to the components to recognize and operate whith forms. To be recognized the form elements should have:

- The "name" attribute to inform the form that this element is part of the form.
- The "value" property to get or set the value of the element.

It works with native form elements or custom elements, as long as they have the value and name property.

#### Optional requirements

Optionally, the form fields can have properties designed to conveniently display validation errors.

These properties are:

- **errored**: Boolean, true when there is an error in this field
- **message**: String, containing a message to display the error description

These properties are available in all form elements found in the `@dile/ui` form components catalog.

### Properties 

- **setOnInit**: Object to set its properties in the form when the component initializes
- **novalidate**: Boolean, disables the validation: `validate()` always returns a valid result.
- **validationMessages**: Object overriding the default validation messages, e.g. `{ required: 'Mandatory field' }`.
- **language**: String, language of the default validation messages (`en` or `es`). Defaults to the `lang` attribute of the document, then English.

### Methods

- **getData()** Gets the data object represented by the form elements.
- **setData(data)** Set the values in the form elements using the data object provided in the argument. Keys not present in the data object (`undefined`) are ignored, so partial updates are supported. Keys with a `null` value clear the corresponding element (calling its `clear()` method if it exists, or setting its value to `""`).
- **clearData()** Clear the form. Try to call a clear() method on all form elements. If this method does not exists only set the value of the element to "". 
- **resetData()** Set the form elements to it's initial state.
- **showError(name, error)** Show an error message in the element with the name provided in the argument.
- **clearErrors()** Clear all error messages in the form.
- **showErrors(errors)** Show errors in various elements of the form, using the errors object provided in the argument

```javascript
showErrors({
  name: 'Please complete your name', 
  age: 'your age should be greater than 18 years old'
})
```

In the above code "name" and "age" are the ```name``` of the form element that shoud have a displayed error. 

The requirements to display the error on the component are: 

- `errored` boolean property
- `message` string property

- **validate(options)** Validates the form. See [Validation](#validation).
- **validateField(name)** Validates a single field, showing or clearing its error. Returns a promise with the message, or `''` when the field is valid.

### Validation

`validate()` checks every field of the form, shows the errors in the fields with the same mechanism as `showErrors()`, moves the focus to the first invalid field and returns a promise with the result:

```javascript
const { valid, errors } = await form.validate();
if (valid) {
  send(form.getData());
}
// errors: { name: 'This field is required.', 'items.0': '...' }
```

The `errors` object has the same shape as the one received by `showErrors()`, so client and server errors are displayed the same way. Elements of array fields (`name="items[]"`) use the `items.0` key.

For each field, the first error found wins, in this order:

1. **Required**: fields with the `required` property or attribute must have a value. A field is empty when its `isEmpty()` method returns `true` or, without that method, when its value is `undefined`, `null`, an empty or whitespace-only string or an empty array. `false` is a value: `dile-checkbox` and `dile-switch` implement `isEmpty()` so, as in HTML, a required checkbox must be checked. Native checkboxes and radios use their `checked` state.
2. **Field's own validation**: fields with a `getValidationError()` method report their own errors, like an impossible date in `dile-datepicker` or `dile-time-picker`, an incomplete `dile-input-mask` or an invalid `dile-input-phone`. The method returns the message, or `''` when the value is valid.
3. **Rules**: with the [DileFormValidation](/mixins/dile-form-validation-mixin/) mixin of the optional `@dile/validation` package, rules like `email`, `minLength` or `pattern`, and live validation. Technically, any object assigned to the `validator` property of the form with a `validateField(node, { name, value, form })` method returning a message (or `''`) is used in this step.

Disabled and readonly fields are not validated, as in native forms.

`validate()` accepts an options object:

- **showErrors**: Boolean, default `true`. With `false`, the form only returns the result, without changing the fields or the focus.
- **focus**: Boolean, default `true`. Moves the focus to the first invalid field.

After validating, the form dispatches the **dile-form-validated** event (bubbles, composed) with `{ valid, errors }` in its `detail`.

```html
<my-form>
  <!-- in the template of my-form -->
  <dile-input name="name" label="Name" required></dile-input>
  <dile-checkbox name="terms" required>I accept the terms</dile-checkbox>
</my-form>
```

#### Field validation contract

Any element can take part in the validation, not only Dile components:

- **required** property or attribute: marks the field as required.
- **isEmpty()** (optional): returns `true` when the field has no value. Overrides the default emptiness criterion.
- **getValidationError()** (optional): returns the error message of the field, or `''` when it is valid. It must not change the field state; the form shows the error.
- **focus()** (optional): used to focus the first invalid field. Without it, the form focuses the first focusable element inside the field.

The same contract is used by the Dile fields in native forms, without `DileForm`. See [DileNativeValidity](/mixins/dile-native-validity-mixin/).

#### Template Methods for Data Transformation

The following are template methods that can be overridden in your component to adapt data structure before sending or receiving data:

- **adaptDataOut(data)** Template method called by `getData()` before returning the data. Override this method to transform the structure of outgoing data. By default, it returns the data without any modifications.

- **adaptDataIn(data)** Template method called by `setData()` before setting the form values. Override this method to transform the structure of incoming data. By default, it returns the data without any modifications.

##### Example: Using data adaptation methods

```javascript
import { DileForm } from '@dile/ui/mixins/form';
import { LitElement } from 'lit';

class MyFormComponent extends DileForm(LitElement) {
  // Transform data structure before returning it
  adaptDataOut(data) {
    return {
      ...data,
      // Custom transformations
      fullName: `${data.firstName} ${data.lastName}`,
    };
  }

  // Transform data structure before setting it
  adaptDataIn(data) {
    return {
      ...data,
      // Custom transformations
      firstName: data.fullName?.split(' ')[0] || '',
      lastName: data.fullName?.split(' ')[1] || '',
    };
  }
}
```

