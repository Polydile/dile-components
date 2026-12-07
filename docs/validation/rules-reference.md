---
title: Rules Reference
tags: rules
order: 2
summary: Every built-in rule of @dile/validation (required, email, url, numbers, lengths, patterns, comparisons, files and images) plus the Spanish and banking rules.
---

# Rules reference

These rules are available in forms with the [DileFormValidation](/validation/dile-form-validation-mixin/) mixin. See [Declaring rules](/validation/declaring-rules/) to learn how to use them, and [Custom rules](/validation/custom-rules/) to add your own.

## Built-in rules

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

## File rules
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

## Spanish and banking rules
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

## Try the rules

Every field of this form is validated while you type (`validate-on="input"`), and shows its rules as help text. The IBAN field uses the banking rules, imported once.

```html:preview
<script type="module">
  import { LitElement, html } from 'lit';
  import { DileForm } from '@dile/ui/mixins/form/index.js';
  import { DileFormValidation } from '@dile/validation';
  import '@dile/validation/rules/banking.js';
  import '@dile/ui/components/input/input.js';

  class RulesPlayground extends DileFormValidation(DileForm(LitElement)) {
    static validations = {
      email: 'email',
      web: 'url',
      age: 'integer|between:18,120',
      price: 'decimal:0,2|gt:0',
      max_price: 'gte:price',
      slug: 'pattern:[a-z0-9-]+|maxLength:20',
      iban: 'iban:sepa',
    };

    constructor() {
      super();
      this.validateOn = 'input';
    }

    render() {
      return html`
        <dile-input name="email" label="Email" message="email"></dile-input>
        <dile-input name="web" label="Website" message="url"></dile-input>
        <dile-input name="age" label="Age" message="integer|between:18,120"></dile-input>
        <dile-input name="price" label="Price" message="decimal:0,2|gt:0"></dile-input>
        <dile-input name="max_price" label="Maximum price" message="gte:price"></dile-input>
        <dile-input name="slug" label="Slug" message="pattern:[a-z0-9-]+|maxLength:20"></dile-input>
        <dile-input name="iban" label="IBAN" message="iban:sepa"></dile-input>
      `;
    }
  }
  customElements.define('rules-playground', RulesPlayground);
</script>
<rules-playground></rules-playground>
```
