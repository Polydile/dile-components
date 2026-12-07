---
title: Custom Rules
tags: customization
order: 1
summary: Add your own validation rules for the whole application or for a single form, with messages by language, parameters and asynchronous checks against the server.
---

# Custom rules

Besides the [built-in rules](/validation/rules-reference/), you can add your own rules to the forms with the [DileFormValidation](/validation/dile-form-validation-mixin/) mixin.

## Registering a rule

Register a rule to use it in every form of the application:

```javascript
import { registerRule } from '@dile/validation';

registerRule('nif', {
  validate: (value) => /^[0-9]{8}[A-Z]$/.test(value),
  message: {
    en: 'Enter a valid NIF.',
    es: 'Introduce un NIF válido.',
  },
});
```

```html
<dile-input name="nif" label="NIF" validations="required|nif"></dile-input>
```

A rule is an object with:

- **validate(value, params, context)**: returns `true` when the value is valid, `false` when it is not, or a string with a specific error message. It may return a promise, for example to check a value on the server.
- **message**: optional, a string, an object by language or a function `(params, context) => string`.
- **implicit**: optional, `true` for rules that also run on empty values.
- **params**: optional, names of the parameters, used as placeholders in the message (`['min']` → `{min}`).
- **messageVars(params, context)**: optional, extra placeholders for the message, or new values for them, e.g. `{ value: context.labelOf(params[0]) }` to show the label of another field.
- **messageKey(value, params, context)**: optional, the key of the message for this value, to give a different message per reason of the error (`'iban.checkDigits'`). The key is used like a rule name in the messages, also by field (`'account.iban.checkDigits'`).

The `context` has the field `name` and `label`, the `field` element, the `form`, `valueOf(name)` to read other fields and `isEmpty(value)`.

To use a rule only in one form, put it in the `rules` property of that form. It takes precedence over a registered rule with the same name:

```javascript
form.rules = {
  even: { validate: (value) => Number(value) % 2 === 0, message: 'Enter an even number.' },
};
```


## Inline rules
For a one-off check, use a function in the schema. It receives the value and the context, and returns `true`, `false` or a message. Like the other rules, it is skipped on empty values.

```javascript
static validations = {
  end_date: [(value, context) => value >= context.valueOf('start_date') || 'The end date must be after the start date'],
};
```


## Asynchronous rules

`validate()` may return a promise, for example to ask the server whether a value is available. Combine it with live validation and a debounce, so the server is not called on every key:

```javascript
registerRule('availableUsername', {
  validate: async (value) => {
    const response = await fetch(`/api/usernames/${encodeURIComponent(value)}`);
    const { available } = await response.json();
    return available;
  },
  message: { en: 'This username is taken.', es: 'Este nombre de usuario ya existe.' },
});
```

```html
<dile-input name="username" label="Username" validations="availableUsername" validate-on="input" validate-debounce="400"></dile-input>
```

Results of older asynchronous validations are discarded. See [Live validation](/validation/live-validation/).

## Demo

A local rule that simulates an asynchronous check. `admin`, `root` and `dile` are taken.

```html:preview
<script type="module">
  import { LitElement, html } from 'lit';
  import { DileForm } from '@dile/ui/mixins/form/index.js';
  import { DileFormValidation } from '@dile/validation';
  import '@dile/ui/components/input/input.js';

  const taken = ['admin', 'root', 'dile'];

  class CustomRuleForm extends DileFormValidation(DileForm(LitElement)) {
    constructor() {
      super();
      this.rules = {
        availableUsername: {
          validate: (value) => new Promise(resolve => setTimeout(() => resolve(!taken.includes(value.toLowerCase())), 300)),
          message: 'The username "{input}" is taken.',
        },
        even: {
          validate: (value) => Number(value) % 2 === 0,
          message: 'Enter an even number.',
        },
      };
    }

    render() {
      return html`
        <dile-input name="username" label="Username" validations="availableUsername" validate-on="input" validate-debounce="400"></dile-input>
        <dile-input name="number" label="Even number" validations="integer|even" validate-on="input"></dile-input>
      `;
    }
  }
  customElements.define('custom-rule-form', CustomRuleForm);
</script>
<custom-rule-form></custom-rule-form>
```
