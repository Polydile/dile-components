import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { DileNativeValidity, DileEmmitChange } from '../../../mixins/form/index.js';
import '../radio.js';
import '../../input/input-message.js';
import { labelStyles } from '../../input/index.js';

const NAVIGATION_KEYS = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];

/**
 * Group of `dile-radio` options where one value is selected, with a label, a message, error and
 * disabled states and form association. It follows the ARIA radiogroup pattern: roving tabindex
 * and arrow keys / Home / End to move the selection.
 *
 * @fires dile-radio-group-changed - When the value changes after the first render. Bubbles and is composed. `detail`: `{ name, value }`, the `name` of the group and the new `value`.
 * @slot - The `dile-radio` elements.
 * @cssprop [--dile-radio-disabled-icon-color=#ccc] - Color of the radio icons when the group is `disabled`.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space between the label and the radios.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop --dile-on-background-color - Theme color used as fallback of `--dile-input-label-color`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-required-indicator="*"] - Content of the required indicator added after the label.
 * @cssprop [--dile-required-indicator-margin=0.2em] - Left margin of the required indicator.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 * @cssprop [--dile-input-message-padding-top=4px] - Space above the message.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 */
export class DileRadioGroup extends DileNativeValidity(DileEmmitChange(LitElement)) {
  static styles = [
    labelStyles,
    css`
      :host {
        display: block;
        margin-bottom: 10px;
      }
      :host([disabled]) {
        --dile-radio-icon-color: var(--dile-radio-disabled-icon-color, #ccc);
      }
    `
  ];

  static get formAssociated() {
    return true;
  }

  static get properties() {
    return {
      /** Text of the label of the group. */
      label: { type: String },
      /** Value of the selected radio. */
      value: { type: String },
      /** Name of the field, sent in the change events and used in form submissions. Reflected. */
      name: { type: String, reflect: true },
      /** Message shown under the radios (an error message when `errored`), linked with `aria-describedby`. */
      message: { type: String },
      /** Shows the error state (`aria-invalid="true"` and the error color in the message). */
      errored: { type: Boolean },
      /** Clears `errored` and `message` when the user selects a value. */
      hideErrorOnInput: { type: Boolean },
      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
      /** Disables the group and all its radios. Reflected. */
      disabled: { 
        type: Boolean,
        reflect: true
      },
    };
  }

  constructor() {
    super();
    /** @private */
    this.init = false;
    this.disabled = false;
    /** @private */
    this.internals = this.attachInternals();
    this.message = '';
    this._id = `dile-radio-group-${Math.random().toString(36).substr(2, 9)}`;
  }

  updated(changedProperties) {
    if(changedProperties.has('value') && this.init) {
      this.doSelection(this.value);
      this.emmitChange();
      this.dispatchChangeEvent();
      this.internals.setFormValue(this.value);
    }
    if(changedProperties.has('disabled')) {
      this.propagateDisabled();
    }
  }

  firstUpdated() {
    this.init = true;
    if(this.value !== undefined) {
      setTimeout(() => {
        this.doSelection(this.value);
      }, 200);
    } else {
      this.updateTabbable(this.getRadios());
    }
  }

  render() {
    return html`
      <div
        role="radiogroup"
        aria-labelledby="${ifDefined(this.label ? `${this._id}-label` : undefined)}"
        aria-describedby="${ifDefined(this.message ? `${this._id}-message` : undefined)}"
        aria-invalid="${this.errored ? 'true' : 'false'}"
        aria-required="${ifDefined(this.required ? 'true' : undefined)}"
        aria-disabled="${this.disabled ? 'true' : 'false'}"
        @dile-radio-selected=${this.changeValue}
        @keydown=${this.handleKeydown}
      >
        ${this.label
            ? html`<span class="label field-label" id="${this._id}-label">${this.label}</span>`
            : ""
        }
        <slot></slot>
      </div>
      ${this.message
        ? html`<dile-input-message id="${this._id}-message" message="${this.message}" ?errored=${this.errored}></dile-input-message>`
        : ''
      }
    `;
  }

  /**
   * Handles the `dile-radio-selected` event of a radio.
   * @private
   */
  changeValue(e) {
    if(!this.disabled) {
      if(this.hideErrorOnInput && this.errored) {
        this.message = '';
        this.errored = false;
      }
      this.value = e.detail.value;
    }
  }

  /**
   * Marks as selected the radio with the given value and unselects the others.
   * Throws an error when several radios have that value.
   * @param {string} newValue - Value to select.
   */
  doSelection(newValue) {
    let numSelected = 0;
    const radios = this.getRadios();
    radios.forEach(radio => {
      if (radio.value === newValue) {
        radio.selected = true;
        numSelected++;
      } else {
        radio.selected = false;
      }
    });
    if (numSelected > 1) {
      throw new Error('More than one radio selected because have same value')
    }
    this.updateTabbable(radios);
  }

  /**
   * Returns the `dile-radio` children of the group.
   * @returns {Array<HTMLElement>}
   */
  getRadios() {
    return Array.from(this.querySelectorAll('dile-radio'));
  }

  /**
   * Sets the roving tabindex: only the selected radio (or the first one) is tabbable.
   * @param {Array<HTMLElement>} radios
   * @protected
   */
  updateTabbable(radios) {
    if (!radios.length) return;
    const selectedIndex = radios.findIndex(radio => radio.selected);
    const tabbableIndex = selectedIndex !== -1 ? selectedIndex : 0;
    radios.forEach((radio, index) => {
      radio.tabbable = index === tabbableIndex;
    });
  }

  /**
   * Copies `disabled` to every radio.
   * @protected
   */
  propagateDisabled() {
    this.getRadios().forEach(radio => {
      radio.disabled = this.disabled;
    });
  }

  /**
   * Index of the item to move to for a navigation key (wraps around), or `-1`.
   * @param {Array} items
   * @param {string} key - The `key` of the keyboard event.
   * @param {number} currentIndex
   * @returns {number}
   * @protected
   */
  getFocusableIndex(items, key, currentIndex) {
    const count = items.length;
    if (!count) return -1;
    switch (key) {
      case 'ArrowDown':
      case 'ArrowRight':
        return (currentIndex + 1) % count;
      case 'ArrowUp':
      case 'ArrowLeft':
        return (currentIndex - 1 + count) % count;
      case 'Home':
        return 0;
      case 'End':
        return count - 1;
      default:
        return -1;
    }
  }

  /**
   * Moves the selection with the arrow keys, Home and End.
   * @private
   */
  handleKeydown(e) {
    if (this.disabled) return;
    if (!NAVIGATION_KEYS.includes(e.key)) return;
    e.preventDefault();
    const radios = this.getRadios();
    if (!radios.length) return;
    const currentIndex = radios.findIndex(radio => radio.value === this.value);
    const nextIndex = currentIndex === -1
      ? (e.key === 'End' ? radios.length - 1 : 0)
      : this.getFocusableIndex(radios, e.key, currentIndex);
    if (nextIndex === -1) return;
    const nextRadio = radios[nextIndex];
    if (nextRadio.disabled) return;
    nextRadio.focus();
    this.value = nextRadio.value;
  }

  /**
   * Dispatches `dile-radio-group-changed`.
   * @protected
   */
  dispatchChangeEvent() {
    this.dispatchEvent(new CustomEvent('dile-radio-group-changed', {
      bubbles: true,
      composed: true,
      detail: {
        name: this.name,
        value: this.value
      }
    }));
  }
}
