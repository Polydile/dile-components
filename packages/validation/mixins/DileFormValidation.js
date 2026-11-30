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
    // Value of each field when its error was shown: leaving the field without changing it keeps the error
    this._erroredValues = new WeakMap();
    // Fields read with valueOf() by the rules of each field, and the reverse map: name -> dependent fields
    this._fieldDependencies = new WeakMap();
    this._dependentFields = new Map();
    this.validator = {
      validateField: (node, context) => this.validateFieldRules(node, context),
    };
    this._onValidationFocusIn = this._onValidationFocusIn.bind(this);
    this._onValidationFocusOut = this._onValidationFocusOut.bind(this);
    this._onValidationChange = this._onValidationChange.bind(this);
    // required / disabled / hidden state of every field after the last render
    this._fieldConstraints = new WeakMap();
    // A controller runs after every update, even when a subclass does not call super.updated()
    this.addController({
      hostUpdated: () => this._revalidateChangedConstraints(),
    });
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
      // resolvedLanguage (DileForm) also looks at the closest lang attribute and the default language
      language: this.resolvedLanguage ?? this.language,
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
    const entry = this._schemaEntry(name);
    if (entry !== undefined) {
      return entry;
    }
    return node?.getAttribute?.('validations') || null;
  }

  /** Entry of a field in the schema of setValidationSchema() or in the static validations, or undefined */
  _schemaEntry(name) {
    const baseName = name.replace(/\[\]$/, '').replace(/\.\d+$/, '');
    for (const schema of [this._validationSchema, this.constructor.validations]) {
      if (!schema) continue;
      for (const key of [name, baseName, `${baseName}.*`]) {
        if (schema[key] !== undefined) {
          return schema[key];
        }
      }
    }
    return undefined;
  }

  /**
   * Fields declared as dependencies of a field, revalidated live with it: the `dependsOn` of its
   * schema entry (`{ rules, dependsOn: ['vat'] }`) and its validate-depends-on attribute (`"vat,other"`).
   * Fields read with `valueOf()` by the rules are detected without declaring them.
   * @param {string} name - field name or key (`items.0`)
   * @param {Element} [node]
   * @returns {string[]}
   */
  getValidationDependencies(name, node) {
    const entry = this._schemaEntry(name);
    const fromSchema = isRulesEntry(entry) ? toNameList(entry.dependsOn) : [];
    const fromAttribute = toNameList(node?.getAttribute?.('validate-depends-on'));
    return [...new Set([...fromSchema, ...fromAttribute])];
  }

  /**
   * Called by DileForm through `this.validator` for every field without a previous error.
   * @returns {Promise<string>} the error message, or ''
   */
  async validateFieldRules(node, { name, value }) {
    const rules = this.getValidationRules(name, node);
    if (!rules) {
      this._setFieldDependencies(node, new Set());
      return '';
    }
    const validator = this._createValidator();
    const readFields = new Set();
    try {
      return await validator.validateValue(value, rules, {
        name,
        label: node.label || name,
        field: node,
        form: this,
        isEmpty: (fieldValue) => (fieldValue === value ? this.isFieldEmpty(node) : isEmptyValue(fieldValue)),
        valueOf: (otherName) => {
          readFields.add(String(otherName));
          return this.getNodeElement(otherName)?.value;
        },
        labelOf: (otherName) => this.getNodeElement(otherName)?.label || otherName,
      });
    } finally {
      this._setFieldDependencies(node, readFields);
    }
  }

  // ---- Dependencies between fields ----

  /** Replaces the fields a field read in its last validation (they can change, e.g. with requiredIf) */
  _setFieldDependencies(node, names) {
    (this._fieldDependencies.get(node) || []).forEach(name => {
      const dependents = this._dependentFields.get(name);
      dependents?.delete(node);
      if (dependents?.size === 0) {
        this._dependentFields.delete(name);
      }
    });
    names.delete(node.getAttribute('name'));
    names.delete(this._validationFieldKey(node));
    this._fieldDependencies.set(node, names);
    names.forEach(name => {
      if (!this._dependentFields.has(name)) {
        this._dependentFields.set(name, new Set());
      }
      this._dependentFields.get(name).add(node);
    });
  }

  /** Fields whose rules depend on a field: detected with valueOf() or declared with dependsOn */
  _getDependentFields(field) {
    const name = field.getAttribute('name');
    const key = this._validationFieldKey(field);
    const names = new Set([name, key, name.replace(/\[\]$/, '')]);
    const dependents = new Set();
    names.forEach(n => this._dependentFields.get(n)?.forEach(node => dependents.add(node)));
    this.allNodeElements.forEach(node => {
      if (node !== field && this.getValidationDependencies(this._validationFieldKey(node), node).some(n => names.has(n))) {
        dependents.add(node);
      }
    });
    dependents.delete(field);
    return [...dependents].filter(node => node.isConnected && node.getRootNode() === this.renderRoot);
  }

  /**
   * Revalidates the fields that depend on a changed field, only when they show an error or the
   * user already visited them, respecting their validate-on and debounce. Revalidating a field does
   * not change its value, so this never cascades (no loops with mutual dependencies).
   * With `onlyErrored` (changes made by code), only the dependents that show an error.
   */
  _revalidateDependentFields(field, { onlyErrored = false } = {}) {
    this._getDependentFields(field).forEach(dependent => {
      if (this.getValidateOn(dependent) === 'submit') {
        return;
      }
      const shown = dependent.errored || this._erroredFields.has(dependent);
      if (shown || (!onlyErrored && this._touchedFields.has(dependent))) {
        this._scheduleLiveValidation(dependent);
      }
    });
  }

  // ---- Fields whose constraints change ----

  /** Summary of what decides whether a field is validated and whether it is required */
  _fieldConstraintKey(node) {
    return `${this.isFieldRequired(node)}|${this._isValidatable(node)}`;
  }

  /**
   * After a render of the form, revalidates the fields that show an error and stopped (or started)
   * being required, disabled or hidden (skipHidden): e.g. `?required=${this.isCompany}`. An error
   * that does not apply any more is cleared, without waiting for the user to touch the field again.
   */
  _revalidateChangedConstraints() {
    this.allNodeElements.forEach(node => {
      if (!node.hasAttribute('name')) return;
      const key = this._fieldConstraintKey(node);
      const previous = this._fieldConstraints.get(node);
      this._fieldConstraints.set(node, key);
      if (previous === undefined || previous === key || this.novalidate) return;
      if (node.errored || this._erroredFields.has(node)) {
        this._cancelPendingValidation(node);
        this._liveValidate(node);
      }
    });
  }

  // ---- Errors shown by the form ----

  /** Remembers the fields with an error shown by the form, also the errors of showErrors() (server) */
  showError(name, error) {
    const node = super.showError(name, error);
    if (node) {
      this._erroredFields.set(node, node.message);
      this._erroredValues.set(node, snapshotValue(node.value));
    }
    return node;
  }

  clearErrors() {
    super.clearErrors();
    this._erroredFields = new WeakMap();
    this._erroredValues = new WeakMap();
  }

  _clearNodeError(node) {
    super._clearNodeError(node);
    this._erroredFields.delete(node);
    this._erroredValues.delete(node);
  }

  /**
   * True when the field shows an error of the form and still has the value it had when the error
   * was shown. Leaving such a field does not validate it again: the client rules may not know the
   * error (a server error like `unique`, or one shown with showError()), and nothing changed.
   */
  _keepsShownError(field) {
    return this._erroredFields.has(field) && sameValue(this._erroredValues.get(field), field.value);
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
    if (this.getValidateOn(field) === 'submit') {
      return;
    }
    if (this._keepsShownError(field)) {
      // hideErrorOnInput may have hidden it while the user typed and went back to the same value
      if (!field.errored) {
        field.errored = true;
        field.message = this._erroredFields.get(field);
      }
      return;
    }
    this._cancelPendingValidation(field);
    this._liveValidate(field);
  }

  _onValidationChange(e) {
    const field = this._validationFieldFromEvent(e);
    if (!field) {
      return;
    }
    if (!this._touchedFields.has(field)) {
      // A change made by code (setData(), a handler...): fix the stale errors of its dependents
      if (!this.novalidate) {
        this._revalidateDependentFields(field, { onlyErrored: true });
      }
      return;
    }
    if (!this.novalidate) {
      this._revalidateDependentFields(field);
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
    // A change can update the form (e.g. a field stops being required): validate with the new render
    await this.updateComplete;
    if (this._liveValidationRuns.get(field) !== run || !field.isConnected) {
      return;
    }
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

/** Copy of a value to compare it later: arrays and plain objects are copied, the rest kept as they are */
function snapshotValue(value) {
  if (Array.isArray(value)) {
    return value.map(snapshotValue);
  }
  if (isPlainObject(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, snapshotValue(item)]));
  }
  return value;
}

/** Deep equality for arrays and plain objects, Object.is for the rest (Files, Dates...) */
function sameValue(a, b) {
  if (Object.is(a, b)) {
    return true;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, index) => sameValue(item, b[index]));
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every(key => sameValue(a[key], b[key]));
  }
  return false;
}

function isPlainObject(value) {
  return !!value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;
}

/** True for a schema entry with the object form `{ rules, dependsOn }` */
function isRulesEntry(entry) {
  return !!entry && typeof entry === 'object' && !Array.isArray(entry) && 'rules' in entry;
}

/** List of field names from an array or a comma separated string */
function toNameList(value) {
  if (!value) {
    return [];
  }
  const list = Array.isArray(value) ? value : String(value).split(',');
  return list.map(name => String(name).trim()).filter(Boolean);
}
