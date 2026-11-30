import { noChange } from 'lit';
import { Directive, directive, PartType } from 'lit/directive.js';
import { isEmptyValue, findFocusable } from './DileForm.js';

/** Properties of the field contract that the wrapper forwards to its inner field */
export const FIELD_WRAPPER_PROPS = ['required', 'errored', 'message', 'disabled', 'readonly', 'hideErrorOnInput'];

/** Properties that the inner field can change by itself (e.g. hideErrorOnInput), synced back to the wrapper */
const SYNCED_BACK_PROPS = ['errored', 'message'];

/** Result of every inner field's `getValidationError()`: the first error, sync or async */
function firstError(fields, options) {
  const results = fields.map(field =>
    typeof field.getValidationError === 'function' ? field.getValidationError(options) : ''
  );
  if (!results.some(result => result && typeof result.then === 'function')) {
    return results.find(Boolean) || '';
  }
  return Promise.all(results).then(values => values.find(Boolean) || '');
}

/**
 *
 * # DileFieldWrapper
 *
 * Mixin for a component that wraps one (or more) Dile fields, e.g. an app-specific select
 * that renders a `dile-select`. The wrapper is the element with the `name`, so it is the field
 * that DileForm sees. The mixin:
 *
 * - Declares the properties of the field contract: `required` (reflected), `errored`,
 *   `message`, `disabled`, `readonly` and `hideErrorOnInput`.
 * - Forwards them to the inner field marked with the `fieldProps(this)` directive.
 * - Delegates `focus()`, `isEmpty()`, `getValidationError()` and `clearError()` on the inner field.
 *
 * ```js
 * class MySelect extends DileFieldWrapper(DileEmmitChange(LitElement)) {
 *   render() {
 *     return html`<dile-select ${fieldProps(this)} label=${this.label}>…</dile-select>`;
 *   }
 * }
 * ```
 *
 * Override the delegated methods to combine several inner fields.
 */
export const DileFieldWrapper = (superclass) => class extends superclass {

  static get properties() {
    return {
      /** Marks the field as required. Forwarded to the inner field (required indicator) */
      required: { type: Boolean, reflect: true },
      /** Has error on this field. Forwarded to the inner field */
      errored: { type: Boolean },
      /** Message displayed by the inner field */
      message: { type: String },
      /** Disables the field. Disabled fields are not validated */
      disabled: { type: Boolean },
      /** Makes the field readonly. Readonly fields are not validated */
      readonly: { type: Boolean },
      /** The inner field removes its error when the user changes its value */
      hideErrorOnInput: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.required = false;
    this.errored = false;
    this.message = '';
    this.disabled = false;
    this.readonly = false;
    this.hideErrorOnInput = false;
    this._innerFields = [];
    // Last value of each contract property known to be in each inner field
    this._innerFieldState = new WeakMap();
    this.addEventListener('element-changed', (e) => this._syncFromInnerFields(e));
  }

  /** Inner fields registered with `fieldProps(this)`, in render order */
  get innerFields() {
    this._innerFields = this._innerFields.filter(field => field.isConnected);
    return this._innerFields;
  }

  /** The first inner field */
  get innerField() {
    return this.innerFields[0] ?? null;
  }

  /**
   * Registers an inner field and copies to it the contract properties that changed since the
   * last copy. Called by the `fieldProps()` directive on every render.
   * @param {Element} field
   */
  registerInnerField(field) {
    if (!this._innerFields.includes(field)) {
      this._innerFields.push(field);
    }
    let state = this._innerFieldState.get(field);
    if (!state) {
      state = {};
      this._innerFieldState.set(field, state);
    }
    for (const prop of FIELD_WRAPPER_PROPS) {
      if (!(prop in state) || state[prop] !== this[prop]) {
        field[prop] = this[prop];
        state[prop] = this[prop];
      }
    }
  }

  /**
   * An inner field that removed its own error (hideErrorOnInput) passes that state to the wrapper,
   * so DileForm and the live validation see the real state of the field.
   */
  _syncFromInnerFields(e) {
    const path = e.composedPath();
    for (const field of this.innerFields) {
      if (field === this || !path.includes(field)) continue;
      const state = this._innerFieldState.get(field);
      if (!state) continue;
      for (const prop of SYNCED_BACK_PROPS) {
        // Only changes made by the inner field itself, not values the wrapper has not copied yet
        if (field[prop] !== state[prop]) {
          state[prop] = field[prop];
          this[prop] = field[prop];
        }
      }
    }
  }

  /** Moves the focus to the inner field */
  focus(options) {
    const field = this.innerField;
    if (!field) {
      super.focus(options);
      return;
    }
    field.focus?.(options);
    if (!field.matches(':focus-within')) {
      findFocusable(field)?.focus(options);
    }
  }

  /** True when the field has no value: the `isEmpty()` of the inner field, or `isEmptyValue(this.value)` */
  isEmpty() {
    const field = this.innerField;
    if (field && typeof field.isEmpty === 'function') {
      return field.isEmpty();
    }
    return isEmptyValue(this.value);
  }

  /**
   * The own error of the inner fields (e.g. an invalid date in a dile-datepicker), the first found.
   * @returns {string|Promise<string>}
   */
  getValidationError(options) {
    return firstError(this.innerFields, options);
  }

  /** Removes the error of the wrapper and its inner fields */
  clearError() {
    for (const field of this.innerFields) {
      if (typeof field.clearError === 'function') {
        field.clearError();
      } else {
        field.errored = false;
        field.message = '';
      }
      const state = this._innerFieldState.get(field);
      if (state) {
        state.errored = field.errored;
        state.message = field.message;
      }
    }
    this.errored = false;
    this.message = '';
  }
}

class FieldPropsDirective extends Directive {
  constructor(partInfo) {
    super(partInfo);
    if (partInfo.type !== PartType.ELEMENT) {
      throw new Error('fieldProps() must be used in an element: <dile-select ${fieldProps(this)}>');
    }
  }

  render(host) {
    return noChange;
  }

  update(part, [host]) {
    host.registerInnerField(part.element);
    return noChange;
  }
}

/**
 * Element directive for the inner field of a DileFieldWrapper: on every render it copies the
 * contract properties of the host (`required`, `errored`, `message`, `disabled`, `readonly`,
 * `hideErrorOnInput`) to the element and registers it as the inner field of the host.
 *
 * `html\`<dile-select ${fieldProps(this)}>…</dile-select>\``
 */
export const fieldProps = directive(FieldPropsDirective);
