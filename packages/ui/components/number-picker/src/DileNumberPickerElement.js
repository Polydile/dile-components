import { html, css, LitElement } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { arrowDropUpLargeIcon, arrowDropDownLargeIcon } from '../../../lib/icons/icons.js';
import '../../icon/icon.js'

/**
 * Minimal integer picker: a text input with increment / decrement arrows, without label or message.
 * The input is a `spinbutton`: the up and down arrow keys change the value like the arrow icons.
 * It is the base of `dile-number-picker` and can be used alone inside other components.
 *
 * @fires dile-number-picker-value-changed - When the value changes by typing, the arrows (icons or keys) or the `value` property, and on the first render. Dispatched once per change: a new value that formats to the last dispatched one (e.g. a typed letter, removed by the cleaning) does not dispatch it again. `detail`: the new formatted value, a string (with leading zeros when `leadingZeros` is set). Bubbles and is composed.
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
 */
export class DileNumberPickerElement extends LitElement {
  static get styles() {
    return css`
        :host {
          display: block;
          --dile-icon-size: var(--dile-number-picker-icon-size, 16px);
          --dile-icon-color: var(--dile-number-picker-icon-color, #888);
        }
        section {
          display: flex;
          align-items: stretch;
          gap: 0.2rem;
        }
        input {
          border-radius: var(--dile-input-border-radius, 5px);
          padding: var(--dile-number-picker-padding, 0.15rem 0.25rem);
          width: var(--dile-number-picker-width, 48px);
          text-align: center;
          box-sizing: border-box;
          border-radius: var(--dile-input-border-radius, 5px);
          border: var(--dile-input-border-width, 1px) solid var(--dile-input-border-color, #888);
          font-size: var(--dile-input-font-size, 1em);
          background-color: var(--dile-input-background-color, #fff);
          color: var(--dile-input-color, #303030);
        }
        .controls {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.3rem;
        }
        dile-icon {
          cursor: pointer;
          user-select: none;
        }
        :host([errored]) input {
          border-color: var(--dile-input-error-border-color, #c00);
        }

        input:disabled {
          background-color: var(--dile-input-disabled-background-color, #f5f5f5);
          border-color: var(--dile-input-disabled-border-color, #eee);
          color: var(--dile-input-disabled-color, color-mix(in srgb, var(--dile-input-color, #303030) 72%, transparent));
        }
      `
  }

  static get properties() {
    return {
      /** Current value. It is cleaned and formatted on every change (with leading zeros when `leadingZeros` is set). */
      value: { type: String },
      /** Maximum number of digits of the value. It also sets the padding length with `leadingZeros`. */
      digits: { type: Number },
      /** Pads the value with zeros up to `digits`. Attribute: `leadingzeros`. */
      leadingZeros: { type: Boolean },
      /** Increment / decrement applied by the arrows. */
      step: { type: Number },
      /** Set errored state */
      errored: { type: Boolean },
      /** Set the application focus to this the input component after the initialization */
      focusOnStart: { type: Boolean },
      /** Minimum allowed value (integer). No minimum when empty. */
      min: { 
        type: String,
        converter: {
          fromAttribute: (value, type) => {
            return value === undefined || value === "" ? undefined : parseInt(value);
          },
          toAttribute: (value, type) => {
            return value;
          }
        }
      },
      /** Maximum allowed value (integer). No maximum when empty. */
      max: { 
        type: String,
        converter: {
          fromAttribute: (value, type) => {
            return value === undefined || value === "" ? undefined : parseInt(value);
          },
          toAttribute: (value, type) => {
            return value;
          }
        }
      },
      /** Marks the input as required with `aria-required="true"`. */
      required: { type: Boolean, reflect: true },
      /** Disables the input and the arrows. */
      disabled: { type: Boolean },
      /** Accessible description of the input, applied as aria-description (e.g. the validation message of the parent field) */
      accessibleDescription: { type: String },
      /** Accessible name of the input, applied as aria-label (e.g. the label of the parent field) */
      accessibleLabel: { type: String },
    };
  }

  constructor() {
    super();
    this.value = "";
    this.digits = 2;
    this.leadingZeros = false;
    this.step = 1;
    this.disabled = false;
  }

  /**
   * The native input element.
   * @returns {HTMLInputElement}
   */
  get elinput() {
    return this.shadowRoot.getElementById('elinput');
  }

  firstUpdated() {
    this._transformInput(this.value || "0");
    if(this.focusOnStart) {
      this.focus();
    }
  }

  updated(changedProperties) {
    if(changedProperties.has('value')) {
      this._transformInput(this.value);
    }
  }

  render() {
    return html`
      <section>
        <input 
          type="text" 
          id="elinput"
          role="spinbutton"
          @input=${this._onInput}
          @keydown=${this._onKeydown}
          ?disabled=${this.disabled}
          aria-label=${ifDefined(this.accessibleLabel || undefined)}
          aria-valuenow=${ifDefined(this._ariaValueNow)}
          aria-valuemin=${typeof this.min === 'number' ? this.min : 0}
          aria-valuemax=${typeof this.max === 'number' ? this.max : Math.pow(10, this.digits) - 1}
          aria-invalid=${ifDefined(this.errored ? 'true' : undefined)}
          aria-required=${ifDefined(this.required ? 'true' : undefined)}
          aria-description=${ifDefined(this.accessibleDescription || undefined)}
        >
        <div class="controls" aria-hidden="true">
          <dile-icon .icon=${arrowDropUpLargeIcon} @click=${this.increment}></dile-icon>
          <dile-icon .icon=${arrowDropDownLargeIcon} @click=${this.decrement}></dile-icon>
        </div>
      </section>
    `;
  }

  get _ariaValueNow() {
    const number = parseInt(this.value, 10);
    return Number.isNaN(number) ? undefined : number;
  }

  _onKeydown(e) {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    if (e.key === 'ArrowUp') {
      this.increment();
    } else {
      this.decrement();
    }
  }

  _onInput(e) {
    this._transformInput(e.target.value);
  }

  _transformInput(value) {
    const cleaned = this._clean(value);
    const formatted = this._formatNumber(cleaned);
    this.elinput.value = formatted;
    this.value = formatted;
    // `updated()` runs this again when `value` changes: dispatch only once per formatted value.
    if (formatted === this._lastDispatchedValue) {
      return;
    }
    this._lastDispatchedValue = formatted;
    this.dispatchEvent(new CustomEvent('dile-number-picker-value-changed', { 
      bubbles: true,
      composed: true,
      detail: this.value,
    }));
  }

  _clean(value) {
    let cleaned = String(value ?? '').replace(/[^\d]/g, '');

    if (this.leadingZeros && cleaned.length > 1 && cleaned.startsWith('0')) {
      cleaned = cleaned.substring(1);
    }

    if (this.digits && cleaned.length > this.digits) {
      cleaned = cleaned.substring(0, this.digits);
    }

    let num = parseInt(cleaned || "0", 10);

    const maxByDigits = Math.pow(10, this.digits) - 1;
    if (num > maxByDigits) {
      num = maxByDigits;
    }

    if (typeof this.min === 'number' && num < this.min) {
      num = this.min;
    }
    if (typeof this.max === 'number' && num > this.max) {
      num = this.max;
    }

    if (!this.leadingZeros) {
      return num;
    }

    return num.toString();
  }

  _formatNumber(value) {
    let val = value.toString();
    if (this.leadingZeros) {
      val = val.padStart(this.digits, '0');
    }
    return val;
  }

  /** Adds `step` to the value, unless the result exceeds `digits`. */
  increment() {
    if(!this.disabled) {
      let current = parseInt(this._clean(this.elinput.value), 10) || 0;
      let next = current + this.step;
      let asString = next.toString();
  
      // Si el resultado excede digits, no hacemos nada
      if (asString.length > this.digits) {
        return;
      }
  
      this._transformInput(asString);
    }
  }

  /** Subtracts `step` from the value, never below `0`. */
  decrement() {
    if(!this.disabled) {
      let current = parseInt(this._clean(this.elinput.value), 10) || 0;
      let next = Math.max(0, current - this.step);
      let asString = next.toString();

      this._transformInput(asString);
    }
  }

  /** Moves the focus to the input. */
  focus() {
    this.elinput.focus();
  }

  /** Sets the value to `0`. */
  clear() {
    this.value = 0;
    this.elinput.value = 0;
  }
}