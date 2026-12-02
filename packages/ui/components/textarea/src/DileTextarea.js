import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { labelStyles, messageStyles } from '../../input/index.js';
import { DileNativeValidity, DileEmmitChange, FIELD_MESSAGE_ID } from '../../../mixins/form/index.js';

export class DileTextarea extends DileNativeValidity(DileEmmitChange(LitElement)) {

  static get styles() {
    return [
      labelStyles,
      messageStyles,
      css`
      :host {
        display: block;
        margin-bottom: 10px;
      }

      textarea {
        border: var(--dile-textarea-border, 1px solid #888);
        border-radius: var(--dile-textarea-border-radius, 5px);
        padding: var(--dile-textarea-padding, 5px);
        background-color: var(--dile-textarea-background-color, #fff);
        color: var(--dile-textarea-color, #000);
        font-size: var(--dile-textarea-font-size, 1em);
        font-family: var(--dile-textarea-font-family, sans-serif);
        width: 100%;
        box-sizing: border-box; 
        line-height: 1.5rem;
      }

      textarea:focus {
        outline: var(--dile-input-focus-ring-width, 3px) solid var(--dile-input-focus-ring-color, rgba(102, 170, 255, 0.5));
        outline-offset: calc(-1 * var(--dile-input-focus-ring-width, 3px));
        border-color: var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
      }

      textarea::placeholder {
        color: var(--dile-textarea-placeholder-color, #999);
      }

      :host([disabled]) textarea {
        background-color: var(--dile-textarea-disabled-background-color, #ebebeb);
        border-color: var(--dile-textarea-disabled-border-color, #ccc);
      }
      
      .errored {
        border-color: var(--dile-input-error-border-color, #c00);
      }
      .for-input {
        display: flex;
      }
      
    `];
  }

  static get formAssociated() {
    return true;
  }

  static get properties() {
    return {
      name: { type: String, reflect: true },
      label: { type: String },
      errored: { 
        type: Boolean,
        reflect: true
      },
      message: { type: String },
      hideErrorOnInput: { type: Boolean },
      value: { type: String },
      placeholder: { type: String },
      rows: { type: Number },
      maxRows: { type: Number },
      readonly: { type: Boolean },
      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
      disabled: { 
        type: Boolean,
        reflect: true,
       },
    };
  }

  constructor() {
    super();
    this.errored = false;
    this.hideErrorOnInput = false;
    this.value = '';
    this.rows = 3;
    this.maxRows = 10;
    this._maxHeight = 100;
    this.internals = this.attachInternals();
  }

  firstUpdated() {
    this.eltextarea = this.shadowRoot.getElementById('textArea');
    this.resizeTextarea();
  }

  placeCursorAtEnd() {
    this.eltextarea.setSelectionRange(this.eltextarea.value.length, this.eltextarea.value.length);
    this.eltextarea.focus();
  }

  updated(changedProperties) {
    if(changedProperties.has('maxRows')) {
      this.calculateMaxHeight();
    }
    if(changedProperties.has("value")) {
      this.emmitChange();
      this.internals.setFormValue(this.value);
    }
  }
  
  render() {
    return html`
      <main>
        ${this.label
          ? html`<label for="textArea" class="field-label">${this.label}</label>`
          : ""}
         <section class="for-input">
          <textarea
            rows="${this.rows}"
            id="textArea"
            name="${this.name}"
            placeholder="${this.placeholder}"
            ?disabled="${this.disabled}"
            ?readonly="${this.readonly}"
            aria-required="${ifDefined(this.required ? 'true' : undefined)}"
            aria-invalid="${ifDefined(this.errored ? 'true' : undefined)}"
            aria-describedby="${ifDefined(this.message ? FIELD_MESSAGE_ID : undefined)}"
            autocomplete="${this.disableAutocomplete ? "off" : "on"}"
            .value="${this.value}"
            class="${this.errored ? 'errored' : ''}"
            @keypress="${this._lookForEnter}"
            @input="${this.onInput}"
            @blur="${this.doBlur}"
            @focus="${this.doFocus}"
          ></textarea> 
          ${this.labelRight 
            ? html`<span class="labelright">${this.labelRight}</span>`
            : ''
          }
        </section>
        ${this.message 
          ? html`<div id="${FIELD_MESSAGE_ID}" class="message ${this.errored ? 'errored-msg' : ''}"><span>${this.message}</span></div>`
          : ''
        }
      </main>
    `;
  }

  onInput(e) {
    if(this.hideErrorOnInput && this.errored) {
      this.errored = false;
      this.message = '';
    }
    this._resizeTextarea();
    this.value = this.eltextarea.value;
  }

  _resizeTextarea() {
    this.eltextarea.style.height = 'auto';
    let scrollHeight = this.eltextarea.scrollHeight;
    if(scrollHeight == 0) {
      scrollHeight = this.lineHeight * this.rows;
    }
    let height = Math.min(scrollHeight, this._maxHeight);
    this.eltextarea.style.height = height + 'px';
  }

  resizeTextarea() {
    this.updateComplete.then(() => this._resizeTextarea());
  }

  get lineHeight() {
    return parseInt(getComputedStyle(this.eltextarea).lineHeight, 10);
  }
  calculateMaxHeight() {
    this._maxHeight = this.lineHeight * this.maxRows;
  }

}