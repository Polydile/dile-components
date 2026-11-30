This property contains frontend validation rules for the forms of the resource. It is useful when the insert and update operations share the same form but need different rules, like a password that is only required when the item is created.

**Type:** `Object`

**Default Value:** `null`

```javascript
validation: {
  insert: {
    name: 'required|maxLength:80',
    password: 'required|minLength:8',
  },
  update: {
    name: 'required|maxLength:80',
    password: 'minLength:8',
  },
  actions: {
    ChangeNameAction: { name: 'required|minLength:3' },
  },
  messages: {
    minLength: 'Write at least {min} characters',
  },
}
```

The rules use the syntax of the [DileFormValidation mixin](/mixins/dile-form-validation-mixin/#declaring-rules). **The forms must apply that mixin** (package `@dile/validation`), otherwise the rules are ignored and a warning is logged in the console.

## Properties

### `insert`
Rules `{ field: rules }` for the form of the insert operation (`templates.insertForm`).

### `update`
Rules `{ field: rules }` for the form of the update operation (`templates.updateForm`).

### `actions`
Rules of the action forms, by action name: `{ ActionName: { field: rules } }`.

### `messages`
Messages that override the default validation messages, by rule (`required`) or by field and rule (`email.required`, or `items.required` / `items.*.required` for array fields). The field message wins, also for fields with the `required` attribute. See the [message order](/mixins/dile-form-validation-mixin/#messages).

## How it works

`dile-crud` and `dile-crud-single` pass these rules to the inner components, and they hand them to each form with `setValidationSchema(schema, { operation, messages })`. They take precedence over the static `validations` of the form class and the `validations` attributes of the fields.

Before sending, the form is validated: if it is not valid, the request is not sent and the errors are shown in the fields. See [dile-ajax-form frontend validation](/crud/ajax-form/#frontend-validation) and [dile-crud-actions](/crud/crud-actions/).

`insertOperation` and `updateOperation` of type `handler` are fully custom, so these rules are not applied there. A handler is your own code: whether it validates on the client, and how (the static `validations` of its form, `setValidationSchema()` or nothing), is up to you.

> Declare the rules in one place for each project: in this configuration when you use the full `dile-crud`, or in the form (static `validations` or attributes) when you use standalone forms.
