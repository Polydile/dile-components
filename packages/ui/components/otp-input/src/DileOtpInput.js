import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { DileNativeValidity, DileEmitChange, FIELD_MESSAGE_ID } from '../../../mixins/form/index.js';
import { labelStyles, messageStyles } from '../../input/index.js';
import { sanitizeOtpValue } from '../../../lib/otp/sanitizeOtpValue.js';

/**
 * One-time code input: a row of boxes, one digit per box, with a label and a message. It moves the
 * focus between boxes, accepts pasting and SMS autofill of the whole code, and is form-associated.
 *
 * @fires dile-enter-pressed - When the user presses Enter in any box. No `detail`. Does not bubble.
 * @fires enter-pressed - Deprecated: same as `dile-enter-pressed`, dispatched too during 4.x. Removed in the next major version.
 * @fires dile-otp-input-changed - When the value changes, alongside `element-changed`. `detail`: `{ name, value }`: the field `name` and the current code. Bubbles and is composed.
 * @fires dile-otp-input-completed - Once, when the last empty box is filled and the code reaches `length`. Useful to submit automatically. `detail`: `{ name, value }`: the field `name` and the complete code. Bubbles and is composed.
 * @cssprop [--dile-otp-input-section-width=auto] - Width of the component content.
 * @cssprop [--dile-otp-input-box-size=2.5em] - Width and height of each box.
 * @cssprop [--dile-otp-input-gap=8px] - Space between boxes.
 * @cssprop [--dile-otp-input-border-width=1px] - Border width of the boxes.
 * @cssprop [--dile-otp-input-border-color=#888] - Border color of the boxes.
 * @cssprop [--dile-otp-input-border-radius=5px] - Border radius of the boxes.
 * @cssprop --dile-otp-input-focus-border-color - Border color of the focused box. Defaults to `--dile-link-color`, then `#6af`.
 * @cssprop [--dile-otp-input-disabled-background-color=#f5f5f5] - Background of the boxes when disabled.
 * @cssprop [--dile-otp-input-disabled-border-color=#eee] - Border color of the boxes when disabled.
 * @cssprop --dile-otp-input-disabled-color - Text color when disabled. Defaults to a soft tone of `--dile-otp-input-color`.
 * @cssprop [--dile-otp-input-error-border-color=#c00] - Border color of the boxes when `errored`.
 * @cssprop [--dile-otp-input-font-size=1.25em] - Font size of the boxes.
 * @cssprop [--dile-otp-input-background-color=#fff] - Background color of the boxes.
 * @cssprop --dile-otp-input-error-background-color - Background color of the boxes when `errored`. Defaults to `--dile-otp-input-background-color`, then `#fff`.
 * @cssprop [--dile-otp-input-color=#303030] - Text color of the boxes.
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
export class DileOtpInput extends DileNativeValidity(DileEmitChange(LitElement)) {

  static get properties() {
    return {
      /** Label to the element */
      label: { type: String },

      /** Number of characters (boxes) of the code */
      length: { type: Number },

      /** Set initial value to the input. This property syncs to each box value */
      value: { type: String },

      /** Name for this input field */
      name: { type: String, reflect: true },

      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
      /** Disables every box. */
      disabled: { type: Boolean },

      /** Makes the boxes not editable. */
      readonly: { type: Boolean },

      /** Has error on this input field */
      errored: { type: Boolean },

      /** Message Displayed */
      message: { type: String },

      /** Hide errors on input */
      hideErrorOnInput: { type: Boolean },

      /** Set the application focus to this the input component after the initialization */
      focusOnStart: { type: Boolean },
    };
  }

  static get formAssociated() {
    return true;
  }

  constructor() {
    super();
    this.label = '';
    this.value = '';
    this.name = '';
    this.length = 6;
    this.disabled = false;
    /** `ElementInternals` of the form-associated element, used to set the form value. */
    this.internals = this.attachInternals();
  }

  firstUpdated() {
    if (this.focusOnStart) {
      this.focus();
    }
  }

  updated(changedProperties) {
    if (changedProperties.has('value')) {
      this.emitChange();
      this.internals.setFormValue(this.value);
      this.dispatchEvent(new CustomEvent('dile-otp-input-changed', {
        bubbles: true,
        composed: true,
        detail: {
          name: this.name,
          value: this.value
        }
      }));

      const previousValue = changedProperties.get('value') || '';
      if (this.value.length === this.length && previousValue.length !== this.length) {
        this.dispatchEvent(new CustomEvent('dile-otp-input-completed', {
          bubbles: true,
          composed: true,
          detail: {
            name: this.name,
            value: this.value
          }
        }));
      }
    }
  }

  static get styles() {
    return [
      labelStyles,
      messageStyles,
      css`
        * {
          box-sizing: border-box;
        }
        :host {
          display: block;
          margin-bottom: 10px;
        }
        main {
          width: var(--dile-otp-input-section-width, auto);
        }
        section.for-input {
          display: flex;
          gap: var(--dile-otp-input-gap, 8px);
        }
        input {
          box-sizing: border-box;
          width: var(--dile-otp-input-box-size, 2.5em);
          height: var(--dile-otp-input-box-size, 2.5em);
          padding: 0;
          text-align: center;
          border-radius: var(--dile-otp-input-border-radius, 5px);
          border: var(--dile-otp-input-border-width, 1px) solid var(--dile-otp-input-border-color, #888);
          font-size: var(--dile-otp-input-font-size, 1.25em);
          background-color: var(--dile-otp-input-background-color, #fff);
          color: var(--dile-otp-input-color, #303030);
        }
        input:focus {
          outline: none;
          border-color: var(--dile-otp-input-focus-border-color, var(--dile-link-color, #6af));
        }
        input:disabled {
          background-color: var(--dile-otp-input-disabled-background-color, #f5f5f5);
          border-color: var(--dile-otp-input-disabled-border-color, #eee);
          color: var(--dile-otp-input-disabled-color, color-mix(in srgb, var(--dile-otp-input-color, #303030) 72%, transparent));
        }
        .errored {
          border-color: var(--dile-otp-input-error-border-color, #c00);
          background-color: var(--dile-otp-input-error-background-color, var(--dile-otp-input-background-color, #fff));
        }
      `
    ];
  }

  render() {
    return html`
      <main>
        ${this.label
          ? html`<label class="field-label">${this.label}</label>`
          : ''}
        <section class="for-input">
          ${this.boxesChars.map((char, index) => html`
            <input
              type="text"
              inputmode="numeric"
              pattern="[0-9]*"
              maxlength="1"
              autocomplete="${index === 0 ? 'one-time-code' : 'off'}"
              ?disabled="${this.disabled}"
              ?readonly="${this.readonly}"
              .value="${char}"
              class="${this.errored ? 'errored' : ''}"
              aria-invalid="${ifDefined(this.errored ? 'true' : undefined)}"
              aria-required="${ifDefined(this.required ? 'true' : undefined)}"
              aria-describedby="${ifDefined(this.message ? FIELD_MESSAGE_ID : undefined)}"
              @input="${(e) => this._onInput(e, index)}"
              @keydown="${(e) => this._onKeydown(e, index)}"
              @keypress="${this._lookForEnter}"
              @paste="${(e) => this._onPaste(e)}"
              @focus="${this._onFocus}"
            />
          `)}
        </section>
        ${this.messageTemplate}
      </main>
    `;
  }

  /**
   * Template of the message below the boxes.
   * @protected
   */
  get messageTemplate() {
    return html`
      ${this.message
        ? html`<div id="${FIELD_MESSAGE_ID}" class="message ${this.errored ? 'errored-msg' : ''}"><span>${this.message}</span></div>`
        : ''
      }
    `;
  }

  /**
   * The current value split into one character per box, padded with empty strings.
   */
  get boxesChars() {
    return Array.from({ length: this.length }, (_, index) => this.value.charAt(index));
  }

  /**
   * The rendered box input elements, in order.
   */
  get boxes() {
    return Array.from(this.shadowRoot.querySelectorAll('input'));
  }

  _setChar(index, char) {
    const chars = this.boxesChars;
    chars[index] = char;
    this.value = chars.join('');
  }

  _onInput(e, index) {
    const raw = e.target.value;

    // Autofill (e.g. iOS/Android SMS autofill) can drop the whole code into a single box
    if (raw.length > 1) {
      const digits = sanitizeOtpValue(raw, this.length);
      if (digits) {
        if (this.hideErrorOnInput && this.errored) {
          this.clearError();
        }
        this.value = digits;
        this._focusBox(Math.min(digits.length, this.length - 1));
      } else {
        e.target.value = this.boxesChars[index];
      }
      return;
    }

    const digit = raw.replace(/\D/g, '');
    if (!digit && raw !== '') {
      e.target.value = this.boxesChars[index];
      return;
    }

    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }

    this._setChar(index, digit);

    if (digit && index < this.length - 1) {
      this._focusBox(index + 1);
    }
  }

  _onKeydown(e, index) {
    if (e.key === 'Backspace' && !this.boxesChars[index] && index > 0) {
      e.preventDefault();
      this._focusBox(index - 1);
      return;
    }
    if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      this._focusBox(index - 1);
      return;
    }
    if (e.key === 'ArrowRight' && index < this.length - 1) {
      e.preventDefault();
      this._focusBox(index + 1);
      return;
    }
    if (e.key.length === 1 && !/[0-9]/.test(e.key) && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
    }
  }

  _onPaste(e) {
    e.preventDefault();
    const pasted = (e.clipboardData || window.clipboardData).getData('text');
    const digits = sanitizeOtpValue(pasted, this.length);
    if (!digits) {
      return;
    }
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
    this.value = digits;
    this._focusBox(Math.min(digits.length, this.length - 1));
  }

  _onFocus(e) {
    e.target.select();
  }

  _focusBox(index) {
    const input = this.boxes[index];
    if (input) {
      input.focus();
      input.select();
    }
  }

  /**
   * Private method to dispatch events on enter key pressed
   */
  _lookForEnter(e) {
    let keycode = (e.keyCode ? e.keyCode : e.which);
    if (keycode == '13') {
      this.dispatchEvent(new CustomEvent('dile-enter-pressed'));
      // Deprecated name, dispatched too during 4.x. Removed in the next major version.
      this.dispatchEvent(new CustomEvent('enter-pressed'));
    }
  }

  /** Clears the error state and the message. */
  clearError() {
    this.errored = false;
    this.message = '';
  }

  /** Focuses the first empty box, or the last box when the code is complete. */
  focus() {
    const emptyIndex = this.boxesChars.findIndex((char) => !char);
    this._focusBox(emptyIndex === -1 ? this.length - 1 : emptyIndex);
  }

  /** Empties the value and focuses the first box. */
  clear() {
    this.value = '';
    this.focus();
  }
}
