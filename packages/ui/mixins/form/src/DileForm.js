/**
 *
 * # DileForm
 *
 * Mixin to apply functionality to form components
 *
 */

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
function findFocusable(node) {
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

export const DileForm = (superclass) => class extends superclass {


  constructor() {
    super();
    this.firstValue = null;
  }

  static get properties() {
    return {
      setOnInit: { type: Object },

      /** Disables the validation: validate() always returns a valid result */
      novalidate: { type: Boolean },

      /** Messages overriding the default validation messages, e.g. `{ required: 'Mandatory' }` */
      validationMessages: { type: Object },

      /** Language of the default validation messages. Falls back to the lang attribute of the document */
      language: { type: String },
    };
  }

  async firstUpdated() {
    super.firstUpdated();
    this.firstValue = this.getData();
    if(this.setOnInit) {
      await this.setData(this.setOnInit);
    }
  }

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

  get allNodeElements() {
    return this.shadowRoot.querySelectorAll('[name]');
  }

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

  resetData() {
    return this.setData(this.firstValue);
  }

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

  clearField(name) {
    const node = this.getNodeElement(name);
    if (node) {
      this._clearNode(node);
    }
  }

  showError(name, error) {
    const parts = name.split('.');
    
    // Check if it's a nested field reference like "product_lines.0.name"
    if (parts.length > 2) {
      const fieldName = parts[0];
      const nestedPath = parts.slice(1).join('.');
      const node = this.shadowRoot.querySelector('[name="' + fieldName + '"]');
      if (node) {
        node.errored = true;
        node.message = nestedPath + ':' + error;
      } else {
        console.warn(`Error to ${name} not shown because this element is not found`);
      }
    } else {
      // Regular field or array element reference (handled by getNodeElement)
      let node = this.getNodeElement(name);
      if(node) {
        node.errored = true;
        node.message = error;
      } else {
        console.warn(`Error to ${name} not shown because this element is not found`);
      }
    }
  }

  showErrors(errors) {
    for(let name in errors) {
      this.showError(name, errors[name]);
    } 
  }

  clearErrors() {
    this.allNodeElements.forEach(node => {
      node.errored = false;
      node.message = '';
    });
  }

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
   * @param {{ showErrors?: boolean, focus?: boolean }} [options]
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
        this.focusField(firstInvalid);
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
   * @param {Element} node
   * @param {string} [key] - name used for the field in the errors object
   * @returns {Promise<string>} the error message, or ''
   */
  async getFieldError(node, key = node.getAttribute('name')) {
    if (this.isFieldRequired(node) && this.isFieldEmpty(node)) {
      return this.getValidationMessage('required', node);
    }
    if (typeof node.getValidationError === 'function') {
      const ownError = await node.getValidationError();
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

  /** True when the field has the required property or attribute */
  isFieldRequired(node) {
    return node.required === true || node.hasAttribute('required');
  }

  /**
   * True when the field has no value. Uses the field's `isEmpty()` when it exists,
   * the checked state for native checkboxes and radios, or `isEmptyValue()`.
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
   * Message of a validation error. Uses validationMessages, then the default messages
   * in the form language (or the document language), then English.
   */
  getValidationMessage(key, node) {
    if (this.validationMessages && this.validationMessages[key]) {
      return this.validationMessages[key];
    }
    const language = (this.language || document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    const messages = FORM_VALIDATION_MESSAGES[language] || FORM_VALIDATION_MESSAGES.en;
    return messages[key] || FORM_VALIDATION_MESSAGES.en[key] || '';
  }

  /**
   * Moves the focus to a field. Uses its focus() method and, if the field does not take
   * the focus that way, the first focusable element inside it (shadow DOM included).
   */
  focusField(node) {
    node.focus?.();
    if (node.matches(':focus-within')) {
      return;
    }
    findFocusable(node)?.focus();
  }

  /** Disabled and readonly fields are not validated, as in native forms */
  _isValidatable(node) {
    if (node.disabled || node.isDisabled || node.readonly || node.readOnly) {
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

  _clearNodeError(node) {
    if (typeof node.clearError === 'function') {
      node.clearError();
    } else {
      node.errored = false;
      node.message = '';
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
