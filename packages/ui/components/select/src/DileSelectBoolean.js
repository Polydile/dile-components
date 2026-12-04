import { html, css, LitElement } from "lit";
import { DileNativeValidity, DileEmmitChange } from '../../../mixins/form/index.js';
import '../select.js';

/**
 * Yes/No select for boolean values. It renders a `dile-select` with two options and its
 * `value` is a real boolean (`true` or `false`), or `undefined` / `null` when empty. In a native
 * `<form>` it behaves like a checkbox: it is submitted with value `on` only when `true`.
 *
 * All the rendering is delegated to the inner `dile-select`, so it is styled with the
 * dile-select CSS custom properties (`--dile-input-*`, `--dile-select-*`), which inherit
 * through the shadow DOM.
 */
export class DileSelectBoolean extends DileNativeValidity(DileEmmitChange(LitElement)) {
  static get formAssociated() {
    return true;
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }
    `;
  }

  static get properties() {
    return {
      /** Text of the label shown above the select. */
      label: { type: String },
      /** Boolean value of the field: `true`, `false`, or `undefined` / `null` when empty (e.g. after `clear()`). */
      value: {},
      /** Name of the field, sent in the `element-changed` event and used in form submissions. Reflected. */
      name: { type: String, reflect: true },
      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
      /** Disables the select. */
      disabled: { type: Boolean },
      /** Shows the error state. */
      errored: { type: Boolean },
      /** Message shown under the select (an error message when `errored`). */
      message: { type: String },
      /** Clears `errored` and `message` when the user changes the value. */
      hideErrorOnInput: { type: Boolean },
      /** Does not dispatch `element-changed` for the initial value, when the component starts. */
      quietOnStart: { type: Boolean },
      /** Text of the option for `true`. */
      trueOption: { type: String },
      /** Text of the option for `false`. */
      falseOption: { type: String },
    };
  }

  constructor() {
    super();
    this.trueOption = 'Yes';
    this.falseOption = 'No';
    this.errored = false;
    this.hideErrorOnInput = false;
    /** @private */
    this.quiet = false;
    /** @private */
    this.internals = this.attachInternals();
    this.value = false;
  }

  render() {
    return html`
      <dile-select
        label="${this.label || ''}"
        ?errored="${this.errored}"
        ?required="${this.required}"
        message="${this.message || ''}"
        ?disabled="${this.disabled}"
        quietOnStart
        @element-changed="${this._onInnerChange}"
      >
        <select slot="select">
          <option value="true">${this.trueOption}</option>
          <option value="false">${this.falseOption}</option>
        </select>
      </dile-select>
    `;
  }

  get _innerSelect() {
    return this.shadowRoot.querySelector('dile-select');
  }

  firstUpdated() {
    this.quiet = this.quietOnStart;
    const inner = this._innerSelect;
    if (this.value !== undefined && this.value !== null) {
      inner.quietChange(this.value ? 'true' : 'false');
    }
  }

  updated(changedProperties) {
    if (changedProperties.has('value')) {
      const inner = this._innerSelect;
      if (inner) {
        if (this.value !== undefined && this.value !== null) {
          inner.quietChange(this.value ? 'true' : 'false');
        } else {
          inner.clear();
        }
      }
      this.internals.setFormValue(this.value ? 'on' : null);
      if (this.quiet) {
        this.quiet = false;
      } else {
        this.emmitChange();
      }
    }
  }

  _onInnerChange(e) {
    e.stopPropagation();
    // The inner select is emptied by clear() or a null value: keep the empty state
    if (e.detail.value !== 'true' && e.detail.value !== 'false') {
      return;
    }
    const boolValue = e.detail.value === 'true';
    if (boolValue !== this.value) {
      this.value = boolValue;
      if (this.hideErrorOnInput && this.errored) {
        this.errored = false;
        this.message = '';
      }
    }
  }

  /** Empties the field: sets the value to `undefined`. */
  clear() {
    this.value = undefined;
  }

  /** Clears the error state: sets `errored` to `false` and empties `message`. */
  clearError() {
    this.errored = false;
    this.message = '';
  }
}
