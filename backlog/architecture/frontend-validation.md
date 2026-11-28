# Frontend validation for Dile forms (`required` + optional `@dile/validation` package)

Status: **design agreed, ready to implement** (all open questions resolved on 2026-11-28, see "Decisions"). Nothing implemented yet.

## Goals

1. Form components accept `required`, and show it visually in a way that is configurable through CSS custom properties.
2. `DileForm` can check `required` fields before data is used.
3. More validation types: email, url, numbers, min/max, lengths, regular expressions, etc.
4. Extensible: we can add new rules to the library, and package consumers can register their own.
5. **Optional loading**: the rule engine lives in a separate package. A project (or a single form) that does not use validation must not download it.
6. It must fit the `@dile/crud` flows (`dile-ajax-form`, insert/update, modal variants, actions, steps form), not only plain `DileForm`.

## Current state (what the code does today)

### `DileForm` mixin — `packages/ui/mixins/form/src/DileForm.js`

- Fields are discovered with `this.shadowRoot.querySelectorAll('[name]')` (`allNodeElements`). Any element with a `name` attribute in the form's shadow root is a field, including elements slotted into `dile-form-group` (they are still in the form's shadow root). Native `<input>` elements also work.
- `getData()` reads `node.value`; names ending in `[]` are collected into arrays. `adaptDataOut()` / `adaptDataIn()` are template methods.
- `setData()` uses `node.set(value)` if it exists, otherwise `node.value = value`. `null` clears the field (`node.clear()` or `value = ''`).
- Error display contract, already used by the server error flow:
  - `showError(name, message)` sets `node.errored = true` and `node.message = message`. Supports `items.0` (array fields) and `lines.0.name` (nested, shown on the parent field as `0.name:message`).
  - `showErrors(errors)` iterates an object `{ fieldName: message }`.
  - `clearErrors()` resets `errored` / `message` on all fields.
- No validation exists. There is no `validate()` method.
- Spec: `packages/ui/mixins/form/src/DileForm.spec.js`. Docs: `docs/mixins/dile-form-mixin.md`.

Related mixins in the same folder: `DileFieldMessage` (provides `message`, `errored`, `messageTemplate`, `clearError()` and `FIELD_MESSAGE_ID`), `DileEmmitChange` (`element-changed` event with `{ name, value }`), `DileFormChangeDetect` (`dile-form-changed`).

### Field components

All fields share an informal contract: `name`, `value`, `label`, `errored`, `message`, optional `hideErrorOnInput`, optional `clear()` / `set()`. Most are `formAssociated` and use `ElementInternals`. Only `dile-input` (and subclasses) and `dile-input-message` use the `DileFieldMessage` mixin; the rest declare `errored` / `message` and render the message themselves with the same markup and `messageStyles`. Since commit `32a7168ec` every field exposes errors to assistive technology (`aria-invalid`, `aria-describedby` → `FIELD_MESSAGE_ID`, or `aria-description` across shadow roots).

| Component | Source | Value type | Label | Notes |
|---|---|---|---|---|
| `dile-input` (+ `-integer`, `-number`, `-money`, `-percentage`, `-mask`, `-number-mask`, `-search`, `-icon`) | `ui/components/input/src/` | string (numbers as string) | `<label>` via `labelTemplate`, `labelStyles` | Reference implementation. `DileInputMask` already has its own format validation (`maskController.validate`). |
| `dile-textarea` | `ui/components/textarea` | string | `<label>`, `labelStyles` | Renders its own message (no `DileFieldMessage`). |
| `dile-select`, `dile-select-overlay`, `dile-select-ajax`, searchable selects | `ui/components/select` | string | `<label>`, `labelStyles` | |
| `dile-select-boolean` | `ui/components/select` | boolean-ish | no `labelStyles` | |
| `dile-checkbox`, `dile-switch` | `ui/components/checkbox`, `switch` | boolean (`value` ↔ `checked`) | slotted text, `aria-labelledby` | `required` here means "must be checked" (like Laravel `accepted`). |
| `dile-radio-group` | `ui/components/radio-group` | string | `labelStyles` | |
| `dile-range`, `dile-number-picker` | `ui/components/range`, `number-picker` | number / string | `labelStyles` | |
| `dile-color-picker` | `ui/components/color-picker` | string (hex) | `labelStyles` | |
| `dile-otp-input` | `ui/components/otp-input` | string | `labelStyles` | |
| `dile-input-suggestions`, `dile-input-tags` | `ui/components/input-suggestions`, `input-tags` | string / array | `labelStyles` | Tags value is an array: "empty" = `[]`. |
| `dile-drop-file` | `ui/components/drop-file` | `File` / null | `labelStyles` | Size/type rules would apply to a `File`. |
| `dile-time-picker`, `dile-wheel-picker` | `ui/components/time-picker`, `wheel-picker` | string | | Time picker already validates itself (`validateTime`, `validate()`, `VALIDATION_MESSAGES`, `internals.setValidity`). |
| `dile-rating-scale-question`, `dile-order-switch` | `ui/components/...` | string | | |
| `dile-datepicker`, `dile-datetimepicker` | `utils/components/datepicker` | string | inherits `dile-input` | Own validation (`validateDate`, `getDateValidation()`, `validate()`, en/es messages, `validationMessages` override, saves/restores the previous `errored`/`message`). Comment: *"An empty value is valid (use your form validation to make it required)"*. |
| `dile-input-phone` | `utils/components/input-phone` | string | inherits `dile-input` | Has `isValid()`; comment: *"use your own required rule"*. |
| `dile-country-select` | `utils/components/country-select` | string | | |
| `dile-editor` | `packages/editor` | string (markdown) | `<label>` | "Empty" may be whitespace-only markdown. |
| `dile-ajax-select-crud`, `dile-select-ajax-simple`, `dile-ajax-input-tags`, `dile-many-relation` | `packages/crud/components/` | string / array | `labelStyles` | |

Shared styles: `ui/components/input/src/label-styles.js` (`label, .label { ... }`) and `message-styles.js`. Around 16 components import `labelStyles`, which makes it the natural place for a shared required indicator.

Conclusion: components that already validate themselves (datepicker, time-picker, input-mask, input-phone) prove the need, but each one does it differently. They should plug into the form-level validation rather than be rewritten.

### `@dile/crud` submission flows

Every flow calls `form.getData()` on a consumer-defined element (a `DileForm` element placed through `config.templates.insertForm`, `updateForm`, `formActions`, or `slot="form"`) and then fires an ajax request. Server errors come back through `ResponseApiAdapter.getValidationErrors()` (Laravel-style `errors` object) and are shown with `form.showErrors(errors)`.

| Flow | Where data is read | Hook point for validation |
|---|---|---|
| `dile-ajax-form` (used by `dile-crud-insert`, `dile-crud-update`, `dile-modal-crud-insert`, `dile-modal-crud-update`, `dile-crud`) | `DileAjaxForm.sendData()` — already `async`, already calls the optional `form.prepareData()` before `getData()` | Right after `prepareData()`: `await form.validate?.()` and abort if invalid. |
| `dile-confirmed-ajax-form` | extends `DileAjaxForm`, `doAction()` → `sendData()` | Inherits the above. |
| `dile-crud-actions` / `dile-crud-single-actions` | `DileCrudActions.doAction()` (sync), triggered by `dile-confirm-accepted`; the confirm uses `dontCloseOnAccept` and `resetProcessing()` on error | Make `doAction()` async, validate `selectedActionForm`; when invalid call `confirmElement.resetProcessing()` and keep the confirm open. |
| `dile-step-form` (inside `dile-steps-form`) | `DileStepForm.submit()` | Validate before `elajax.generateRequest()`; the step does not advance. |
| `dile-ajax-change`, `dile-ajax-switch`, `dile-ajax-select-change` | single field saved immediately | Optional, later: standalone validator with a `validations` attribute. |
| `dile-file-uploader`, `dile-image-uploader` | own forms, image checks in `crud/lib/image/validateImageFile.js` | Could be re-expressed as rules later (`maxFileSize`, `mimes`, `dimensions`). Not in the first iteration. |
| `dile-crud-filters-form` | filters | Probably no validation needed. |

The crud i18n lives in `packages/crud/lib/i18n/en.js` / `es.js`; a generic "please review the form" feedback message would be added there.

### Packaging

- Monorepo with independent Lerna versions (`lerna.json`, `packages/*`). Adding `packages/validation` → `@dile/validation` fits naturally.
- `@dile/ui` and `@dile/crud` have no `exports` map, so deep imports (`@dile/validation/rules/email.js`) work out of the box.
- `@dile/crud` depends on `@dile/ui`; `@dile/utils` depends on `@dile/ui`. Nothing should depend on `@dile/validation` except the consumer's own forms.

## Proposed design

### Principle: duck-typed contract in core, engine in a separate package

- `@dile/ui` and `@dile/crud` only know about a **contract**: "a form *may* have an `async validate()` that returns `{ valid, errors }`". They never import the validation package.
- `@dile/validation` implements the engine (rules, messages, registry) and a mixin that adds `validate()` to a `DileForm`.
- `required` is the exception: it is a UI concern (indicator, `aria-required`) and a trivial check, so both the indicator and the check live in `@dile/ui` (decided, see "Decisions").

Result: a project that only uses `required` pays a few lines in `@dile/ui`. A project that needs emails, regex, etc. installs `@dile/validation` and opts in per form. CRUD flows work with both, without new dependencies.

### 1. `required` in `@dile/ui` components (no new dependency)

For every field component in the table above:

- New `required: { type: Boolean, reflect: true }` property.
- Render `aria-required="true"` on the focusable inner control (same place where `aria-invalid` is rendered today). Do **not** put the native `required` attribute on the inner `<input>`: it is in a shadow root, outside any `<form>`, and it would only trigger browser-native `:invalid` styling.
- Visual indicator in the label, implemented once in `labelStyles`:

  ```css
  :host([required]) .field-label::after {
    content: var(--dile-required-indicator, "*");
    margin-left: var(--dile-required-indicator-margin, 0.2em);
    color: var(--dile-required-indicator-color, inherit);
    font-weight: var(--dile-required-indicator-font-weight, inherit);
  }
  ```

  Implemented as `requiredIndicatorStyles` in `packages/ui/components/input/src/label-styles.js` (included in `labelStyles`). It targets the explicit `field-label` class, not every `label`, so secondary labels never get the asterisk.

  Custom properties can hold the string used by `content`, so a consumer can set `--dile-required-indicator: "(required)"` or `""` and style it differently. Optional extra: `--dile-required-label-color`. There is no "mark optional fields" mode (decided, see "Decisions", item 8).
- The `::after` content is not read reliably by screen readers, which is fine because `aria-required` carries the semantics.
- Components without a `<label>` (checkbox/switch with slotted text, select-boolean, rating, order-switch, wheel-picker) need a per-component decision: add the indicator after the slot or skip it.
- Native `<form>` support through `ElementInternals` is part of this task, in its own phase (see "Suggested phases", phase 5, and "Decisions", item 11).
- Docs: add `required` and the CSS custom properties to each component page; add a "Required fields" section to `docs/components/input.md` (or the theming page) explaining the shared variables.

### 2. Field self-validation contract

Some fields already know whether their value is valid. Standardize an optional field method so the form can ask them:

- `field.validate?.()` → boolean, showing its own message (datepicker and time-picker already have it, but they only run it when `validateDate` / `validateTime` is set).
- or `field.isValid?.()` → boolean without UI (input-phone has it; input-mask could expose it).

The form validation calls these after `required` and before the declared rules, so "required + valid date + in range" works with one `form.validate()`. Decided: `getValidationError()` (see "Decisions", item 6); the existing `validate()` of datepicker/time-picker keeps working.

### 3. `DileForm.validate()` in `@dile/ui`

Add to `DileForm`:

```js
async validate(options) {
  // 1. collect fields (allNodeElements), group "name[]" arrays
  // 2. required check for fields with [required] (field.isEmpty?.() or default: '', null, undefined, [] — see "Decisions", item 7)
  // 3. if this.validator exists (installed by @dile/validation), delegate the rest of the rules to it
  // 4. ask fields that self-validate (validate()/isValid())
  // 5. clearErrors(), showErrors(errors), focus the first invalid field
  // 6. dispatch 'dile-form-validated' { valid, errors }
  return { valid, errors };   // errors: { fieldName: message } — same shape as server errors
}
```

Key decision: the returned `errors` use the **same shape that `showErrors()` already consumes** for server responses, so client and server errors share one rendering path.

Also add `get isValidationEnabled()` / a `novalidate` property to skip validation, and `validateField(name)` for live (blur/input) validation.

### 4. `@dile/validation` package (`packages/validation`)

Framework-agnostic core (no Lit import), so it can also be used outside components (ajax-change, custom code, Node tests):

```
packages/validation/
  index.js                     // Validator, registerRule, registerMessages, built-in rules
  src/Validator.js             // validate(data, schema, context) -> { valid, errors }
  src/registry.js              // rule + message registry
  src/parseRules.js            // "required|email|maxLength:120" -> [{ name, params }]
  src/messages/en.js, es.js
  rules/required.js, email.js, url.js, numeric.js, integer.js, min.js, max.js,
        between.js, minLength.js, maxLength.js, pattern.js, in.js, same.js, accepted.js ...
  mixins/DileFormValidation.js // adds the engine to a DileForm element
```

**Declaring rules** — support both, the schema wins on conflicts:

- Attribute on the field, Laravel-like string (many Dile CRUD backends are Laravel, so rule names and syntax can mirror Laravel FormRequest rules; the `crud-cli` generator could even emit them):

  ```html
  <dile-input name="email" label="Email" required validations="email|maxLength:120"></dile-input>
  <dile-input name="code" validations="pattern:^[A-Z]{3}\d{2}$"></dile-input>
  ```

  Field components do not need to declare `validations` as a property: the form reads it with `getAttribute('validations')`. Regex inside the string has escaping/pipe problems → also allow the schema form.

- Schema in the form class (better for reuse, regex, functions, and CRUD configs):

  ```js
  class CountryForm extends DileFormValidation(DileForm(LitElement)) {
    static validations = {
      name: ['required', ['maxLength', 80]],
      slug: ['required', ['pattern', /^[a-z0-9-]+$/]],
      year: ['integer', ['between', 1900, 2100]],
      password_confirmation: [['same', 'password']],
      vat: [(value, ctx) => isVat(value) || ctx.t('vat')],   // inline rule
    };
  }
  ```

**Rule definition** (same API for built-in and consumer rules):

```js
registerRule('dni', {
  validate(value, params, context) { return /* boolean | Promise<boolean> */; },
  message: 'The {label} is not a valid DNI.', // or (params, context) => string, or a message key
  implicit: false, // true only for rules that must run on empty values (required, accepted, requiredIf...)
});
```

- Non-implicit rules skip empty values (consistent with datepicker/phone: "empty is valid, use required").
- `context` gives `{ name, label, data, field, form, language }`, enabling cross-field rules (`same`, `requiredIf`) and type-aware rules (`min` on a number vs. `minLength` on string/array/File).
- Async rules (e.g. "slug is free", via ajax) are allowed because `validate()` is async. Live validation must debounce and discard stale results.
- Registry is per module instance; a form can also pass local `rules` to override/add without touching the global registry (avoids collisions between apps / duplicated package versions).

**Messages / i18n**

- Built-in `en` and `es`, with placeholders (`{label}`, `{min}`, `{max}`, `{other}`...). Fallback label = field `label` property, then `name`.
- Language resolution like datepicker: form `language` → `document.documentElement.lang` → `en`.
- Overrides: `registerMessages('es', {...})`, form-level `validationMessages`, per-field `validation-messages` (JSON) or per-rule message in the schema (`['maxLength', 80, 'Too long!']`?).
- Messages are tiny; ship them statically instead of using the async `TranslationService`. Revisit if many languages are added.

**Loading / bundle size**

- The default entry registers all built-in rules (expected to be a few KB). Rules are also importable one by one (`@dile/validation/rules/email.js` + `registerRule`) for strict budgets.
- A form only pays for validation when its module imports `DileFormValidation`. Other forms in the same app stay untouched.

**`DileFormValidation` mixin** (in `@dile/validation`)

- Installs `this.validator` used by `DileForm.validate()`.
- Properties: `validateOn` (modes and default in "Decisions", item 5), `validationMessages`, `rules`.
- Listens to `element-changed` (already emitted by every field via `DileEmmitChange`) for live validation; blur needs a new bubbling event or `focusout` on the form.
- Does not hard-depend on `@dile/ui` (it only relies on the `DileForm` contract) → `@dile/ui` as peer dependency at most.

### 5. CRUD integration (`@dile/crud`, no dependency on `@dile/validation`)

- `DileAjaxForm.sendData()`:

  ```js
  if (typeof this.form.prepareData === 'function') await this.form.prepareData();
  if (!this.skipValidation && typeof this.form.validate === 'function') {
    const { valid, errors } = await this.form.validate();
    if (!valid) {
      this.feedback.negativeFeedbackWithDelay(this.translations.validation_error_feedback, 5000);
      this.dispatchEvent(new CustomEvent('dile-ajax-form-invalid', { bubbles: true, composed: true, detail: { errors } }));
      return;
    }
  }
  ```

  Covers insert, update, modal insert/update, `dile-crud` and confirmed ajax form. Modals stay open (same as with `save-error`). Make sure the button `loading` state is not set before validation finishes.
- `DileCrudActions.doAction()` / `DileCrudSingleActions`: become async, validate `selectedActionForm`; when invalid, `loading = false`, `confirmElement.resetProcessing()`, keep the confirm open, dispatch `crud-action-invalid`.
- `DileStepForm.submit()`: validate before the request; the step stays.
- Config passthrough: `config.validation` forwarded by `dile-crud` → insert/update → `dile-ajax-form` → `form.setValidationSchema?.(schema, { operation })` (decided, see "Decisions", item 9).
- Server validation remains the source of truth; client errors and server errors use the same `showErrors()` path, and clearing happens in `dile-ajax-form` as today.
- New crud translations in `packages/crud/lib/i18n/en.js` / `es.js`.
- Docs: `docs/crud/ajax-form.md`, `crud-insert.md`, `crud-update.md`, `crud-actions.md`, `steps-form.md`, `resource-config.md` (`config.validation`).

### Accessibility

- `aria-required` on required controls.
- After a failed submit: focus the first invalid field (`field.focus()`; all fields implement it or delegate to the inner control) and announce a summary through the existing `dile-inline-feedback` in CRUD, or a live region for plain forms.
- Error messages keep using the existing `aria-invalid` / `aria-describedby` wiring; no changes needed there.

## Suggested phases

1. **`required` in `@dile/ui`** — **done** (2026-11-28): property, `aria-required`, indicator in `labelStyles` + CSS variables, docs and component tests. Notes:
   - Covered: `dile-input` and everything extending it (input-*, datepicker, datetimepicker, time-picker, input-phone), textarea, select, select-overlay (+ color-select), select-ajax (+ ajax-select-crud), select-search / select-ajax-overlay (+ ajax-select-crud-overlay), select-boolean, checkbox, switch, radio-group, number-picker, otp-input, input-suggestions (+ input-tags, ajax-input-suggestions, ajax-input-tags), input-search, drop-file, country-select, select-ajax-simple, editor.
   - Visual indicator only, no `aria-required`: `dile-drop-file` (the focusable element is a button, where `aria-required` is not allowed) and `dile-switch` (it has no ARIA role at all; see below).
   - `dile-editor`: `aria-required` only on the Markdown textarea; the rich design view (`dile-editor-markdown`) does not get it yet.
   - Not covered, on purpose: `dile-range`, `dile-color-picker`, `dile-wheel-picker`, `dile-order-switch` (they always have a value, so `required` is meaningless), `dile-many-relation` (it has no `name`, it is not a form field) and `dile-rating-scale-question` (it has `name`/`value` but no `errored`/`message`, so it cannot show an error; it needs that first).
   - Pre-existing a11y gaps found, not fixed here: `dile-switch` has no `role="switch"` / `aria-checked`; `dile-textarea` does not render `aria-invalid` / `aria-describedby` for its message.
2. **`DileForm.validate()`** — **done** (2026-11-28): the `required` check, self-validating fields, same-shape errors, focus first invalid. Tests in `DileForm.spec.js`. Notes:
   - API in `DileForm`: `validate({ showErrors = true, focus = true })` → `{ valid, errors }`, `validateField(name)` → message, `getFieldError(node, key)`, `isFieldRequired(node)`, `isFieldEmpty(node)`, `getValidationMessage(key, node)`, `focusField(node)`; properties `novalidate`, `validationMessages`, `language`; event `dile-form-validated`. Exported helpers: `isEmptyValue()`, `FORM_VALIDATION_MESSAGES` (en/es).
   - Default emptiness: `undefined`, `null`, `[]` and **whitespace-only strings** (trimmed, like Laravel's `TrimStrings` + `required`; native HTML does not trim). Native checkboxes/radios use `checked`.
   - Disabled (`disabled`, `isDisabled`, `:disabled`) and readonly fields are skipped, as in native forms.
   - Focus: `node.focus()`, and if the field does not take it, the first focusable element inside it (shadow roots included). Needed because many fields (checkbox, select, textarea...) have no `focus()` of their own.
   - Hook for phase 3: if the form has a `validator` object, `getFieldError()` calls `validator.validateField(node, { name, value, form })` after the required check and `getValidationError()`, only when there is no previous error. `@dile/validation` must implement that method.
   - `getValidationError()` implemented in `dile-datepicker` (and `dile-datetimepicker`), `dile-time-picker`, `dile-input-mask` (invalid or incomplete) and `dile-input-phone` (new `invalidMessage` property, en/es default). `isEmpty()` in `dile-checkbox` (and `dile-switch`).
   - CRUD flows still do not call `validate()`: that is phase 4.
3. **`@dile/validation`** — **done** (2026-11-28), version `0.1.0`, no dependencies. Notes:
   - Files: `packages/validation/` with `index.js`, `src/Validator.js`, `src/registry.js` (`registerRule`, `getRule`, `registerMessages`), `src/parseRules.js`, `src/messages.js` (en/es), `src/isEmptyValue.js`, `rules/index.js` (built-in rules) and `mixins/DileFormValidation.js`.
   - Built-in rules: `required`, `requiredIf`, `accepted`, `email`, `url`, `numeric`, `integer`, `min`, `max`, `between`, `minLength`, `maxLength`, `pattern` (anchored like the HTML attribute when it is a string), `in`, `notIn`, `same`, `different`. Rule object: `validate(value, params, context)` → `true` / `false` / message string / Promise, plus optional `implicit`, `params`, `rawParams`, `messageKey`, `message`.
   - Message order: schema item `message` → form `validationMessages['field.rule']` → `validationMessages[rule]` → registered messages of the language → rule `message` → English → generic `invalid`.
   - Mixin: rules from `setValidationSchema()` (stores `validationOperation`) > `static validations` > `validations` attribute; `items[]` fields use `items` or `items.*`. Local `rules` property. Live validation listens to `focusin` (touched), `focusout` and `element-changed` on the form's render root; `validate-on` attribute per field; stale async results are discarded. No debounce for async rules in `input` mode yet.
   - All built-in rules are registered on import (a few KB). Importing rules one by one was not implemented: not needed for now.
   - Tests: `packages/validation/src/*.test.js` (node:test, added to `npm test`) and `mixins/DileFormValidation.spec.js` (Vitest browser). Docs: `docs/mixins/dile-form-validation-mixin.md`. Demo: `demos/ui/dile-form-validation.html`.
   - `npm install` was run to link the new workspace (`node_modules/@dile/validation`); `package-lock.json` changed accordingly.
4. **CRUD integration** — **done** (2026-11-28). Notes:
   - `dile-ajax-form`: `validateForm()` runs in `sendData()` **before** `prepareData()` (so an expensive `prepareData()`, like the image cropping, only runs with valid data). Invalid → no request, `negativeFeedbackWithDelay(translations.validation_error_feedback)`, event `dile-ajax-form-invalid` `{ errors }`. New properties `skipValidation`, `validationSchema`, `validationMessages`; `applyValidationSchema()` waits for the form definition and warns once when the form has no `setValidationSchema()`. It sets `form.language` from its own `language` when the form has none.
   - `dile-confirmed-ajax-form` validates before opening the confirm dialog.
   - `dile-crud-actions` (and `dile-crud-single-actions`, `dile-crud-single-action-dispatcher`): `doAction()` is async and validates the selected action form; invalid → `confirmElement.resetProcessing()`, the confirm stays open, event `crud-action-invalid` `{ action, errors }`. New `validationSchemas` (by action name) and `validationMessages`; the schema is applied when the action opens, so live validation works before the first submit.
   - `dile-step-form`: validates before saving; the alternative exit ("Save as draft") is not validated unless `validateAlternativeExit`. New `skipValidation`; event `dile-step-form-invalid` `{ step, errors }`.
   - `config.validation` (`insert`, `update`, `actions`, `messages`) in `defaultConfig` (default `null`), passed by `dile-crud` / `dile-crud-single` / `DileCrudMixin` to insert, update and actions. `setValidationSchema()` of the mixin now accepts `messages`, which also override the required message of `DileForm`.
   - Fixed on the way: `dile-crud` did not pass `language` to its `dile-crud-insert` and `dile-crud-update`.
   - New crud translation `validation_error_feedback` (en/es). Tests: new `ajax-form.spec.js`, plus validation tests in `crud-actions.spec.js`, `steps-form.spec.js` and `crud.spec.js`. Docs: ajax-form, confirmed-ajax-form, crud-insert, crud-update, crud-actions, steps-form, resource-config (+ `_includes/resource-config/validation.md`). The board game demo form (`demos/crud/...` and the docs include) now uses `DileFormValidation`.
   - Not done: no CRUD demo uses `config.validation` yet (documented with examples).
5. **Native forms (`ElementInternals` validity)**: scheduled as part of this task, after phase 4. Details in "Decisions", item 11.
6. Later (separate items when needed): live/async validation polish, file rules (reuse `validateImageFile`), single-field ajax components, `crud-cli` emitting rules from the backend.

## Decisions

1. **The `required` check lives in `DileForm`** (decided 2026-11-28). `DileForm.validate()` checks fields marked `required` by itself, without `@dile/validation`, so `required` works without installing anything else. The `required` rule inside `@dile/validation` must reuse the same emptiness criterion (`isEmpty`), so a field gives the same result with or without the package.
2. **Rules can be declared in both ways** (decided 2026-11-28): as a string attribute on the field (`validations="email|maxLength:120"`) and as a schema in the form class (`static validations = {...}`). When both define rules for the same field, the schema wins. The schema is the way to use regular expressions, inline functions and rules with complex parameters.
3. **Opt-in through an explicit mixin** (decided 2026-11-28): `DileFormValidation(DileForm(LitElement))`, applied per form. No side-effect import that enables validation globally for every `DileForm`. Only the modules of the forms that use it load `@dile/validation`, and there is no global state.
4. **Explicit rule names** (decided 2026-11-28): `minLength` / `maxLength` for lengths (strings, arrays), `min` / `max` / `between` for numeric values. A rule never changes meaning depending on the value type, because almost every field returns a string, numeric ones included (`dile-input-integer` returns `"42"`). Numeric rules convert the string to a number. Laravel names may be added later as aliases if compatibility with the backend is needed.
5. **When to validate** (decided 2026-11-28):
   - `DileFormValidation` has a form-level `validateOn` property with the default for every field. A field can override it with an attribute read by the form (`<dile-input validate-on="input">`), like `validations`. No new property in the ~25 field components.
   - Modes: `submit` (only when the form is sent), `blur` (each field when it loses focus, and all of them on submit), `input` (on every change) and `eager`.
   - **`eager` is the default**: nothing is validated until the field is left (blur) or the form is sent; from then on, a field with an error is revalidated on every change, so the message disappears as soon as it is fixed.
   - No new events in the components: blur comes from `focusout`, which is composed and reaches the form retargeted to the field; changes come from the existing `element-changed`.
   - Only "touched" fields (focused/edited by the user) are validated live. `element-changed` also fires on the first render and on `setData()`, which must not show errors.
   - `required` in plain `DileForm` (without the mixin) is checked only on submit.
   - `hideErrorOnInput` keeps its current behaviour; in `eager`/`input` mode it is not needed for client rules, because the field is revalidated instead of just cleared. It is still useful to clear server errors, which the client cannot revalidate.
6. **Self-validating fields** (decided 2026-11-28):
   - New optional field method `getValidationError()` → message string, or `''` when the value is valid. It never touches `errored` / `message`: the field reports, the form displays. Reason: the form already owns display (`clearErrors()`, `showErrors()`, focus, `eager` mode, touched fields); if the field painted its own error, `clearErrors()` would wipe it and the datepicker/time-picker logic that saves and restores the previous `errored`/`message` would fight with the form.
   - It returns the message, not a boolean, because the field already knows its own translated messages (`VALIDATION_MESSAGES` in datepicker/time-picker, `getInvalidFormatMessage()` in input-mask).
   - An empty value returns `''` (empty is the job of `required`), as the current checks already do.
   - Implementation on top of what exists: datepicker (`getDateValidation()` + `getValidationMessage()`), datetimepicker, time-picker (`getTimeValidation()`), input-mask (`maskController.validate()`), input-phone (`isValid()` + new en/es message). The existing `validate()` / `isValid()` stay as they are for compatibility.
   - Plain `DileForm.validate()` calls it too (duck typing, no package), so an invalid date blocks the submit even without `@dile/validation`.
   - Per field, the order is: `required` → `getValidationError()` → declared rules. The first error wins (if the date cannot be parsed, a rule comparing dates makes no sense).
   - It works regardless of `validateDate` / `validateTime`. Those flags keep controlling only the component's own live check on blur, for use outside a validating form. Inside a form with `DileFormValidation`, the timing comes from `validateOn`; the docs should advise not to combine both.
   - Behaviour change to note in the release: existing CRUD forms with a datepicker, time-picker, input-mask or input-phone will start blocking the submit of invalid values on the client once `dile-ajax-form` calls `validate()`. `novalidate` on the form, or `skipValidation` on `dile-ajax-form`, is the escape hatch.
7. **`required` on boolean fields** (decided 2026-11-28):
   - `dile-checkbox` and `dile-switch` behave like the HTML `required` checkbox: the field is valid only when it is checked (`value === true`). Typical use: "I accept the terms".
   - `dile-select-boolean`: `false` is a filled value. Only `undefined` / `null` count as empty. Note: its default value is `false` and it has no "no selection" option, so `required` only fails after `clear()` or `setData({ field: null })`; the docs must say so (or the component may gain an initial empty state later).
   - To decide this without hardcoding component names, a field may expose an optional `isEmpty()` method (duck typing) that overrides the form's default criterion. Default criterion: `null`, `undefined`, `[]` and empty or whitespace-only strings are empty; `false` is not. `dile-checkbox` (and therefore `dile-switch`) implements `isEmpty() { return !this.checked; }`. Other fields can use the same hook later (e.g. `dile-editor` with whitespace-only content). The `required` rule of `@dile/validation` uses the same hook.
8. **Required indicator** (decided 2026-11-28): an asterisk after the label by default (`content: var(--dile-required-indicator, " *")`), configurable with the CSS custom properties of section 1. Optional fields are not marked: no "optional" indicator mode. The asterisk inherits the label color by default (`color: var(--dile-required-indicator-color, inherit)`), not the error color. Reasons: red is reserved for errors in Dile (error border and message), so a form full of red asterisks looks wrong before the user types anything; the label color already follows the theme (`--dile-on-background-color`), while the error default `#c00` has poor contrast on dark backgrounds; the asterisk and `aria-required` already carry the meaning, color is not needed for it. Anyone who wants it red sets `--dile-required-indicator-color`.
9. **`config.validation` in the CRUD** (decided 2026-11-28), with a narrow scope:
   - Shape: `config.validation = { insert: schema, update: schema, messages }`, where `schema` is the same object as `static validations` in a form (`{ field: [rules] }`). Optional `actions: { ActionName: schema }` for the forms of `config.templates.formActions`.
   - Main use: one form shared by insert and update with different rules (e.g. `password` required only on insert), keeping the rules next to the rest of the resource config. Also a natural output for `crud-cli`.
   - Transport: the config is not passed whole today; `dile-crud` / `dile-crud-single` pass individual properties (`formTemplate`, `responseAdapter`, `formIdentifier`) to insert/update and their modal variants, which pass them to `dile-ajax-form`. A new `validationSchema` property follows the same chain as `responseAdapter`. `dile-ajax-form` hands it to the form with `form.setValidationSchema?.(schema, { operation })` (duck typing; `@dile/crud` still does not import `@dile/validation`). Not covered: `insertOperation`/`updateOperation` of type `handler`, which are fully custom.
   - Precedence per field: config schema > form `static validations` > `validations` attribute. `required` attributes still apply.
   - Without the mixin: if `config.validation` is set but the form has no `setValidationSchema()`, `dile-ajax-form` logs a `console.warn` once, so the rules are not silently ignored.
   - Docs must recommend one place per project: the config when using the full `dile-crud`, the form schema or attributes for standalone forms.
10. **Package name** (decided 2026-11-28): `@dile/validation`, in `packages/validation`.
11. **Native forms are in scope** (decided 2026-11-28), as phase 5 of this task, after the CRUD integration. Goal: Dile fields inside a plain `<form>` (without `DileForm`) behave like native controls.
   - Every `formAssociated` field updates `internals.setValidity()` when its value, `required` or its own constraints change: `valueMissing` when `required` and `isEmpty()`, `customError` with the message of `getValidationError()`. The anchor is the inner focusable control, so the browser bubble of `reportValidity()` points to it.
   - Validity must be combined in one place per component: datepicker and time-picker already call `setValidity()` from their `validate()`; they must not overwrite a `valueMissing` (or vice versa).
   - Fields expose the standard API by delegating to `internals`: `validity`, `validationMessage`, `willValidate`, `checkValidity()`, `reportValidity()`. Then `form.checkValidity()`, `:invalid` / `:user-invalid` and `novalidate` work as with native inputs.
   - `formResetCallback()` resets the validity. Disabled fields do not validate (today only `dile-input` implements `formDisabledCallback()`; the others need it).
   - Scope: only `required` and the field's own validation (`getValidationError()`). The rules of `@dile/validation` need `DileForm` + `DileFormValidation`; a native form does not run them.
   - Fields that are not `formAssociated` today (wheel-picker, rating-scale-question, order-switch, select-ajax-simple, input-message) are reviewed in this phase: make them `formAssociated` or document that they do not take part in native validation.

## Open questions for review

1. ~~Where does the `required` check live?~~ Decided: in `DileForm` (see "Decisions").
2. ~~Rule declaration~~: decided, both. ~~Rule names~~: decided, explicit names (see "Decisions").
3. ~~Opt-in style~~: decided, explicit mixin (see "Decisions").
4. ~~When to validate~~: decided, see "Decisions".
5. ~~Self-validating fields~~: decided, see "Decisions".
6. ~~Checkbox `required`~~: decided, see "Decisions".
7. ~~Required indicator~~: decided, see "Decisions".
8. ~~CRUD config~~: decided, see "Decisions".
9. ~~Package name~~: decided, `@dile/validation` (see "Decisions").
10. ~~Native forms~~: decided, in scope as phase 5 (see "Decisions").
