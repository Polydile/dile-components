import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { labelStyles, messageStyles } from '../../input/index.js';
import { DileNativeValidity, DileEmitChange, FIELD_MESSAGE_ID } from '../../../mixins/form/index.js';

/**
 * Form-associated multi-line text field with a label and a help / error message. The textarea
 * grows with its content, from `rows` up to `maxRows` lines, and then scrolls.
 *
 * The native `input` event of the inner textarea bubbles out of the component and can be listened to as well.
 *
 * @cssprop [--dile-textarea-border=1px solid #888] - Border of the textarea.
 * @cssprop [--dile-textarea-border-radius=5px] - Border radius of the textarea.
 * @cssprop [--dile-textarea-padding=5px] - Padding of the textarea.
 * @cssprop [--dile-textarea-background-color=#fff] - Background color of the textarea.
 * @cssprop [--dile-textarea-color=#000] - Text color of the textarea.
 * @cssprop [--dile-textarea-font-size=1em] - Font size of the textarea.
 * @cssprop [--dile-textarea-font-family=sans-serif] - Font family of the textarea.
 * @cssprop [--dile-textarea-placeholder-color=#666] - Color of the placeholder.
 * @cssprop [--dile-textarea-disabled-background-color=#ebebeb] - Background color when disabled.
 * @cssprop [--dile-textarea-disabled-border-color=#ccc] - Border color when disabled.
 * @cssprop --dile-textarea-disabled-color - Text color when disabled. Defaults to a soft tone of `--dile-textarea-color`.
 * @cssprop --dile-textarea-disabled-placeholder-color - Color of the placeholder when disabled. Defaults to a soft tone of `--dile-textarea-placeholder-color`.
 * @cssprop [--dile-input-error-border-color=#c00] - Border color when `errored`.
 * @cssprop [--dile-input-focus-ring-width=3px] - Width of the focus ring.
 * @cssprop [--dile-input-focus-ring-color=rgba(102, 170, 255, 0.5)] - Color of the focus ring.
 * @cssprop --dile-input-focus-border-color - Border color on focus. Defaults to `--dile-link-color`, then `#6af`.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space below the label.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label and the `labelRight` text. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop [--dile-input-label-right-margin-left=10px] - Space between the textarea and the `labelRight` text.
 * @cssprop [--dile-input-label-right-font-size=1.2em] - Font size of the `labelRight` text.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-input-message-padding-top=4px] - Space above the message.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 * @cssprop [--dile-required-indicator="*"] - Content of the required indicator shown after the label.
 * @cssprop [--dile-required-indicator-margin=0.2em] - Space between the label and the required indicator.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 */
export class DileTextarea extends DileNativeValidity(DileEmitChange(LitElement)) {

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
        color: var(--dile-textarea-placeholder-color, #666);
      }

      :host([disabled]) textarea {
        background-color: var(--dile-textarea-disabled-background-color, #ebebeb);
        border-color: var(--dile-textarea-disabled-border-color, #ccc);
        color: var(--dile-textarea-disabled-color, color-mix(in srgb, var(--dile-textarea-color, #000) 60%, transparent));
      }
      :host([disabled]) textarea::placeholder {
        color: var(--dile-textarea-disabled-placeholder-color, color-mix(in srgb, var(--dile-textarea-placeholder-color, #666) 75%, transparent));
      }
      
      .errored {
        border-color: var(--dile-input-error-border-color, #c00);
      }
      .for-input {
        display: flex;
      }
      .labelright {
        align-self: center;
        margin-left: var(--dile-input-label-right-margin-left, 10px);
        color: var(--dile-input-label-color, var(--dile-on-background-color, #59e));
        font-size: var(--dile-input-label-right-font-size, 1.2em);
      }
      
    `];
  }

  static get formAssociated() {
    return true;
  }

  static get properties() {
    return {
      /** Name of the field, sent in the `element-changed` event and used as the form field name. */
      name: { type: String, reflect: true },
      /** Label shown above the textarea. When empty, no label is rendered. */
      label: { type: String },
      /** Error state: error border, error message style and `aria-invalid`. */
      errored: { 
        type: Boolean,
        reflect: true
      },
      /** Help or error message shown below the textarea. */
      message: { type: String },
      /** When `true`, the error state and the message are cleared as soon as the user types. Attribute: `hideerroroninput`. */
      hideErrorOnInput: { type: Boolean },
      /** Text of the field. It is also the form value of the element. */
      value: { type: String },
      /** Text shown while the field is empty. */
      placeholder: { type: String },
      /** Number of visible rows. */
      rows: { type: Number },
      /** Maximum number of rows the textarea grows to before it scrolls. Attribute: `maxrows`. */
      maxRows: { type: Number },
      /** Disables the autocomplete of the textarea (`autocomplete="off"`). Attribute `disableautocomplete`. */
      disableAutocomplete: { type: Boolean },
      /** Text placed on the right side of the textarea (e.g. a unit). Attribute `labelright`. */
      labelRight: { type: String },
      /** Makes the textarea read-only. */
      readonly: { type: Boolean },
      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
      /** Disables the textarea. */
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
    this.disableAutocomplete = false;
    this.labelRight = '';
    this._maxHeight = 100;
    /** @private */
    this.internals = this.attachInternals();
  }

  firstUpdated() {
    this.eltextarea = this.shadowRoot.getElementById('textArea');
    this.resizeTextarea();
  }

  /** Focuses the textarea and moves the cursor to the end of the text. */
  placeCursorAtEnd() {
    this.eltextarea.setSelectionRange(this.eltextarea.value.length, this.eltextarea.value.length);
    this.eltextarea.focus();
  }

  updated(changedProperties) {
    if(changedProperties.has('maxRows')) {
      this.calculateMaxHeight();
    }
    if(changedProperties.has("value")) {
      this.emitChange();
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
            @input="${this.onInput}"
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

  /** @private Handles the `input` event of the native textarea. */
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

  /** Adjusts the height of the textarea to its content (up to `maxRows`) after the next update. Useful after changing `value` while hidden. */
  resizeTextarea() {
    this.updateComplete.then(() => this._resizeTextarea());
  }

  /** @private Line height of the textarea, in pixels. */
  get lineHeight() {
    return parseInt(getComputedStyle(this.eltextarea).lineHeight, 10);
  }
  /** @private Computes the maximum height from `maxRows`. */
  calculateMaxHeight() {
    this._maxHeight = this.lineHeight * this.maxRows;
  }

}