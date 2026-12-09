import { html, css, LitElement } from "lit";
import { ifDefined } from 'lit/directives/if-defined.js';
import { DileEmitChange, DileFieldMessage, DileNativeValidity, FIELD_MESSAGE_ID } from '../../../mixins/form/index.js';
import { messageStyles } from '../../input/src/message-styles.js';
import { labelStyles } from '../../input/src/label-styles.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Star rating. Displays a value from 0 to `max` (5 by default; by default, floats are rounded to the
 * nearest empty, half or full star; `halfThreshold` and `fullThreshold` change it) and, unless
 * `readonly` or `disabled` is set, lets the user pick a new rating with the pointer or the keyboard.
 *
 * It is a form field: form associated (it sends its `value` in a native `<form>`, `0` is sent as
 * empty), with `name`, `label`, `required` and a help / error message below it (`message`, `errored`).
 * Interactive, it has the `slider` role: arrow keys change the value, Home / End go to the ends,
 * and Delete / Backspace clear it with `allowClear`. Read-only, it has the `img` role and an
 * accessible name like "3 of 5".
 *
 * @fires dile-rating-selected - When the user picks a rating with the pointer or the keyboard (not fired with `readonly` or `disabled`). Bubbles and is composed. `detail`: `{ value }`: the new rating, from 0 (cleared with `allowClear`) to `max`.
 * @fires element-changed - When the value changes after the first render. Bubbles and is composed. `detail`: `{ name, value }`.
 * @cssprop [--dile-rating-gap=0] - Space between the stars.
 * @cssprop [--dile-rating-undefined-color=#ddd] - Star color while the rating is undefined (`value` is 0 and the pointer is not over the stars).
 * @cssprop --dile-rating-hover-color - Star color while the pointer previews a rating. Defaults to `--dile-star-color`.
 * @cssprop [--dile-rating-focus-ring-width=2px] - Width of the keyboard focus ring.
 * @cssprop [--dile-rating-focus-ring-color=currentColor] - Color of the keyboard focus ring.
 * @cssprop [--dile-rating-focus-ring-offset=2px] - Space between the stars and the focus ring.
 * @cssprop [--dile-star-color=#FFA41C] - Star color.
 * @cssprop [--dile-star-size=32px] - Star size.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space below the label.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-input-message-padding-top=4px] - Space above the message.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 * @cssprop [--dile-required-indicator="*"] - Content of the required indicator shown after the label.
 */
export class DileRating extends DileFieldMessage(DileNativeValidity(DileEmitChange(LitElement))) {
  static get formAssociated() {
    return true;
  }

  static get properties() {
    return {
      /** Rating from 0 to `max`. `0` means an undefined rating. Float values are displayed rounded to the nearest empty, half or full star. Values out of range are displayed clamped to 0..`max`, and `null` or a non-numeric value is displayed as `0`. Reflected as an attribute. It is the form value of the element. */
      value: { type: Number, reflect: true },
      /** Number of stars, and highest rating. Default `5`. */
      max: { type: Number },
      /** When `true`, the rating is read-only: it shows the value but the user cannot change it. Up to version 3 it was `disableChanges`. */
      readonly: { type: Boolean, reflect: true },
      /** Disables the rating: the user cannot change it, it is not focusable and it is not validated. A disabled ancestor `<fieldset>` disables it too. */
      disabled: { type: Boolean, reflect: true },
      /** When `true`, clicking the selected star again (or pressing Delete / Backspace) resets the rating to `0`. Attribute `allowclear`. */
      allowClear: { type: Boolean },
      /** When `true`, the user can pick half stars: the first half of a star selects `n - 0.5`, and the arrow keys move in steps of 0.5. Attribute `allowhalf`. */
      allowHalf: { type: Boolean },
      /** Minimum fill of a star (from 0 to 1) to show it as a half star. Below it, the star is empty. The default, `0.25`, rounds to the nearest empty or half star. */
      halfThreshold: { type: Number },
      /** Minimum fill of a star (from 0 to 1) to show it as a full star. Below it, the star is half (or empty, under `halfThreshold`). The default, `0.75`, rounds to the nearest half or full star. */
      fullThreshold: { type: Number },
      /** Name of the field, sent in the `element-changed` event and used as the form field name. */
      name: { type: String },
      /** Label shown above the stars. It is also the accessible name of the rating. */
      label: { type: String },
      /** Accessible name of the rating when there is no visible `label`. Attribute `accessiblelabel`. */
      accessibleLabel: { type: String },
      /** Marks the field as required: shows the required indicator in the label and sets `aria-required`. A rating of `0` is empty. */
      required: { type: Boolean, reflect: true },
      /** Clears the error message when the user picks a rating. Attribute `hideerroroninput`. */
      hideErrorOnInput: { type: Boolean },
      _temporalValue: { state: true },
      _formDisabled: { state: true },
    };
  }

  static get styles() {
    return [
      labelStyles,
      messageStyles,
      css`
        :host {
          display: block;
        }
        .stars {
          display: inline-flex;
          align-items: center;
          gap: var(--dile-rating-gap, 0);
          flex-wrap: nowrap;
          border-radius: 4px;
        }
        .stars:focus {
          outline: none;
        }
        .stars:focus-visible {
          outline: var(--dile-rating-focus-ring-width, 2px) solid var(--dile-rating-focus-ring-color, currentColor);
          outline-offset: var(--dile-rating-focus-ring-offset, 2px);
        }
        .stars.undefined {
          --dile-star-color: var(--dile-rating-undefined-color, #ddd);
        }
        .stars.previewing dile-star {
          --dile-icon-color: var(--dile-rating-hover-color, var(--dile-star-color, #FFA41C));
        }
        .stars.interactive dile-star {
          cursor: pointer;
        }
        :host([disabled]) .stars {
          opacity: 0.4;
        }
      `
    ];
  }

  constructor() {
    super();
    this.readonly = false;
    this.disabled = false;
    this.allowClear = false;
    this.allowHalf = false;
    this.value = 0;
    this.max = 5;
    this.halfThreshold = 0.25;
    this.fullThreshold = 0.75;
    this._formDisabled = false;
    /** @private */
    this.internals = this.attachInternals();
  }

  willUpdate(changedProperties) {
    // A new value (picked or set from outside) ends the hover preview, and so does
    // a rating that stops being interactive.
    if (changedProperties.has('value') || !this._isInteractive) {
      this._temporalValue = undefined;
    }
  }

  firstUpdated() {
    this._defaultValue = this.value;
  }

  updated(changedProperties) {
    if (changedProperties.has('value')) {
      this.internals.setFormValue(this.isEmpty() ? null : String(this.normalizeValue(this.value)));
      if (this._initialized) {
        this.emitChange();
      }
    }
    this._initialized = true;
  }

  render() {
    const displayedValue = this.normalizeValue(this._temporalValue ?? this.value);
    const classes = [
      'stars',
      displayedValue === 0 ? 'undefined' : '',
      this._isInteractive ? 'interactive' : '',
      this._temporalValue !== undefined ? 'previewing' : '',
    ].join(' ');
    return html`
      ${this.label ? html`<span id="label" class="label field-label">${this.label}</span>` : ''}
      ${this.readonly ? this._readonlyTemplate(classes, displayedValue) : this._sliderTemplate(classes, displayedValue)}
      ${this.messageTemplate}
    `;
  }

  /** @private Read-only rating: an image with the value in its accessible name. */
  _readonlyTemplate(classes, displayedValue) {
    const name = this.label || this.accessibleLabel;
    return html`
      <div
        id="stars"
        class="${classes}"
        role="img"
        aria-label="${name ? `${name}: ${this._valueText}` : this._valueText}"
        aria-describedby="${ifDefined(this.message ? FIELD_MESSAGE_ID : undefined)}"
      >
        ${this._starsTemplate(displayedValue)}
      </div>
    `;
  }

  /** @private Interactive (or disabled) rating: a slider. */
  _sliderTemplate(classes, displayedValue) {
    return html`
      <div
        id="stars"
        class="${classes}"
        role="slider"
        tabindex="${this.isDisabled ? -1 : 0}"
        aria-labelledby="${ifDefined(this.label ? 'label' : undefined)}"
        aria-label="${ifDefined(!this.label && this.accessibleLabel ? this.accessibleLabel : undefined)}"
        aria-valuemin="0"
        aria-valuemax="${this._starCount}"
        aria-valuenow="${this.normalizeValue(this.value)}"
        aria-valuetext="${this._valueText}"
        aria-required="${ifDefined(this.required ? 'true' : undefined)}"
        aria-invalid="${ifDefined(this.errored ? 'true' : undefined)}"
        aria-disabled="${ifDefined(this.isDisabled ? 'true' : undefined)}"
        aria-describedby="${ifDefined(this.message ? FIELD_MESSAGE_ID : undefined)}"
        @keydown=${this._onKeydown}
        @pointerleave=${this.doPointerLeave}
      >
        ${this._starsTemplate(displayedValue)}
      </div>
    `;
  }

  /** @private The stars, hidden from assistive technologies: the container has the value. */
  _starsTemplate(displayedValue) {
    return this.generateValuesArray(displayedValue).map((value, index) => html`
      <dile-star
        aria-hidden="true"
        value="${value}"
        index="${index}"
        .halfBreak=${this.halfThreshold}
        .completeBreak=${this.fullThreshold}
        @dile-star-selected=${this.starSelected}
        @dile-star-enter=${this.starEnter}
      ></dile-star>
    `);
  }

  /** True when the field is disabled by its own property or by a disabled ancestor fieldset/form */
  get isDisabled() {
    return this.disabled || this._formDisabled;
  }

  /** True when the rating has no value: `0`, `null`, `undefined` or a non-numeric value. */
  isEmpty() {
    return this.normalizeValue(this.value) === 0;
  }

  /** Clears the rating: sets `value` to `0`. `DileForm` calls it when it clears its fields. */
  clear() {
    this.value = 0;
  }

  /** Inner element the browser points to when it reports a validation error */
  get el() {
    return this.shadowRoot?.getElementById('stars') ?? null;
  }

  /** Moves the focus to the stars. */
  focus(options) {
    const stars = this.el;
    if (stars && !this.readonly && !this.isDisabled) {
      stars.focus(options);
    } else {
      super.focus(options);
    }
  }

  /** Called by the browser when an ancestor fieldset or form is disabled or enabled */
  formDisabledCallback(disabled) {
    this._formDisabled = disabled;
  }

  /** Called by the browser when the owner form is reset: restores the initial value */
  formResetCallback() {
    super.formResetCallback?.();
    this.value = this._defaultValue;
  }

  /** @private True when the user can change the rating. */
  get _isInteractive() {
    return !this.readonly && !this.isDisabled;
  }

  /** @private Number of stars: `max` as a positive integer, or 5. */
  get _starCount() {
    const count = Math.floor(Number(this.max));
    return Number.isFinite(count) && count >= 1 ? count : 5;
  }

  /** @private Step of the keyboard and of the pointer selection. */
  get _step() {
    return this.allowHalf ? 0.5 : 1;
  }

  /** @private Accessible text of the value, like "3 of 5" or "No rating". */
  get _valueText() {
    const value = this.normalizeValue(this.value);
    if (value === 0) {
      return dileText(this, 'rating.empty');
    }
    return dileText(this, 'rating.value', { value: Math.round(value * 10) / 10, max: this._starCount });
  }

  /** @private Clamps a rating to 0..max. `null`, `undefined` and `NaN` become 0. */
  normalizeValue(value) {
    const number = Number(value);
    if (value === null || value === undefined || value === '' || Number.isNaN(number)) {
      return 0;
    }
    return Math.min(Math.max(number, 0), this._starCount);
  }

  /** @private Converts a rating into the fill (0 to 1) of each star. */
  generateValuesArray(value) {
    let values = [];
    for (let i = 0; i < this._starCount; i++) {
      let current = 0;
      if (value - i >= 1) {
        current = 1;
      } else if (value - i > 0) {
        current = value - i;
      }
      values.push(current);
    }
    return values;
  }

  /** @private Rating of a star, or of its first half with `allowHalf`. */
  _starRating(detail) {
    return this.allowHalf && detail.half ? detail.index + 0.5 : detail.index + 1;
  }

  /** @private Handles the click on a star. */
  starSelected(e) {
    if (!this._isInteractive) {
      return;
    }
    let newValue = this._starRating(e.detail);
    if (this.allowClear && newValue === this.normalizeValue(this.value)) {
      newValue = 0;
    }
    this._pick(newValue);
  }

  /** @private Shows the hover preview up to the star (or half star) under the pointer. Touch has no hover: no preview. */
  starEnter(e) {
    if (this._isInteractive && e.detail.pointerType !== 'touch') {
      this._temporalValue = this._starRating(e.detail);
    }
  }

  /** @private Ends the hover preview when the pointer leaves the stars. */
  doPointerLeave() {
    this._temporalValue = undefined;
  }

  /** @private Handles the keyboard of the slider. */
  _onKeydown(e) {
    if (!this._isInteractive) {
      return;
    }
    const step = this._step;
    const current = this.normalizeValue(this.value);
    const rtl = getComputedStyle(this).direction === 'rtl';
    const lowest = this.allowClear ? 0 : step;
    let newValue;
    switch (e.key) {
      case 'ArrowUp':
      case rtl ? 'ArrowLeft' : 'ArrowRight':
        newValue = Math.floor(current / step) * step + step;
        break;
      case 'ArrowDown':
      case rtl ? 'ArrowRight' : 'ArrowLeft':
        // Without allowClear the value never goes below one step, but a 0 stays 0
        newValue = Math.max(Math.ceil(current / step) * step - step, Math.min(lowest, current));
        break;
      case 'Home':
        newValue = Math.min(lowest, current);
        break;
      case 'End':
        newValue = this._starCount;
        break;
      case 'Delete':
      case 'Backspace':
        if (!this.allowClear) {
          return;
        }
        newValue = 0;
        break;
      default:
        return;
    }
    e.preventDefault();
    newValue = Math.min(newValue, this._starCount);
    if (newValue !== current) {
      this._pick(newValue);
    }
  }

  /** @private Sets a rating picked by the user and dispatches `dile-rating-selected`. */
  _pick(newValue) {
    this.value = newValue;
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
    this.dispatchEvent(new CustomEvent('dile-rating-selected', {
      bubbles: true,
      composed: true,
      detail: {
        value: this.value
      }
    }));
  }
}
