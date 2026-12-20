import { LitElement, html, css } from 'lit';
import { DileNativeValidity, DileEmitChange, FIELD_MESSAGE_ID } from '../../../mixins/form/index.js';
import '../number-picker-element.js';
import { labelStyles } from '../../input/src/label-styles.js';
import { messageStyles } from '../../input/src/message-styles.js';

/**
 * Form field to pick an integer with a text input and increment / decrement arrows, with a label
 * and a message. Supports `min`, `max`, `step`, a maximum number of digits and leading zeros.
 * The up and down arrow keys change the value too. It is form-associated and works inside `dile-form`.
 *
 * @fires dile-number-picker-value-changed - From the inner `dile-number-picker-element`, when its value changes (also on the first render). `detail`: the new formatted value, a string (with leading zeros when `leadingZeros` is set). Bubbles and is composed.
 * @cssprop [--dile-number-picker-icon-size=16px] - Size of the increment / decrement icons.
 * @cssprop [--dile-number-picker-icon-color=#888] - Color of the increment / decrement icons.
 * @cssprop [--dile-number-picker-padding=0.15rem 0.25rem] - Padding of the input.
 * @cssprop [--dile-number-picker-width=48px] - Width of the input.
 * @cssprop [--dile-input-border-radius=5px] - Border radius of the input.
 * @cssprop [--dile-input-border-width=1px] - Border width of the input.
 * @cssprop [--dile-input-border-color=#888] - Border color of the input.
 * @cssprop [--dile-input-font-size=1em] - Font size of the input.
 * @cssprop [--dile-input-background-color=#fff] - Background color of the input.
 * @cssprop [--dile-input-color=#303030] - Text color of the input.
 * @cssprop [--dile-input-error-border-color=#c00] - Border color of the input when `errored`.
 * @cssprop [--dile-input-disabled-background-color=#f5f5f5] - Background of the input when disabled.
 * @cssprop [--dile-input-disabled-border-color=#eee] - Border color of the input when disabled.
 * @cssprop --dile-input-disabled-color - Text color when disabled. Defaults to a soft tone of `--dile-input-color`.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space between the label and the input.
 * @cssprop [--dile-required-indicator="*"] - Content of the required indicator shown after the label.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 * @cssprop [--dile-required-indicator-margin=0.2em] - Space between the label and the required indicator.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-padding-top=4px] - Space above the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 */
export class DileNumberPicker extends DileNativeValidity(DileEmitChange(LitElement)) {
  static styles = [
      labelStyles,
      messageStyles,
      css`
      :host {
        display: block;
        margin-bottom: 10px;
      }
      * {
        box-sizing: border-box;
      }
  `
  ];

  static get formAssociated() {
    return true;
  }

  static get properties() {
    return {
      /** Current value. It is formatted by the picker (with leading zeros when `leadingZeros` is set). */
      value: { type: String },
      /** Maximum number of digits of the value. It also sets the padding length with `leadingZeros`. */
      digits: { type: Number },
      /** Pads the value with zeros up to `digits`. Attribute: `leadingzeros`. */
      leadingZeros: { type: Boolean },
      /** Increment / decrement applied by the arrows. */
      step: { type: Number },
      
      /** Label to the element */
      label: { type: String },
      /** Accessible name of the input when there is no visible `label`. */
      accessibleLabel: { type: String },

      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
      /** Disables the field. */
      disabled: { type: Boolean },

      /** Name for this input field */
      name: { type: String, reflect: true },

      /** Message Displayed */
      message: { type: String },

      /** Has error on this input field */
      errored: { type: Boolean },

      /** Hide errors on input */
      hideErrorOnInput: { type: Boolean },

      /** Set the application focus to this the input component after the initialization */
      focusOnStart: { type: Boolean },

      /** Minimum allowed value (integer). No minimum when empty. */
      min: { type: String },
      /** Maximum allowed value (integer). No maximum when empty. */
      max: { type: String },
    };
  }

  constructor() {
    super();
    this.value = "";
    this.digits = 2;
    this.leadingZeros = false;
    this.step = 1;
    /** `ElementInternals` of the form-associated element, used to set the form value. */
    this.internals = this.attachInternals();
  }

  render() {
    return html`

      <main>
            ${this.label
              ? html`<label for="textField" class="field-label">${this.label}</label>`
              : ""}
             <section class="for-input">
              <dile-number-picker-element
                value="${this.value}"
                digits="${this.digits}"
                ?leadingZeros="${this.leadingZeros}"
                step="${this.step}"
                @dile-number-picker-value-changed=${this.valueChanged}
                ?focusOnStart=${this.focusOnStart}
                ?errored=${this.errored}
                ?required=${this.required}
                .accessibleLabel=${this.label || this.accessibleLabel}
                .accessibleDescription=${this.message || undefined}
                min=${this._numericMin(this.min)}
                max=${this._numericMax(this.max)}
                ?disabled=${this.disabled}
              ></dile-number-picker-element>
            </section>
            ${this.messageTemplate}
          </main>
    `;
  }

  /**
   * The inner `dile-number-picker-element`.
   * @returns {HTMLElement}
   */
  get el() {
    return this.shadowRoot.querySelector('dile-number-picker-element')
  }

  /**
   * Template of the message below the field.
   * @protected
   */
  get messageTemplate() {
    return html`
      ${this.message 
        ? html`<div id="${FIELD_MESSAGE_ID}" class="message ${this.errored ? 'errored-msg' : ''}"><span>${this.message}</span></div>`
        : ''
      }
    `
  }

  _numericMin(min) {
    return min !== undefined && min !== '' ? parseInt(min, 10) : undefined;
  }

  _numericMax(max) {
    return max !== undefined && max !== '' ? parseInt(max, 10) : undefined;
  }


  /** Clears the value, setting it to `0`. */
  clear() {
    this.value = 0;
    this.el.clear();
  }


  /** @private Handles `dile-number-picker-value-changed` of the inner element. */
  valueChanged(e) {
    this.value = e.detail;
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();  
    }
  }

  updated(changedProperties) {
    if(changedProperties.has('value')) {
      this.emitChange();
      this.internals.setFormValue(this.value);
    }
  }

  /** Moves the focus to the input. */
  focus() {
    this.el.focus();
  }

  /** Clears the error state and the message. */
  clearError() {
      this.errored = false;
      this.message = '';
    }
}

