import { LitElement, html, css, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { DileNativeValidity, DileEmitChange, DileFieldMessage, FIELD_MESSAGE_ID } from '@dile/ui/mixins/form/index.js';
import { labelStyles, messageStyles } from '@dile/ui/components/input/index.js';
import { resolveLanguageCode } from '@dile/ui/lib/language/language.js';
import '@dile/iconlib/dile-iconlib.js';
import '@dile/iconlib/lucide-icons/calendar.js';
import '@dile/ui/components/menu-overlay/menu-overlay.js';

import {
  addDays,
  addMonths,
  createDate,
  dayKey,
  endOfWeek,
  formatDate,
  isValidDate,
  normalizeDate,
  orderDates,
  parseIsoDate,
  resolveDateLocale,
  startOfWeek,
  toCalendarDate,
  toIsoDate,
} from './date-utils.js';
import { DATE_RANGE_MESSAGES, DATE_RANGE_VALIDATION_MESSAGES } from './date-range-messages.js';

/** Separator of the two ISO dates in the value (ISO 8601 interval notation) */
const VALUE_SEPARATOR = '/';

function deepActiveElement() {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

/**
 * Reads the value of the range picker: two "YYYY-MM-DD" dates separated by a slash
 * ("2026-01-01/2026-01-31", ISO 8601 interval). The dates are returned in order.
 * @param {string} value
 * @returns {{start: Date, end: Date}|null|undefined} the range, null for an empty value,
 *   or undefined when the value is not a valid range
 */
export function parseDateRange(value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return null;
  }
  const parts = String(value).split(VALUE_SEPARATOR);
  if (parts.length !== 2) {
    return undefined;
  }
  const start = parseIsoDate(parts[0]);
  const end = parseIsoDate(parts[1]);
  if (!start || !end) {
    return undefined;
  }
  const [from, to] = orderDates(start, end);
  return { start: from, end: to };
}

/**
 * Writes a range as the value of the range picker ("YYYY-MM-DD/YYYY-MM-DD"), with the dates in order.
 * @param {Date|string} start - Date or "YYYY-MM-DD"
 * @param {Date|string} end - Date or "YYYY-MM-DD"
 * @returns {string} the value, or '' when a date is not valid
 */
export function formatDateRange(start, end) {
  const from = toCalendarDate(start);
  const to = toCalendarDate(end);
  if (!isValidDate(from) || !isValidDate(to)) {
    return '';
  }
  const [first, last] = orderDates(normalizeDate(from), normalizeDate(to));
  return `${toIsoDate(first)}${VALUE_SEPARATOR}${toIsoDate(last)}`;
}

/**
 * Built-in quick ranges. Each one receives today and the first day of the week
 * and returns the [start, end] dates of the range.
 */
export const QUICK_RANGES = {
  today: (today) => [today, today],
  yesterday: (today) => [addDays(today, -1), addDays(today, -1)],
  last7Days: (today) => [addDays(today, -6), today],
  last30Days: (today) => [addDays(today, -29), today],
  thisWeek: (today, firstDayOfWeek) => [startOfWeek(today, firstDayOfWeek), endOfWeek(today, firstDayOfWeek)],
  lastWeek: (today, firstDayOfWeek) => {
    const lastWeekDay = addDays(today, -7);
    return [startOfWeek(lastWeekDay, firstDayOfWeek), endOfWeek(lastWeekDay, firstDayOfWeek)];
  },
  thisMonth: (today) => [createDate(today.getFullYear(), today.getMonth(), 1), createDate(today.getFullYear(), today.getMonth() + 1, 0)],
  lastMonth: (today) => {
    const lastMonthDay = addMonths(createDate(today.getFullYear(), today.getMonth(), 1), -1);
    return [lastMonthDay, createDate(lastMonthDay.getFullYear(), lastMonthDay.getMonth() + 1, 0)];
  },
  thisYear: (today) => [createDate(today.getFullYear(), 0, 1), createDate(today.getFullYear(), 11, 31)],
  lastYear: (today) => [createDate(today.getFullYear() - 1, 0, 1), createDate(today.getFullYear() - 1, 11, 31)],
};

/** Reads the quick-ranges attribute: a comma-separated list of built-in quick range names */
const quickRangesConverter = {
  fromAttribute(value) {
    if (!value) {
      return [];
    }
    return value.split(',').map(name => name.trim()).filter(Boolean);
  },
};

/**
 * Form field to select a range of dates (a start and an end) in a popup calendar,
 * with optional quick ranges ("Today", "Last 7 days"...).
 *
 * The value is a string with two ISO dates separated by a slash: "2026-01-01/2026-01-31",
 * or '' when there is no range.
 *
 * It is form-associated (works in native forms, `fieldset` disabling and form reset) and supports
 * DileForm validation through `isEmpty()` and `getValidationError()`.
 *
 * @fires element-changed - When the value changes, from the user or from code. Bubbles and is composed. `detail`: `{ name, value }`, the `name` of the field and the new `value` (`"YYYY-MM-DD/YYYY-MM-DD"` or `''`).
 * @fires dile-date-range-changed - When the user selects a range (in the calendar or with a quick range) or removes it; changes made from code don't dispatch it. Bubbles and is composed. `detail`: `{ name, value, start, end }`: the `name` of the field, the new `value`, and `start` and `end` as `"YYYY-MM-DD"` strings (`''` when the range was removed).
 * @cssprop --dile-date-range-picker-width - Width of the popup. Defaults to `min(350px, calc(100vw - 25px))`.
 * @cssprop --dile-date-range-picker-multiple-months-width - Width of the popup with several months. Defaults to `min(680px, calc(100vw - 25px))`.
 * @cssprop [--dile-date-range-picker-font-size=0.9rem] - Font size of the calendar.
 * @cssprop [--dile-date-range-picker-panel-padding=0.5rem 0.25rem] - Padding of the popup.
 * @cssprop --dile-date-range-picker-trigger-color - Color of the calendar icon. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-date-range-picker-trigger-size=20px] - Size of the calendar icon.
 * @cssprop [--dile-date-range-picker-trigger-disabled-color=#ccc] - Color of the calendar icon when the field is disabled.
 * @cssprop [--dile-date-range-picker-quick-range-font-size=0.8rem] - Font size of the quick range buttons.
 * @cssprop [--dile-date-range-picker-quick-range-border-radius=1rem] - Border radius of the quick range buttons.
 * @cssprop --dile-date-range-picker-quick-range-border-color - Border color of the quick range buttons. Defaults to `rgba(90, 90, 90, 0.35)`.
 * @cssprop [--dile-date-range-picker-quick-range-background-color=transparent] - Background of the quick range buttons.
 * @cssprop [--dile-date-range-picker-quick-range-text-color=inherit] - Text color of the quick range buttons.
 * @cssprop --dile-date-range-picker-quick-range-hover-background-color - Background of a hovered quick range. Defaults to `rgba(90, 90, 90, 0.08)`.
 * @cssprop --dile-date-range-picker-quick-range-selected-background-color - Background and border of the quick range of the current value. Defaults to `--dile-calendar-range-edge-background-color`, then `--dile-primary-color`, then `#2563eb`.
 * @cssprop --dile-date-range-picker-quick-range-selected-text-color - Text color of the quick range of the current value. Defaults to `--dile-calendar-range-edge-text-color`, then `--dile-on-primary-color`, then `#fff`.
 * @cssprop [--dile-date-range-picker-summary-font-size=0.85rem] - Font size of the range summary and the clear button.
 * @cssprop --dile-date-range-picker-clear-color - Color of the clear button. Defaults to `--dile-link-color`, then `#2563eb`.
 * @cssprop [--dile-input-width=100%] - Width of the field.
 * @cssprop [--dile-input-padding=5px] - Padding of the field.
 * @cssprop [--dile-input-line-height=1.5em] - Line height of the field.
 * @cssprop [--dile-input-font-size=1em] - Font size of the field.
 * @cssprop [--dile-input-border-radius=5px] - Border radius of the field.
 * @cssprop [--dile-input-border-width=1px] - Border width of the field.
 * @cssprop [--dile-input-border-color=#888] - Border color of the field.
 * @cssprop [--dile-input-background-color=#fff] - Background of the field.
 * @cssprop [--dile-input-color=#303030] - Text color of the field.
 * @cssprop [--dile-input-placeholder-color=#ccc] - Color of the placeholder.
 * @cssprop [--dile-input-focus-ring-width=3px] - Width of the focus ring of the field.
 * @cssprop --dile-input-focus-ring-color - Color of the focus ring of the field. Defaults to `rgba(102, 170, 255, 0.5)`.
 * @cssprop --dile-input-focus-border-color - Border color of the focused field and outline of the focused buttons of the popup. Defaults to `--dile-link-color`, then `#6af`.
 * @cssprop [--dile-input-disabled-border-color=#eee] - Border color of the disabled field.
 * @cssprop [--dile-input-error-border-color=#c00] - Border color of the errored field.
 * @cssprop --dile-input-error-background-color - Background of the errored field. Defaults to `--dile-input-background-color`, then `#fff`.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space between the label and the field.
 * @cssprop --dile-required-indicator - Content of the required indicator of the label. Defaults to `"*"`.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 * @cssprop [--dile-required-indicator-margin=0.2em] - Space before the required indicator.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when the field is errored.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-padding-top=4px] - Space above the message.
 */
export class DileDateRangePicker extends DileFieldMessage(DileNativeValidity(DileEmitChange(LitElement))) {

  static get properties() {
    return {
      /** Visible label of the field */
      label: { type: String },
      /** Accessible name of the field, applied only when there is no visible label */
      accessibleLabel: { type: String },
      /** Name of the field */
      name: { type: String, reflect: true },
      /** The range: "YYYY-MM-DD/YYYY-MM-DD", or '' */
      value: { type: String },
      /** Text shown when there is no range. Defaults to the localized "Select a date range" */
      placeholder: { type: String },
      /** Disables the field */
      disabled: { type: Boolean, reflect: true },
      /** Marks the field as required */
      required: { type: Boolean, reflect: true },
      /** Hides the error message when the user changes the value */
      hideErrorOnInput: { type: Boolean },
      /** Language of the field (calendar, written dates and texts). Defaults to the lang of the page */
      locale: { type: String },
      /** First day of the week: 0 (Sunday) to 6 (Saturday) */
      firstDayOfWeek: { type: Number },
      /** Notation of the weekday names in the calendar: "long", "short" or "narrow" */
      weekdayHeaderNotation: { type: String },
      /** First year of the year column of the calendar. Defaults to the current year - 100 */
      minYear: { type: Number },
      /** Last year of the year column of the calendar. Defaults to the current year + 100 */
      maxYear: { type: Number },
      /** First selectable date: a Date object or a "YYYY-MM-DD" string. No limit by default */
      minDate: {},
      /** Last selectable date: a Date object or a "YYYY-MM-DD" string. No limit by default */
      maxDate: {},
      /** Function (date) => boolean that returns true for the days that can't be the start or the end */
      disableDates: { attribute: false },
      /** Months shown side by side in the calendar (1 or 2 usually). Falls back to 1 on narrow screens */
      visibleMonths: { type: Number },
      /** Minimum width of the viewport, in pixels, to show several months. Below it, one month is shown */
      multipleMonthsMinWidth: { type: Number },
      /** Quick ranges: names of the built-in ones and / or objects { label, start, end } or { label, range(today) } */
      quickRanges: { converter: quickRangesConverter, attribute: 'quick-ranges' },
      /** Overrides the texts of the picker (placeholder, quick range labels, clear...) */
      messages: { type: Object },
      /** Overrides the validation texts (invalid, beforeMin, afterMax, disabled) */
      validationMessages: { type: Object },
      /** Overrides the texts of the calendar (see dile-calendar) */
      calendarMessages: { type: Object },
      /** Horizontal position of the popup (see dile-menu-overlay), e.g. "under_left" */
      horizontalAlign: { type: String },
      /** Vertical position of the popup (see dile-menu-overlay), e.g. "bottom" */
      verticalAlign: { type: String },
      /** Vertical offset of the popup, in pixels */
      moveTop: { type: Number },
      /** Horizontal offset of the popup, in pixels */
      moveLeft: { type: Number },
      /** True while the calendar is shown. Set by the component and reflected as an attribute */
      opened: { type: Boolean, reflect: true },
      /** Disabled state inherited from an ancestor fieldset or form */
      _formDisabled: { state: true },
      /** Start picked in the calendar while the user chooses the end */
      _pendingStart: { state: true },
      /** True when the viewport is at least multipleMonthsMinWidth wide */
      _wideViewport: { state: true },
    };
  }

  static get formAssociated() {
    return true;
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
        :host([hidden]) {
          display: none;
        }
        dile-menu-overlay {
          display: block;
          --dile-menu-overlay-width: var(--dile-date-range-picker-width, min(350px, calc(100vw - 25px)));
          --dile-menu-overlay-max-width: var(--dile-date-range-picker-width, min(350px, calc(100vw - 25px)));
        }
        dile-menu-overlay.multiple-months {
          --dile-menu-overlay-width: var(--dile-date-range-picker-multiple-months-width, min(680px, calc(100vw - 25px)));
          --dile-menu-overlay-max-width: var(--dile-date-range-picker-multiple-months-width, min(680px, calc(100vw - 25px)));
        }
        .trigger-container {
          display: block;
          width: 100%;
        }
        .trigger {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          width: var(--dile-input-width, 100%);
          padding: var(--dile-input-padding, 5px);
          line-height: var(--dile-input-line-height, 1.5em);
          font-size: var(--dile-input-font-size, 1em);
          font-family: inherit;
          border-radius: var(--dile-input-border-radius, 5px);
          border: var(--dile-input-border-width, 1px) solid var(--dile-input-border-color, #888);
          background-color: var(--dile-input-background-color, #fff);
          color: var(--dile-input-color, #303030);
          cursor: pointer;
          text-align: left;
        }
        .trigger:focus-visible {
          outline: var(--dile-input-focus-ring-width, 3px) solid var(--dile-input-focus-ring-color, rgba(102, 170, 255, 0.5));
          outline-offset: calc(-1 * var(--dile-input-focus-ring-width, 3px));
          border-color: var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
        }
        .trigger:disabled {
          background-color: #f5f5f5;
          border-color: var(--dile-input-disabled-border-color, #eee);
          cursor: not-allowed;
        }
        .trigger.errored {
          border-color: var(--dile-input-error-border-color, #c00);
          background-color: var(--dile-input-error-background-color, var(--dile-input-background-color, #fff));
        }
        .trigger-text {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .trigger-text.placeholder {
          color: var(--dile-input-placeholder-color, #ccc);
        }
        .trigger dile-iconlib {
          flex: none;
          --dile-icon-color: var(--dile-date-range-picker-trigger-color, var(--dile-on-background-color, #303030));
          --dile-icon-size: var(--dile-date-range-picker-trigger-size, 20px);
        }
        .trigger:disabled dile-iconlib {
          --dile-icon-color: var(--dile-date-range-picker-trigger-disabled-color, #ccc);
        }
        .panel {
          padding: var(--dile-date-range-picker-panel-padding, 0.5rem 0.25rem);
        }
        dile-calendar {
          font-size: var(--dile-date-range-picker-font-size, 0.9rem);
        }
        .quick-ranges {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
          margin: 0 0.25rem 0.5rem;
        }
        .quick-range {
          font: inherit;
          font-size: var(--dile-date-range-picker-quick-range-font-size, 0.8rem);
          padding: 0.25rem 0.6rem;
          border-radius: var(--dile-date-range-picker-quick-range-border-radius, 1rem);
          border: 1px solid var(--dile-date-range-picker-quick-range-border-color, rgba(90, 90, 90, 0.35));
          background-color: var(--dile-date-range-picker-quick-range-background-color, transparent);
          color: var(--dile-date-range-picker-quick-range-text-color, inherit);
          cursor: pointer;
        }
        .quick-range:hover:not(:disabled) {
          background-color: var(--dile-date-range-picker-quick-range-hover-background-color, rgba(90, 90, 90, 0.08));
        }
        .quick-range[aria-pressed="true"] {
          background-color: var(--dile-date-range-picker-quick-range-selected-background-color, var(--dile-calendar-range-edge-background-color, var(--dile-primary-color, #2563eb)));
          border-color: var(--dile-date-range-picker-quick-range-selected-background-color, var(--dile-calendar-range-edge-background-color, var(--dile-primary-color, #2563eb)));
          color: var(--dile-date-range-picker-quick-range-selected-text-color, var(--dile-calendar-range-edge-text-color, var(--dile-on-primary-color, #fff)));
        }
        .quick-range:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
        .quick-range:focus-visible,
        .clear-button:focus-visible {
          outline: 2px solid var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
          outline-offset: 2px;
        }
        .footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          margin: 0.5rem 0.25rem 0;
          font-size: var(--dile-date-range-picker-summary-font-size, 0.85rem);
        }
        .summary {
          min-height: 1.4em;
        }
        .clear-button {
          font: inherit;
          border: none;
          background: none;
          padding: 0.2rem 0.4rem;
          border-radius: 4px;
          color: var(--dile-date-range-picker-clear-color, var(--dile-link-color, #2563eb));
          cursor: pointer;
          text-decoration: underline;
        }
        .u-sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip-path: inset(100%);
          white-space: nowrap;
          border: 0;
          margin: 0;
          padding: 0;
        }
      `,
    ];
  }

  constructor() {
    super();
    this.label = '';
    this.accessibleLabel = '';
    this.name = '';
    this.value = '';
    this.placeholder = '';
    this.disabled = false;
    this.required = false;
    this.hideErrorOnInput = false;
    this.locale = '';
    this.firstDayOfWeek = 0;
    this.weekdayHeaderNotation = 'short';
    this.quickRanges = [];
    this.messages = {};
    this.validationMessages = {};
    this.calendarMessages = {};
    this.horizontalAlign = 'under_left';
    this.verticalAlign = 'bottom';
    this.moveTop = 0;
    this.moveLeft = 0;
    this.opened = false;
    this._formDisabled = false;
    this._pendingStart = null;
    this.visibleMonths = 1;
    this.multipleMonthsMinWidth = 640;
    this._wideViewport = false;
    this._onViewportChange = (e) => {
      this._wideViewport = e.matches;
    };
    /** `ElementInternals` of the form-associated element: form value and native validity. */
    this.internals = this.attachInternals();
  }

  connectedCallback() {
    super.connectedCallback();
    this._watchViewport();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._viewportQuery?.removeEventListener('change', this._onViewportChange);
    this._viewportQuery = null;
  }

  /** Follows the width of the viewport with a media query of multipleMonthsMinWidth */
  _watchViewport() {
    this._viewportQuery?.removeEventListener('change', this._onViewportChange);
    this._viewportQuery = null;
    if (!this.isConnected || typeof window.matchMedia !== 'function') {
      return;
    }
    const minWidth = Number(this.multipleMonthsMinWidth);
    this._viewportQuery = window.matchMedia(`(min-width: ${Number.isFinite(minWidth) ? minWidth : 640}px)`);
    this._viewportQuery.addEventListener('change', this._onViewportChange);
    this._wideViewport = this._viewportQuery.matches;
  }

  /**
   * Months the calendar actually shows: visibleMonths when the viewport is at least
   * multipleMonthsMinWidth wide, and 1 on narrower screens.
   */
  get effectiveVisibleMonths() {
    const count = Math.trunc(Number(this.visibleMonths));
    if (!Number.isFinite(count) || count <= 1) {
      return 1;
    }
    return this._wideViewport ? count : 1;
  }

  // ---------- Form association ----------

  /** Called by the browser when the owner form is reset: restores the value of the value attribute */
  formResetCallback() {
    super.formResetCallback?.();
    this.value = this.getAttribute('value') ?? '';
    this.clearError();
  }

  /** Called by the browser when an ancestor fieldset or form is disabled or enabled */
  formDisabledCallback(disabled) {
    this._formDisabled = disabled;
  }

  /** True when the field is disabled by its own property or by a disabled ancestor fieldset/form */
  get isDisabled() {
    return this.disabled || this._formDisabled;
  }

  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    if (changedProperties.has('value')) {
      // A range written with the end first is stored in order
      const range = parseDateRange(this.value);
      if (range) {
        const normalized = formatDateRange(range.start, range.end);
        if (normalized !== this.value) {
          this.value = normalized;
        }
      }
    }
    if (changedProperties.has('multipleMonthsMinWidth') && this.hasUpdated) {
      this._watchViewport();
    }
    if (changedProperties.has('minDate')) {
      this._calendarMinDate = toCalendarDate(this.minDate);
    }
    if (changedProperties.has('maxDate')) {
      this._calendarMaxDate = toCalendarDate(this.maxDate);
    }
  }

  updated(changedProperties) {
    super.updated?.(changedProperties);
    if (changedProperties.has('value')) {
      this.emitChange();
      this.internals.setFormValue(this.value ?? '');
      if (this.opened && !this._pendingStart) {
        this.syncCalendarWithValue();
      }
    }
  }

  // ---------- Value ----------

  /** The current range as Date objects, or null when the value is empty or invalid */
  get range() {
    return parseDateRange(this.value) || null;
  }

  /** Start of the range, "YYYY-MM-DD", or '' */
  get start() {
    const range = this.range;
    return range ? toIsoDate(range.start) : '';
  }

  /** End of the range, "YYYY-MM-DD", or '' */
  get end() {
    const range = this.range;
    return range ? toIsoDate(range.end) : '';
  }

  /**
   * Sets the range from two dates (Date objects or "YYYY-MM-DD" strings), in any order.
   * Invalid dates clear the value. Doesn't dispatch dile-date-range-changed (only user changes do).
   * @param {Date|string} start
   * @param {Date|string} end
   */
  setRange(start, end) {
    this.value = formatDateRange(start, end);
  }

  /** Removes the range */
  clear() {
    this.value = '';
  }

  /** True when there is no range (used by the required check of DileForm and the native validity) */
  isEmpty() {
    return this.value === undefined || this.value === null || String(this.value).trim() === '';
  }

  /** Locale in use: `locale` or, when it is empty, the language of the page (closest `lang` attribute or `DileForm` with a `language`, `setDefaultLanguage()` of `@dile/ui`, `lang` of the document), or `en-GB`. It sets the calendar and the format of the dates. */
  get resolvedLocale() {
    return resolveDateLocale(this.locale, this);
  }

  /** Text of the range written in the field, in the numeric format of the locale */
  get displayValue() {
    const range = this.range;
    if (!range) {
      return this.isEmpty() ? '' : String(this.value);
    }
    return this.formatRangeText(range.start, range.end);
  }

  /**
   * Text of a range in the numeric format of the locale ("01/01/2026 – 31/01/2026").
   * A range of a single day is written as one date.
   * @param {Date} start
   * @param {Date} end
   * @returns {string}
   */
  formatRangeText(start, end) {
    const locale = this.resolvedLocale;
    if (dayKey(start) === dayKey(end)) {
      return formatDate(start, locale);
    }
    return `${formatDate(start, locale)} – ${formatDate(end, locale)}`;
  }

  // ---------- Texts ----------

  /** Texts of the picker in its language, with the `messages` property over the built-in ones */
  get pickerMessages() {
    const language = resolveLanguageCode(this, this.locale);
    return { ...DATE_RANGE_MESSAGES.en, ...DATE_RANGE_MESSAGES[language], ...this.messages };
  }

  // ---------- Validation ----------

  /**
   * Checks a value (the current one by default) without changing the component state.
   * An empty value is valid (use the required attribute to require a range).
   * The days between the start and the end may be disabled: only the start and the end must be enabled.
   * @param {string} [value]
   * @returns {{valid: boolean, reason?: 'invalid'|'beforeMin'|'afterMax'|'disabled', start?: Date, end?: Date}}
   */
  getRangeValidation(value = this.value) {
    const range = parseDateRange(value);
    if (range === null) {
      return { valid: true };
    }
    if (!range) {
      return { valid: false, reason: 'invalid' };
    }
    const { start, end } = range;
    const minDate = toCalendarDate(this.minDate);
    const maxDate = toCalendarDate(this.maxDate);
    if (minDate && dayKey(start) < dayKey(minDate)) {
      return { valid: false, reason: 'beforeMin', start, end };
    }
    if (maxDate && dayKey(end) > dayKey(maxDate)) {
      return { valid: false, reason: 'afterMax', start, end };
    }
    if (typeof this.disableDates === 'function' && (this.disableDates(start) || this.disableDates(end))) {
      return { valid: false, reason: 'disabled', start, end };
    }
    return { valid: true, start, end };
  }

  /**
   * Error of the current value, without changing the component state (used by DileForm).
   * It never sets `errored` or `message`: the form shows the error.
   * @param {{ messages?: Object<string, string> }} [options] - messages of the form by reason, used
   *   before the defaults. `validationMessages` still wins.
   * @returns {string} the error message, or '' when the value is valid
   */
  getValidationError({ messages } = {}) {
    const result = this.getRangeValidation();
    return result.valid ? '' : this.getValidationMessage(result.reason, messages);
  }

  /**
   * Validation message for a reason, in the language of the field. `validationMessages` wins over
   * the form messages, and these over the built-in ones.
   * @param {'invalid'|'beforeMin'|'afterMax'|'disabled'} reason
   * @param {Object<string, string>} [formMessages] - messages of the form, by reason
   * @returns {string}
   */
  getValidationMessage(reason, formMessages) {
    const language = resolveLanguageCode(this, this.locale);
    const messages = {
      ...DATE_RANGE_VALIDATION_MESSAGES.en,
      ...DATE_RANGE_VALIDATION_MESSAGES[language],
      ...formMessages,
      ...this.validationMessages,
    };
    const limit = reason === 'beforeMin' ? toCalendarDate(this.minDate) : toCalendarDate(this.maxDate);
    return String(messages[reason] || '')
      .replace('{date}', limit ? formatDate(limit, this.resolvedLocale) : '');
  }

  // ---------- Quick ranges ----------

  /**
   * Quick ranges ready to render: { key, label, start, end, enabled }.
   * The dates are moved inside minDate / maxDate ("This year" with maxDate today ends today).
   * A quick range whose start or end is disabled, or that is out of the limits, is not enabled.
   */
  get resolvedQuickRanges() {
    const list = Array.isArray(this.quickRanges) ? this.quickRanges : [];
    const messages = this.pickerMessages;
    const today = normalizeDate(new Date());
    const minDate = toCalendarDate(this.minDate);
    const maxDate = toCalendarDate(this.maxDate);
    return list.map((item, index) => {
      let label;
      let dates;
      if (typeof item === 'string') {
        const builder = QUICK_RANGES[item];
        if (!builder) {
          console.warn(`[dile-date-range-picker] Unknown quick range "${item}"`);
          return null;
        }
        label = messages[item] || item;
        dates = builder(today, this.firstDayOfWeek);
      } else if (item && typeof item === 'object') {
        label = item.label ?? '';
        if (typeof item.range === 'function') {
          const result = item.range(today, this) || {};
          dates = Array.isArray(result) ? result : [result.start, result.end];
        } else {
          dates = [item.start, item.end];
        }
      } else {
        return null;
      }
      let start = toCalendarDate(dates?.[0]);
      let end = toCalendarDate(dates?.[1]);
      if (!isValidDate(start) || !isValidDate(end)) {
        return null;
      }
      [start, end] = orderDates(normalizeDate(start), normalizeDate(end));
      if (minDate && dayKey(start) < dayKey(minDate)) {
        start = normalizeDate(minDate);
      }
      if (maxDate && dayKey(end) > dayKey(maxDate)) {
        end = normalizeDate(maxDate);
      }
      const enabled = dayKey(start) <= dayKey(end)
        && !(typeof this.disableDates === 'function' && (this.disableDates(start) || this.disableDates(end)));
      const key = typeof item === 'string' ? item : (item.key ?? `custom-${index}`);
      return { key, label, start, end, enabled, value: formatDateRange(start, end) };
    }).filter(Boolean);
  }

  /**
   * Applies a quick range as if the user selected it: sets the value, dispatches `dile-date-range-changed` and closes the calendar.
   * Disabled quick ranges are ignored.
   * @param {Object} quickRange - an item of `resolvedQuickRanges`
   */
  selectQuickRange(quickRange) {
    if (!quickRange.enabled) {
      return;
    }
    this._applyUserRange(quickRange.value);
  }

  // ---------- Overlay ----------

  /** The inner `dile-calendar` element, or null while the calendar is not rendered. */
  get calendar() {
    return this.shadowRoot?.querySelector('dile-calendar') ?? null;
  }

  /** The trigger button of the field. */
  get el() {
    return this.shadowRoot?.querySelector('.trigger') ?? null;
  }

  /**
   * The inner `dile-menu-overlay`.
   * @private
   */
  get menu() {
    return this.shadowRoot?.getElementById('menu') ?? null;
  }

  /** Opens the calendar */
  open() {
    if (!this.isDisabled) {
      this.menu?.open();
    }
  }

  /** Closes the calendar */
  close() {
    this.menu?.close();
  }

  /** Moves the focus to the field */
  focus(options) {
    if (this.el) {
      this.el.focus(options);
    } else {
      this.updateComplete.then(() => this.el?.focus(options));
    }
  }

  /**
   * Handles the opening of the popup.
   * @private
   */
  overlayOpenedHandler() {
    this.opened = true;
    this._pendingStart = null;
    this._focusBeforeOpen = deepActiveElement();
    this.syncCalendarWithValue();
  }

  /**
   * Moves the focus to the calendar when the popup is ready.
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
   * Handles the closing of the popup and restores the focus.
   * @private
   */
  overlayClosedHandler() {
    this.opened = false;
    this._pendingStart = null;
    this.calendar?.closeMonthYearPicker();
    if (this.shadowRoot.activeElement?.closest('.panel')) {
      this.el?.focus();
    }
  }

  /**
   * Marks the range of the current value in the calendar and shows the month of its start.
   * Without a valid value, the calendar shows today (or the nearest enabled date).
   */
  syncCalendarWithValue() {
    const calendar = this.calendar;
    if (!calendar) {
      return;
    }
    const range = this.range;
    calendar.rangeStart = range ? range.start : null;
    calendar.rangeEnd = range ? range.end : null;
    calendar.goToDate(range ? range.start : undefined);
  }

  _onRangeSelected(e) {
    e.stopPropagation();
    const { start, end } = e.detail;
    if (!end) {
      this._pendingStart = start;
      return;
    }
    this._pendingStart = null;
    this._applyUserRange(formatDateRange(start, end));
  }

  _onClear() {
    this._applyUserRange('');
  }

  /** Sets a value chosen by the user, notifies it and closes the calendar */
  _applyUserRange(value) {
    this.value = value;
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
    const range = parseDateRange(value);
    this.dispatchEvent(new CustomEvent('dile-date-range-changed', {
      bubbles: true,
      composed: true,
      detail: {
        name: this.name,
        value: this.value,
        start: range ? toIsoDate(range.start) : '',
        end: range ? toIsoDate(range.end) : '',
      },
    }));
    this.close();
    this.el?.focus();
  }

  _onTriggerKeydown(e) {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !this.opened) {
      e.preventDefault();
      this.open();
    }
  }

  // ---------- Templates ----------

  render() {
    return html`
      ${this.labelTemplate}
      ${this.isDisabled ? this.triggerTemplate : this.overlayTemplate}
      ${this.messageTemplate}
    `;
  }

  /**
   * Template of the label.
   * @protected
   */
  get labelTemplate() {
    if (this.label) {
      return html`<label id="label" for="trigger" class="field-label">${this.label}</label>`;
    }
    return this.accessibleLabel
      ? html`<span id="label" class="u-sr-only">${this.accessibleLabel}</span>`
      : nothing;
  }

  /**
   * Template of the trigger button.
   * @protected
   */
  get triggerTemplate() {
    const text = this.displayValue;
    const hasLabel = Boolean(this.label || this.accessibleLabel);
    return html`
      <button
        type="button"
        id="trigger"
        class="trigger ${this.errored ? 'errored' : ''}"
        role="combobox"
        aria-haspopup="dialog"
        aria-expanded="${this.opened ? 'true' : 'false'}"
        aria-controls="panel"
        aria-labelledby="${ifDefined(hasLabel ? 'label' : undefined)}"
        aria-invalid="${ifDefined(this.errored ? 'true' : undefined)}"
        aria-required="${ifDefined(this.required ? 'true' : undefined)}"
        aria-describedby="${ifDefined(this.message ? FIELD_MESSAGE_ID : undefined)}"
        ?disabled="${this.isDisabled}"
        @keydown="${this._onTriggerKeydown}"
      >
        <span class="trigger-text ${text ? '' : 'placeholder'}">${text || this.placeholder || this.pickerMessages.placeholder}</span>
        <dile-iconlib icon="lucide.calendar" aria-hidden="true"></dile-iconlib>
      </button>
    `;
  }

  /**
   * Template of the popup with the quick ranges, the calendar and the footer.
   * @protected
   */
  get overlayTemplate() {
    return html`
      <dile-menu-overlay
        id="menu"
        class="${this.effectiveVisibleMonths > 1 ? 'multiple-months' : ''}"
        moveTop="${this.moveTop}"
        moveLeft="${this.moveLeft}"
        verticalAlign="${this.verticalAlign}"
        horizontalAlign="${this.horizontalAlign}"
        @dile-overlay-opened="${this.overlayOpenedHandler}"
        @dile-overlay-ready="${this.overlayReadyHandler}"
        @dile-overlay-closed="${this.overlayClosedHandler}"
      >
        <div slot="trigger" class="trigger-container">${this.triggerTemplate}</div>
        <div slot="content" class="panel" id="panel" role="dialog" aria-label="${this.label || this.accessibleLabel || this.pickerMessages.dialogLabel}">
          ${this.quickRangesTemplate}
          ${this.calendarTemplate}
          ${this.footerTemplate}
        </div>
      </dile-menu-overlay>
    `;
  }

  /**
   * Template of the quick range buttons.
   * @protected
   */
  get quickRangesTemplate() {
    const quickRanges = this.resolvedQuickRanges;
    if (quickRanges.length === 0) {
      return nothing;
    }
    const current = this.isEmpty() ? '' : this.value;
    return html`
      <div class="quick-ranges" role="group" aria-label="${this.pickerMessages.quickRangesLabel}">
        ${quickRanges.map(quickRange => html`
          <button
            type="button"
            class="quick-range"
            data-key="${quickRange.key}"
            aria-pressed="${quickRange.value === current ? 'true' : 'false'}"
            ?disabled="${!quickRange.enabled}"
            @click="${() => this.selectQuickRange(quickRange)}"
          >${quickRange.label}</button>
        `)}
      </div>
    `;
  }

  /**
   * Template of the range calendar.
   * @protected
   */
  get calendarTemplate() {
    return html`
      <dile-calendar
        selection="range"
        .visibleMonths="${this.effectiveVisibleMonths}"
        .firstDayOfWeek="${this.firstDayOfWeek}"
        .weekdayHeaderNotation="${this.weekdayHeaderNotation}"
        .locale="${this.resolvedLocale}"
        .minYear="${this.minYear}"
        .maxYear="${this.maxYear}"
        .minDate="${this._calendarMinDate}"
        .maxDate="${this._calendarMaxDate}"
        .disableDates="${this.disableDates}"
        .messages="${this.calendarMessages}"
        @dile-calendar-range-selected="${this._onRangeSelected}"
      ></dile-calendar>
    `;
  }

  /**
   * Template of the footer: the range summary and the clear button.
   * @protected
   */
  get footerTemplate() {
    const messages = this.pickerMessages;
    let summary = '';
    if (this._pendingStart) {
      summary = `${formatDate(this._pendingStart, this.resolvedLocale)} – …`;
    } else if (this.range) {
      summary = this.displayValue;
    }
    return html`
      <div class="footer">
        <span class="summary">${summary}</span>
        ${this.isEmpty() && !this._pendingStart
          ? nothing
          : html`<button type="button" class="clear-button" @click="${this._onClear}">${messages.clear}</button>`}
      </div>
    `;
  }
}
