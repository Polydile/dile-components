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
npm i @dile/ui @dile/iconlib
```

## Usage

To use DileFormMixin you only need to extend your custom element class with the mixin.

```javascript
import { DileForm } from '@dile/ui/mixins/form/index.js';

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
- **validationMessages**: Object overriding the default validation messages, by rule or by field and rule, e.g. `{ required: 'Mandatory field', 'email.required': 'Enter your email' }`. The field message wins. Array fields (`items[]`) also use `items.required` and `items.*.required`. `{label}` is replaced with the label of the field. Messages of the field's own validation go here too, by field and reason, e.g. `'date.beforeMin'` (see [Validation](#validation)).
- **language**: String, language of the default validation messages (`en` or `es`). The fields of the form use it too, for their own errors. See [Language of the messages](#language-of-the-messages).
- **skipHidden**: Boolean, attribute `skip-hidden`. Does not validate the fields the user cannot see. See [Hidden fields](#hidden-fields).

### Methods

- **getData()** Gets the data object represented by the form elements.
- **setData(data)** Set the values in the form elements using the data object provided in the argument. Keys not present in the data object (`undefined`) are ignored, so partial updates are supported. Keys with a `null` value clear the corresponding element (calling its `clear()` method if it exists, or setting its value to `""`).
- **clearData()** Clear the form. Try to call a clear() method on all form elements. If this method does not exists only set the value of the element to "". 
- **resetData()** Set the form elements to it's initial state.
- **showError(name, error)** Show an error message in the element with the name provided in the argument. `error` can also be an array of messages, like the validation errors of Laravel: the first one is shown, as in the frontend validation.
- **clearErrors()** Clear all error messages in the form. A field that showed a help text in `message` before the error shows it again (see [Help texts](#help-texts)).
- **showErrors(errors)** Show errors in various elements of the form, using the errors object provided in the argument. It also dispatches [dile-reveal](#fields-inside-collapsed-containers) from every errored field, so the closed containers that hold them open. It does not move the focus.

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
- **validateField(name)** Validates a single field, showing or clearing its error. Returns a promise with the message, or `''` when the field is valid. It does not reveal the field: live validation never opens containers.
- **focusField(node)** Reveals a field (`dile-reveal`), waits for its containers to open and moves the focus to it. Returns a promise.
- **focusFirstError()** Focuses the first errored field, in DOM order. Useful after `showErrors()` with errors from the server. Returns a promise with the field, or `null`.
- **revealField(node)** Dispatches `dile-reveal` from a field. Returns a promise that resolves when its containers are ready.

### Validation

> The [Validation](/validation/) section groups everything about frontend validation: rules, live validation, messages, the CRUD and native forms. This section explains the `validate()` method of `DileForm`.

`validate()` checks every field of the form, shows the errors in the fields with the same mechanism as `showErrors()`, moves the focus to the first invalid field and returns a promise with the result:

```javascript
const { valid, errors } = await form.validate();
if (valid) {
  send(form.getData());
}
// errors: { name: 'This field is required.', 'items.0': '...' }
```

The `errors` object has the same shape as the one received by `showErrors()`, `{ fieldName: message }`, so client and server errors are displayed the same way. Elements of array fields (`name="items[]"`) use the `items.0` key. When a single field has the array as its value, like [dile-combobox](/components/dile-combobox/) with `multiple` (`name="items"`), the errors with the keys `items.0`, `items.1`... are shown in that field: its own error (`items`) if there is one, or else the first. Server errors with an array of messages per field (`{ name: ['msg1', 'msg2'] }`) are also accepted by `showErrors()`, which shows the first message; `dile-ajax-form` already flattens them to this shape (see [save-error](/crud/ajax-form/)).

For each field, the first error found wins, in this order:

1. **Required**: fields with the `required` property or attribute must have a value. A field is empty when its `isEmpty()` method returns `true` or, without that method, when its value is `undefined`, `null`, an empty or whitespace-only string or an empty array. `false` is a value: `dile-checkbox` and `dile-switch` implement `isEmpty()` so, as in HTML, a required checkbox must be checked. Native checkboxes and radios use their `checked` state.
2. **Field's own validation**: fields with a `getValidationError()` method report their own errors, like an impossible date in `dile-datepicker` or `dile-time-picker`, an incomplete `dile-input-mask`, an invalid `dile-input-phone` or a text that is not a number in `dile-input-money`, `dile-input-integer`, `dile-input-percentage` and `dile-input-number`. The method returns the message, or `''` when the value is valid. The form passes it `{ messages }`, the messages of `validationMessages` for that field by reason: `{ 'date.beforeMin': 'Too old.' }` gives `{ beforeMin: 'Too old.' }` to the `date` field. `dile-datepicker`, `dile-time-picker` and `dile-input-mask` (reasons `invalid` and `incomplete`) use them before their default texts (their own `validationMessages` property still wins), so all the messages of a form can live in one place.
3. **Rules**: with the [DileFormValidation](/validation/dile-form-validation-mixin/) mixin of the optional `@dile/validation` package, rules like `email`, `minLength` or `pattern`, and live validation. Technically, any object assigned to the `validator` property of the form with a `validateField(node, { name, value, form })` method returning a message (or `''`) is used in this step.

Disabled and readonly fields are not validated, as in native forms.

#### Help texts

Many fields show a help text with their `message` property, the same property used for the errors. When the form shows an error in a field, it remembers the message the field had without error, and shows it again when the error is cleared: with `clearErrors()`, with `validateField()` or when the live validation of [DileFormValidation](/validation/dile-form-validation-mixin/) finds the new value valid. The fields without error are not touched, so their help text stays when the form validates.

```html
<dile-input name="dir3" label="DIR3 code" message="Nine letters or digits."></dile-input>
```

#### Hidden fields

Hidden fields are validated, as in Laravel and native forms. A field hidden with `display: none` (for example, a section shown only for some types of customer) can then block the form with an error the user cannot see. When this happens with the first invalid field, `validate()` writes a warning in the console.

Add the `skip-hidden` attribute (property `skipHidden`) to the form to skip the fields whose `checkVisibility()` is `false`, in `validate()`, `validateField()` and live validation:

```html
<my-customer-form skip-hidden></my-customer-form>
```

Keep in mind that the server still validates the values of these fields: clear them when you hide them, or skip their rules with a condition (see [conditional rules](/validation/declaring-rules/#conditional-rules)). Do not use `skip-hidden` when the fields can be inside collapsed containers that hide them with `display: none`: they would be skipped instead of [revealed](#fields-inside-collapsed-containers).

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
- **getValidationError({ messages })** (optional): returns the error message of the field, or `''` when it is valid. It must not change the field state; the form shows the error. `messages` has the messages of the form for this field, by reason (see above): use them before your default texts.
- **getFieldOwnMessages(name)** (method of the form): the object passed as `messages`.
- **focus()** (optional): used to focus the first invalid field. Without it, the form focuses the first focusable element inside the field.

The same contract is used by the Dile fields in native forms, without `DileForm`. See [DileNativeValidity](/validation/dile-native-validity-mixin/).

#### Fields inside collapsed containers

A field with an error may be inside a closed container, like a `dile-slide-menu`, where it can't be seen nor focused. To show it, the form dispatches the **dile-reveal** event from the field (bubbles, composed), inspired by `hidden="until-found"` and `beforematch` in HTML:

- `showErrors()` (and so `validate()`) dispatches it from every errored field, without moving the focus.
- `focusField()` (used by `validate()` for the first invalid field and by `focusFirstError()`) dispatches it, waits for the containers and then moves the focus.

Its `detail` is `{ field, waitFor }`. Every container between the field and the document receives it; the closed ones open themselves and push to `waitFor` a promise that resolves when the field can take the focus. Nested containers open each one its own.

These components take part: [dile-slide-menu](/components/dile-slide-menu/), [dile-card-slide](/components/dile-card-slide/), [dile-accordion-item](/components/dile-accordion/) (in a `dile-accordion` only the item of the first error opens) and [dile-pages](/components/dile-pages/) (selects the page of the first error, with its linked `dile-tabs`).

Any element can be a container too. Listen to the event in the container itself, open it and push a promise to `waitFor`:

```javascript
class MyCollapsible extends LitElement {
  constructor() {
    super();
    this.addEventListener('dile-reveal', (e) => {
      if (!this.opened) {
        this.opened = true;
        // resolves when the content is rendered and no longer inert
        e.detail.waitFor.push(this.updateComplete);
      }
    });
  }
}
```

Don't stop the propagation of the event: other containers above may also need to open.

#### Wrapping a field

An app often has its own field components that render a Dile field inside, like a `my-vat-select` that wraps a `dile-select` with the VAT options. The wrapper is the element with the `name`, so it is the field that `DileForm` validates. The `DileFieldWrapper` mixin and the `fieldProps()` directive connect it with the inner field, so you don't need to forward every property by hand:

```javascript
import { LitElement, html } from 'lit';
import { DileFieldWrapper, fieldProps, DileEmitChange } from '@dile/ui/mixins/form/index.js';
import '@dile/ui/components/select/select.js';

class MyVatSelect extends DileFieldWrapper(DileEmitChange(LitElement)) {
  static get properties() {
    return {
      label: { type: String },
      value: { type: String },
    };
  }

  render() {
    return html`
      <dile-select ${fieldProps(this)} label=${this.label} .value=${this.value ?? ''}
        @element-changed=${(e) => this.value = e.detail.value}>
        <select slot="select">
          <option value="">Choose a rate</option>
          <option value="21">21%</option>
          <option value="10">10%</option>
        </select>
      </dile-select>
    `;
  }

  updated(changed) {
    if (changed.has('value')) {
      this.emitChange();
    }
  }
}
customElements.define('my-vat-select', MyVatSelect);
```

```html
<my-vat-select name="vat" label="VAT" required></my-vat-select>
```

- **The mixin declares the properties of the field contract**: `required` (reflected), `errored`, `message`, `disabled`, `readonly` and `hideErrorOnInput`.
- **`fieldProps(host)`** is an element directive. On every render it copies those properties to the element, so the inner field shows the required indicator and the error message, and registers it as the inner field of the host (`innerField`, or `innerFields` when there are several).
- **The mixin delegates on the inner field**: `focus()`, `isEmpty()` (or `isEmptyValue(this.value)` when the inner field has no `isEmpty()`), `getValidationError()` (so the own error of a wrapped `dile-datepicker` is reported) and `clearError()`. With several inner fields, `getValidationError()` returns the first error and `clearError()` clears all of them. Override these methods to combine the inner fields in other ways.
- When the inner field removes its own error while the user types (`hideErrorOnInput`), the wrapper takes that state, so the [live validation](/validation/live-validation/) of `DileFormValidation` works as with any other field.
- `dile-reveal` is dispatched from the wrapper, so it reaches the containers that hold it as usual.

The wrapper still owns its `value` and dispatches `element-changed` (with `DileEmitChange`) for the form.

##### Wrappers in native forms

By default a wrapper is not form-associated: it works with `DileForm`, but inside a plain `<form>` it is not validated and its value is not sent. Declare `static formAssociated = true` to make it work like the Dile fields there:

```javascript
class MyVatSelect extends DileFieldWrapper(DileEmitChange(LitElement)) {
  static formAssociated = true;
  // ...the same properties, render() and updated() as above
}
```

- The mixin attaches the `ElementInternals` in `this.internals`. Don't call `attachInternals()` yourself: an element can only attach them once.
- It applies [DileNativeValidity](/validation/dile-native-validity-mixin/): a `required` wrapper without value is `valueMissing` and the own error of the inner field (`getValidationError()`) is a `customError`, so they block the native submit. `checkValidity()`, `reportValidity()`, `setCustomValidity()`, `:invalid` and the `user-invalid` attribute work as in the Dile fields.
- The browser shows its error message next to the control of the inner field (`validityAnchor`).
- The form sends the `value` of the wrapper, through its `formValue` getter: strings as they are, arrays as one entry per item, `null` / `undefined` as no entry and `String(value)` for the rest. Override `formValue` to send something else.
- A form reset restores the first value of the wrapper and clears its error.
- The inner field lives in the shadow DOM of the wrapper, so it is not a control of the form: only the wrapper is validated and sent.

Without `formAssociated`, the native validation API of the mixin is inert: `willValidate` is `false` and `checkValidity()` returns `true`.

#### Language of the messages

The validation messages are available in English and Spanish. They follow the `language` property of the form, the closest `lang` attribute, the default language set with `setDefaultLanguage()` or the `lang` attribute of the document. See [Messages and languages](/validation/messages/).

#### Template Methods for Data Transformation

The following are template methods that can be overridden in your component to adapt data structure before sending or receiving data:

- **adaptDataOut(data)** Template method called by `getData()` before returning the data. Override this method to transform the structure of outgoing data. By default, it returns the data without any modifications.

- **adaptDataIn(data)** Template method called by `setData()` before setting the form values. Override this method to transform the structure of incoming data. By default, it returns the data without any modifications.

##### Example: Using data adaptation methods

```javascript
import { DileForm } from '@dile/ui/mixins/form/index.js';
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

