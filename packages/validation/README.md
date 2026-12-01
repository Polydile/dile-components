# @dile/validation

Optional frontend validation for Dile forms.

- Rules: `required`, `requiredIf`, `accepted`, `email`, `url`, `numeric`, `integer`, `decimal`, `min`, `max`, `between`, `gt`, `gte`, `lt`, `lte`, `minLength`, `maxLength`, `pattern`, `in`, `notIn`, `same`, `different`, `prohibitedUnless` and file rules.
- Opt-in rules: Spanish tax IDs and postal codes (`@dile/validation/rules/spain.js`) and IBAN, BIC and SEPA mandate references (`@dile/validation/rules/banking.js`).
- Messages in English and Spanish, customizable per form, per field and per language.
- Custom rules with `registerRule()`, or inline functions in a schema.
- `DileFormValidation` mixin for `DileForm` elements, with live validation (`submit`, `blur`, `input` or `eager`).
- `Validator` class to validate plain data objects, without the DOM.

It is a separate package so applications that don't need validation rules don't load them. `DileForm` (`@dile/ui`) already checks the `required` fields without this package.

## Installation

```bash
npm i @dile/validation
```

## Usage

```javascript
import { LitElement, html } from 'lit';
import { DileForm } from '@dile/ui/mixins/form';
import { DileFormValidation } from '@dile/validation';

class SignupForm extends DileFormValidation(DileForm(LitElement)) {
  static validations = {
    email: 'required|email|maxLength:120',
    age: ['integer', ['between', 18, 120]],
  };

  render() {
    return html`
      <dile-input name="email" label="Email"></dile-input>
      <dile-input name="age" label="Age"></dile-input>
      <dile-input name="code" label="Code" validations="pattern:[A-Z]{3}"></dile-input>
    `;
  }
}
```

```javascript
const { valid, errors } = await form.validate();
```

Full documentation at [dile-components.com](https://dile-components.com/mixins/dile-form-validation-mixin/).
