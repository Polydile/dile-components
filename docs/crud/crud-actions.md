---
title: Actions
tags: operations
element: dile-crud-actions
package: '@dile/crud'
summary: Displays and processes the batch actions available for a CRUD list.
---

# dile-crud-actions

The `dile-crud-actions` component is responsible for displaying and processing batch actions that can be performed on CRUD elements.

Normally, you don't need to use this component on its own, as it is used internally by the `dile-crud` component to handle batch actions. However, we document it because you might want to listen to the custom events it dispatches, in order to display corresponding feedback messages to the user.

### Properties

- **actionIds**: Array, ids of the selected items the action applies to. The actions menu is hidden while it is empty. Can also be set with the `setActionIds(items)` method. Default: `[]`.

- **selection**: String, name of the selected action. Default: `'DeleteAction'`.

- **endpoint**: String, endpoint of the resource. Actions are sent with `POST` to `{endpoint}/action`, with the body `{ type, relatedIds, data }`.

- **actions**: Array, the available actions: `[{ name, label, destructive }]` (`config.actions.list`). Default: `[]`.

- **formActionsTemplate**: Function `(selection, actionIds) => template` that renders the forms of the actions. Each form needs an `action` attribute with the action name.

- **destructive**: Boolean, reflected. `true` when the selected action is destructive: the confirm dialog swaps the colors of its buttons. It is computed from the `destructive` flag of the selected action.

- **responseAdapter**: Object, the [response adapter](/crud/response-adapter/) (`ResponseApiAdapter`) that reads the message, action name, data and errors from the server responses. Default: a new `ResponseApiAdapter`.

- **loading**: Boolean, `true` while the action request is running; shows a modal spinner. Default: `false`.

- **fullWidth**: Boolean, reflected as the `full-width` attribute. When `true`, the "Actions" button that opens the batch actions menu takes the full available width and always shows its label (also on small screens, where the icon-only version is used otherwise). `dile-crud-single` enables it automatically in the `sidebar` layout. Default: `false`.

- **maxItems**: Number. Maximum number of selected items an action accepts. When `actionIds` has more, the actions menu shows a warning and the run button is disabled. `dile-crud` sets it from the list's `batchLimit`. Default: `undefined` (no limit).

- **validationSchemas**: Object, validation rules of the action forms by action name, `{ ActionName: { field: rules } }`. Each form receives its schema with `setValidationSchema()` (needs the [DileFormValidation](/validation/dile-form-validation-mixin/) mixin). `dile-crud` and `dile-crud-single` set it from `config.validation.actions`.

- **validationMessages**: Object, validation messages for the action forms. `dile-crud` sets it from `config.validation.messages`.

### Validation of the action forms

When the user accepts an action, its form is validated with its `validate()` method, if it has one (forms with the [DileForm mixin](/mixins/dile-form-mixin/#validation)). If it is not valid, the action is not sent, the confirm dialog stays open with the errors in the fields and `crud-action-invalid` is dispatched.

### Custom Events

- **crud-action-requested**: This custom event is dispatched when the user requests to open an action form. It fires when clicking on the "Run action" button. The event detail includes the following data:

```json
{
    action, // The name of the action that was requested to be opened.
}
```

- **crud-action-start**: Dispatched when the action is about to be sent to the server (after the form passed the validation). The event detail includes the following data:

```json
{
    action, // The name of the action.
    actionIds, // The ids of the items the action applies to.
}
```

- **crud-action-success**: This custom event is dispatched after receiving a positive response from the server when processing an action. The event detail includes the following data:

```json
{
    msg, // The message returned by the server.
    action, // The name of the action that was processed, useful as certain actions may require response behaviors like interface refreshes or redirections.
    data: // Additional data that may be returned by the server.
}
```

- **crud-action-invalid**: Dispatched when the action is not sent because its form is not valid. The event detail includes the following data:

```json
{
    action, // The name of the action.
    errors, // The errors object, { fieldName: message }.
}
```

- **crud-action-error**: This custom event is dispatched when there is an error in processing the action by the server. The event detail includes the following data:

```json
{
    msg, // The message returned by the server.
    errors, // The validation errors, { fieldName: message } (first message of each field)
}
```