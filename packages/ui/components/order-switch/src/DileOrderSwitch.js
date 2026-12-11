import { html, css, LitElement } from "lit";
import { DileEmitChange, DileNativeValidity } from '../../../mixins/form/index.js';
import '@dile/iconlib/material-icons/switch-left.js';
import '../../button/button.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Sort order switch: a rotating arrow icon that toggles the `value` between `"asc"` and `"desc"`,
 * plus a label. It does not sort anything by itself: listen to `element-changed` to reorder a
 * listing. Any other value is reset to `"asc"`. Form associated; a form reset restores the initial value.
 *
 * Clicking the label dispatches `element-changed` with the current value (to make this option the
 * active one) or, when `selected`, toggles the order.
 *
 * @cssprop --dile-order-switch-icon-color - Color of the icon. Defaults to `--dile-link-color`, then `#3399ff`.
 * @cssprop --dile-link-color - Theme color used as fallback of `--dile-order-switch-icon-color`.
 * @cssprop [--dile-order-switch-icon-size=1.5rem] - Size of the icon.
 * @cssprop [--dile-order-switch-text-decoration=none] - Text decoration of the label.
 */
export class DileOrderSwitch extends DileNativeValidity(DileEmitChange(LitElement)) {
  static get formAssociated() {
    return true;
  }

  static get properties() {
    return {
      /** Current order: `"asc"` or `"desc"`. */
      value: { type: String },
      /** Name of the switch, sent in the `element-changed` event and used in form submissions. */
      name: { type: String },
      /** Text of the label, shown after the icon. */
      label: { type: String },
      /** Marks this switch as the one currently in effect, e.g. inside a group of
       * order options where only one applies at a time. When true, clicking the
       * label toggles the order (same as clicking the icon) instead of just
       * re-announcing the current value. */
      selected: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.value = "asc";
    this.selected = false;
    /** @private */
    this.internals = this.attachInternals();
  }

  firstUpdated() {
    this._defaultValue = this.value;
  }

  /** Called by the browser when the owner form is reset: restores the initial value */
  formResetCallback() {
    super.formResetCallback?.();
    this.value = this._defaultValue;
  }

  static get styles() {
    return css`
      :host {
        display: block;
        margin-bottom: 10px;
        --dile-button-border-radius: 2rem;
        --dile-button-padding-x: 0.15rem;
        --dile-button-padding-y: 0.15rem;
        --dile-button-background-color: transparent;
        --dile-button-icon-color: var(--dile-order-switch-icon-color, var(--dile-link-color, #3399ff));
        --dile-button-icon-size: var(--dile-order-switch-icon-size, 1.5rem);
        --dile-button-border-width: 0;
      }
      div {
        align-items: center;
        display: flex;
      }
      button {
        padding: 0;
        border: none;
        background: none;
        font: inherit;
        letter-spacing: inherit;
        text-transform: inherit;
        text-align: inherit;
        cursor: pointer;
        color: inherit;
        text-decoration: var(--dile-order-switch-text-decoration, none);
      }
      dile-button {
        transform: rotate(-90deg);
        margin-right: 0.4rem;
        transition: transform 0.3s ease-in-out;
      }
      .desc {
        transform: rotate(90deg);
      }

      .text-selected {
        font-weight: bold;
      }
    `;
  }

  render() {
    return html`
      <div>
        <dile-button
          icon="material.switch-left"
          class="${this.value}"
          .label=${this._iconLabel}
          @click=${this.toggle}
        ></dile-button>
        ${this.label
          ? html`<button type="button" class="${this.selected ? 'text-selected' : ''}" @click=${this.onlyChange}>
              ${this.label}
            </button>`
          : ''}
      </div>
    `;
  }

  /** Accessible name of the icon button: the label and the current order. */
  get _iconLabel() {
    const order = dileText(this, this.value === 'desc' ? 'orderSwitch.desc' : 'orderSwitch.asc');
    return this.label ? `${this.label}: ${order}` : order;
  }

  updated(changedProperties) {
    if(changedProperties.has('value')) {
      this.internals.setFormValue(this.value ?? null);
      if(this.value != "asc" && this.value != "desc") {
        this.value = "asc";
      } else if(changedProperties.get('value')) {
        this.emitChange();
      }
    }
  }

  /**
   * Handles the click on the label.
   * @private
   */
  onlyChange() {
    if (this.selected) {
      this.toggle();
    } else {
      this.emitChange();
    }
  }

  /**
   * Toggles the value between `"asc"` and `"desc"`.
   */
  toggle() {
    this.value = this.value === "asc" ? "desc" : "asc";
  }
}
