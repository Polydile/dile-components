import { html, css, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { DileInputIcon } from '../../input/src/DileInputIcon.js';
import '@dile/iconlib/lucide-icons/clock.js';
import '../../menu-overlay/menu-overlay.js';
import '../../wheel-picker/wheel-picker.js';
import '../../icon/icon.js';
import '@dile/iconlib/material-icons/done.js';
import { PANEL_ID } from '../../../lib/picker-trigger/picker-trigger.js';
import { DilePickerTrigger } from '../../../lib/picker-trigger/DilePickerTrigger.js';
import { resolveLanguage, resolveLanguageCode } from '../../../lib/language/language.js';
import { dileText } from '../../../lib/language/texts.js';
import {
  parseTime,
  formatTime,
  formatTime12,
  toSeconds,
  fromSeconds,
  checkTimeRange,
  validStep,
  stepValues,
} from '../../../lib/time/time.js';

const VALIDATION_MESSAGES = {
  en: {
    invalid: 'Enter a valid time, for example {example}.',
    beforeMin: 'The time must be {min} or later.',
    afterMax: 'The time must be {max} or earlier.',
    outOfRange: 'The time must be between {min} and {max}.',
  },
  es: {
    invalid: 'Introduce una hora válida, por ejemplo {example}.',
    beforeMin: 'La hora debe ser igual o posterior a las {min}.',
    afterMax: 'La hora debe ser igual o anterior a las {max}.',
    outOfRange: 'La hora debe estar entre las {min} y las {max}.',
  },
  ca: {
    invalid: 'Introdueix una hora vàlida, per exemple {example}.',
    beforeMin: 'L’hora ha de ser igual o posterior a les {min}.',
    afterMax: 'L’hora ha de ser igual o anterior a les {max}.',
    outOfRange: 'L’hora ha d’estar entre les {min} i les {max}.',
  },
  fr: {
    invalid: 'Saisissez une heure valide, par exemple {example}.',
    beforeMin: 'L’heure doit être {min} ou plus tard.',
    afterMax: 'L’heure doit être {max} ou plus tôt.',
    outOfRange: 'L’heure doit être comprise entre {min} et {max}.',
  },
  de: {
    invalid: 'Geben Sie eine gültige Uhrzeit ein, z. B. {example}.',
    beforeMin: 'Die Uhrzeit muss {min} oder später sein.',
    afterMax: 'Die Uhrzeit muss {max} oder früher sein.',
    outOfRange: 'Die Uhrzeit muss zwischen {min} und {max} liegen.',
  },
};

const SECONDS_PER_DAY = 24 * 60 * 60;

function deepActiveElement() {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

/**
 * Time field: a text input where the time can be typed, plus a clock button that opens a
 * picker with wheels for hours, minutes, optional seconds and AM/PM. The value is always
 * `"HH:mm"` (or `"HH:mm:ss"` with `showSeconds`) in 24-hour notation; `hourCycle="12"` only
 * changes what is displayed. Supports `min` / `max` ranges (also through midnight), steps
 * and optional validation. With `pickerOnly` nothing can be typed: the whole field is a button that
 * opens the picker.
 *
 * It extends `dile-input-icon`, so the `dile-input` API, events and custom properties also apply.
 * The inner wheels do not dispatch events out of the component: only an accepted time changes the value.
 *
 * @cssprop [--dile-time-picker-width=max-content] - Width of the overlay.
 * @cssprop [--dile-time-picker-max-width=360px] - Maximum width of the overlay.
 * @cssprop [--dile-time-picker-panel-padding=0.75rem] - Padding of the picker panel.
 * @cssprop --dile-time-picker-panel-background-color - Background of the picker panel. Defaults to `--dile-menu-overlay-background-color`, then `#fff`.
 * @cssprop --dile-time-picker-text-color - Text color of the picker. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-time-picker-wheel-width=4rem] - Width of each wheel.
 * @cssprop [--dile-time-picker-meridiem-wheel-width=4.5rem] - Width of the AM/PM wheel.
 * @cssprop [--dile-time-picker-wheel-item-height=36px] - Height of the wheel items.
 * @cssprop [--dile-time-picker-wheel-font-size=1.1rem] - Font size of the wheels and the separators.
 * @cssprop --dile-time-picker-wheel-text-color - Color of the items not selected. Defaults to the picker text color at 55% opacity.
 * @cssprop --dile-time-picker-wheel-selected-text-color - Color of the selected item. Defaults to `--dile-time-picker-text-color`.
 * @cssprop [--dile-time-picker-wheel-band-background-color=rgba(90, 90, 90, 0.08)] - Background of the selection band.
 * @cssprop [--dile-time-picker-now-hover-background-color=rgba(90, 90, 90, 0.08)] - Background of the now button on hover.
 * @cssprop --dile-time-picker-now-border-color - Border color of the now button. Defaults to `currentColor` at 35% opacity.
 * @cssprop [--dile-time-picker-now-border-radius=15px] - Border radius of the now button.
 * @cssprop [--dile-time-picker-accept-icon-size=24px] - Size of the accept icon.
 * @cssprop --dile-time-picker-accept-icon-color - Color of the accept icon. Defaults to `--dile-on-primary-color`, then `#fff`.
 * @cssprop --dile-time-picker-accept-icon-background-color - Background of the accept icon. Defaults to `--dile-primary-color`, then `#2563eb`.
 * @cssprop --dile-time-picker-focus-ring-color - Focus ring of the picker buttons. Defaults to `--dile-primary-color`, then `#2563eb`.
 * @cssprop --dile-time-picker-trigger-color - Color of the clock icon. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-time-picker-trigger-size=20px] - Size of the clock icon.
 * @cssprop [--dile-time-picker-trigger-background-color=transparent] - Background of the trigger button.
 * @cssprop [--dile-time-picker-trigger-hover-background-color=rgba(0, 0, 0, 0.05)] - Background of the trigger button on hover.
 * @cssprop [--dile-time-picker-trigger-disabled-color=#ccc] - Color of the clock icon when disabled.
 * @cssprop --dile-time-picker-clear-color - Color of the clear button shown with `pickerOnly`. Defaults to `--dile-link-color`, then `#2563eb`.
 * @cssprop [--dile-time-picker-clear-font-size=0.85rem] - Font size of that clear button.
 */
export class DileTimePicker extends DilePickerTrigger(DileInputIcon) {
  static get styles() {
    return [
      ...super.styles,
      css`
        :host {
          /* The outer value, read here because dile-menu-overlay gets the same property below */
          --_outer-panel-background-color: var(--dile-menu-overlay-background-color);
        }
        dile-menu-overlay {
          display: flex;
          align-items: center;
          --dile-menu-overlay-background-color: var(--dile-time-picker-panel-background-color, var(--_outer-panel-background-color));
          --dile-menu-overlay-width: var(--dile-time-picker-width, max-content);
          --dile-menu-overlay-max-width: var(--dile-time-picker-max-width, 360px);
        }
        .trigger-container {
          display: flex;
          align-items: center;
        }
        .input-icon-btn {
          --dile-input-icon-color: var(--dile-time-picker-trigger-color, var(--dile-on-background-color, #303030));
          --dile-input-icon-size: var(--dile-time-picker-trigger-size, 20px);
          --dile-input-icon-background-color: var(--dile-time-picker-trigger-background-color, transparent);
          --dile-input-icon-hover-background-color: var(--dile-time-picker-trigger-hover-background-color, rgba(0, 0, 0, 0.05));
        }
        .input-icon-btn:disabled {
          --dile-input-icon-color: var(--dile-time-picker-trigger-disabled-color, #ccc);
        }
        .trigger {
          --_trigger-icon-color: var(--dile-time-picker-trigger-color, var(--dile-on-background-color, #303030));
          --_trigger-icon-disabled-color: var(--dile-time-picker-trigger-disabled-color, #ccc);
          --_trigger-icon-size: var(--dile-time-picker-trigger-size, 20px);
        }
        .footer {
          --_clear-color: var(--dile-time-picker-clear-color, var(--dile-link-color, #2563eb));
          --_footer-font-size: var(--dile-time-picker-clear-font-size, 0.85rem);
        }
        .time-panel {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          padding: var(--dile-time-picker-panel-padding, 0.75rem);
          color: var(--dile-time-picker-text-color, var(--dile-on-background-color, #303030));
          --dile-wheel-picker-width: var(--dile-time-picker-wheel-width, 4rem);
          --dile-wheel-picker-item-height: var(--dile-time-picker-wheel-item-height, 36px);
          --dile-wheel-picker-font-size: var(--dile-time-picker-wheel-font-size, 1.1rem);
          --dile-wheel-picker-text-color: var(--dile-time-picker-wheel-text-color, color-mix(in srgb, var(--dile-time-picker-text-color, var(--dile-on-background-color, #303030)) 55%, transparent));
          --dile-wheel-picker-selected-text-color: var(--dile-time-picker-wheel-selected-text-color, var(--dile-time-picker-text-color, var(--dile-on-background-color, #303030)));
          --dile-wheel-picker-band-background-color: var(--dile-time-picker-wheel-band-background-color, rgba(90, 90, 90, 0.08));
        }
        .time-columns {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }
        .time-separator {
          font-size: var(--dile-time-picker-wheel-font-size, 1.1rem);
        }
        .meridiem-wheel {
          --dile-wheel-picker-width: var(--dile-time-picker-meridiem-wheel-width, 4.5rem);
        }
        .time-actions {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          width: 100%;
        }
        .now-button {
          min-height: 30px;
          padding: 0 0.75rem;
          border: 1px solid var(--dile-time-picker-now-border-color, color-mix(in srgb, currentColor 35%, transparent));
          border-radius: var(--dile-time-picker-now-border-radius, 15px);
          background: transparent;
          color: inherit;
          font: inherit;
          font-size: 0.9rem;
          cursor: pointer;
        }
        .now-button:hover:not(:disabled) {
          background-color: var(--dile-time-picker-now-hover-background-color, rgba(90, 90, 90, 0.08));
        }
        .now-button:disabled {
          opacity: 0.4;
          cursor: default;
        }
        .accept-button {
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: none;
          padding: 0;
          margin: 0;
          cursor: pointer;
          border-radius: 50%;
        }
        .now-button:focus-visible,
        .accept-button:focus-visible {
          outline: 2px solid var(--dile-time-picker-focus-ring-color, var(--dile-primary-color, #2563eb));
          outline-offset: 2px;
        }
        .accept-button dile-icon {
          --dile-icon-size: var(--dile-time-picker-accept-icon-size, 24px);
          --dile-icon-color: var(--dile-time-picker-accept-icon-color, var(--dile-on-primary-color, #fff));
          --dile-icon-rounded-background-color: var(--dile-time-picker-accept-icon-background-color, var(--dile-primary-color, #2563eb));
        }
      `
    ];
  }

  static get properties() {
    return {
      ...super.properties,
      /**
       * The time can't be typed, only chosen in the picker. The field is a button that looks like an
       * input, with the icon inside, and a click anywhere on it opens the picker, which has a button to
       * clear the time when the field is not `required`. `tooltip`, `iconLabel` and `onIconClick` have
       * no effect. Attribute: `pickeronly`.
       */
      pickerOnly: { type: Boolean },
      /** Text of the clear button shown with `pickerOnly`. Attribute: `clearlabel`. Default: "Clear", translated to the language of the element (see `DILE_TEXTS`). */
      clearLabel: { type: String },
      /** Shows the seconds wheel and uses the "HH:mm:ss" format */
      showSeconds: { type: Boolean },
      /** Step between the values of the minutes wheel */
      minuteStep: { type: Number },
      /** Step between the values of the seconds wheel */
      secondStep: { type: Number },
      /** Earliest valid time ("HH:mm" or "HH:mm:ss") */
      min: { type: String },
      /** Latest valid time ("HH:mm" or "HH:mm:ss"). When it is earlier than min, the range goes through midnight */
      max: { type: String },
      /** "24" or "12". With "12" the field and the wheels use the AM/PM notation; the value is always in 24-hour notation */
      hourCycle: { type: String },
      /** AM mark for the 12-hour notation. Also accepted when typing. Attribute: `amlabel`. */
      amLabel: { type: String },
      /** PM mark for the 12-hour notation. Also accepted when typing. Attribute: `pmlabel`. */
      pmLabel: { type: String },
      /** Shows a button to choose the current time */
      showNow: { type: Boolean },
      /** Text of the now button. Attribute: `nowlabel`. Default: "Now", translated to the language of the element (see `DILE_TEXTS`). */
      nowLabel: { type: String },
      /** Accessible name of the accept button. Attribute: `acceptlabel`. Default: "Accept time", translated to the language of the element (see `DILE_TEXTS`). */
      acceptLabel: { type: String },
      /** Validates the value on blur and when a time is chosen, showing an error message */
      validateTime: { type: Boolean },
      /**
       * Custom validation messages, by reason: `invalid`, `beforeMin`, `afterMax`, `outOfRange`.
       * They can use the `{min}`, `{max}` and `{example}` placeholders. They win over the form and default messages.
       */
      validationMessages: { type: Object },
      /**
       * Language of the default texts, the validation messages and the accessible names of the wheels.
       * Without it, the language of the form, the closest `lang` attribute, `setDefaultLanguage()` or the document.
       */
      language: { type: String },
      /**
       * Deprecated: use `language`. Still read during 4.x when `language` is not set; removed in the next major version.
       * @deprecated
       */
      locale: { type: String },
      /** Horizontal position of the overlay (see `dile-menu-overlay`). When it is not set, `"under_right"`, or `"under_left"` with `pickerOnly`. Attribute: `horizontalalign`. */
      horizontalAlign: { type: String },
      /** Vertical position of the overlay (see `dile-menu-overlay`). When it is not set, `"center"`, or `"bottom"` with `pickerOnly`. Attribute: `verticalalign`. */
      verticalAlign: { type: String },
      /** Vertical offset of the overlay, in pixels. Attribute: `movetop`. */
      moveTop: { type: Number },
      /** Horizontal offset of the overlay, in pixels. Attribute: `moveleft`. */
      moveLeft: { type: Number },
      /** Read-only state: `true` while the picker is opened. Use `open()` / `close()` to change it. */
      opened: { type: Boolean },
      _draft: { state: true },
      _displayText: { state: true },
    };
  }

  constructor() {
    super();
    this.icon = 'lucide.clock';
    this.showSeconds = false;
    this.minuteStep = 1;
    this.secondStep = 1;
    this.min = '';
    this.max = '';
    this.hourCycle = '24';
    this.amLabel = 'AM';
    this.pmLabel = 'PM';
    this.showNow = false;
    this.validateTime = false;
    this.validationMessages = {};
    this.pickerOnly = false;
    this.moveTop = 0;
    this.moveLeft = 0;
    this.opened = false;
    this._draft = undefined;
    this._displayText = '';
  }

  /** Whether the component uses the 12-hour notation (`hourCycle` is `"12"`). */
  get is12h() {
    return String(this.hourCycle) === '12';
  }

  /** @private AM / PM marks, in the format used by the time helpers. */
  get meridiemLabels() {
    return { amLabel: this.amLabel, pmLabel: this.pmLabel };
  }

  /** @private The inner `dile-menu-overlay`. */
  get menu() {
    return this.shadowRoot.getElementById('menu');
  }

  /**
   * Time of the current value, or undefined when the value is empty or not a valid time.
   * @returns {{hours: number, minutes: number, seconds: number}|undefined}
   */
  get time() {
    return parseTime(this.value, this.meridiemLabels);
  }

  /** Time selected in the wheels, as "HH:mm" or "HH:mm:ss". Undefined while the picker is closed */
  get selectedTime() {
    return this._draft ? this.timeToValue(this._draft) : undefined;
  }

  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    if (changedProperties.has('min') || changedProperties.has('max')) {
      this._min = parseTime(this.min);
      this._max = parseTime(this.max);
    }
    const formatChanged = changedProperties.has('hourCycle') || changedProperties.has('showSeconds')
      || changedProperties.has('amLabel') || changedProperties.has('pmLabel');
    if ((changedProperties.has('value') && this.value !== this._valueFromTyping) || formatChanged) {
      this._displayText = this.displayValue(this.value);
    }
  }

  // ---- Text field ----

  computeValue() {
    return this._displayText;
  }

  /**
   * Text shown in the field for a value: the time in the format of the component,
   * or the value itself when it is not a valid time.
   */
  displayValue(value) {
    const time = parseTime(value, this.meridiemLabels);
    if (!time) {
      return value ?? '';
    }
    return this.is12h
      ? formatTime12(time, this.showSeconds, this.meridiemLabels)
      : formatTime(time, this.showSeconds);
  }

  /** Value for a time: "HH:mm" or "HH:mm:ss" */
  timeToValue(time) {
    return formatTime(time, this.showSeconds);
  }

  _input(e) {
    const text = e.target.value;
    const time = parseTime(text, this.meridiemLabels);
    const value = text.trim() === '' ? '' : time ? this.timeToValue(time) : text;
    this._displayText = text;
    this._valueFromTyping = value;
    this.value = value;
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
  }

  doKeydown(e) {
    if (e.key === 'ArrowDown' && e.altKey) {
      e.preventDefault();
      this.open();
    } else if (e.key === 'Enter') {
      this.normalizeText();
    }
  }

  doBlur(e) {
    super.doBlur?.(e);
    this.normalizeText();
  }

  /** Rewrites the text of the field in the format of the component, when it is a valid time */
  normalizeText() {
    this._valueFromTyping = undefined;
    if (this.time) {
      this._displayText = this.displayValue(this.value);
    }
    if (this.validateTime) {
      this.validate();
    }
  }

  // ---- Validation ----

  /**
   * Checks the current value without changing the component state.
   * An empty value is valid (use your form validation to make it required).
   * @returns {{valid: boolean, reason?: 'invalid'|'beforeMin'|'afterMax'|'outOfRange', time?: object}}
   */
  getTimeValidation(value = this.value) {
    if (value === undefined || value === null || String(value).trim() === '') {
      return { valid: true };
    }
    const time = parseTime(value, this.meridiemLabels);
    if (!time) {
      return { valid: false, reason: 'invalid' };
    }
    const range = checkTimeRange(time, this._min, this._max);
    return range === true ? { valid: true, time } : { valid: false, reason: range, time };
  }

  /**
   * Error of the current value, without changing the component state (used by DileForm).
   * Works regardless of validateTime. An empty value is valid.
   * @param {{ messages?: Object<string, string> }} [options] - messages of the form by reason
   *   (`invalid`, `beforeMin`...), used before the defaults. `validationMessages` still wins.
   * @returns {string} the error message, or '' when the value is valid
   */
  getValidationError({ messages } = {}) {
    const result = this.getTimeValidation();
    return result.valid ? '' : this.getValidationMessage(result.reason, messages);
  }

  /**
   * Validates the current value, showing or removing the error message.
   * @returns {boolean} true when the value is valid
   */
  validate() {
    const result = this.getTimeValidation();
    if (result.valid) {
      if (this._timeErrorShown) {
        this.errored = Boolean(this._stateBeforeTimeError.errored);
        this.message = this._stateBeforeTimeError.message ?? '';
        this._timeErrorShown = false;
      }
      this.updateValidity();
      return true;
    }
    if (!this._timeErrorShown) {
      this._stateBeforeTimeError = { errored: this.errored, message: this.message };
      this._timeErrorShown = true;
    }
    this.errored = true;
    this.message = this.getValidationMessage(result.reason);
    this.updateValidity();
    return false;
  }

  /**
   * Validation message for a reason, in the component language, with the placeholders replaced.
   * Priority: `validationMessages`, then the form messages, then the defaults.
   * @param {'invalid'|'beforeMin'|'afterMax'|'outOfRange'} reason
   * @param {Object<string, string>} [formMessages] - messages of the form, by reason
   * @returns {string}
   */
  getValidationMessage(reason, formMessages) {
    const language = resolveLanguageCode(this, this.language || this.locale);
    const messages = { ...VALIDATION_MESSAGES.en, ...VALIDATION_MESSAGES[language], ...formMessages, ...this.validationMessages };
    const show = (time) => (time ? this.displayValue(formatTime(time, true)) : '');
    return String(messages[reason] || '')
      .replace('{min}', show(this._min))
      .replace('{max}', show(this._max))
      .replace('{example}', show({ hours: 14, minutes: 30, seconds: 0 }));
  }

  clearError() {
    super.clearError();
    this._timeErrorShown = false;
  }

  formResetCallback() {
    this._valueFromTyping = undefined;
    this.close();
    super.formResetCallback();
    this.updateValidity();
  }

  // ---- Overlay ----

  renderIconButton() {
    const button = super.renderIconButton();
    return this._canOpenPicker ? this._overlayTemplate(button) : button;
  }

  /** @private Template of the overlay with the picker, opened by the given trigger. */
  _overlayTemplate(trigger) {
    const { pickerOnly } = this;
    return html`
      <dile-menu-overlay
        class="${pickerOnly ? 'trigger-only' : ''}"
        moveTop="${this.moveTop}"
        moveLeft="${this.moveLeft}"
        verticalAlign="${this.verticalAlign || (pickerOnly ? 'bottom' : 'center')}"
        horizontalAlign="${this.horizontalAlign || (pickerOnly ? 'under_left' : 'under_right')}"
        id="menu"
        @dile-overlay-opened="${this.overlayOpenedHandler}"
        @dile-overlay-ready="${this.overlayReadyHandler}"
        @dile-overlay-closed="${this.overlayClosedHandler}"
      >
        <div slot="trigger" class="trigger-container">
          ${trigger}
        </div>
        <div
          slot="content"
          class="content"
          id="${PANEL_ID}"
          role="${ifDefined(this._panelRole)}"
          aria-label="${ifDefined(this._panelLabel)}"
        >
          ${this.opened ? this.panelTemplate : nothing}
          ${this.opened ? this._clearTemplate : nothing}
        </div>
      </dile-menu-overlay>
    `;
  }

  /** @private */
  get _usesTrigger() {
    return this.pickerOnly;
  }

  /** @private */
  get _triggerTexts() {
    const text = (key) => dileText(this, `timePicker.${key}`, undefined, this.language || this.locale);
    return {
      placeholder: text('placeholder'),
      dialogLabel: text('icon'),
      clear: this.clearLabel ?? text('clear'),
    };
  }

  /** @private */
  _openPicker() {
    this.open();
  }

  /** @private Removes the time from the clear button of the picker. */
  _clearFromPicker() {
    this._applyUserValue('');
    this.close();
  }

  get buttonTemplate() {
    return html`<button
      class="input-icon-btn"
      type="button"
      @click="${this._handleIconClick}"
      ?disabled="${this.isDisabled || this.readonly}"
      aria-label="${this.iconLabel || dileText(this, 'timePicker.icon', undefined, this.language || this.locale)}"
      aria-haspopup="dialog"
      aria-expanded="${this.opened ? 'true' : 'false'}"
    >
      ${this.iconTemplate}
    </button>`;
  }

  /** @private Template of the picker panel. */
  get panelTemplate() {
    const draft = this._draft;
    if (!draft) {
      return nothing;
    }
    const nowTime = this.nowTime();
    return html`
      <div
        class="time-panel"
        role="group"
        aria-label="${this.label || this.accessibleLabel || this.fieldLabel('time')}"
        @keydown=${this.panelKeydown}
        @dile-wheel-picker-changed=${this.stopInnerEvent}
        @element-changed=${this.stopInnerEvent}
      >
        <div class="time-columns">
          ${this.hoursWheelTemplate(draft)}
          <span class="time-separator" aria-hidden="true">:</span>
          <dile-wheel-picker
            class="minutes-wheel"
            label="${this.fieldLabel('minute')}"
            .items="${this.minuteItems(draft)}"
            .value="${draft.minutes}"
            @dile-wheel-picker-changed=${(e) => this.setTimePart('minutes', e.detail.value)}
          ></dile-wheel-picker>
          ${this.showSeconds ? html`
            <span class="time-separator" aria-hidden="true">:</span>
            <dile-wheel-picker
              class="seconds-wheel"
              label="${this.fieldLabel('second')}"
              .items="${this.secondItems(draft)}"
              .value="${draft.seconds}"
              @dile-wheel-picker-changed=${(e) => this.setTimePart('seconds', e.detail.value)}
            ></dile-wheel-picker>
          ` : nothing}
          ${this.is12h ? html`
            <dile-wheel-picker
              class="meridiem-wheel"
              label="${this.fieldLabel('dayPeriod')}"
              .items="${this.meridiemItems()}"
              .value="${draft.hours < 12 ? 'am' : 'pm'}"
              @dile-wheel-picker-changed=${(e) => this.setTimePart('meridiem', e.detail.value)}
            ></dile-wheel-picker>
          ` : nothing}
        </div>
        <div class="time-actions">
          ${this.showNow ? html`
            <button
              type="button"
              class="now-button"
              ?disabled="${!this.isAllowed(nowTime)}"
              @click=${this.selectNow}
            >${(this.nowLabel ?? dileText(this, 'timePicker.now', undefined, this.language || this.locale))}</button>
          ` : nothing}
          <button
            type="button"
            class="accept-button"
            aria-label="${(this.acceptLabel ?? dileText(this, 'timePicker.accept', undefined, this.language || this.locale))}"
            title="${(this.acceptLabel ?? dileText(this, 'timePicker.accept', undefined, this.language || this.locale))}"
            @click=${this.accept}
          >
            <dile-icon rounded icon="material.done"></dile-icon>
          </button>
        </div>
      </div>
    `;
  }

  /** @private Template of the hours wheel. */
  hoursWheelTemplate(draft) {
    const items = this.is12h
      ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((hour) => ({
          value: hour,
          label: String(hour).padStart(2, '0'),
          disabled: !this.hourAllowed((hour % 12) + (draft.hours < 12 ? 0 : 12)),
        }))
      : stepValues(23, 1).map((hour) => ({
          value: hour,
          label: String(hour).padStart(2, '0'),
          disabled: !this.hourAllowed(hour),
        }));
    const value = this.is12h ? (draft.hours % 12 || 12) : draft.hours;
    return html`
      <dile-wheel-picker
        class="hours-wheel"
        label="${this.fieldLabel('hour')}"
        .items="${items}"
        .value="${value}"
        @dile-wheel-picker-changed=${(e) => this.setTimePart('hours', e.detail.value)}
      ></dile-wheel-picker>
    `;
  }

  /** @private Values of the minutes wheel, by `minuteStep`. */
  get minuteValues() {
    return stepValues(59, validStep(this.minuteStep));
  }

  /** @private Values of the seconds wheel, by `secondStep`. */
  get secondValues() {
    return this.showSeconds ? stepValues(59, validStep(this.secondStep)) : [0];
  }

  /** Wheel items with the given values. A current value out of the step is also included */
  _wheelItems(values, current, isDisabled) {
    const all = values.includes(current) ? values : [...values, current].sort((a, b) => a - b);
    return all.map((value) => ({
      value,
      label: String(value).padStart(2, '0'),
      disabled: isDisabled(value),
    }));
  }

  /** @private Items of the minutes wheel. */
  minuteItems(draft) {
    return this._wheelItems(this.minuteValues, draft.minutes, (minute) => !this.minuteAllowed(draft.hours, minute));
  }

  /** @private Items of the seconds wheel. */
  secondItems(draft) {
    return this._wheelItems(this.secondValues, draft.seconds,
      (second) => !this.isAllowed({ hours: draft.hours, minutes: draft.minutes, seconds: second }));
  }

  /** @private Items of the AM/PM wheel. */
  meridiemItems() {
    const halfAllowed = (offset) => stepValues(11, 1).some((hour) => this.hourAllowed(hour + offset));
    return [
      { value: 'am', label: this.amLabel, disabled: !halfAllowed(0) },
      { value: 'pm', label: this.pmLabel, disabled: !halfAllowed(12) },
    ];
  }

  // ---- Range checks of the wheels ----

  /** @private Whether `min` or `max` is set. */
  get hasRange() {
    return Boolean(this._min || this._max);
  }

  /**
   * Whether a time is inside the `min` / `max` range (always `true` without a range).
   * @param {{hours: number, minutes: number, seconds: number}} time
   * @returns {boolean}
   */
  isAllowed(time) {
    return !this.hasRange || checkTimeRange(time, this._min, this._max) === true;
  }

  /** @private Whether some second of the given minute is allowed. */
  minuteAllowed(hours, minutes) {
    return !this.hasRange || this.secondValues.some((seconds) => this.isAllowed({ hours, minutes, seconds }));
  }

  /** @private Whether some minute of the given hour is allowed. */
  hourAllowed(hours) {
    return !this.hasRange || this.minuteValues.some((minutes) => this.minuteAllowed(hours, minutes));
  }

  /**
   * Nearest time to the given one that can be chosen in the wheels and is inside the range.
   * @returns {object} the same time when it is allowed
   */
  nearestAllowedTime(time) {
    if (this.isAllowed(time)) {
      return time;
    }
    const minutes = this.minuteValues;
    const seconds = this.secondValues;
    const base = toSeconds(time);
    for (let offset = 1; offset < SECONDS_PER_DAY; offset++) {
      for (const candidate of [base + offset, base - offset]) {
        if (candidate < 0 || candidate >= SECONDS_PER_DAY) {
          continue;
        }
        const t = fromSeconds(candidate);
        if (minutes.includes(t.minutes) && seconds.includes(t.seconds) && this.isAllowed(t)) {
          return t;
        }
      }
    }
    return time;
  }

  /** Current time, with the minutes rounded down to the minuteStep (and the seconds too, when shown) */
  nowTime() {
    const now = new Date();
    const minuteStep = validStep(this.minuteStep);
    const secondStep = validStep(this.secondStep);
    return {
      hours: now.getHours(),
      minutes: Math.floor(now.getMinutes() / minuteStep) * minuteStep,
      seconds: this.showSeconds ? Math.floor(now.getSeconds() / secondStep) * secondStep : 0,
    };
  }

  /** @private Changes a part of the time selected in the wheels. */
  setTimePart(part, value) {
    const draft = { ...this._draft };
    if (part === 'hours') {
      draft.hours = this.is12h ? (Number(value) % 12) + (draft.hours < 12 ? 0 : 12) : Number(value);
    } else if (part === 'meridiem') {
      draft.hours = (draft.hours % 12) + (value === 'pm' ? 12 : 0);
    } else {
      draft[part] = Number(value);
    }
    this._draft = this.nearestAllowedTime(draft);
  }

  /** @private Handles the opening of the overlay. */
  overlayOpenedHandler() {
    this._focusBeforeOpen = deepActiveElement();
    const time = this.time ?? this.nowTime();
    this._draft = this.nearestAllowedTime({ ...time, seconds: this.showSeconds ? time.seconds : 0 });
    this.opened = true;
  }

  /** @private Focuses the hours wheel when the overlay is ready. */
  async overlayReadyHandler() {
    await this.updateComplete;
    const wheel = this.shadowRoot.querySelector('.hours-wheel');
    await wheel?.updateComplete;
    wheel?.focus();
  }

  /** @private Handles the closing of the overlay and restores the focus. */
  overlayClosedHandler() {
    const focusInside = this.shadowRoot.activeElement?.closest('.content');
    this.opened = false;
    this._draft = undefined;
    if (focusInside) {
      const previous = this._focusBeforeOpen;
      const target = previous?.isConnected && previous !== document.body
        ? previous
        : this.shadowRoot.querySelector('.trigger, .input-icon-btn');
      target?.focus();
    }
  }

  /** @private Accepts the time with Enter. */
  panelKeydown(e) {
    if (e.key === 'Enter' && !e.target.closest?.('button')) {
      e.preventDefault();
      this.accept();
    }
  }

  // The inner wheels are not fields of the form: their changes must not leave the component.
  /** @private Stops the change events of the inner wheels. */
  stopInnerEvent(e) {
    e.stopPropagation();
  }

  /** Writes the time selected in the wheels in the value and closes the picker */
  accept() {
    if (this._draft) {
      this.setTime(this._draft);
    }
    this.close();
  }

  /** Writes the current time in the value and closes the picker */
  selectNow() {
    this.setTime(this.nowTime());
    this.close();
  }

  /**
   * Sets the value from a time, clearing the error with `hideErrorOnInput` and validating with `validateTime`.
   * @param {{hours: number, minutes: number, seconds: number}} time
   */
  setTime(time) {
    this._applyUserValue(this.timeToValue(time));
  }

  /** @private Sets a value chosen by the user, with the error handling of `setTime()`. */
  _applyUserValue(value) {
    this._valueFromTyping = undefined;
    this.value = value;
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
    if (this.validateTime) {
      this.validate();
    }
  }

  /** Opens the picker */
  open() {
    this.menu?.open();
  }

  /** Closes the picker without changing the value */
  close() {
    this.menu?.close();
  }

  /** @private Localized name of a time field (`hour`, `minute`...), for the accessible names. */
  fieldLabel(field) {
    const fallback = { hour: 'Hour', minute: 'Minute', second: 'Second', dayPeriod: 'AM/PM', time: 'Time' }[field];
    if (field === 'time') {
      return fallback;
    }
    try {
      const locale = resolveLanguage(this, this.language || this.locale);
      return new Intl.DisplayNames([locale], { type: 'dateTimeField' }).of(field) || fallback;
    } catch (e) {
      return fallback;
    }
  }
}
