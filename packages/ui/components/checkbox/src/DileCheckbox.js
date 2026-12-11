import { html, css, LitElement } from "lit";
import { ifDefined } from 'lit/directives/if-defined.js';
import { requiredIndicatorStyles } from '../../input/src/label-styles.js';
import { DileNativeValidity, DileEmitChange } from '../../../mixins/form/index.js';
import '@dile/iconlib/material-icons/check-box-outline-blank.js';
import '@dile/iconlib/material-icons/check-box.js';
import '../../icon/icon.js';
import '../../input/input-message.js';

/**
 * Accessible checkbox with an optional label (slotted content) and a validation message. It is
 * form-associated (sends `"true"` when checked) and works with `DileForm`: the `value` property
 * mirrors `checked`, and a `required` checkbox must be checked.
 *
 * @fires dile-checkbox-changed - When the user toggles the checkbox (click or Space). `detail`: `{ checked, name }`: the new `checked` state and the `name` of the checkbox. Bubbles and is composed.
 * @slot - Default slot: the label of the checkbox. When empty, no label is rendered.
 * @cssprop [--dile-checkbox-size=20px] - Size of the checkbox icon.
 * @cssprop [--dile-checkbox-checked-color=#30a030] - Color of the checked icon.
 * @cssprop --dile-checkbox-unchecked-color - Color of the unchecked icon. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-checkbox-focus-outline=2px solid #4A90E2] - Outline of the checkbox on keyboard focus.
 * @cssprop [--dile-checkbox-label-margin-left=0.25rem] - Space between the checkbox and the label.
 * @cssprop [--dile-checkbox-font-weight=normal] - Font weight of the label.
 * @cssprop --dile-checkbox-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-checkbox-label-disabled-color=#777] - Color of the label when disabled.
 * @cssprop --dile-required-indicator - Content of the required indicator after the label. Defaults to `"*"`.
 * @cssprop [--dile-required-indicator-margin=0.2em] - Left margin of the required indicator.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 * @cssprop --dile-on-background-color - Theme color used as the label and unchecked icon fallback.
 */
export class DileCheckbox extends DileNativeValidity(DileEmitChange(LitElement)) {
  static get properties() {
    return {
      /** Whether the checkbox is checked. */
      checked: { type: Boolean, reflect: true, },
      /** Disables the checkbox and removes it from the tab order. */
      disabled: { type: Boolean, reflect: true, },
      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
      _hasInner: { type: Boolean },
      /** Name of the field, used by `DileForm`, in the events `detail` and in native form submission. Reflected to the attribute. */
      name: { type: String, reflect: true, },
      /** Message shown under the checkbox (e.g. a validation error). */
      message: { type: String },
      /** Shows the `message` with the error style. */
      errored: { type: Boolean },
      /** Clears the `message` and the `errored` state when the user toggles the checkbox. Attribute `hideerroroninput`. */
      hideErrorOnInput: { type: Boolean },
    };
  }

  static get formAssociated() {
    return true;
  }

  constructor() {
    super();
    this.checked = false;
    this.disabled = false;
    this.name = '';
    /** @private ElementInternals of the form-associated element. */
    this.internals = this.attachInternals();
    this.message = '';
    this._id = `dile-checkbox-${Math.random().toString(36).substr(2, 9)}`;
  }

  static get styles() {
    return [requiredIndicatorStyles, css`
      :host {
        display: inline-block;
        --dile-icon-size: var(--dile-checkbox-size, 20px);
      }
      div {
        display: flex;
        align-items: center;
        cursor: pointer;
      }
      div.disabled {
        opacity: 0.5;
        cursor: auto;
      }
      .checkbox {
        display: flex;
        --dile-icon-color: var(--dile-checkbox-checked-color, #30a030);
        align-items: center;
        justify-content: center;
      }
      .checkbox:focus-visible {
        outline: var(--dile-checkbox-focus-outline, 2px solid #4A90E2);
        outline-offset: 2px;
      }
      .isUnchecked {
        --dile-icon-color: var(--dile-checkbox-unchecked-color, var(--dile-on-background-color, #303030));
      }
      .label {
        margin-left: var(--dile-checkbox-label-margin-left, 0.25rem);
        font-weight: var(--dile-checkbox-font-weight, normal);
        color: var(--dile-checkbox-label-color, var(--dile-on-background-color, #303030));
      }
      .disabled .label {
        color: var(--dile-checkbox-label-disabled-color, #777);
      }
    `];
  }

  firstUpdated() {
    this._hasInner = this.innerHTML.trim().length ? true : false;
  }

  /** Mirrors `checked`, so forms can read and set the state through `value`. */
  get value() {
    return this.checked;
  }

  set value(value) {
    this.checked = value;
  }

  /** Used by the required check of DileForm: as in HTML, a required checkbox must be checked */
  isEmpty() {
    return !this.checked;
  }

  updated(changedProperties) {
    if (changedProperties.has('checked')) {
      this.emitChange();
      this.internals.setFormValue(this.checked ? 'true' : null);
    }
  }

  render() {
    return html`
      <div @click="${this.doClick}" class="${this.disabled ? "disabled" : ""}">
        <span
          role="checkbox"
          aria-checked="${this.checked}"
          aria-disabled="${this.disabled ? "true" : "false"}"
          aria-required="${ifDefined(this.required ? "true" : undefined)}"
          aria-labelledby="${ifDefined(this._hasInner ? `${this._id}-label` : undefined)}"
          aria-describedby="${ifDefined(this.message ? `${this._id}-message` : undefined)}"
          tabindex="${this.disabled ? "-1" : "0"}"
          @keydown="${this.doKeyDown}"
          class="checkbox ${this.checked ? "isChecked" : "isUnchecked"}"
        >
          ${this.checked ? this.checkedIcon : this.unCheckedIcon}
        </span>
        ${this.innerTemplate}
      </div>
      ${this.message
        ? html`<dile-input-message id="${this._id}-message" message="${this.message}" ?errored=${this.errored}></dile-input-message>`
        : ''
      }
    `;
  }

  /** @private Template of the label. */
  get innerTemplate() {
    return html`
      ${this._hasInner
        ? html` <label id="${this._id}-label" class="label field-label">
            <slot></slot>
          </label>`
        : ""
      }
    `
  }

  /** Toggles the checkbox (unless disabled) and dispatches `dile-checkbox-changed`, like a user click. */
  doClick() {
    if (this.disabled) {
      return;
    }
    if(this.hideErrorOnInput && this.errored) {
      this.message = '';
      this.errored = false;
    }
    this.checked = !this.checked;
    this.dispatchEvent(
      new CustomEvent("dile-checkbox-changed", {
        bubbles: true,
        composed: true,
        detail: {
          checked: this.checked,
          name: this.name,
        }
      })
    );
  }

  /**
   * Template of the checked icon. Subclasses can override it.
   * @protected
   */
  get checkedIcon() {
    return html`<dile-icon icon="material.check-box"></dile-icon>`;
  }
  /**
   * Template of the unchecked icon. Subclasses can override it.
   * @protected
   */
  get unCheckedIcon() {
    return html`<dile-icon icon="material.check-box-outline-blank"></dile-icon>`;
  }

  /** @private Toggles the checkbox when Space is pressed. */
  doKeyDown(e) {
    if (e.key == " " || e.code == "Space" || e.keyCode == 32) {
      e.preventDefault();
      this.doClick();
    }
  }

  /** Unchecks the checkbox. */
  clear() {
    this.checked = false;
  }
}
