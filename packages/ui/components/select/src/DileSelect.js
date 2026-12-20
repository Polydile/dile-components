import { html, css, LitElement } from "lit";
import { DileNativeValidity, DileEmitChange } from '../../../mixins/form/index.js';
import { labelStyles, messageStyles } from '../../input/index.js';

/**
 * Styled wrapper of a native `<select>`, slotted in the `select` slot. It adds a label, a
 * message, error and disabled states, a bindable `value`, form association and the
 * `element-changed` event. The accessible name is applied to the slotted select as `aria-label`
 * (from `label`, or `accessibleLabel` when there is no visible label) and the `message` as
 * `aria-description`, unless the author set them on the select.
 *
 * @slot select - The native `<select>` element with the options. Required: the component throws an error without it.
 * @cssprop [--dile-input-width=100%] - Width of the select.
 * @cssprop [--dile-input-padding=7px 5px] - Padding of the select.
 * @cssprop [--dile-input-line-height=1.5em] - Line height of the select.
 * @cssprop [--dile-select-font-size=0.875em] - Font size of the select.
 * @cssprop [--dile-input-border-radius=5px] - Border radius of the select.
 * @cssprop [--dile-input-border-width=1px] - Border width of the select.
 * @cssprop [--dile-input-border-color=#888] - Border color of the select.
 * @cssprop [--dile-input-background-color=#fff] - Background color of the select.
 * @cssprop [--dile-input-color=#303030] - Text color of the select.
 * @cssprop [--dile-select-arrow-color=#303030] - Color of the arrow icon. Change it on dark backgrounds.
 * @cssprop [--dile-input-focus-ring-width=3px] - Width of the focus ring.
 * @cssprop [--dile-input-focus-ring-color=rgba(102, 170, 255, 0.5)] - Color of the focus ring.
 * @cssprop --dile-input-focus-border-color - Border color on focus. Defaults to `--dile-link-color`, then `#6af`.
 * @cssprop --dile-link-color - Theme color used as fallback of `--dile-input-focus-border-color`.
 * @cssprop [--dile-input-error-border-color=#c00] - Border color when `errored`.
 * @cssprop [--dile-input-disabled-background-color=#f5f5f5] - Background when `disabled`.
 * @cssprop [--dile-input-disabled-border-color=#eee] - Border color when `disabled`.
 * @cssprop --dile-input-disabled-color - Text color when disabled. Defaults to a soft tone of `--dile-input-color`.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space between the label and the select.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop --dile-on-background-color - Theme color used as fallback of `--dile-input-label-color`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-required-indicator="*"] - Content of the required indicator added after the label.
 * @cssprop [--dile-required-indicator-margin=0.2em] - Left margin of the required indicator.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 * @cssprop [--dile-input-message-padding-top=4px] - Space between the select and the message.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 */
export class DileSelect extends DileNativeValidity(DileEmitChange(LitElement)) {
  static get styles() {
    return [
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
      .select-wrapper {
        position: relative;
        display: inline-block;
        width: 100%;
      }
      ::slotted(select) {
        box-sizing: border-box;
        width: var(--dile-input-width, 100%);
        padding: var(--dile-input-padding,  7px 5px);
        padding-right: 30px;
        line-height: var(--dile-input-line-height, 1.5em);
        font-size: var(--dile-select-font-size, 0.875em);
        border-radius: var(--dile-input-border-radius, 5px);
        border: var(--dile-input-border-width, 1px) solid var(--dile-input-border-color, #888);
        background-color: var(--dile-input-background-color, #fff);
        color: var(--dile-input-color, #303030);
        -moz-appearance: none;
        -webkit-appearance: none;
        appearance: none;
      }
      .arrow-icon {
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        width: 18px;
        height: 18px;
        pointer-events: none;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .arrow-icon.disabled {
        opacity: 0.5;
      }
      .arrow-icon svg {
        width: 100%;
        height: 100%;
      }
      .arrow-icon path {
        fill: var(--dile-select-arrow-color, #303030);
      }
      :host(:focus-within) ::slotted(select) {
        outline: var(--dile-input-focus-ring-width, 3px) solid var(--dile-input-focus-ring-color, rgba(102, 170, 255, 0.5));
        outline-offset: calc(-1 * var(--dile-input-focus-ring-width, 3px));
        border-color: var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
      }
      ::slotted(select:focus-visible) {
        outline: var(--dile-input-focus-ring-width, 3px) solid var(--dile-input-focus-ring-color, rgba(102, 170, 255, 0.5));
        outline-offset: calc(-1 * var(--dile-input-focus-ring-width, 3px));
      }
      ::slotted(select.errored) {
        border-color: var(--dile-input-error-border-color, #c00);
      }
      ::slotted(select[aria-invalid="true"]) {
        border-color: var(--dile-input-error-border-color, #c00);
      }
      ::slotted(select.disabled) {
        background-color: var(--dile-input-disabled-background-color, #f5f5f5);
        border-color: var(--dile-input-disabled-border-color, #eee);
        color: var(--dile-input-disabled-color, color-mix(in srgb, var(--dile-input-color, #303030) 72%, transparent));
        /* Chrome makes the disabled selects translucent: with it, the text would be too faint. */
        opacity: 1;
        cursor: not-allowed;
      }
      /* High contrast mode support (WCAG 2.2 2.1.3) */
      @media (forced-colors: active) {
        ::slotted(select) {
          border-width: var(--dile-input-border-width, 1px);
        }
        :host(:focus-within) ::slotted(select) {
          outline: 3px solid;
        }
        .arrow-icon {
          forced-color-adjust: none;
          color: CanvasText;
        }
      }
    `];
  }

  static get formAssociated() {
    return true;
  }

  static get properties() {
    return {
      /** Text of the visible label shown above the select. Also used as the select's `aria-label`. */
      label: { type: String },
      /** Accessible name of the slotted select when there is no visible label. With label, the label text is used */
      accessibleLabel: { type: String },
      /** Value of the selected option. Kept in sync with the slotted select in both directions. It can be set before its option exists: it is applied when the option is added. */
      value: { type: String },
      /** Name of the field, sent in the `element-changed` event and used in form submissions. Reflected. */
      name: { type: String, reflect: true },
      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
      /** Disables the slotted select (also sets `aria-disabled`). */
      disabled: { type: Boolean },
      /** Shows the error state: error border color and `aria-invalid="true"` on the select. */
      errored: { type: Boolean },
      /** Message shown under the select (an error message when `errored`). Applied to the select as `aria-description`. */
      message: { type: String },
      /** Clears `errored` and `message` when the user changes the value. */
      hideErrorOnInput: { type: Boolean },
      /** Does not dispatch `element-changed` for the initial value, when the component starts. */
      quietOnStart: { type: Boolean },
    };
  }

  render() {
    const messageId = this.message ? `${this.selectId}-message` : null;
    const ariaDescribedBy = messageId ? messageId : null;
    
    return html`
      <div>
        ${this.label
          ? html`<label for="${this.selectId}" class="field-label" @click="${this._focusSelect}">${this.label}</label>`
          : ""
        }
        <div class="select-wrapper">
          <slot name="select" @slotchange="${this._onSlotChange}"></slot>
          <div class="arrow-icon ${this.disabled ? 'disabled' : ''}" aria-hidden="true">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 448" enable-background="new 0 0 256 448">
              <path d="M255.9 168c0-4.2-1.6-7.9-4.8-11.2-3.2-3.2-6.9-4.8-11.2-4.8H16c-4.2 0-7.9 1.6-11.2 4.8S0 163.8 0 168c0 4.4 1.6 8.2 4.8 11.4l112 112c3.1 3.1 6.8 4.6 11.2 4.6 4.4 0 8.2-1.5 11.4-4.6l112-112c3-3.2 4.5-7 4.5-11.4z"></path>
            </svg>
          </div>
        </div>
      </div>
      ${this.message 
        ? html`<div class="message ${this.errored ? 'errored-msg' : ''}" id="${messageId}" role="status" aria-live="polite"><span>${this.message}</span></div>`
        : ''
      }
    `;
  }

  /** The slotted native `<select>` element. */
  get elselect() {
    return this.querySelector("select");
  }

  constructor() {
    super();
    this.errored = false;
    this.hideErrorOnInput = false;
    /** @private */
    this.changeHandler = this.onChange.bind(this);
    /** @private */
    this._optionsObserver = new MutationObserver(() => this._reapplyValue());
    /** @private */
    this._boundSelect = null;
    /** @private */
    this.quiet = false;
    /** @private */
    this.internals = this.attachInternals();
    // Generate unique ID for label association
    /** @private */
    this.selectId = `dile-select-${Math.random().toString(36).substr(2, 9)}`;
  }



  connectedCallback() {
    super.connectedCallback();
    if (!this.elselect) {
      throw new Error('Use dile-select with a select element in the slot "select"');
    } else {
      this._bindSelect();
      // Options may have changed while disconnected
      this._reapplyValue();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unbindSelect();
  }

  /**
   * Listens to the slotted select: its `change` event and the changes of its options, so the
   * current value is applied again when the matching option appears later (e.g. options
   * loaded via ajax after the value was set). Does nothing if the select is already bound.
   * @private
   */
  _bindSelect() {
    const select = this.elselect;
    if (!select || select === this._boundSelect) return;
    this._unbindSelect();
    // Assign unique ID for label association (a11y)
    if (!select.id) {
      select.id = this.selectId;
    }
    // aria-label / aria-description set by the author on the slotted select always win.
    // Read them only the first time a given select is seen: later the component sets them itself.
    if (this._a11ySelect !== select) {
      this._a11ySelect = select;
      this._authorAriaLabel = select.hasAttribute("aria-label");
      this._authorAriaDescription = select.hasAttribute("aria-description");
    }
    select.addEventListener("change", this.changeHandler);
    this._optionsObserver.observe(select, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["value"],
    });
    this._boundSelect = select;
    this.updateSelectA11y();
  }

  /** @private */
  _unbindSelect() {
    if (this._boundSelect) {
      this._boundSelect.removeEventListener("change", this.changeHandler);
      this._optionsObserver.disconnect();
      this._boundSelect = null;
    }
  }

  /**
   * The slotted select may be replaced: bind the new one and sync it with the component state.
   * @private
   */
  _onSlotChange() {
    const previous = this._boundSelect;
    this._bindSelect();
    if (this._boundSelect && this._boundSelect !== previous && previous !== null) {
      if (this.disabled !== undefined) {
        this._boundSelect.disabled = this.disabled;
        this._boundSelect.classList.toggle("disabled", this.disabled);
        this._boundSelect.setAttribute("aria-disabled", this.disabled);
      }
    }
    this._reapplyValue();
  }

  /**
   * Applies the current value to the slotted select again, only when an option with that value
   * exists. It never changes `value` nor dispatches events: while the option is missing the
   * native select shows its fallback option and `value` keeps the intended value.
   * @private
   */
  _reapplyValue() {
    const select = this.elselect;
    if (!select || !this.hasUpdated) return;
    const desired = this.value == null ? '' : String(this.value);
    if (select.value !== desired && this.getOptionByValue(desired)) {
      select.value = desired;
    }
  }

  /**
   * Handles the `change` event of the slotted select.
   * @private
   */
  onChange(e) {
    this.value = e.target.value;
    if (this.hideErrorOnInput && this.errored) {
      this.errored = false;
      this.message = '';
    }
  }

  updated(changedProperties) {
    if(changedProperties.has("value")) {
      // null/undefined would be stringified and leave the select without a selected option
      this.elselect.value = this.value ?? '';
      if (this.quiet) {
        this.quiet = false;
      } else {
        this.emitChange();
      }
      this.internals.setFormValue(this.value ?? '');
    }
    if(changedProperties.has("disabled")) {
      this.elselect.disabled = this.disabled;
      this.elselect.classList.toggle("disabled", this.disabled);
      this.elselect.setAttribute("aria-disabled", this.disabled);
    }
    if(changedProperties.has("errored") || changedProperties.has("message") || changedProperties.has("required")
      || changedProperties.has("label") || changedProperties.has("accessibleLabel")) {
      this.updateSelectA11y();
    }
  }

  /**
   * Syncs the ARIA attributes and the error class of the slotted select with the component state.
   * @private
   */
  updateSelectA11y() {
    if (!this.elselect) return;
    
    // Set aria-invalid when errored
    this.elselect.setAttribute("aria-invalid", this.errored);

    if (this.required) {
      this.elselect.setAttribute("aria-required", "true");
    } else {
      this.elselect.removeAttribute("aria-required");
    }
    
    // The message lives in the shadow DOM and the select in the light DOM, so an
    // aria-describedby id reference cannot cross the boundary: use aria-description.
    // aria-describedby is left to the author (e.g. help text in the light DOM).
    if (!this._authorAriaDescription) {
      if (this.message) {
        this.elselect.setAttribute("aria-description", this.message);
      } else {
        this.elselect.removeAttribute("aria-description");
      }
    }
    
    // Accessible name. The <label for> lives in the shadow DOM and the select in the
    // light DOM, so "for" cannot cross the boundary: name the select via aria-label.
    if (!this._authorAriaLabel) {
      const accessibleName = this.label || this.accessibleLabel;
      if (accessibleName) {
        this.elselect.setAttribute("aria-label", accessibleName);
      } else {
        this.elselect.removeAttribute("aria-label");
      }
    }

    // Update visual state
    this.elselect.classList.toggle("errored", this.errored);
  }

  // <label for> cannot reach the slotted select, so replicate the native label click
  _focusSelect() {
    if (this.elselect && !this.disabled) {
      this.elselect.focus();
    }
  }

  firstUpdated() {
    this.quiet = this.quietOnStart;
    if(this.value) {
      this.elselect.value = this.value;
    } else {
      this.value = this.elselect.value;
    } 
  }

  /** Sets the value to `''`, so the option with an empty value (if any) is selected. */
  clear() {
    this.value = '';
  }

  /**
   * Returns the native `<option>` of the slotted select with the given value.
   * @param {string} id - Value of the option.
   * @returns {HTMLOptionElement|undefined}
   */
  getOptionByValue(id) {
    let options = this.elselect.options;
    for(let i = 0; i < options.length; i++) {
      if(options[i].value === id) {
        return options[i];
      }
    }
  }

  /**
   * Sets the value without dispatching `element-changed`.
   * @param {string} value - The new value.
   */
  quietChange(value) {
    if (value != this.value) {
      this.quiet = true;
      this.value = value;
    }
  }
}
