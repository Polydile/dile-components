---
title: Steps Form
tags: ajax
element: dile-steps-form
package: '@dile/crud'
summary: Multi-step form (wizard) that loads a resource and saves every step via Ajax.
---

# dile-steps-form

The `dile-steps-form` component builds a multi-step form, also known as a wizard. It loads the data of a resource from the server, distributes it among the forms of every step, and saves each step via Ajax when the user moves forward.

The family has two public components:

- **dile-steps-form**: the container. It loads the resource, displays the [dile-steps](/components/dile-steps/) indicator and the current step, manages the navigation and shows inline feedback messages.
- **dile-step-form**: every step. It wraps a form component and saves its data to its own endpoint.

## Installation

```bash
npm i @dile/crud @dile/ui @dile/iconlib
```

## Usage

Import the components.

```javascript
import '@dile/crud/components/steps-form/steps-form.js';
import '@dile/crud/components/steps-form/step-form.js';
```

Place the `dile-step-form` elements as direct children of `dile-steps-form`. Every step contains a form component in its `form` slot.

```html
<dile-steps-form heading="New order" endpoint="/api/orders/1">
  <dile-step-form label="Customer" endpoint="/api/orders/1/customer">
    <order-customer-form slot="form"></order-customer-form>
  </dile-step-form>
  <dile-step-form
    label="Shipping"
    endpoint="/api/orders/1/shipping"
    alternativeExit
    alternativeExitLabel="Save as draft"
  >
    <order-shipping-form slot="form"></order-shipping-form>
  </dile-step-form>
  <dile-step-form label="Summary" endpoint="/api/orders/1/summary" endLabel="Place order">
    <order-summary-form slot="form"></order-summary-form>
  </dile-step-form>
</dile-steps-form>
```

This is how it works:

1. When `endpoint` is set, `dile-steps-form` loads the resource with a GET request and calls `setData()` on the form of every step.
2. When the user presses the next button, the step sends the result of the form `getData()` to its own endpoint (PATCH by default).
3. If the step is saved, the container moves to the next step. Validation errors are displayed in the form with `showErrors()`.
4. When the last step is saved, the container dispatches `dile-steps-form-complete`. The component does not navigate anywhere: listen to this event to decide what to do next.

### Form requirements

The form inside every step must implement `getData()`, `setData(data)` and `showErrors(errors)`, the same contract used by [dile-ajax-form](/crud/ajax-form/). You can get all of them applying the [DileForm mixin](/mixins/dile-form-mixin/) of `@dile/ui`.

Every form receives the whole resource in `setData()`, so each one picks the fields it needs.

Before saving a step, its form is validated with its `validate()` method, if it has one (see [DileForm validation](/mixins/dile-form-mixin/#validation)). If it is not valid, the step is not saved, `dile-step-form-invalid` is dispatched and the container shows a feedback message ("Check the highlighted fields", translated; hidden with `hideFeedback`) while the form shows the errors and focuses the first one. The alternative exit (e.g. "Save as draft") saves without validating, unless the step has `validateAlternativeExit`.

### Validating the previous steps

Each step validates only its own form when it is saved. With `freeNavigation` the user can jump to the last step and finish without validating (or saving) the previous ones. That is the default, useful when the server validates the whole resource at the end (for example, an invoice draft that can stay incomplete).

Set `validatePreviousSteps` to check the previous steps when the last step is saved with the next button. After the form of the last step is valid, the forms of the previous steps are validated without showing errors. If one is not valid, the last step is not saved: the first invalid step is shown, its form shows the errors and focuses the first one, and that step dispatches `dile-step-form-invalid`.

```html
<dile-steps-form endpoint="/api/invoices/1" freeNavigation validatePreviousSteps>
  ...
</dile-steps-form>
```

Steps with `skipValidation` and forms without a `validate()` method are not checked. The alternative exit never checks the previous steps. The previous steps are only validated, not saved: each step is still saved to its own endpoint when the user submits it.

### Alternative exit

A step can show a secondary action with the `alternativeExit` and `alternativeExitLabel` properties, for example "Save as draft". It saves the step and finishes the wizard, dispatching `dile-steps-form-complete` with `alternativeExit: true`, even if it is not the last step.

When the alternative exit is used, the step adds the field `alternativeExit: true` to the data sent to the server. You can change the name of that field with `alternativeExitField`, or set it to an empty string to not send it.

### Sharing data between steps

By default the forms only receive data when the resource is loaded. If a step needs the data returned by the server when another step is saved, set the `refreshOnSave` attribute on it.

```html
<dile-step-form label="Lines" endpoint="/api/invoices/1/lines" refreshOnSave>
  <invoice-lines-form slot="form"></invoice-lines-form>
</dile-step-form>
```

> Only use `refreshOnSave` when the server returns the data that the form needs. Otherwise the form could lose the values it was displaying.

You can also call the `reload()` and `setData()` methods of the container.

## dile-steps-form

### Properties

- **endpoint**: String, URL of the resource loaded with a GET request to fill the forms.
- **heading**: String, title displayed in the header, before the label of the current step. Up to version 2 it was `title`: renamed because `title` is also the native attribute of the tooltip.
- **steps**: Array, labels of the steps. Optional: by default the `label` of every `dile-step-form` is used.
- **current**: Number, zero-based index of the current step.
- **reached**: Number, highest step index reached.
- **freeNavigation**: Boolean, every step can be selected in the steps indicator, regardless of `reached`.
- **validatePreviousSteps**: Boolean, the last step is only saved (with the next button, not with the alternative exit) when the forms of the previous steps are valid. See [Validating the previous steps](#validating-the-previous-steps).
- **vertical**: Boolean, displays the steps indicator in a vertical layout.
- **prevLabel**, **nextLabel**, **endLabel**: String, default labels for the navigation buttons of every step.
- **responseAdapter**: Object, a [response adapter](/crud/response-adapter/) for the load request. If set, it is also used by every step.
- **hideFeedback**: Boolean, hides the inline feedback messages.
- **language**: String, language of the default texts (`en` or `es`). When not set, it is resolved from the page (closest `lang` attribute, `setDefaultLanguage()`, `<html lang>`), falling back to 'en'. It is passed to every step, and each step hands it to its form for the validation messages.

### Methods

- **navigateTo(index)**: Shows the step at the given index.
- **next()** / **prev()**: Shows the next or the previous step, without saving.
- **reload()**: Loads the resource again from `endpoint`.
- **setData(data)**: Sets the same data in the form of every step.
- **validatePreviousStepForms()**: Validates the forms of the steps before the last one. When one is not valid, shows that step with its errors. Returns a promise of `true` when every previous step is valid. It is called by the last step when `validatePreviousSteps` is set.

### Custom Events

- **dile-steps-form-loading**: Dispatched when the load request starts and ends. The detail has a `loading` boolean.
- **dile-steps-form-loaded**: Dispatched when the resource has been loaded and set in the forms. The detail has the loaded `data`.
- **dile-steps-form-error**: Dispatched when the resource could not be loaded. The detail has `message`, `data`, `errors` and the HTTP `status`, so you can tell a 404 apart from other errors.
- **dile-steps-form-complete**: Dispatched when the last step is saved, or when a step is saved with the alternative exit. The detail has the `data` returned by the server and the `alternativeExit` boolean.

## dile-step-form

### Properties

- **label**: String, label of the step in the steps indicator and in the header.
- **endpoint**: String, URL where the data of the step is saved.
- **method**: String, HTTP method used to save the step. Default `patch`.
- **alternativeExit**: Boolean, shows the alternative exit action.
- **alternativeExitLabel**: String, text of the alternative exit action. The action is only displayed when it has a label.
- **alternativeExitField**: String, name of the field added to the data when the alternative exit is used. Default `alternativeExit`. Empty to not send it.
- **prevLabel**, **nextLabel**, **endLabel**: String, labels of the navigation buttons of this step. `endLabel` is used in the last step.
- **refreshOnSave**: Boolean, the form of this step receives the data returned when another step is saved.
- **sendDataAsFormData**: Boolean, sends the data as `FormData` (for file uploads).
- **responseAdapter**: Object, a [response adapter](/crud/response-adapter/) for the save request.
- **skipValidation**: Boolean, saves the step without calling the `validate()` method of its form.
- **validateAlternativeExit**: Boolean, also validates the form when the alternative exit is used. By default a draft is saved without validation.
- **endValidator**: Function, called before saving the step with the next button, after its own form is valid. The step is not saved when it resolves to `false`. The container sets it on the last step when it has `validatePreviousSteps`.

The container sets `active`, `step`, `steps` and `language` on every step, so you don't need to set them.

### Methods

- **next()**: Saves the step and, if it is saved, moves forward.
- **alternativeNext()**: Saves the step with the alternative exit.

### Custom Events

- **dile-step-form-loading**: Dispatched when the save request starts and ends. The detail has a `loading` boolean.
- **dile-step-form-success**: Dispatched when the step is saved. The detail has the `message` and the `data` returned by the server.
- **dile-step-form-invalid**: Dispatched when the step is not saved because its form is not valid. The detail has the `step` index and the `errors` object.
- **dile-step-form-error**: Dispatched when the step could not be saved. The detail has `message`, the validation `errors` (`{ fieldName: message }`, with the first message of each field) and the HTTP `status`.

All these events bubble and are composed, so you can listen to them on `dile-steps-form` or on any ancestor.

## Labels and translations

The labels of the buttons are resolved in this order: the label of the step, the label defined in the container and the translation of the current `language` ("Previous", "Next" and "Finish" in English). The feedback messages use the message of the server or, if there is none, a translated default text.

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-steps-form-header-font-size | Font size of the header | 1rem
--dile-steps-form-header-color | Color of the header | --dile-on-background-color or #303030
--dile-steps-form-title-font-weight | Font weight of the title in the header | 600
--dile-steps-form-feedback-margin-top | Margin top of the inline feedback | 1rem
--dile-step-next-prev-margin-top | Margin top of the navigation buttons | 1.5rem
--dile-step-alternative-exit-color | Color of the alternative exit action | --dile-link-color

The navigation buttons are placed in a row when the step is wider than 420px, and in a column otherwise (container query).

The steps indicator can be customized with the [dile-steps CSS custom properties](/components/dile-steps/).

### Attributes for Styling

- **hidefeedback**: When this attribute is set, the container does not display feedback messages.

## Configuration

`dile-steps-form` and `dile-step-form` use [dile-ajax](/crud/ajax/) to make the requests, so they work with the [Axios configuration](/crud/axios-configuration/) of the rest of the CRUD components.

## dile-steps-form demo

The repository includes a [complete demo](https://github.com/Polydile/dile-components/blob/master/demos/crud/dile-steps-form.html) that uses an in-memory API, with validation errors, the alternative exit and a summary step with `refreshOnSave`.
