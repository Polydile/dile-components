import { LitElement, html, css } from 'lit';
import { DileNativeValidity, DileEmmitChange, FIELD_MESSAGE_ID } from '../../../mixins/form/index.js';
import '../number-picker-element.js';
import { labelStyles } from '../../input/src/label-styles.js';
import { messageStyles } from '../../input/src/message-styles.js';

export class DileNumberPicker extends DileNativeValidity(DileEmmitChange(LitElement)) {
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
      value: { type: String },
      digits: { type: Number },
      leadingZeros: { type: Boolean },
      step: { type: Number },
      
      /** Label to the element */
      label: { type: String },

      /** Disable the input field */
      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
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

      min: { type: String },
      max: { type: String },
    };
  }

  constructor() {
    super();
    this.value = "";
    this.digits = 2;
    this.leadingZeros = false;
    this.step = 1;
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

  get el() {
    return this.shadowRoot.querySelector('dile-number-picker-element')
  }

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


  clear() {
    this.value = 0;
    this.el.clear();
  }


  valueChanged(e) {
    this.value = e.detail;
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();  
    }
  }

  updated(changedProperties) {
    if(changedProperties.has('value')) {
      this.emmitChange();
      this.internals.setFormValue(this.value);
    }
  }

  focus() {
    this.el.focus();
  }

  clearError() {
      this.errored = false;
      this.message = '';
    }
}

