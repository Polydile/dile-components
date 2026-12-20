import { html, css } from "lit";
import { ifDefined } from 'lit/directives/if-defined.js';
import { DileInputIcon } from '@dile/ui/components/input/index.js';
import { DileCloseOnEscPressed } from '@dile/ui/mixins/close-on-esc-pressed/index.js';
import { resolveLanguageCode } from '@dile/ui/lib/language/language.js';
import '@dile/iconlib/lucide-icons/calendar.js';
import '@dile/ui/components/menu-overlay/menu-overlay.js';

import { formatDate, parseDate, parseIsoDate, dayKey, resolveDateLocale, toCalendarDate, toIsoDate } from './date-utils.js';
import { PANEL_ID } from '@dile/ui/lib/picker-trigger/picker-trigger.js';
import { DilePickerTrigger } from '@dile/ui/lib/picker-trigger/DilePickerTrigger.js';
import { DATEPICKER_MESSAGES } from './datepicker-messages.js';

export { toCalendarDate };

function deepActiveElement() {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

/**
 * Converts the text value of the datepicker to a Date: "YYYY-MM-DD" values
 * or dates written with numbers in the format of the locale (the `lang` of the document by default, or en-GB).
 * @param {string} value
 * @param {string} [locale]
 * @returns {Date|undefined}
 */
export function valueToDate(value, locale) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return undefined;
  }
  const isoDate = parseIsoDate(value);
  return isoDate !== null ? isoDate : parseDate(String(value).trim(), resolveDateLocale(locale));
}

const VALIDATION_MESSAGES = {
  en: {
    invalid: 'Enter a valid date, for example {example}.',
    beforeMin: 'The date must be on or after {date}.',
    afterMax: 'The date must be on or before {date}.',
    disabled: 'This date is not available.',
  },
  es: {
    invalid: 'Introduce una fecha válida, por ejemplo {example}.',
    beforeMin: 'La fecha debe ser igual o posterior al {date}.',
    afterMax: 'La fecha debe ser igual o anterior al {date}.',
    disabled: 'Esta fecha no está disponible.',
  },
  ca: {
    invalid: 'Introdueix una data vàlida, per exemple {example}.',
    beforeMin: 'La data ha de ser igual o posterior al {date}.',
    afterMax: 'La data ha de ser igual o anterior al {date}.',
    disabled: 'Aquesta data no està disponible.',
  },
  fr: {
    invalid: 'Saisissez une date valide, par exemple {example}.',
    beforeMin: 'La date doit être le {date} ou après.',
    afterMax: 'La date doit être le {date} ou avant.',
    disabled: 'Cette date n’est pas disponible.',
  },
  de: {
    invalid: 'Geben Sie ein gültiges Datum ein, z. B. {example}.',
    beforeMin: 'Das Datum muss am oder nach dem {date} liegen.',
    afterMax: 'Das Datum muss am oder vor dem {date} liegen.',
    disabled: 'Dieses Datum ist nicht verfügbar.',
  },
};

/**
 * Localized date input with a calendar in an overlay. It extends `dile-input-icon` (all its properties,
 * events and custom properties apply) and opens a `dile-calendar` from the icon button. The value is a
 * text date in the numeric format of the `locale` (`"YYYY-MM-DD"` values are also read). With
 * `valueFormat="iso"` the field looks the same but the value is always `"YYYY-MM-DD"`. It can limit
 * the dates (`minDate`, `maxDate`, `disableDates`) and validate the typed text (`validateDate`). With
 * `calendarOnly` nothing can be typed: the whole field is a button that opens the calendar.
 *
 * @fires element-changed - When the value changes (typed or selected in the calendar). Bubbles and is composed. `detail`: `{ name, value }`, the `name` of the field and the new `value`.
 * @fires dile-enter-pressed - When the user presses Enter in the input. Not dispatched with `calendarOnly`, where Enter opens the calendar. No `detail`.
 * @fires enter-pressed - Deprecated: same as `dile-enter-pressed`, dispatched too during 4.x. Removed in the next major version.
 * @fires dile-input-icon-clicked - When the icon button is clicked (inherited from `dile-input-icon`). Not dispatched with `calendarOnly`, which has no icon button. Bubbles and is composed. `detail`: `{ icon, value }`, the icon and the current text value.
 * @prop {string} icon - Icon of the button, in the dile-iconlib `"family.name"` format. Defaults to `"lucide.calendar"`.
 * @cssprop [--dile-datepicker-font-size=0.9rem] - Font size of the calendar.
 * @cssprop --dile-datepicker-width - Width of the calendar overlay. Defaults to `280px` to `350px` depending on the window width.
 * @cssprop --dile-calendar-panel-background-color - Background of the panel with the calendar. Defaults to `--dile-menu-overlay-background-color`, then `#fff`.
 * @cssprop --dile-calendar-panel-text-color - Text color of the panel: names of the weekdays and texts without a color of their own. Defaults to `--dile-menu-overlay-color`, then `#303030`.
 * @cssprop --dile-datepicker-trigger-color - Color of the calendar icon. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-datepicker-trigger-size=20px] - Size of the calendar icon.
 * @cssprop [--dile-datepicker-trigger-background-color=transparent] - Background of the icon button.
 * @cssprop --dile-datepicker-trigger-hover-background-color - Background of the icon button on hover. Defaults to `rgba(0, 0, 0, 0.05)`.
 * @cssprop [--dile-datepicker-trigger-disabled-color=#ccc] - Color of the icon when the field is disabled.
 * @cssprop --dile-datepicker-clear-color - Color of the clear button shown with `calendarOnly`. Defaults to `--dile-link-color`, then `#2563eb`.
 * @cssprop [--dile-datepicker-clear-font-size=0.85rem] - Font size of that clear button.
 */
export class DileDatepicker extends DileCloseOnEscPressed(DilePickerTrigger(DileInputIcon)) {
  static get styles() {
    return [
      super.styles,
      css`
        :host {
          /* The outer values, read here because dile-menu-overlay gets the same properties below */
          --_outer-panel-background-color: var(--dile-menu-overlay-background-color);
          --_outer-panel-text-color: var(--dile-menu-overlay-color);
        }
        dile-calendar {
          font-size: var(--dile-datepicker-font-size, 0.9rem); 
        }
        dile-menu-overlay {
          display: flex;
          align-items: center;
          --dile-menu-overlay-background-color: var(--dile-calendar-panel-background-color, var(--_outer-panel-background-color));
          --dile-menu-overlay-color: var(--dile-calendar-panel-text-color, var(--_outer-panel-text-color));
          --dile-menu-overlay-width: var(--dile-datepicker-width, 280px);
          --dile-menu-overlay-max-width: var(--dile-datepicker-width, 280px);
        }
        .trigger-container {
          display: flex;
          align-items: center;
        }
        .input-icon-btn {
          --dile-input-icon-color: var(--dile-datepicker-trigger-color, var(--dile-on-background-color, #303030));
          --dile-input-icon-size: var(--dile-datepicker-trigger-size, 20px);
          --dile-input-icon-background-color: var(--dile-datepicker-trigger-background-color, transparent);
          --dile-input-icon-hover-background-color: var(--dile-datepicker-trigger-hover-background-color, rgba(0, 0, 0, 0.05));
        }
        .input-icon-btn:disabled {
          --dile-input-icon-color: var(--dile-datepicker-trigger-disabled-color, #ccc);
        }
        .trigger {
          --_trigger-icon-color: var(--dile-datepicker-trigger-color, var(--dile-on-background-color, #303030));
          --_trigger-icon-disabled-color: var(--dile-datepicker-trigger-disabled-color, #ccc);
          --_trigger-icon-size: var(--dile-datepicker-trigger-size, 20px);
        }
        .footer {
          --_clear-color: var(--dile-datepicker-clear-color, var(--dile-link-color, #2563eb));
          --_footer-font-size: var(--dile-datepicker-clear-font-size, 0.85rem);
        }
        @media(min-width: 350px) {
          dile-menu-overlay {
            --dile-menu-overlay-width: var(--dile-datepicker-width, 300px);
            --dile-menu-overlay-max-width: var(--dile-datepicker-width, 300px);
          } 
        }
        @media(min-width: 450px) {
          dile-menu-overlay {
            --dile-menu-overlay-width: var(--dile-datepicker-width, 320px);
            --dile-menu-overlay-max-width: var(--dile-datepicker-width, 320px);
          } 
        }
        @media(min-width: 500px) {
          dile-menu-overlay {
            --dile-menu-overlay-width: var(--dile-datepicker-width, 350px);
            --dile-menu-overlay-max-width: var(--dile-datepicker-width, 350px);
          } 
        }
      `
    ];
  }
  
  static get properties() {
    return {
      ...super.properties,
      /** First day of the week in the calendar: `0` is Sunday, `1` is Monday... */
      firstDayOfWeek: { type: Number },
      /** Notation of the weekday names in the calendar: `"long"`, `"short"` or `"narrow"`. */
      weekdayHeaderNotation: { type: String },
      /** Language of this datepicker (e.g. `"es-ES"`), used by the calendar and to write and read the text value. When empty, the language of the page (see `resolvedLocale`). */
      locale: { type: String },
      /**
       * Format of `value`: `"locale"` (the text shown in the field, e.g. `"25/12/2026"`) or `"iso"`
       * (`"2026-12-25"`, while the field still shows the date in the format of the locale). With
       * `"iso"`, a text that is not a valid date stays in `value` as it was typed.
       */
      valueFormat: { type: String },
      /**
       * The date can't be typed, only chosen in the calendar. The field is a button that looks like an
       * input, with the icon inside, and a click anywhere on it opens the calendar, which has a button to
       * clear the date when the field is not `required`. With `readonly` the calendar doesn't open.
       * `tooltip`, `iconLabel` and `onIconClick` have no effect.
       */
      calendarOnly: { type: Boolean },
      /** Overrides the texts of the field with `calendarOnly`: `placeholder`, `dialogLabel` and `clear`. */
      messages: { type: Object },
      /** Horizontal position of the overlay (see `dile-menu-overlay`). When it is not set, `"under_right"`, or `"under_left"` with `calendarOnly`. */
      horizontalAlign: { type: String },
      /** Vertical position of the overlay (see `dile-menu-overlay`). When it is not set, `"center"`, or `"bottom"` with `calendarOnly`. */
      verticalAlign: { type: String },
      /** Offset in pixels of the overlay from its top position (see `dile-menu-overlay`). */
      moveTop: { type: Number },
      /** Offset in pixels of the overlay from its left position (see `dile-menu-overlay`). */
      moveLeft: { type: Number },
      /** `true` while the calendar overlay is open. Updated by the component. */
      opened: { type: Boolean },
      /** First year of the year column of the calendar. Defaults to the current year - 100. It doesn't limit the selectable dates (use `minDate`). */
      minYear: { type: Number },
      /** Last year of the year column of the calendar. Defaults to the current year + 100. It doesn't limit the selectable dates (use `maxDate`). */
      maxYear: { type: Number },
      /** First selectable date: a `Date` or a `"YYYY-MM-DD"` string (read as a local date). No limit by default. */
      minDate: {},
      /** Last selectable date: a `Date` or a `"YYYY-MM-DD"` string. No limit by default. */
      maxDate: {},
      /** Function `(date) => boolean` that returns `true` for the days that can't be selected. Only settable from JavaScript. */
      disableDates: { attribute: false },
      /** Validates the typed date on blur: shows an error message for invalid dates and rewrites valid ones in the format of the locale. */
      validateDate: { type: Boolean },
      /** Texts that replace the validation messages, by reason: `invalid`, `beforeMin`, `afterMax`, `disabled`. `{date}` is replaced by the limit date and `{example}` by an example date. */
      validationMessages: { type: Object },
      /** Texts of the calendar for assistive technologies, passed to `dile-calendar` as its `messages`. */
      calendarMessages: { type: Object },
    };
  }

  constructor() {
    super();
    this.icon = 'lucide.calendar';
    this.firstDayOfWeek = 0;
    this.weekdayHeaderNotation = 'short';
    this.valueFormat = 'locale';
    this.validateDate = false;
    this.validationMessages = {};
    this.calendarMessages = {};
    this.calendarOnly = false;
    this.messages = {};
    this.moveTop = 0;
    this.moveLeft = 0;
    this.opened = false;
  }

  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    if (changedProperties.has('minDate')) {
      this._calendarMinDate = toCalendarDate(this.minDate);
    }
    if (changedProperties.has('maxDate')) {
      this._calendarMaxDate = toCalendarDate(this.maxDate);
    }
    if (this.usesIsoValue && (changedProperties.has('value') || changedProperties.has('valueFormat'))) {
      this.value = this._textToValue(this.value);
    }
  }

  /** @private */
  get _usesTrigger() {
    return this.calendarOnly;
  }

  /**
   * Whether `value` is a `"YYYY-MM-DD"` date instead of the text shown in the field.
   * @protected
   */
  get usesIsoValue() {
    return this.valueFormat === 'iso';
  }

  /**
   * Value of a text: its ISO date with `valueFormat="iso"`, or the same text when it isn't a valid date.
   * @private
   */
  _textToValue(text) {
    const date = this.usesIsoValue ? valueToDate(text, this.resolvedLocale) : undefined;
    return date ? toIsoDate(date) : text;
  }

  /**
   * With `valueFormat="iso"` keeps the text being typed in the field and writes its date in the value.
   * @protected
   */
  _input(e) {
    super._input(e);
    if (this.usesIsoValue) {
      const text = e.target.value;
      this.value = this._textToValue(text);
      this._typed = { text, value: this.value };
      this.requestUpdate();
    }
  }

  /**
   * Text shown in the field for a value: with `valueFormat="iso"`, the text being typed or the date in
   * the format of the locale.
   * @protected
   */
  computeValue(value) {
    if (this.usesIsoValue) {
      if (this._typed && this._typed.value === value) {
        return this._typed.text;
      }
      const date = valueToDate(value, this.resolvedLocale);
      if (date) {
        return formatDate(date, this.resolvedLocale);
      }
    }
    return super.computeValue(value);
  }

  /**
   * Called by the browser when the owner form is reset.
   * @protected
   */
  formResetCallback() {
    this._forgetTypedText();
    super.formResetCallback();
  }

  /**
   * Shows the date of the value instead of the text that was typed.
   * @private
   */
  _forgetTypedText() {
    if (this._typed) {
      this._typed = undefined;
      this.requestUpdate();
    }
  }

  /**
   * Renders the icon button inside the `dile-menu-overlay` that contains the calendar.
   * @protected
   */
  renderIconButton() {
    const button = super.renderIconButton();
    return this.isDisabled ? button : this._overlayTemplate(button);
  }

  /**
   * Template of the overlay with the calendar, opened by the given trigger.
   * @private
   */
  _overlayTemplate(trigger) {
    const { calendarOnly } = this;
    return html`
      <dile-menu-overlay 
        class="${calendarOnly ? 'trigger-only' : ''}"
        moveTop="${this.moveTop}" 
        moveLeft="${this.moveLeft}" 
        verticalAlign="${this.verticalAlign || (calendarOnly ? 'bottom' : 'center')}" 
        horizontalAlign="${this.horizontalAlign || (calendarOnly ? 'under_left' : 'under_right')}" 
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
          class="calendar"
          id="${PANEL_ID}"
          role="${ifDefined(this._panelRole)}"
          aria-label="${ifDefined(this._panelLabel)}"
        >
          ${this.contentTemplate}
          ${this._clearTemplate}
        </div>
      </dile-menu-overlay>
    `;
  }

  /**
   * Built-in texts of the field with `calendarOnly`, by language.
   * @protected
   */
  get defaultMessages() {
    return DATEPICKER_MESSAGES;
  }

  /** Texts of the field with `calendarOnly` in its language, with the `messages` property over the built-in ones. */
  get pickerMessages() {
    const { defaultMessages } = this;
    return { ...defaultMessages.en, ...defaultMessages[resolveLanguageCode(this, this.locale)], ...this.messages };
  }

  /** @private */
  get _triggerTexts() {
    return this.pickerMessages;
  }

  /** Locale in use: `locale` or, when it is empty, the language of the page (closest `lang` attribute or `DileForm` with a `language`, `setDefaultLanguage()` of `@dile/ui`, `lang` of the document), or `en-GB`. It sets the calendar and the format of the dates. */
  get resolvedLocale() {
    return resolveDateLocale(this.locale, this);
  }

  /** The inner `dile-calendar` element. */
  get calendar() {
    return this.shadowRoot.querySelector('dile-calendar');
  }

  /**
   * Handles the opening of the overlay.
   * @private
   */
  overlayOpenedHandler() {
    this.opened = true;
    this._focusBeforeOpen = deepActiveElement();
    this.syncCalendarWithValue();
  }

  /**
   * Moves the focus to the calendar when the overlay is ready.
   * @private
   */
  async overlayReadyHandler() {
    const calendar = this.calendar;
    if (!calendar) {
      return;
    }
    await calendar.updateComplete;
    calendar.focusCentralDate();
  }

  /**
   * Handles the closing of the overlay and restores the focus.
   * @private
   */
  overlayClosedHandler() {
    this.opened = false;
    this.calendar?.closeMonthYearPicker();
    if (this.shadowRoot.activeElement?.closest('.calendar')) {
      const previous = this._focusBeforeOpen;
      const target = previous?.isConnected && previous !== document.body && !this.calendar?.contains(previous) && !this.calendar?.shadowRoot.contains(previous)
        ? previous
        : this.shadowRoot.querySelector('.trigger, .input-icon-btn');
      target?.focus();
    }
  }

  /**
   * Marks the date of the current value in the calendar and shows its month.
   * Without a valid value, the calendar shows today (or the nearest enabled date).
   */
  syncCalendarWithValue() {
    const calendar = this.calendar;
    if (!calendar) {
      return;
    }
    const date = valueToDate(this.value, this.resolvedLocale);
    calendar.selectedDate = date;
    calendar.goToDate(date);
  }

  /**
   * Writes the date selected in the calendar and closes the overlay.
   * @private
   */
  showDate(e) {
    this._forgetTypedText();
    this.value = this._textToValue(this.dateToValue(e.detail.selectedDate));
    this._applyUserDate();
  }

  /**
   * Removes the date from the clear button of the calendar.
   * @private
   */
  _clearFromPicker() {
    this._forgetTypedText();
    this.value = '';
    this._applyUserDate();
  }

  /**
   * Validates the date that the user chose or removed in the calendar, and closes it.
   * @private
   */
  _applyUserDate() {
    if (this.validateDate) {
      this.validate();
    }
    // Without an input, this is the change that hides the error
    if (this.calendarOnly && this.hideErrorOnInput && this.errored && this.getDateValidation().valid) {
      this.clearError();
    }
    this.close();
  }

  /** @private */
  _openPicker() {
    this.openDatepicker();
  }

  /**
   * Text shown in the input for a date selected in the calendar.
   * @param {Date} date
   * @returns {string}
   */
  dateToValue(date) {
    return formatDate(date, this.resolvedLocale);
  }

  /**
   * Validates and normalizes the typed date on blur when `validateDate` is set.
   * @protected
   */
  doBlur(e) {
    super.doBlur?.(e);
    this._forgetTypedText();
    if (!this.validateDate) {
      return;
    }
    if (this.validate()) {
      const { date } = this.getDateValidation();
      const normalized = date ? this._textToValue(this.dateToValue(date)) : undefined;
      if (normalized && normalized !== this.value) {
        this.value = normalized;
      }
    }
  }

  /**
   * Checks the current value without changing the component state.
   * An empty value is valid (use your form validation to make it required).
   * @param {string} [value]
   * @returns {{valid: boolean, reason?: 'invalid'|'beforeMin'|'afterMax'|'disabled', date?: Date}}
   */
  getDateValidation(value = this.value) {
    if (value === undefined || value === null || String(value).trim() === '') {
      return { valid: true };
    }
    const date = valueToDate(value, this.resolvedLocale);
    if (!date) {
      return { valid: false, reason: 'invalid' };
    }
    const minDate = toCalendarDate(this.minDate);
    const maxDate = toCalendarDate(this.maxDate);
    if (minDate && dayKey(date) < dayKey(minDate)) {
      return { valid: false, reason: 'beforeMin', date };
    }
    if (maxDate && dayKey(date) > dayKey(maxDate)) {
      return { valid: false, reason: 'afterMax', date };
    }
    if (typeof this.disableDates === 'function' && this.disableDates(date)) {
      return { valid: false, reason: 'disabled', date };
    }
    return { valid: true, date };
  }

  /**
   * Error of the current value, without changing the component state (used by DileForm).
   * Works regardless of validateDate. An empty value is valid.
   * @param {{ messages?: Object<string, string> }} [options] - messages of the form by reason
   *   (`invalid`, `beforeMin`...), used before the defaults. `validationMessages` still wins.
   * @returns {string} the error message, or '' when the value is valid
   */
  getValidationError({ messages } = {}) {
    const result = this.getDateValidation();
    return result.valid ? '' : this.getValidationMessage(result.reason, messages);
  }

  /**
   * Validates the current value, showing or removing the error message.
   * @returns {boolean} true when the value is valid
   */
  validate() {
    const result = this.getDateValidation();
    if (result.valid) {
      if (this._dateErrorShown) {
        this.errored = Boolean(this._stateBeforeDateError.errored);
        this.message = this._stateBeforeDateError.message ?? '';
        this._dateErrorShown = false;
      }
      this.updateValidity();
      return true;
    }
    if (!this._dateErrorShown) {
      this._stateBeforeDateError = { errored: this.errored, message: this.message };
      this._dateErrorShown = true;
    }
    this.errored = true;
    this.message = this.getValidationMessage(result.reason);
    this.updateValidity();
    return false;
  }

  /**
   * Validation message for a reason, in the language of the datepicker. `validationMessages` wins over
   * the form messages, and these over the built-in ones.
   * @param {'invalid'|'beforeMin'|'afterMax'|'disabled'} reason
   * @param {Object<string, string>} [formMessages] - messages of the form, by reason
   * @returns {string}
   */
  getValidationMessage(reason, formMessages) {
    const language = resolveLanguageCode(this, this.locale);
    const messages = { ...VALIDATION_MESSAGES.en, ...VALIDATION_MESSAGES[language], ...formMessages, ...this.validationMessages };
    const limit = reason === 'beforeMin' ? toCalendarDate(this.minDate) : toCalendarDate(this.maxDate);
    const example = new Date(new Date().getFullYear(), 11, 31);
    return String(messages[reason] || '')
      .replace('{date}', limit ? this.dateToValue(limit) : '')
      .replace('{example}', this.dateToValue(example));
  }
  
  /** Closes the calendar overlay. Also used when the Esc key is pressed. */
  close() {
    const menu = this.shadowRoot.getElementById('menu');
    if (menu) {
      menu.close();
    }
  }
  
  /** Opens the calendar overlay. */
  openDatepicker() {
    const menu = this.shadowRoot.getElementById('menu');
    if (menu) {
      menu.open();
    }
  }
  
  /** Closes the calendar overlay. */
  closeDatepicker() {
    this.close();
  }

  /**
   * Template of the overlay content: the calendar.
   * @protected
   */
  get contentTemplate() {
    return html`
      <dile-calendar 
        class="demo-calendar"
        .firstDayOfWeek="${this.firstDayOfWeek}"
        .weekdayHeaderNotation="${this.weekdayHeaderNotation}"
        .locale="${this.resolvedLocale}"
        .minYear="${this.minYear}"
        .maxYear="${this.maxYear}"
        .minDate="${this._calendarMinDate}"
        .maxDate="${this._calendarMaxDate}"
        .disableDates="${this.disableDates}"
        .messages="${this.calendarMessages}"
        @dile-calendar-date-selected=${this.showDate} 
      ></dile-calendar>
    `;
  }
}
