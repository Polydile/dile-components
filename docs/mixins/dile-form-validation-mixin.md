---
title: Form Validation
tags: formData
element: DileFormValidation
package: '@dile/validation'
summary: Validation rules for DileForm (email, url, numbers, lengths, patterns...), custom rules, English and Spanish messages and live validation.
---

# DileFormValidation

Mixin that adds validation rules and live validation to a [DileForm](/mixins/dile-form-mixin/) element. It lives in its own package, `@dile/validation`, so applications only load it in the forms that use it.

Without this package, `DileForm` already checks `required` fields and the fields' own errors (an impossible date, an incomplete mask...). See [DileForm validation](/mixins/dile-form-mixin/#validation). This mixin adds rules like `email`, `minLength` or `pattern`, custom rules and validation while the user fills the form.

## Installation

```bash
npm i @dile/validation
```

## Usage

Apply the mixin on top of `DileForm` and declare the rules of each field:

```javascript
import { LitElement, html } from 'lit';
import { DileForm } from '@dile/ui/mixins/form';
import { DileFormValidation } from '@dile/validation';
import '@dile/ui/components/input/input.js';

class SignupForm extends DileFormValidation(DileForm(LitElement)) {
  static validations = {
    email: 'required|email|maxLength:120',
    age: ['integer', ['between', 18, 120]],
    password_confirmation: 'same:password',
  };

  render() {
    return html`
      <dile-input name="email" label="Email"></dile-input>
      <dile-input name="age" label="Age"></dile-input>
      <dile-input name="password" label="Password" type="password" required validations="minLength:8"></dile-input>
      <dile-input name="password_confirmation" label="Repeat password" type="password"></dile-input>
    `;
  }
}
customElements.define('signup-form', SignupForm);
```

Then validate the form before using its data:

```javascript
const { valid, errors } = await form.validate();
```

`validate()` is the method of `DileForm`: it checks, for each field, the `required` attribute, the field's own validation and then the rules of this mixin. The first error of each field is shown in the field.

## Declaring rules

The rules of a field come from the first of these sources that has them:

1. A schema set with **setValidationSchema(schema)**, for example from the CRUD configuration.
2. The static **validations** property of the form class.
3. The **validations** attribute of the field.

The attribute uses a string with the rules separated by `|`, and the parameters after `:`, separated by commas:

```html
<dile-input name="code" label="Code" validations="required|pattern:[A-Z]{3}[0-9]{2}"></dile-input>
```

The schema accepts the same strings, or arrays where each item is:

- A string: `'email'`, `'maxLength:120'`.
- An array with the rule and its parameters: `['between', 1, 10]`, `['pattern', /^[a-z-]+$/]`.
- An object with a specific message: `{ rule: 'minLength', params: [8], message: 'Use a longer password' }`.
- A function, for one-off rules (see [Inline rules](#inline-rules)).

Use the array syntax for patterns that contain `|`, since in strings `|` separates rules.

A schema entry can also be an object `{ rules, dependsOn, when }`, where `rules` is any of the formats above, `dependsOn` lists the fields it depends on (see [Fields that depend on other fields](#fields-that-depend-on-other-fields)) and `when` is a condition to check the rules (see [Conditional rules](#conditional-rules)).

Array fields (`name="items[]"`) use the rules of `items` (or `items.*`) for every element.

> **Note:** `required` can be used as an attribute or as a rule. The attribute is preferable, because it also shows the required indicator and sets `aria-required`.

### Conditional rules

Use `when` for rules that only apply in some cases, like `exclude_unless` or `Rule::when()` in Laravel. It is a function that receives the validation context (`value`, `valueOf()`, `form`, `field`...) and returns `true` (or a promise of `true`) when the rules must be checked. Otherwise the field is valid:

```javascript
static validations = {
  dir3_code: {
    rules: ['required', 'pattern:[A-Z0-9]{9}'],
    when: ({ valueOf }) => valueOf('is_public_administration') === true,
  },
};
```

The fields read with `valueOf()` in `when` are dependencies of the field, so changing them validates it again (see [Fields that depend on other fields](#fields-that-depend-on-other-fields)). `when` only applies to the rules: a `required` attribute of the field is always checked, so use the `required` rule inside the entry, or bind the attribute to the same condition. `Validator.validate()` honors `when` too.

## Rules

Rules other than `required`, `requiredIf` and `accepted` are skipped when the value is empty: use `required` to make a field mandatory. Numeric rules convert numeric strings, like the values of `dile-input-integer`, `dile-input-number`, `dile-input-money` or `dile-input-percentage`, which keep `value` normalized with `.` as decimal separator while typing, so the rules work before the blur.

| Rule | Example | Description |
| :--- | :--- | :--- |
| `required` | `required` | The field must have a value. Same criterion as the required attribute: whitespace-only text and empty arrays are empty, `false` is a value. |
| `requiredIf` | `requiredIf:type,company` | Required when another field has one of the values. Without values, when the other field is not empty. |
| `accepted` | `accepted` | The value must be `true`, `"true"`, `1`, `"1"`, `"yes"` or `"on"`. |
| `email` | `email` | A valid email address. |
| `url` | `url` | A valid `http` or `https` URL. |
| `numeric` | `numeric` | A number (decimal point, not comma). |
| `integer` | `integer` | A whole number. |
| `decimal` | `decimal:0,2` | A number with a decimal point and between `min` and `max` decimal places, like Laravel's `decimal`. With one parameter (`decimal:2`), exactly that many. `12`, `12.5`, `12.` and `.5` pass `decimal:0,2`; `12.345` and `12,5` do not. |
| `min` | `min:18` | A number equal to or greater than the parameter. |
| `max` | `max:99` | A number equal to or less than the parameter. |
| `between` | `between:1,10` | A number between both parameters, included. |
| `gt` | `gt:0`, `gt:start` | A number greater than the parameter. Like in Laravel, a parameter that is not a number is the name of another field, and the message shows its label. When that field has no number, the rule passes. |
| `gte` | `gte:0`, `gte:start` | A number greater than or equal to the parameter, or to another field. |
| `lt` | `lt:100`, `lt:end` | A number less than the parameter, or than another field. |
| `lte` | `lte:100`, `lte:end` | A number less than or equal to the parameter, or to another field. |
| `minLength` | `minLength:3` | At least this number of characters, or items in arrays. |
| `maxLength` | `maxLength:120` | No more than this number of characters, or items in arrays. |
| `pattern` | `pattern:[A-Z]{3}` | A regular expression. As in the HTML `pattern` attribute, a string must match the whole value. A `RegExp` (schema only) is used as it is. |
| `in` | `in:draft,published` | One of the values. |
| `notIn` | `notIn:admin,root` | None of the values. |
| `same` | `same:password` | The same value as another field. |
| `different` | `different:old_password` | A different value from another field. |
| `prohibitedUnless` | `prohibitedUnless:vat,0` | The field must be empty unless another field has one of the values, like Laravel's `prohibited_unless`. |
| `file` | `file` | The value must be a file, or a list of files. |
| `fileType` | `fileType:image/*,.pdf` | Allowed file types, with the syntax of the HTML `accept` attribute. |
| `maxFileSize` | `maxFileSize:2MB` | Maximum size of each file. |
| `minFileSize` | `minFileSize:10KB` | Minimum size of each file. |
| `image` | `image` | Each file must be an image the browser can read. |
| `minImageWidth` | `minImageWidth:800` | Minimum width of each image, in pixels. |
| `maxImageWidth` | `maxImageWidth:4000` | Maximum width of each image, in pixels. |
| `minImageHeight` | `minImageHeight:600` | Minimum height of each image, in pixels. |
| `maxImageHeight` | `maxImageHeight:3000` | Maximum height of each image, in pixels. |

### File rules

The file rules validate fields whose value is a `File` or a list of files, like [dile-drop-file](/components/dile-drop-file/), also with `multiple`: every file must pass.

```html
<dile-drop-file name="photo" label="Photo" validations="image|maxFileSize:2MB|minImageWidth:800|maxImageWidth:4000"></dile-drop-file>
<dile-drop-file name="attachments" label="Attachments" multiple validations="fileType:.pdf,image/*|maxFileSize:5MB|maxLength:3"></dile-drop-file>
```

- Sizes are bytes, or a number with a unit: `B`, `KB`, `MB` or `GB` (multiples of 1024). The messages show them in a readable way, like `2 MB`.
- `fileType` checks the extension or the MIME type of each file. The `accept` attribute of `dile-drop-file` only filters the file dialog and the dropped files; the rule also gives a message in the form.
- The image rules read each image once, asynchronously.
- Values that are not files are ignored by every rule except `file`. So an update form can hold the name or URL of the file already saved without errors.
- Use `maxLength` to limit the number of files.

The helpers `parseFileSize(size)`, `formatFileSize(bytes)` and `readImageDimensions(file)` are exported by the package.

### Spanish and banking rules

These rules are not built in. Import their module once, for example in the entry point of the application, to register them with their messages in English and Spanish:

```javascript
import '@dile/validation/rules/spain.js';
import '@dile/validation/rules/banking.js';
```

| Rule | Module | Example | Description |
| :--- | :--- | :--- | :--- |
| `spanishFiscalId` | `spain.js` | `spanishFiscalId`, `spanishFiscalId:country_code` | A Spanish tax ID: NIF, NIE or CIF, with its control letter or digit. Lowercase letters are accepted. |
| `spanishPostalCode` | `spain.js` | `spanishPostalCode:country_code,province` | Five digits starting with a province code (01–52). With a second field, the code must belong to the province in that field (its two-digit code). |
| `iban` | `banking.js` | `iban`, `iban:sepa` | An IBAN: format and check digits (MOD 97-10). With `sepa`, only countries of the SEPA scheme. Spaces and lowercase letters are accepted. |
| `bic` | `banking.js` | `bic` | A BIC/SWIFT code (ISO 9362): 8 or 11 uppercase characters, the first 6 letters. |
| `sepaMandateReference` | `banking.js` | `sepaMandateReference` | A SEPA mandate reference (UMR): up to 35 characters of the SEPA set, without `/` at the start or the end, nor `//`. |

- The first parameter of the Spanish rules is the name of an optional country field: with it, the rule only applies when that field is `ES`, so the same form can hold foreign customers.
- These rules have a message per reason of the error. Their keys are the name of the rule, for the format, and `spanishFiscalId.control`, `spanishPostalCode.province`, `iban.checkDigits`, `iban.sepa`, `sepaMandateReference.length` and `sepaMandateReference.slash`. Customize them like the others: `'iban.iban.checkDigits'` for the field `iban`.
- The modules export the checks as functions, to use them outside a form: `spanishFiscalIdError(value)`, `spanishPostalCodeError(value, provinceCode)` and `SPANISH_PROVINCES` from `spain.js`; `ibanError(value, sepaOnly)`, `isValidBic(value)`, `sepaMandateReferenceError(value)` and `SEPA_COUNTRY_CODES` from `banking.js`. They return the reason of the error, or `''` when the value is valid.

For an IBAN field with [dile-input-mask](/components/dile-input-mask/), give the mask the length of the longest IBAN you accept and `minChars` the shortest one, so the mask helps to type and the rule checks the IBAN:

```html
<dile-input-mask
  name="iban"
  label="IBAN"
  mask="AA00 XXXX XXXX XXXX XXXX XXXX XXXX XXX"
  minChars="15"
  lazySeparators
  validations="iban:sepa"
></dile-input-mask>
```

## Messages

The messages are available in English and Spanish. The language is the one of the form: its `language` property, the closest `lang` attribute, the default language set with `setDefaultLanguage()`, the `lang` attribute of the document or English. See [Language of the messages](/mixins/dile-form-mixin/#language-of-the-messages).

Customize them with the `validationMessages` property of the form, by rule or by field and rule. Placeholders like `{min}`, `{max}` or `{other}` are replaced with the rule parameters:

```javascript
form.validationMessages = {
  required: 'Please fill in this field',
  minLength: 'At least {min} characters, please',
  'email.email': 'This email address does not look right',
};
```

To translate or change the messages of the whole application, or to add another language, use `registerMessages()`:

```javascript
import { registerMessages } from '@dile/validation';

registerMessages('fr', {
  required: 'Ce champ est obligatoire.',
  email: 'Saisissez une adresse e-mail valide.',
});
```

The message keys are the rule names, plus `minLength.array` and `maxLength.array` for arrays, `decimal.exact` for `decimal` when both parameters are equal (`decimal:2`) and `invalid` for the generic message.

The message of an error is the first one found in this order, both for the rules and for the `required` attribute of the fields:

1. The `message` of the rule item in the schema, if any.
2. The messages of `setValidationSchema()` and `validationMessages` (the former win on the same key), by field and rule: `email.required`. For array fields (`items[]`, keys `items.0`, `items.1`...) also `items.0.required`, then `items.required` and `items.*.required`.
3. The same messages, by rule: `required`.
4. The messages of `registerMessages()` in the form language, then the default ones in English.

`{label}` is replaced with the label of the field, or its name, and `{input}` with its value, like `:input` in Laravel.

## Custom rules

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

### Inline rules

For a one-off check, use a function in the schema. It receives the value and the context, and returns `true`, `false` or a message. Like the other rules, it is skipped on empty values.

```javascript
static validations = {
  end_date: [(value, context) => value >= context.valueOf('start_date') || 'The end date must be after the start date'],
};
```

## Live validation

The `validateOn` property decides when the fields are validated while the user fills the form. A field can override it with the `validate-on` attribute.

| Mode | Behavior |
| :--- | :--- |
| `eager` (default) | Nothing is validated until the user leaves the field or the form is validated. From then on, a field with an error is validated again on every change, so the message disappears as soon as it is fixed. |
| `blur` | Each field is validated when the user leaves it. |
| `input` | Each field is validated on every change. |
| `submit` | Only `validate()` validates. |

```html
<dile-input name="slug" label="Slug" validations="pattern:[a-z0-9-]+" validate-on="input"></dile-input>
```

For rules that are slow or check the server, set `validateDebounce` (milliseconds) on the form, or the `validate-debounce` attribute on a field. A change then waits that time without new changes before validating. Leaving the field validates at once.

```html
<dile-input name="username" label="Username" validations="availableUsername" validate-on="input" validate-debounce="400"></dile-input>
```

Only fields that the user has focused are validated live, so `setData()` or the initial values never show errors. Results of older asynchronous validations are discarded.

A live validation waits for the pending render of the form, so it uses the attributes the form sets after a change, like `?required=${this.isCompany}`. When a render changes whether a field with an error is required, disabled or (with `skip-hidden`) hidden, the form validates it again: the error of a field that is no longer required disappears. When the error is cleared, the help text the field had in `message` comes back (see [Help texts](/mixins/dile-form-mixin/#help-texts)).

> **Note:** fields with `hideErrorOnInput` work with live validation. In `eager` and `input` modes the form validates the field again on every change instead of letting the field hide its error: the message stays until the new value is valid, also while a `validateDebounce` or an asynchronous rule is pending, so it does not flicker. This applies to the errors of the server too (`showErrors()`): they disappear when the new value passes the client rules. Leaving a field without changing its value keeps the error it shows: the client rules may not know an error of the server (`unique`, `exists`...) or one shown with `showError()`, and nothing changed. If the value changes and goes back to the one that had the error, the error stays too. In `blur` and `submit` modes, `hideErrorOnInput` keeps hiding the error while typing, and it comes back when the field is validated again.

### Fields that depend on other fields

Rules that read another field, such as `same`, `different`, `requiredIf` or an inline rule that calls `context.valueOf()`, are validated again when that other field changes. The form records the fields that each rule reads with `valueOf()`, so these dependencies need no configuration:

```javascript
static validations = {
  password_confirmation: 'same:password',
  exemption_reason: [(value, context) => Number(context.valueOf('vat')) === 0 || 'An exemption reason needs a 0% VAT'],
};
```

Changing the password validates the confirmation again, and setting the VAT to 0 clears the error of the exemption reason. A dependent field is only validated again when it shows an error or the user has already focused it, so untouched fields never show errors. When the value changes from code (`setData()`, or a handler that fills a field), only the dependent fields that show an error are validated again, so a stale error disappears without showing new ones. Its own `validate-on` (except `submit`, which is never validated live) and `validate-debounce` apply.

When a rule depends on a field without reading it with `valueOf()` (for example, it reads a property of the form), declare the dependency with `dependsOn` in the schema or with the `validate-depends-on` attribute, a comma separated list of names:

```javascript
static validations = {
  end_date: { rules: ['required', 'availableDate'], dependsOn: ['start_date', 'room'] },
};
```

```html
<dile-input name="zip" label="ZIP" validations="zipCode" validate-depends-on="country"></dile-input>
```

## Validation in the CRUD

The `@dile/crud` components validate their forms before sending them: [dile-ajax-form](/crud/ajax-form/#frontend-validation) (and so `dile-crud-insert`, `dile-crud-update` and their modal versions), the action forms of [dile-crud-actions](/crud/crud-actions/) and the steps of [dile-steps-form](/crud/steps-form/). They use `validate()` of the form, so a form with this mixin works there without extra code.

The rules can also be declared in the [resource configuration](/crud/resource-config/#validation), with different rules for insert, update and each action. The CRUD hands them to the form with `setValidationSchema()`.

## Validating data without a form

The `Validator` class validates plain objects, for example in tests or in components that are not forms:

```javascript
import { Validator } from '@dile/validation';

const validator = new Validator({ language: 'es' });
const { valid, errors } = await validator.validate(
  { email: 'ana@example', age: '12' },
  { email: 'required|email', age: 'integer|min:18' },
);
// errors: { email: 'Introduce un email válido.', age: 'El valor debe ser 18 o mayor.' }
```

`validator.validateValue(value, rules, context)` validates a single value and returns the message, or `''`.

## Properties

- **validateOn**: String, `eager` (default), `blur`, `input` or `submit`. See [Live validation](#live-validation).
- **rules**: Object, local rules of the form, `{ ruleName: rule }`.
- **validateDebounce**: Number, default `0`. Milliseconds to wait after the last change before a live validation. A field can override it with the `validate-debounce` attribute.
- **validationOperation**: String, the `operation` passed to `setValidationSchema()`, if any.

The form also has the `DileForm` properties `validationMessages`, `language`, `novalidate` and `skipHidden`.

## Methods

- **setValidationSchema(schema, { operation, messages })**: sets a schema `{ field: rules }` that takes precedence over the static validations and the attributes. `null` removes it. The optional `messages` take precedence over `validationMessages`, also for the `required` attribute.
- **getValidationRules(name, node)**: returns the rules of a field.
- **getValidationDependencies(name, node)**: returns the fields declared as dependencies of a field, with `dependsOn` or `validate-depends-on`. The fields read with `valueOf()` are detected on their own and are not included.
- **getValidateOn(node)**: returns the live validation mode of a field.
- **getValidateDebounce(node)**: returns the live validation debounce of a field, in milliseconds.

## DileFormValidation demos

### Signup form

```html:preview
<script type="module">
  import { LitElement, html } from 'lit';
  import { DileForm } from '@dile/ui/mixins/form';
  import { DileFormValidation } from '@dile/validation';
  import '@dile/ui/components/input/input.js';
  import '@dile/ui/components/checkbox/checkbox.js';
  import '@dile/ui/components/button/button.js';

  class DemoSignupForm extends DileFormValidation(DileForm(LitElement)) {
    static validations = {
      email: 'email|maxLength:120',
      age: ['integer', ['between', 18, 120]],
      password: 'minLength:8',
      password_confirmation: 'same:password',
    };

    static properties = { result: { type: String } };

    render() {
      return html`
        <dile-input name="email" label="Email" required></dile-input>
        <dile-input name="age" label="Age"></dile-input>
        <dile-input name="password" label="Password" type="password" required></dile-input>
        <dile-input name="password_confirmation" label="Repeat password" type="password" required></dile-input>
        <dile-input name="code" label="Code (three uppercase letters)" validations="pattern:[A-Z]{3}" validate-on="input"></dile-input>
        <p><dile-checkbox name="terms" required>I accept the terms</dile-checkbox></p>
        <dile-button @click=${this.send}>Send</dile-button>
        <p>${this.result}</p>
      `;
    }

    async send() {
      const { valid } = await this.validate();
      this.result = valid ? `Valid data: ${JSON.stringify(this.getData())}` : 'Please review the form';
    }
  }
  customElements.define('demo-signup-form', DemoSignupForm);
</script>
<demo-signup-form></demo-signup-form>
```
