import { Validator } from '../src/Validator.js';
import { isEmptyValue } from '../src/isEmptyValue.js';

const VALIDATE_ON_MODES = ['submit', 'blur', 'input', 'eager'];

/**
 * # DileFormValidation
 *
 * Adds validation rules and live validation to a DileForm element:
 *
 * ```js
 * class MyForm extends DileFormValidation(DileForm(LitElement)) {
 *   static validations = {
 *     email: 'required|email',
 *     age: ['integer', ['between', 18, 120]],
 *   };
 * }
 * ```
 *
 * Rules come from (first found for each field): `setValidationSchema()` (e.g. the CRUD config),
 * the static `validations` of the class, or the `validations` attribute of the field.
 * DileForm runs them in `validate()` after the required check and the field's own validation.
 */
export const DileFormValidation = (superclass) => class extends superclass {

  static get properties() {
    return {
      /** When fields are validated live: 'submit', 'blur', 'input' or 'eager' (default). A field can override it with the validate-on attribute */
      validateOn: { type: String },

      /** Local rules for this form, `{ ruleName: rule }`. They override registered rules with the same name */
      rules: { type: Object },

      /** Milliseconds to wait after the last change before validating a field live. A field can override it with the validate-debounce attribute */
      validateDebounce: { type: Number },
    };
  }

  constructor() {
    super();
    this.validateOn = 'eager';
    this.rules = {};
    this.validateDebounce = 0;
    this._liveValidationTimers = new WeakMap();
    this._validationSchema = null;
    this._touchedFields = new WeakSet();
    this._liveValidationRuns = new WeakMap();
    // Fields with an error shown by the form (client or server), with its message
    this._erroredFields = new WeakMap();
    this.validator = {
      validateField: (node, context) => this.validateFieldRules(node, context),
    };
    this._onValidationFocusIn = this._onValidationFocusIn.bind(this);
    this._onValidationFocusOut = this._onValidationFocusOut.bind(this);
    this._onValidationChange = this._onValidationChange.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    const root = this.renderRoot;
    root.addEventListener('focusin', this._onValidationFocusIn);
    root.addEventListener('focusout', this._onValidationFocusOut);
    root.addEventListener('element-changed', this._onValidationChange);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._pendingValidationFields?.forEach(field => this._cancelPendingValidation(field));
    const root = this.renderRoot;
    root.removeEventListener('focusin', this._onValidationFocusIn);
    root.removeEventListener('focusout', this._onValidationFocusOut);
    root.removeEventListener('element-changed', this._onValidationChange);
  }

  /**
   * Sets a schema `{ field: rules }` that takes precedence over the static validations and the
   * validations attributes (used by the CRUD config). `null` removes it.
   * @param {Object|null} schema
   * @param {{ operation?: string, messages?: Object }} [options] - `messages` take precedence over validationMessages
   */
  setValidationSchema(schema, { operation, messages } = {}) {
    this._validationSchema = schema || null;
    this._schemaMessages = messages || null;
    this.validationOperation = operation;
  }

  /** Messages used by the rules: validationMessages, overridden by the messages of setValidationSchema() */
  get effectiveValidationMessages() {
    return { ...(this.validationMessages || {}), ...(this._schemaMessages || {}) };
  }

  /**
   * Message of the required check of DileForm. Resolved like the messages of the rules
   * (Validator.getMessage()): effectiveValidationMessages by field and rule (`email.required`,
   * `items.required`...), then by rule, then registerMessages() of the language and English.
   * `{label}` is replaced with the field label. Falls back to DileForm for keys that are not rules.
   * @param {string} key - rule name, e.g. 'required'
   * @param {Element} [node]
   * @param {string} [name] - field name or key in the errors object (`items.0`)
   */
  getValidationMessage(key, node, name = node?.getAttribute?.('name')) {
    const validator = this._createValidator();
    const rule = validator.getRule(key);
    if (!rule) {
      return super.getValidationMessage(key, node, name);
    }
    return validator.getMessage({ name: key, params: [] }, rule, node?.value, {
      name,
      label: node?.label || name,
      language: validator.currentLanguage,
      labelOf: (otherName) => this.getNodeElement(otherName)?.label || otherName,
    });
  }

  _createValidator() {
    return new Validator({
      rules: this.rules || {},
      messages: this.effectiveValidationMessages,
      language: this.language,
    });
  }

  /**
   * Rules of a field: the schema set with setValidationSchema(), the static validations of the
   * class or the validations attribute of the field, in this order. Array fields (`items[]`,
   * `items.0`) use the rules of `items` (or `items.*`).
   * @param {string} name - field name or key (`items.0`)
   * @param {Element} [node]
   */
  getValidationRules(name, node) {
    const baseName = name.replace(/\[\]$/, '').replace(/\.\d+$/, '');
    for (const schema of [this._validationSchema, this.constructor.validations]) {
      if (!schema) continue;
      for (const key of [name, baseName, `${baseName}.*`]) {
        if (schema[key] !== undefined) {
          return schema[key];
        }
      }
    }
    return node?.getAttribute?.('validations') || null;
  }

  /**
   * Called by DileForm through `this.validator` for every field without a previous error.
   * @returns {Promise<string>} the error message, or ''
   */
  async validateFieldRules(node, { name, value }) {
    const rules = this.getValidationRules(name, node);
    if (!rules) {
      return '';
    }
    const validator = this._createValidator();
    return validator.validateValue(value, rules, {
      name,
      label: node.label || name,
      field: node,
      form: this,
      isEmpty: (fieldValue) => (fieldValue === value ? this.isFieldEmpty(node) : isEmptyValue(fieldValue)),
      valueOf: (otherName) => this.getNodeElement(otherName)?.value,
      labelOf: (otherName) => this.getNodeElement(otherName)?.label || otherName,
    });
  }

  // ---- Errors shown by the form ----

  /** Remembers the fields with an error shown by the form, also the errors of showErrors() (server) */
  showError(name, error) {
    const node = super.showError(name, error);
    if (node) {
      this._erroredFields.set(node, node.message);
    }
    return node;
  }

  clearErrors() {
    super.clearErrors();
    this._erroredFields = new WeakMap();
  }

  _clearNodeError(node) {
    super._clearNodeError(node);
    this._erroredFields.delete(node);
  }

  // ---- Live validation ----

  /** Live validation mode of a field: its validate-on attribute or the validateOn of the form */
  getValidateOn(node) {
    const mode = node.getAttribute('validate-on') || this.validateOn;
    return VALIDATE_ON_MODES.includes(mode) ? mode : 'eager';
  }

  /** Debounce of a field, in milliseconds: its validate-debounce attribute or the validateDebounce of the form */
  getValidateDebounce(node) {
    const attribute = node.getAttribute('validate-debounce');
    const delay = Number(attribute !== null ? attribute : this.validateDebounce);
    return Number.isFinite(delay) && delay > 0 ? delay : 0;
  }

  /** Field of the form where an event happened, or null */
  _validationFieldFromEvent(e) {
    return e.composedPath().find(el =>
      el instanceof Element && el.getRootNode() === this.renderRoot && el.hasAttribute('name')
    ) || null;
  }

  /** Key of a field in the errors object: its name, or `items.0` for array fields */
  _validationFieldKey(node) {
    const name = node.getAttribute('name');
    if (!name.endsWith('[]')) {
      return name;
    }
    const sameName = [...this.allNodeElements].filter(el => el.getAttribute('name') === name);
    return `${name.slice(0, -2)}.${sameName.indexOf(node)}`;
  }

  _onValidationFocusIn(e) {
    const field = this._validationFieldFromEvent(e);
    if (field) {
      this._touchedFields.add(field);
    }
  }

  _onValidationFocusOut(e) {
    const field = this._validationFieldFromEvent(e);
    // Focus moving inside the same field (e.g. to its icon button) is not a blur
    if (!field || e.relatedTarget === field || !this._touchedFields.has(field)) {
      return;
    }
    if (this.getValidateOn(field) !== 'submit') {
      this._cancelPendingValidation(field);
      this._liveValidate(field);
    }
  }

  _onValidationChange(e) {
    const field = this._validationFieldFromEvent(e);
    if (!field || !this._touchedFields.has(field)) {
      return;
    }
    const mode = this.getValidateOn(field);
    const hasFormError = this._erroredFields.has(field);
    if (mode === 'input' || (mode === 'eager' && (field.errored || hasFormError))) {
      // The field cleared its own error while typing (hideErrorOnInput): show it again until the
      // revalidation decides, like a field without hideErrorOnInput. element-changed is dispatched
      // in the update that removed the error, so it comes back before the browser paints (no flicker)
      if (hasFormError && !field.errored) {
        field.errored = true;
        field.message = this._erroredFields.get(field);
      }
      this._scheduleLiveValidation(field);
    }
  }

  /** Validates a field after its debounce time, restarting the wait on every change */
  _scheduleLiveValidation(field) {
    const delay = this.getValidateDebounce(field);
    if (!delay) {
      this._liveValidate(field);
      return;
    }
    this._cancelPendingValidation(field);
    this._pendingValidationFields ??= new Set();
    this._pendingValidationFields.add(field);
    this._liveValidationTimers.set(field, setTimeout(() => {
      this._liveValidationTimers.delete(field);
      this._pendingValidationFields.delete(field);
      this._liveValidate(field);
    }, delay));
  }

  _cancelPendingValidation(field) {
    const timer = this._liveValidationTimers.get(field);
    if (timer !== undefined) {
      clearTimeout(timer);
      this._liveValidationTimers.delete(field);
    }
    this._pendingValidationFields?.delete(field);
  }

  /** Validates a field and shows the result, discarding results of older runs (async rules) */
  async _liveValidate(field) {
    if (this.novalidate) {
      return;
    }
    const run = (this._liveValidationRuns.get(field) || 0) + 1;
    this._liveValidationRuns.set(field, run);
    const key = this._validationFieldKey(field);
    const error = this._isValidatable(field) ? await this.getFieldError(field, key) : '';
    if (this._liveValidationRuns.get(field) !== run) {
      return;
    }
    if (error) {
      this.showError(key, error);
    } else {
      this._clearNodeError(field);
    }
  }
}
