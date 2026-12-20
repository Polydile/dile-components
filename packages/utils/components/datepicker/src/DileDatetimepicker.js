import { html, css, svg, nothing } from 'lit';
import { DileDatepicker } from './DileDatepicker.js';
import '@dile/iconlib/lucide-icons/calendar-clock.js';
import '@dile/ui/components/wheel-picker/wheel-picker.js';
import '@dile/ui/components/icon/icon.js';
import '@dile/iconlib/material-icons/done.js';
import { toIsoDate } from './date-utils.js';
import { DATETIMEPICKER_MESSAGES } from './datepicker-messages.js';

const checkIcon = svg`<path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>`;
const pad = n => String(n).padStart(2, '0');

function formatToIsoOnlyDate(date) {
  return toIsoDate(date);
}

/**
 * Converts ISO 8601 date-times ("2024-03-15T10:30:00Z", "2024-03-15T10:30:00+02:00",
 * "2024-03-15T10:30") to the "YYYY-MM-DD HH:mm:ss" format, in local time.
 * Other values are returned without changes.
 * @param {string} dateStr
 * @returns {string}
 */
function formatIfIso8601(dateStr) {
  const iso8601Regex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?$/;

  if (!iso8601Regex.test(dateStr)) {
    return dateStr;
  }

  const date = new Date(dateStr);
  if (isNaN(date)) {
    return dateStr;
  }

  return `${formatToIsoOnlyDate(date)} ` +
         `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/**
 * Reads the "HH:mm" or "HH:mm:ss" time written after the date in the value.
 * @param {string} value
 * @returns {string|undefined} the time as "HH:mm:ss", or undefined when there is no valid time
 */
export function valueToTime(value) {
  const match = /(?:^|[ T])(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/.exec(String(value ?? '').trim());
  if (!match) {
    return undefined;
  }
  const [hours, minutes, seconds = 0] = match.slice(1).map((part) => Number(part ?? 0));
  if (hours > 23 || minutes > 59 || seconds > 59) {
    return undefined;
  }
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

function timeToParts(time) {
  const [hours, minutes, seconds] = time.split(':').map(Number);
  return { hours, minutes, seconds };
}

function validStep(step) {
  const value = Math.round(Number(step));
  return value >= 1 && value <= 59 ? value : 1;
}

/**
 * Wheel items from 0 to max with the given step. A current value out of the step is also included.
 */
function stepItems(max, step, current) {
  const values = [];
  for (let value = 0; value <= max; value += step) {
    values.push(value);
  }
  if (Number.isInteger(current) && !values.includes(current)) {
    values.push(current);
    values.sort((a, b) => a - b);
  }
  return values.map((value) => ({ value, label: pad(value) }));
}

/**
 * Date and time input: a `dile-datepicker` whose overlay adds a time button with hour, minute and
 * (optionally) second wheels. The value has the format `"YYYY-MM-DD HH:mm:ss"`; ISO 8601 date-times
 * (`"2024-03-15T10:30:00Z"`) are shown in that format, in local time. It inherits the properties,
 * methods, events and custom properties of `dile-datepicker`.
 *
 * @prop {string} icon - Icon of the button, in the dile-iconlib `"family.name"` format. Defaults to `"lucide.calendar-clock"`.
 * @cssprop [--dile-datetimepicker-accept-icon-size=24px] - Size of the accept icon.
 * @cssprop --dile-datetimepicker-accept-icon-color - Color of the accept icon. Defaults to `--dile-on-primary-color`, then `#888`.
 * @cssprop --dile-datetimepicker-accept-icon-background-color - Background of the rounded accept icon. Defaults to `--dile-primary-color`, then `#f4f4f4`.
 * @cssprop --dile-datetimepicker-accept-focus-ring-color - Focus outline of the accept button. Defaults to `--dile-primary-color`, then `#2563eb`.
 * @cssprop --dile-datetimepicker-time-color - Text color of the time button. Defaults to `--dile-calendar-day-text-color`, then `#303030`.
 * @cssprop [--dile-datetimepicker-time-font-size=1.1rem] - Font size of the time button.
 * @cssprop --dile-calendar-panel-background-color - Background of the panel with the calendar. Defaults to `--dile-menu-overlay-background-color`, then `#fff`.
 * @cssprop --dile-calendar-panel-text-color - Text color of the panel: names of the weekdays and texts without a color of their own. Defaults to `--dile-menu-overlay-color`, then `#303030`.
 * @cssprop [--dile-datetimepicker-wheel-width=4.5rem] - Width of each time wheel.
 * @cssprop [--dile-calendar-wheel-item-height=36px] - Row height of the time wheels (shared with the month and year columns of the calendar).
 * @cssprop [--dile-calendar-wheel-font-size=1.1rem] - Font size of the time wheels and their separators.
 * @cssprop --dile-calendar-wheel-text-color - Color of the values not selected in the time wheels. Defaults to `--dile-calendar-day-text-color` (or `#303030`) at 60%.
 * @cssprop --dile-calendar-wheel-selected-text-color - Color of the selected values in the time wheels. Defaults to `--dile-calendar-day-text-color`, then `#303030`.
 * @cssprop --dile-calendar-wheel-band-background-color - Background of the selection band of the time wheels. Defaults to `--dile-calendar-day-background-color`, then `rgba(90, 90, 90, 0.08)`.
 * @cssprop --dile-calendar-month-year-accept-color - Color of the check button that closes the time wheels. Defaults to `--dile-calendar-nav-buttons-color`, then `#303030`.
 * @cssprop --dile-calendar-month-year-accept-border-color - Border color of that check button. Defaults to the button color at 35%.
 */
export class DileDatetimepicker extends DileDatepicker {

  static get styles() {
    return [
      ...super.styles,
      css`
        .overlay-view {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          align-items: center;
        }
        .date-time-body {
          position: relative;
        }
        .date-time-body.time-open > dile-calendar {
          visibility: hidden;
        }
        .time-layer {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          box-sizing: border-box;
          --dile-wheel-picker-width: var(--dile-datetimepicker-wheel-width, 4.5rem);
          --dile-wheel-picker-item-height: var(--dile-calendar-wheel-item-height, 36px);
          --dile-wheel-picker-font-size: var(--dile-calendar-wheel-font-size, 1.1rem);
          --dile-wheel-picker-text-color: var(--dile-calendar-wheel-text-color, color-mix(in srgb, var(--dile-calendar-day-text-color, #303030) 60%, transparent));
          --dile-wheel-picker-selected-text-color: var(--dile-calendar-wheel-selected-text-color, var(--dile-calendar-day-text-color, #303030));
          --dile-wheel-picker-band-background-color: var(--dile-calendar-wheel-band-background-color, var(--dile-calendar-day-background-color, rgba(90, 90, 90, 0.08)));
        }
        .time-columns {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }
        .time-separator {
          font-size: var(--dile-calendar-wheel-font-size, 1.1rem);
          color: var(--dile-calendar-day-text-color, #303030);
        }
        .time-layer-accept {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          padding: 0;
          border: 1px solid var(--dile-calendar-month-year-accept-border-color, color-mix(in srgb, currentColor 35%, transparent));
          border-radius: 50%;
          background: transparent;
          color: var(--dile-calendar-month-year-accept-color, var(--dile-calendar-nav-buttons-color, #303030));
          cursor: pointer;
        }
        .time-layer-accept:hover {
          background-color: var(--dile-calendar-day-background-color, rgba(90, 90, 90, 0.08));
        }
        .time-layer-accept svg {
          width: 18px;
          height: 18px;
          fill: currentColor;
        }
        .time-area {
          display: flex;
          flex-direction: row;
          gap: 1rem;
          justify-content: center;
          align-items: center;
          margin-bottom: 0.5rem;
        }
        .time-toggle {
          min-height: 30px;
          padding: 0 4px;
          border: 0;
          border-bottom: 1px dotted currentColor;
          border-radius: 0;
          background: transparent;
          color: var(--dile-datetimepicker-time-color, var(--dile-calendar-day-text-color, #303030));
          font: inherit;
          font-size: var(--dile-datetimepicker-time-font-size, 1.1rem);
          font-variant-numeric: tabular-nums;
          cursor: pointer;
        }
        .time-toggle[aria-expanded="true"] {
          border-bottom-style: solid;
        }
        .time-toggle:focus-visible,
        .time-layer-accept:focus-visible {
          outline: 2px solid var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
          outline-offset: 2px;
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
          outline: none;
        }
        .accept-button:focus-visible {
          outline: 2px solid var(--dile-datetimepicker-accept-focus-ring-color, var(--dile-primary-color, #2563eb));
          outline-offset: 2px;
        }
        .time-area dile-icon {
          --dile-icon-size: var(--dile-datetimepicker-accept-icon-size, 24px);
          --dile-icon-color: var(--dile-datetimepicker-accept-icon-color, var(--dile-on-primary-color, #888));
          --dile-icon-rounded-background-color: var(--dile-datetimepicker-accept-icon-background-color, var(--dile-primary-color, #f4f4f4));
          cursor: pointer;
        }
    `];
  }

  static get properties() {
    return {
      ...super.properties,
      /** Accessible label (`aria-label` and `title`) of the button that accepts the date and time. */
      acceptLabel: { type: String },
      /** Accessible label and title of the time button and the time layer. */
      timeLabel: { type: String },
      /** Accessible label of the check button that closes the time wheels. */
      timeAcceptLabel: { type: String },
      /** Shows the seconds wheel and the seconds in the time button. */
      showSeconds: { type: Boolean },
      /** Step between the values of the minutes wheel (1 to 59). A minute of the value out of the step is also listed. */
      minuteStep: { type: Number },
      /** Step between the values of the seconds wheel (1 to 59). */
      secondStep: { type: Number },
      _time: { state: true },
      _timeOpen: { state: true },
    };
  }

  constructor() {
    super();
    this.icon = 'lucide.calendar-clock';
    this.acceptLabel = 'Accept date and time';
    this.timeLabel = 'Time';
    this.timeAcceptLabel = 'OK';
    this.showSeconds = false;
    this.minuteStep = 1;
    this.secondStep = 1;
    this._time = undefined;
    this._timeOpen = false;
  }

  /**
   * Template of the overlay content: the calendar, the time layer and the time and accept buttons.
   * @protected
   */
  get contentTemplate() {
    const time = this.selectedTime;
    const shownTime = this.showSeconds ? time : time.slice(0, 5);
    return html`
      <div class="overlay-view">
        <div class="date-time-body ${this._timeOpen ? 'time-open' : ''}">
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
          ></dile-calendar>
          ${this._timeOpen ? this.timeLayerTemplate : nothing}
        </div>
        <div class="time-area">
          <button
            type="button"
            class="time-toggle"
            aria-expanded="${this._timeOpen ? 'true' : 'false'}"
            aria-controls="time-layer"
            aria-label="${this.timeLabel}: ${shownTime}"
            title="${this.timeLabel}"
            @click=${this.toggleTimePicker}
          >${shownTime}</button>
          <button
            type="button"
            class="accept-button"
            aria-label="${this.acceptLabel}"
            title="${this.acceptLabel}"
            @click=${this.acceptTime}
          >
            <dile-icon rounded icon="material.done"></dile-icon>
          </button>
        </div>
      </div>
    `;
  }

  /**
   * Template of the layer with the time wheels.
   * @protected
   */
  get timeLayerTemplate() {
    const { hours, minutes, seconds } = this._timeParts;
    return html`
      <div
        id="time-layer"
        class="time-layer"
        role="group"
        aria-label="${this.timeLabel}"
        @keydown=${this.timeLayerKeydown}
        @dile-wheel-picker-changed=${this.stopInnerEvent}
        @element-changed=${this.stopInnerEvent}
      >
        <div class="time-columns">
          <dile-wheel-picker
            class="hours-wheel"
            label="${this.fieldLabel('hour')}"
            .items="${stepItems(23, 1, hours)}"
            .value="${hours}"
            @dile-wheel-picker-changed=${(e) => this.setTimePart('hours', e.detail.value)}
          ></dile-wheel-picker>
          <span class="time-separator" aria-hidden="true">:</span>
          <dile-wheel-picker
            class="minutes-wheel"
            label="${this.fieldLabel('minute')}"
            .items="${stepItems(59, validStep(this.minuteStep), minutes)}"
            .value="${minutes}"
            @dile-wheel-picker-changed=${(e) => this.setTimePart('minutes', e.detail.value)}
          ></dile-wheel-picker>
          ${this.showSeconds ? html`
            <span class="time-separator" aria-hidden="true">:</span>
            <dile-wheel-picker
              class="seconds-wheel"
              label="${this.fieldLabel('second')}"
              .items="${stepItems(59, validStep(this.secondStep), seconds)}"
              .value="${seconds}"
              @dile-wheel-picker-changed=${(e) => this.setTimePart('seconds', e.detail.value)}
            ></dile-wheel-picker>
          ` : nothing}
        </div>
        <button
          type="button"
          class="time-layer-accept"
          aria-label="${this.timeAcceptLabel}"
          title="${this.timeAcceptLabel}"
          @click=${this.closeTimePickerAndFocusToggle}
        ><svg viewBox="0 0 24 24" aria-hidden="true">${checkIcon}</svg></button>
      </div>
    `;
  }

  /**
   * Time selected in the picker, as "HH:mm:ss".
   * Before the picker is opened, it is the current time.
   * @returns {string}
   */
  get selectedTime() {
    return this._time ?? this.currentTime();
  }

  /** `true` while the time wheels are shown. Read-only. */
  get timePickerOpened() {
    return this._timeOpen;
  }

  get _timeParts() {
    return timeToParts(this.selectedTime);
  }

  /**
   * Current time (seconds at 00), with the minutes rounded down to the minuteStep.
   * @returns {string}
   */
  currentTime() {
    const now = new Date();
    const step = validStep(this.minuteStep);
    return `${pad(now.getHours())}:${pad(Math.floor(now.getMinutes() / step) * step)}:00`;
  }

  /**
   * Besides the calendar, sets the time of the picker to the time of the current value.
   * Without a valid time in the value, the picker shows the current time.
   */
  syncCalendarWithValue() {
    super.syncCalendarWithValue();
    this._time = valueToTime(this.value) ?? this.currentTime();
    this._timeOpen = false;
  }

  /**
   * Hides the time wheels when the overlay closes.
   * @private
   */
  overlayClosedHandler() {
    this._timeOpen = false;
    super.overlayClosedHandler();
  }

  /**
   * Shows the hours and minutes wheels over the calendar.
   */
  async openTimePicker() {
    this._timeOpen = true;
    await this.updateComplete;
    const wheel = this.shadowRoot.querySelector('.hours-wheel');
    await wheel?.updateComplete;
    wheel?.focus();
  }

  /**
   * Hides the time wheels and shows the calendar again.
   */
  closeTimePicker() {
    this._timeOpen = false;
  }

  /** Shows or hides the time wheels. */
  toggleTimePicker() {
    if (this._timeOpen) {
      this.closeTimePicker();
    } else {
      this.openTimePicker();
    }
  }

  /**
   * Hides the time wheels and moves the focus to the time button.
   * @private
   */
  async closeTimePickerAndFocusToggle() {
    this.closeTimePicker();
    await this.updateComplete;
    this.shadowRoot.querySelector('.time-toggle')?.focus();
  }

  /**
   * Closes the time wheels with Escape or Enter.
   * @private
   */
  timeLayerKeydown(e) {
    if (e.key === 'Escape' || e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      this.closeTimePickerAndFocusToggle();
    }
  }

  // The inner wheels are not fields of the form: their changes must not leave the component.
  /** @private */
  stopInnerEvent(e) {
    e.stopPropagation();
  }

  /**
   * Sets the hours, minutes or seconds of the selected time.
   * @private
   */
  setTimePart(part, value) {
    const parts = { ...this._timeParts, [part]: Number(value) };
    this._time = `${pad(parts.hours)}:${pad(parts.minutes)}:${pad(parts.seconds)}`;
  }

  /**
   * Localized name of the hour, minute or second field, used as the label of the wheels.
   * @private
   */
  fieldLabel(field) {
    const fallback = { hour: 'Hour', minute: 'Minute', second: 'Second' }[field];
    try {
      return new Intl.DisplayNames([this.resolvedLocale], { type: 'dateTimeField' }).of(field) || fallback;
    } catch (e) {
      return fallback;
    }
  }

  /**
   * Writes the given date with the selected time in the value and closes the picker.
   * @param {Date} selectedDate
   */
  showDate(selectedDate) {
    this.value = `${formatToIsoOnlyDate(selectedDate)} ${this.selectedTime}`;
    this._applyUserDate();
  }

  /**
   * Built-in texts of the field with `calendarOnly`, by language.
   * @protected
   */
  get defaultMessages() {
    return DATETIMEPICKER_MESSAGES;
  }

  /**
   * The value of this component has its own format, with the time: `valueFormat` has no effect.
   * @protected
   */
  get usesIsoValue() {
    return false;
  }

  /**
   * Text written in the value for a date: `"YYYY-MM-DD"` (the time is added by `showDate()`).
   * @param {Date} date
   * @returns {string}
   */
  dateToValue(date) {
    return formatToIsoOnlyDate(date);
  }

  /**
   * Validates the value on blur when `validateDate` is set, without rewriting it.
   * @protected
   */
  doBlur(e) {
    // The value includes the time, so it is validated but never rewritten on blur.
    if (this.validateDate) {
      this.validate();
    }
  }

  /**
   * Accepts the day selected in the calendar and the selected time.
   * Without a selected day, uses the day focused in the calendar,
   * which is always an enabled date (today or the nearest enabled date by default).
   */
  acceptTime() {
    const calendar = this.calendar;
    const date = calendar?.selectedDate || calendar?.centralDate || new Date();
    this.showDate(date);
  }

  /**
   * Shows ISO 8601 date-times in the `"YYYY-MM-DD HH:mm:ss"` format, in local time.
   * @protected
   */
  computeValue(value){
    return formatIfIso8601(value);
  }
}
