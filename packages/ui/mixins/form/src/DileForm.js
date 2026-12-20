import { resolveLanguage, resolveLanguageCode } from '../../../lib/language/language.js';

/** Default validation messages of DileForm, by language */
export const FORM_VALIDATION_MESSAGES = {
  en: {
    required: 'This field is required.',
  },
  es: {
    required: 'Este campo es obligatorio.',
  },
};

const FOCUSABLE_SELECTOR = 'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/** First focusable element inside a node, looking into its shadow root, its light DOM and nested shadow roots */
export function findFocusable(node) {
  const roots = [node.shadowRoot, node].filter(Boolean);
  for (const root of roots) {
    for (const el of root.querySelectorAll('*')) {
      if (el.matches(FOCUSABLE_SELECTOR)) {
        return el;
      }
      if (el.shadowRoot) {
        const nested = findFocusable(el);
        if (nested) {
          return nested;
        }
      }
    }
  }
  return null;
}

/**
 * Default emptiness criterion used by the required check.
 * `undefined`, `null`, empty or whitespace-only strings and empty arrays are empty.
 * `false` is a filled value: checkbox-like fields decide it with their own `isEmpty()`.
 */
export function isEmptyValue(value) {
  if (value === undefined || value === null) {
    return true;
  }
  if (typeof value === 'string') {
    return value.trim() === '';
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  return false;
}

/**
 * Keys of the per-field messages of a rule, most specific first: `name.rule` and, for array
 * fields (`items.0` or `items[]`), `items.rule` and `items.*.rule`.
 */
function fieldMessageKeys(name, key) {
  if (!name) {
    return [];
  }
  const baseName = name.replace(/\[\]$/, '').replace(/\.\d+$/, '');
  const keys = [`${name}.${key}`];
  if (baseName !== name) {
    keys.push(`${baseName}.${key}`, `${baseName}.*.${key}`);
  }
  return keys;
}

/**
 * Mixin for form components. It works with the elements with a `name` attribute in
 * the shadow DOM of the component: gets and sets their values (`getData()`,
 * `setData()`), shows errors (`showErrors()`, the `{ field: message }` shape of server
 * errors) and validates them on the client (`validate()`): `required`, then the
 * field's own `getValidationError()`, then the rules of the `validator` installed by
 * the `DileFormValidation` mixin of `@dile/validation`, if any. Fields named `items[]`
 * are arrays; their errors use the keys `items.0`, `items.1`...
 *
 * @fires dile-form-validated - After `validate()`, unless `novalidate` is set. Bubbles and is composed. `detail`: `{ valid, errors }`: `true` when there are no errors, and the errors object `{ fieldName: message }`.
 * @fires dile-reveal - Dispatched from a field (not from the form) by `showErrors()`, `validate()`, `focusField()` and `revealField()`, so the closed containers that hold it open. Bubbles and is composed. `detail`: `{ field, waitFor }`: the field element, and an array where containers push promises that resolve when the field can take the focus.
 */
export const DileForm = (superclass) => class extends superclass {


  constructor() {
    super();
    /**
     * Data of the form after the first render, used by `resetData()`, `resetField()` and `isDirty()`.
     * @private
     */
    this.firstValue = null;
    this.skipHidden = false;
    // Message a field showed before the form put an error on it (its help text), restored when the error is cleared
    this._fieldHelpMessages = new WeakMap();
  }

  static get properties() {
    return {
      /** Data object set in the form with `setData()` after the first render. Attribute `setoninit` (JSON). */
      setOnInit: { type: Object },

      /** Disables the validation: `validate()` always returns a valid result and `validateField()` an empty message. */
      novalidate: { type: Boolean },

      /**
       * Messages overriding the default validation messages, by rule or by field and rule,
       * e.g. `{ required: 'Mandatory', 'email.required': 'Enter your email' }`. The field message
       * wins; `{label}` is replaced with the label of the field. Also holds the messages of the
       * field's own validation by field and reason (e.g. `'date.beforeMin'`).
       */
      validationMessages: { type: Object },

      /**
       * Language of the default validation messages (`en` or `es`), also used by its fields for
       * their own errors. Falls back to the closest `lang` attribute, the default language and
       * the `lang` of the document.
       */
      language: { type: String },

      /** Does not validate the fields the user cannot see (`checkVisibility()` false), e.g. sections hidden with `display: none`. Attribute `skip-hidden`. */
      skipHidden: { type: Boolean, attribute: 'skip-hidden' },
    };
  }

  async firstUpdated() {
    super.firstUpdated();
    this.firstValue = this.getData();
    if(this.setOnInit) {
      await this.setData(this.setOnInit);
    }
  }

  /**
   * Returns the data of the form: `{ name: value }` for every element with a `name`.
   * Elements named `items[]` produce an array. The result goes through `adaptDataOut()`.
   * @returns {Object}
   */
  getData() {
    let data = {};
    this.allNodeElements.forEach(node => {
      const name = node.getAttribute('name');
      if (!name) return;
      const isArray = name.endsWith('[]');
      const fieldName = isArray ? name.slice(0, -2) : name;
      
      if (isArray) {
        if (!data[fieldName]) {
          data[fieldName] = [];
        }
        data[fieldName].push(node.value);
      } else {
        data[fieldName] = node.value;
      }
    });
    return this.adaptDataOut(data);
  }

  /**
   * Sets the values of the fields from a data object, after `adaptDataIn()`. Uses the
   * field's `set(value)` method when it has one, or its `value`. Keys that are `undefined`
   * are ignored (partial updates); keys with `null` clear the field.
   * @param {Object} data - `{ name: value }`; arrays for `items[]` fields.
   * @returns {Promise<void>}
   */
  async setData(data) {
    await this.updateComplete;
    const adaptedData = this.adaptDataIn(data);
    const allNodeElements = this.allNodeElements;
    allNodeElements.forEach(node => {
      const name = node.getAttribute('name');
      if (!name) return;
      const isArray = name.endsWith('[]');
      const fieldName = isArray ? name.slice(0, -2) : name;
      
      if (isArray && Array.isArray(adaptedData[fieldName])) {
        const arrayElements = Array.from(allNodeElements).filter(el => el.getAttribute('name') === name);
        const elementIndex = arrayElements.indexOf(node);
        if (elementIndex >= 0 && elementIndex < adaptedData[fieldName].length) {
          const value = adaptedData[fieldName][elementIndex];
          if (typeof node.set === "function") {
            node.set(value);
          } else {
            node.value = value;
          }
        }
      } else if (!isArray && adaptedData[fieldName] === null) {
        this._clearNode(node);
      } else if (!isArray && adaptedData[fieldName] !== undefined) {
        if (typeof node.set === "function") {
          node.set(adaptedData[fieldName]);
        } else {
          node.value = adaptedData[fieldName];
        }
      }
    });
  }

  /** Clears every field, with its `clear()` method when it has one, or setting its `value` to `''`. */
  clearData() {
    this.allNodeElements.forEach(node => this._clearNode(node));
  }

  _clearNode(node) {
    if (typeof node.clear === "function") {
      node.clear();
    } else {
      node.value = '';
    }
  }

  /** The elements with a `name` attribute in the shadow DOM of the form: its fields. */
  get allNodeElements() {
    return this.shadowRoot.querySelectorAll('[name]');
  }

  /**
   * Returns the field with a name, or `null`. `items.0` returns the first element of an `items[]` field.
   * @param {string} name - Field name, or `name.index` for array fields.
   * @returns {Element|null}
   */
  getNodeElement(name) {
    // Check if it's an array field reference like "items.0"
    const arrayMatch = name.match(/^(.+)\.(\d+)$/);
    if (arrayMatch) {
      const fieldName = arrayMatch[1];
      const index = parseInt(arrayMatch[2]);
      const arrayElements = this.shadowRoot.querySelectorAll(`[name="${fieldName}[]"]`);
      return arrayElements[index] || null;
    }
    // Regular field
    return this.shadowRoot.querySelector('[name="' + name + '"]');
  }

  /**
   * Sets the fields back to the data they had after the first render.
   * @returns {Promise<void>}
   */
  resetData() {
    return this.setData(this.firstValue);
  }

  /**
   * Sets a field back to the value it had after the first render.
   * @param {string} name - Field name, or `name.index` for array fields.
   */
  resetField(name) {
    // Check if it's an array field reference like "items.0"
    const arrayMatch = name.match(/^(.+)\.(\d+)$/);
    if (arrayMatch) {
      const fieldName = arrayMatch[1];
      const index = parseInt(arrayMatch[2]);
      if (this.firstValue.hasOwnProperty(fieldName) && Array.isArray(this.firstValue[fieldName])) {
        const value = this.firstValue[fieldName][index];
        const node = this.getNodeElement(name);
        if (node) {
          if (typeof node.set === "function") {
            node.set(value);
          } else {
            node.value = value;
          }
        }
      }
    } else if (this.firstValue.hasOwnProperty(name)) {
      let value = this.firstValue[name];
      let node = this.getNodeElement(name);
      if (node) {
        if (typeof node.set === "function") {
          node.set(value);
        } else {
          node.value = value;
        }
      }
    }
  }

  /**
   * Clears a field, with its `clear()` method when it has one, or setting its `value` to `''`.
   * @param {string} name - Field name, or `name.index` for array fields.
   */
  clearField(name) {
    const node = this.getNodeElement(name);
    if (node) {
      this._clearNode(node);
    }
  }

  /**
   * Shows an error in a field. `error` can be a message or an array of messages (e.g. Laravel
   * validation errors): only the first one is shown, as in the frontend validation.
   * Sets `errored` and `message` on the field; a `message` it had before (its help text)
   * is restored by `clearErrors()`. Names with two dots or more (`lines.0.name`) show the
   * error in the field of the first segment, prefixed with the rest of the path. Without `items[]`
   * fields, `items.0` is shown in the field named `items`: one field whose value is an array.
   * @param {string} name - Field name, or `name.index` for array fields.
   * @param {string|string[]} error - Message, or array of messages.
   * @returns {Element|null} the errored field
   */
  showError(name, error) {
    if (Array.isArray(error)) {
      error = error[0] ?? '';
    }
    const parts = name.split('.');
    
    // Check if it's a nested field reference like "product_lines.0.name"
    if (parts.length > 2) {
      const fieldName = parts[0];
      const nestedPath = parts.slice(1).join('.');
      const node = this.shadowRoot.querySelector('[name="' + fieldName + '"]');
      if (node) {
        this._rememberHelpMessage(node);
        node.errored = true;
        node.message = nestedPath + ':' + error;
        return node;
      } else {
        console.warn(`Error to ${name} not shown because this element is not found`);
      }
    } else {
      // Regular field or array element reference (handled by getNodeElement)
      let node = this.getNodeElement(name) ?? this._arrayValueField(name);
      if(node) {
        this._rememberHelpMessage(node);
        node.errored = true;
        node.message = error;
        return node;
      } else {
        console.warn(`Error to ${name} not shown because this element is not found`);
      }
    }
    return null;
  }

  /** Field named `items` for the key `items.0`, when its elements have no field of their own. `null` for other names. */
  _arrayValueField(name) {
    const fieldName = name.match(/^([^.]+)\.\d+$/)?.[1];
    if (!fieldName || this.getNodeElement(name)) {
      return null;
    }
    return this.getNodeElement(fieldName);
  }

  /**
   * Shows the errors in the fields and dispatches `dile-reveal` from every errored field
   * (in DOM order), so the closed containers that hold them open. It does not move the focus.
   * @param {Object<string, string|string[]>} errors - `{ fieldName: message }`. A field with an
   *   array of messages shows the first one. With errors of several elements of the same field
   *   (`items.0`, `items.1`), it shows its own error (`items`) or else the first one
   */
  showErrors(errors) {
    const errored = new Set();
    for(let name in errors) {
      const arrayField = this._arrayValueField(name);
      if (arrayField && (errored.has(arrayField) || arrayField.getAttribute('name') in errors)) {
        continue;
      }
      const node = this.showError(name, errors[name]);
      if (node) {
        errored.add(node);
      }
    }
    this.allNodeElements.forEach(node => {
      if (errored.has(node)) {
        this.revealField(node);
      }
    });
  }

  /**
   * Moves the focus to the first errored field (in DOM order), revealing it first.
   * Useful after showErrors() with errors from the server.
   * @returns {Promise<Element|null>} the focused field
   */
  async focusFirstError() {
    const node = Array.from(this.allNodeElements).find(node => node.errored);
    if (node) {
      await this.focusField(node);
    }
    return node ?? null;
  }

  /**
   * Dispatches `dile-reveal` from a field, so the closed containers that hold it (slide menus,
   * accordion items, pages...) open themselves. Containers push promises to `detail.waitFor`
   * that resolve when the field can take the focus.
   * @param {Element} node - The field.
   * @returns {Promise<void>} resolves when every container is ready
   */
  revealField(node) {
    const detail = { field: node, waitFor: [] };
    node.dispatchEvent(new CustomEvent('dile-reveal', {
      bubbles: true,
      composed: true,
      detail,
    }));
    return Promise.all(detail.waitFor.map(promise => Promise.resolve(promise).catch(() => {}))).then(() => {});
  }

  /** Clears the errors of every field. Fields that had a help text in `message` before the error show it again */
  clearErrors() {
    this.allNodeElements.forEach(node => this._clearNodeError(node));
  }

  /** Keeps the message of a field without error (its help text), to restore it when the error is cleared */
  _rememberHelpMessage(node) {
    if (!node.errored) {
      this._fieldHelpMessages.set(node, node.message || '');
    }
  }

  /**
   * Whether the data of the form differs from the data it had after the first render.
   * Values are compared with `!=`.
   * @returns {boolean}
   */
  isDirty() {
    const currentData = this.getData();
    const originProperties = Object.keys(this.firstValue || {});
    const currentProperties = Object.keys(currentData);
    if (originProperties.length !== currentProperties.length) {
      return true;
    }
    for (let prop of originProperties) {
      const isArray = Array.isArray(this.firstValue[prop]);
      if (isArray) {
        const originalArray = this.firstValue[prop];
        const currentArray = currentData[prop];
        if (!Array.isArray(currentArray) || originalArray.length !== currentArray.length) {
          return true;
        }
        for (let i = 0; i < originalArray.length; i++) {
          if (originalArray[i] != currentArray[i]) {
            return true;
          }
        }
      } else {
        if (this.firstValue[prop] != currentData[prop]) {
          return true;
        }
      }
    }
    return false;
  }

  // ---- Validation ----

  /**
   * Validates every field of the form: the required check, then the field's own validation
   * (`getValidationError()`), then the rules of the installed validator, if any.
   * Shows the errors in the fields, moves the focus to the first invalid one and
   * dispatches `dile-form-validated`.
   * @param {{ showErrors?: boolean, focus?: boolean }} [options] - `showErrors` (default `true`):
   *   with `false` the form only returns the result, without changing the fields or the focus.
   *   `focus` (default `true`): moves the focus to the first invalid field.
   * @returns {Promise<{ valid: boolean, errors: Object<string, string> }>} errors use the same
   *   shape as `showErrors()`: `{ fieldName: message }` (`items.0` for `items[]` fields).
   */
  async validate({ showErrors = true, focus = true } = {}) {
    if (this.novalidate) {
      return { valid: true, errors: {} };
    }
    await this.updateComplete;
    const errors = {};
    let firstInvalid = null;
    for (const { node, key } of this._validatableFields()) {
      const error = await this.getFieldError(node, key);
      if (error) {
        errors[key] = error;
        firstInvalid = firstInvalid ?? node;
      }
    }
    const valid = Object.keys(errors).length === 0;
    if (showErrors) {
      this.clearErrors();
      this.showErrors(errors);
      if (focus && firstInvalid) {
        await this.focusField(firstInvalid);
        this._warnIfHidden(firstInvalid);
      }
    }
    this.dispatchEvent(new CustomEvent('dile-form-validated', {
      bubbles: true,
      composed: true,
      detail: { valid, errors },
    }));
    return { valid, errors };
  }

  /**
   * Validates a single field, showing or clearing its error.
   * @param {string} name - field name, or `items.0` for an element of an `items[]` field
   * @returns {Promise<string>} the error message, or '' when the field is valid
   */
  async validateField(name) {
    if (this.novalidate) {
      return '';
    }
    const node = this.getNodeElement(name);
    if (!node) {
      return '';
    }
    const error = this._isValidatable(node) ? await this.getFieldError(node, name) : '';
    if (error) {
      this.showError(name, error);
    } else {
      this._clearNodeError(node);
    }
    return error;
  }

  /**
   * Error of a field, without changing the UI.
   * Order: required → field's own `getValidationError()` → validator rules. The first error wins.
   * @param {Element} node - The field.
   * @param {string} [key] - name used for the field in the errors object
   * @returns {Promise<string>} the error message, or ''
   */
  async getFieldError(node, key = node.getAttribute('name')) {
    if (this.isFieldRequired(node) && this.isFieldEmpty(node)) {
      return this.getValidationMessage('required', node, key);
    }
    if (typeof node.getValidationError === 'function') {
      const ownError = await node.getValidationError({ messages: this.getFieldOwnMessages(key) });
      if (ownError) {
        return ownError;
      }
    }
    if (this.validator && typeof this.validator.validateField === 'function') {
      const ruleError = await this.validator.validateField(node, {
        name: key,
        value: node.value,
        form: this,
      });
      if (ruleError) {
        return ruleError;
      }
    }
    return '';
  }

  /**
   * Messages of the form for the field's own validation (`getValidationError()`), by reason:
   * `{ 'date.beforeMin': '...' }` in the messages of the form gives `{ beforeMin: '...' }` to the
   * `date` field. Array keys (`items.0`) also take `items.reason` and `items.*.reason`. Fields with
   * named reasons (datepicker, time picker...) use them before their default messages.
   * @param {string} name - field name or key in the errors object (`items.0`)
   * @returns {Object<string, string>}
   */
  getFieldOwnMessages(name) {
    const custom = this.effectiveValidationMessages || this.validationMessages || {};
    const messages = {};
    if (!name) {
      return messages;
    }
    const baseName = name.replace(/\[\]$/, '').replace(/\.\d+$/, '');
    const prefixes = [...new Set([name, baseName, `${baseName}.*`])];
    for (const prefix of prefixes) {
      Object.entries(custom).forEach(([key, message]) => {
        if (!key.startsWith(`${prefix}.`)) return;
        const reason = key.slice(prefix.length + 1);
        if (!reason.includes('.') && messages[reason] === undefined) {
          messages[reason] = message;
        }
      });
    }
    return messages;
  }

  /**
   * True when the field has the `required` property or attribute.
   * @param {Element} node - The field.
   * @returns {boolean}
   */
  isFieldRequired(node) {
    return node.required === true || node.hasAttribute('required');
  }

  /**
   * True when the field has no value. Uses the field's `isEmpty()` when it exists,
   * the checked state for native checkboxes and radios, or `isEmptyValue()`.
   * @param {Element} node - The field.
   * @returns {boolean}
   */
  isFieldEmpty(node) {
    if (typeof node.isEmpty === 'function') {
      return node.isEmpty();
    }
    if (node instanceof HTMLInputElement && (node.type === 'checkbox' || node.type === 'radio')) {
      return !node.checked;
    }
    return isEmptyValue(node.value);
  }

  /**
   * Message of a validation error. Uses validationMessages (`field.rule`, then `rule`), then the
   * default messages in the form language (or the document language), then English.
   * Array fields (`items.0`) also look for `items.rule` and `items.*.rule`.
   * `{label}` is replaced with the label of the field (or its name).
   * @param {string} key - rule name, e.g. 'required'
   * @param {Element} [node] - The field, for its `label`.
   * @param {string} [name] - field name or key in the errors object (`items.0`)
   * @returns {string}
   */
  getValidationMessage(key, node, name = node?.getAttribute?.('name')) {
    const custom = this.validationMessages || {};
    const template = fieldMessageKeys(name, key).map(k => custom[k]).find(Boolean)
      || custom[key]
      || this._defaultValidationMessage(key);
    const label = node?.label || name || '';
    return String(template).replace(/\{label\}/g, label);
  }

  /** Marks the element as a DileForm: its fields use its `language` (see `resolveLanguage()`). Always `true`. */
  get isDileForm() {
    return true;
  }

  /**
   * Language of the validation messages: the `language` property, the closest `lang`
   * attribute or DileForm ancestor, the default language (setDefaultLanguage()), the
   * `lang` attribute of the document or English.
   */
  get resolvedLanguage() {
    return resolveLanguage(this, this.language);
  }

  _defaultValidationMessage(key) {
    const language = resolveLanguageCode(this, this.language);
    const messages = FORM_VALIDATION_MESSAGES[language] || FORM_VALIDATION_MESSAGES.en;
    return messages[key] || FORM_VALIDATION_MESSAGES.en[key] || '';
  }

  /**
   * Moves the focus to a field. First reveals it (`dile-reveal`) and waits for the containers
   * to open. Then uses its focus() method and, if the field does not take the focus that way,
   * the first focusable element inside it (shadow DOM included).
   * @param {Element} node - The field.
   * @returns {Promise<void>}
   */
  async focusField(node) {
    await this.revealField(node);
    node.focus?.();
    if (node.matches(':focus-within')) {
      return;
    }
    findFocusable(node)?.focus();
  }

  /** True when the field cannot be seen (display: none, here or in an ancestor...) */
  _isFieldHidden(node) {
    return typeof node.checkVisibility === 'function' && !node.checkVisibility();
  }

  /** An invalid field the user cannot see blocks the form without explanation: warn the developer */
  _warnIfHidden(node) {
    if (this._isFieldHidden(node)) {
      console.warn(`[DileForm] The field "${node.getAttribute('name')}" is invalid but it is not visible, so the user cannot see its error. Use the skip-hidden attribute of the form to skip hidden fields, or handle dile-reveal in its container.`);
    }
  }

  /** Disabled and readonly fields are not validated, as in native forms. Hidden fields neither, with skipHidden */
  _isValidatable(node) {
    if (node.disabled || node.isDisabled || node.readonly || node.readOnly) {
      return false;
    }
    if (this.skipHidden && this._isFieldHidden(node)) {
      return false;
    }
    try {
      if (node.matches(':disabled')) {
        return false;
      }
    } catch (e) {
      // :disabled not supported for this element
    }
    return true;
  }

  /** Fields to validate, with the key used for each one in the errors object */
  _validatableFields() {
    const fields = [];
    const arrayIndexes = {};
    this.allNodeElements.forEach(node => {
      const name = node.getAttribute('name');
      if (!name) return;
      let key = name;
      if (name.endsWith('[]')) {
        const fieldName = name.slice(0, -2);
        arrayIndexes[fieldName] = arrayIndexes[fieldName] ?? 0;
        key = `${fieldName}.${arrayIndexes[fieldName]++}`;
      }
      if (this._isValidatable(node)) {
        fields.push({ node, key });
      }
    });
    return fields;
  }

  /** Clears the error of a field and restores its help text. Fields without error are not touched, so their help text is kept */
  _clearNodeError(node) {
    if (!node.errored) {
      return;
    }
    if (typeof node.clearError === 'function') {
      node.clearError();
    } else {
      node.errored = false;
      node.message = '';
    }
    const help = this._fieldHelpMessages.get(node);
    if (help && !node.errored) {
      node.message = help;
    }
  }

  /**
   * Template method: Adapt data before it's returned from getData()
   * Override this method in your component to transform the structure of outgoing data
   * @param {Object} data - The data object from form fields
   * @returns {Object} - The adapted data object
   */
  adaptDataOut(data) {
    return data;
  }

  /**
   * Template method: Adapt data before it's set to form fields in setData()
   * Override this method in your component to transform the structure of incoming data
   * @param {Object} data - The data object to be set
   * @returns {Object} - The adapted data object
   */
  adaptDataIn(data) {
    return data;
  }

}
