import { LitElement, css, html, svg, nothing } from 'lit';
import '@dile/ui/components/wheel-picker/wheel-picker.js';
import { CALENDAR_MESSAGES } from './calendar-messages.js';
import {
    EARLIEST_DATE,
    LATEST_DATE,
    createDate,
    isValidDate,
    normalizeDate,
    dayKey,
    isSameDay,
    addDays,
    addMonths,
    addYears,
    setMonthYear,
    clampDate,
    startOfWeek,
    endOfWeek,
    createMonthGrid,
    orderDates,
    isDayInRange,
    findEnabledDate,
    dateFormatter,
    formatWithIntl,
    getMonthNames,
    getWeekdayNames,
    resolveDateLocale,
} from './date-utils.js';

const DEFAULT_YEAR_RANGE = 100;
const WEEKDAY_NOTATIONS = ['long', 'short', 'narrow'];
const LONG_DATE = { day: 'numeric', month: 'long', year: 'numeric' };
const FULL_DATE = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
const checkIcon = svg`<path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>`;
const noDisabledDates = () => false;

const MAX_VISIBLE_MONTHS = 12;

/** Number of the month of a date, counted from year 0: year * 12 + month */
const monthIndexOf = (date) => date.getFullYear() * 12 + date.getMonth();
/** First day of the month with the given month number (see monthIndexOf()) */
const monthFromIndex = (index) => createDate(Math.floor(index / 12), ((index % 12) + 12) % 12, 1);

const dayButtonOf = (e) => e.composedPath().find(node => node.classList?.contains('calendar__day-button'));

/**
 * Calendar to select a date (`selection="single"`, the default) or a range of dates (`selection="range"`),
 * with keyboard navigation, one or several visible months, date limits and month and year columns
 * (`dile-wheel-picker`) to jump to distant dates. It is the calendar of `dile-datepicker`,
 * `dile-datetimepicker` and `dile-date-range-picker`, and can also be used on its own.
 *
 * Subclasses can override `renderDayContent(day)` or `renderDay(day)` to add marks to the days.
 *
 * @fires dile-calendar-date-selected - Single mode: when the user selects a day (not when `selectedDate` is set from code). `detail`: `{ selectedDate }`, the selected `Date`.
 * @fires dile-calendar-range-selected - Range mode: when the user selects the start or the end of the range. `detail`: `{ start, end }`, both `Date` objects; `end` is `null` after the first day.
 * @fires user-selected-date-changed - Deprecated: same as `dile-calendar-date-selected`, dispatched too during 4.x. Removed in the next major version.
 * @fires user-selected-range-changed - Deprecated: same as `dile-calendar-range-selected`, dispatched too during 4.x. Removed in the next major version.
 * @cssprop --dile-calendar-day-background-color - Background of the days. Also the default background of the selection band of the month and year columns. Defaults to `rgba(90, 90, 90, 0.08)`.
 * @cssprop [--dile-calendar-day-text-color=#303030] - Text color of the days, the month titles and the month and year toggles.
 * @cssprop [--dile-calendar-day-border-radius=2px] - Border radius of the days.
 * @cssprop --dile-calendar-day-size - Minimum size of the day squares. Defaults to `28px`, `32px` or `36px` depending on the window width.
 * @cssprop [--dile-calendar-day-hover-border-color=green] - Border color of the hovered day.
 * @cssprop [--dile-calendar-day-focus-border-color=blue] - Color of the outline of the focused day, drawn outside the day so it is not confused with the ring of today.
 * @cssprop --dile-calendar-today-background-color - Background of today. Defaults to the background of the other days, `--dile-calendar-day-background-color`: today is marked with a ring.
 * @cssprop --dile-calendar-today-border-color - Color of the ring of today, inside the day. Defaults to `--dile-primary-color`, then `#2563eb`.
 * @cssprop [--dile-calendar-today-border-width=2px] - Width of the ring of today.
 * @cssprop [--dile-calendar-today-font-weight=bold] - Font weight of the number of today.
 * @cssprop --dile-calendar-selected-background-color - Background of the selected day. Defaults to `--dile-primary-color`, then `#2563eb`.
 * @cssprop --dile-calendar-selected-text-color - Text color of the selected day. Defaults to `--dile-on-primary-color`, then `#fff`.
 * @cssprop [--dile-calendar-selected-font-weight=bold] - Font weight of the number of the selected day.
 * @cssprop --dile-calendar-selected-today-border-color - Color of the ring of today when it is also the selected day, or the start or end of the range, drawn inside the fill. Defaults to the text color of the selected day, `--dile-calendar-selected-text-color` (`--dile-calendar-range-edge-text-color` in a range).
 * @cssprop [--dile-calendar-disabled-day-background-color=#fff] - Background of the days that can't be selected.
 * @cssprop [--dile-calendar-disabled-day-text-color=#eee] - Text color of the days that can't be selected.
 * @cssprop [--dile-calendar-out-day-text-color=#777] - Text color of the days of the previous and next months.
 * @cssprop [--dile-calendar-nav-buttons-color=#303030] - Color of the previous / next month and year buttons.
 * @cssprop [--dile-calendar-navigation-justify-content=space-between] - Alignment of the month and year navigation groups.
 * @cssprop [--dile-calendar-navigation-text-size=1.1rem] - Font size of the month and year navigation when the window is wider than 400px.
 * @cssprop [--dile-calendar-months-gap=1rem] - Space between the months when several are visible.
 * @cssprop [--dile-calendar-month-title-font-size=0.95em] - Font size of the title of each month when several are visible.
 * @cssprop --dile-calendar-range-background-color - Background of the days inside the range. Defaults to `--dile-primary-color` (or `#2563eb`) at 18%.
 * @cssprop --dile-calendar-range-edge-background-color - Background of the start and end days of the range, and outline of the preview days. Defaults to `--dile-primary-color`, then `#2563eb`.
 * @cssprop --dile-calendar-range-edge-text-color - Text color of the start and end days of the range. Defaults to `--dile-on-primary-color`, then `#fff`.
 * @cssprop [--dile-calendar-range-edge-border-radius=50%] - Radius of the outer side of the start and end days of the range.
 * @cssprop --dile-calendar-range-preview-background-color - Background of the preview days while the end of the range is chosen. Defaults to `--dile-primary-color` (or `#2563eb`) at 10%.
 * @cssprop [--dile-calendar-wheel-item-height=36px] - Row height of the month and year columns.
 * @cssprop [--dile-calendar-wheel-font-size=1.1rem] - Font size of the month and year columns.
 * @cssprop --dile-calendar-wheel-text-color - Color of the values not selected in the month and year columns. Defaults to `--dile-calendar-day-text-color` (or `#303030`) at 60%.
 * @cssprop --dile-calendar-wheel-selected-text-color - Color of the selected values in the month and year columns. Defaults to `--dile-calendar-day-text-color`, then `#303030`.
 * @cssprop --dile-calendar-wheel-band-background-color - Background of the selection band of the month and year columns. Defaults to `--dile-calendar-day-background-color`, then `rgba(90, 90, 90, 0.08)`.
 * @cssprop --dile-calendar-month-year-accept-color - Color of the check button below the month and year columns. Defaults to `--dile-calendar-nav-buttons-color`, then `#303030`.
 * @cssprop --dile-calendar-month-year-accept-border-color - Border color of that check button. Defaults to the button color at 35%.
 * @cssprop --dile-primary-color - Theme color used by the default range colors. Defaults to `#2563eb`.
 * @cssprop --dile-on-primary-color - Theme color used by the default text color of the range edges. Defaults to `#fff`.
 * @cssprop --dile-input-focus-border-color - Focus outline of the navigation buttons and toggles. Defaults to `--dile-link-color`, then `#6af`.
 */
export class DileCalendar extends LitElement {
    static get properties() {
        return {
            /** Selected `Date` in single mode. Only settable from JavaScript. */
            selectedDate: { attribute: false },
            /** Day (`Date`) that has the focus and whose month is shown. Defaults to today; without one of its own, the calendar starts on the selected date. It is moved to an enabled date when the limits change. */
            centralDate: { attribute: false },
            /** First selectable `Date`. Empty or invalid values go back to the default (January 1 of year 1). Only settable from JavaScript. */
            minDate: { attribute: false },
            /** Last selectable `Date`. Empty or invalid values go back to the default (no limit). Only settable from JavaScript. */
            maxDate: { attribute: false },
            /** Function `(date) => boolean` that returns `true` for the days that can't be selected. Only settable from JavaScript. */
            disableDates: { attribute: false },
            /** First day of the week: `0` is Sunday, `1` is Monday... */
            firstDayOfWeek: { type: Number },
            /** Notation of the weekday names in the header: `"long"`, `"short"` or `"narrow"`. */
            weekdayHeaderNotation: { type: String },
            /** Language of the calendar, for example `"es-ES"`. When empty, the language of the page (see `resolvedLocale`). */
            locale: { type: String },
            /** First year of the year column of the month and year selection. Defaults to the current year - 100. It doesn't limit the selectable dates (use `minDate`). */
            minYear: { type: Number },
            /** Last year of the year column of the month and year selection. Defaults to the current year + 100. It doesn't limit the selectable dates (use `maxDate`). */
            maxYear: { type: Number },
            /** Accessible label of the check button that closes the month and year columns. */
            monthYearAcceptLabel: { type: String },
            /** `"single"` to select one date, `"range"` to select a range of dates. */
            selection: { type: String, reflect: true },
            /** Number of consecutive months shown side by side (1 to 12). With more than one, the outside days are hidden. */
            visibleMonths: { type: Number },
            /** Leaves empty the cells of the days of the previous and next months. */
            hideOutsideDays: { type: Boolean },
            /** Start `Date` of the range in range mode. Only settable from JavaScript. */
            rangeStart: { attribute: false },
            /** End `Date` of the range in range mode (`null` while it is being chosen). Only settable from JavaScript. */
            rangeEnd: { attribute: false },
            /** Texts that replace the built-in ones of the calendar (`CALENDAR_MESSAGES`), by key: navigation labels, disabled-day and range texts for assistive technologies. */
            messages: { type: Object },
            __monthYearOpen: { type: Boolean, state: true },
            __previewDate: { state: true },
            __announcement: { state: true },
        };
    }

    static get styles() {
        return css`
            :host {
                display: block;
            }
            :host([hidden]) {
                display: none;
            }
            .calendar {
                display: block;
            }
            .calendar__navigation {
                display: flex;
                justify-content: var(--dile-calendar-navigation-justify-content, space-between);
                align-items: center;
                margin-top: 0.4rem;
                padding: 0 8px;
            }
            .calendar__navigation__month,
            .calendar__navigation__year {
                display: flex;
            }
            .calendar__navigation h2 {
                margin: 0;
                display: flex;
                align-items: center;
                min-height: auto;
                font-size: 0.9rem;
                line-height: 1.36;
            }
            @media(min-width: 400px) {
                .calendar__navigation h2 {
                    font-size: var(--dile-calendar-navigation-text-size, 1.1rem);
                }
            }
            .calendar__previous-button,
            .calendar__next-button {
                border: 0;
                padding: 0;
                min-width: 30px;
                min-height: auto;
                background-color: transparent;
                color: var(--dile-calendar-nav-buttons-color, #303030);
                font: inherit;
                font-size: 1.1em;
                cursor: pointer;
            }
            .calendar__previous-button:disabled,
            .calendar__next-button:disabled {
                opacity: 0.35;
                cursor: default;
            }
            .calendar__previous-button:focus-visible,
            .calendar__next-button:focus-visible {
                outline: 2px solid var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
                outline-offset: 2px;
            }
            .calendar__months {
                display: flex;
                gap: var(--dile-calendar-months-gap, 1rem);
            }
            .calendar__month {
                flex: 1;
                min-width: 0;
            }
            .calendar__month-title {
                margin: 0.5rem 8px 0;
                text-align: center;
                font-weight: bold;
                font-size: var(--dile-calendar-month-title-font-size, 0.95em);
                color: var(--dile-calendar-day-text-color, #303030);
            }
            .calendar__grid {
                width: 100%;
                padding: 8px 8px;
            }
            .calendar__day-cell {
                text-align: center;
            }
            .calendar__day-button {
                display: inline-flex;
                justify-content: center;
                align-items: center;
                box-sizing: border-box;
                padding: 0;
                border: 0;
                min-width: 26px;
                min-height: 26px;
                background-color: var(--dile-calendar-day-background-color, rgba(90, 90, 90, 0.08));
                color: var(--dile-calendar-day-text-color, #303030);
                border-radius: var(--dile-calendar-day-border-radius, 2px);
                font: inherit;
                font-weight: normal;
                line-height: 1;
                cursor: pointer;
            }
            .calendar__day-button__text {
                pointer-events: none;
                font: inherit;
                font-weight: normal;
                line-height: 1;
            }
            .calendar__day-button:hover {
                border: 1px solid var(--dile-calendar-day-hover-border-color, green);
            }
            /* Outside the day: the ring of today is inside, so the two are not confused. */
            .calendar__day-button:focus {
                outline: 2px solid var(--dile-calendar-day-focus-border-color, blue);
                outline-offset: 1px;
            }
            /* Today is a reference mark: a ring inside the day and the number in bold, without a fill. */
            .calendar__day-button[today] {
                background-color: var(--dile-calendar-today-background-color, var(--dile-calendar-day-background-color, rgba(90, 90, 90, 0.08)));
                box-shadow: inset 0 0 0 var(--dile-calendar-today-border-width, 2px) var(--dile-calendar-today-border-color, var(--dile-primary-color, #2563eb));
            }
            .calendar__day-button[today] .calendar__day-button__text {
                font-weight: var(--dile-calendar-today-font-weight, bold);
            }
            .calendar__day-button[next-month],
            .calendar__day-button[previous-month] {
                color: var(--dile-calendar-out-day-text-color, #777);
                opacity: 0.6;
            }
            /* The selected day is filled, also when it is today or a day of another month. */
            .calendar__day-button[selected] {
                background-color: var(--dile-calendar-selected-background-color, var(--dile-primary-color, #2563eb));
                color: var(--dile-calendar-selected-text-color, var(--dile-on-primary-color, #fff));
                opacity: 1;
            }
            .calendar__day-button[selected] .calendar__day-button__text {
                font-weight: var(--dile-calendar-selected-font-weight, bold);
            }
            /* Today and selected: the fill and, inside it, the ring in a color that stands out on the fill. */
            .calendar__day-button[selected][today] {
                box-shadow: inset 0 0 0 var(--dile-calendar-today-border-width, 2px) var(--dile-calendar-selected-background-color, var(--dile-primary-color, #2563eb)),
                    inset 0 0 0 calc(var(--dile-calendar-today-border-width, 2px) * 2) var(--dile-calendar-selected-today-border-color, var(--dile-calendar-selected-text-color, var(--dile-on-primary-color, #fff)));
            }
            .calendar__day-button[aria-disabled='true'],
            .calendar__day-button[selected][aria-disabled='true'] {
                background-color: var(--dile-calendar-disabled-day-background-color, #fff);
                color: var(--dile-calendar-disabled-day-text-color, #eee);
                cursor: default;
            }
            .calendar__day-button[selected][today][aria-disabled='true'] {
                box-shadow: inset 0 0 0 var(--dile-calendar-today-border-width, 2px) var(--dile-calendar-today-border-color, var(--dile-primary-color, #2563eb));
            }
            .calendar__day-button[in-range] {
                background-color: var(--dile-calendar-range-background-color, color-mix(in srgb, var(--dile-primary-color, #2563eb) 18%, transparent));
                border-radius: 0;
            }
            .calendar__day-button[range-start],
            .calendar__day-button[range-end] {
                background-color: var(--dile-calendar-range-edge-background-color, var(--dile-primary-color, #2563eb));
                color: var(--dile-calendar-range-edge-text-color, var(--dile-on-primary-color, #fff));
                opacity: 1;
            }
            .calendar__day-button[range-start] .calendar__day-button__text,
            .calendar__day-button[range-end] .calendar__day-button__text {
                font-weight: bold;
            }
            .calendar__day-button[range-start] {
                border-radius: var(--dile-calendar-range-edge-border-radius, 50%) 0 0 var(--dile-calendar-range-edge-border-radius, 50%);
            }
            .calendar__day-button[range-end] {
                border-radius: 0 var(--dile-calendar-range-edge-border-radius, 50%) var(--dile-calendar-range-edge-border-radius, 50%) 0;
            }
            .calendar__day-button[range-start][range-end] {
                border-radius: var(--dile-calendar-range-edge-border-radius, 50%);
            }
            .calendar__day-button[today][range-start],
            .calendar__day-button[today][range-end] {
                box-shadow: inset 0 0 0 var(--dile-calendar-today-border-width, 2px) var(--dile-calendar-range-edge-background-color, var(--dile-primary-color, #2563eb)),
                    inset 0 0 0 calc(var(--dile-calendar-today-border-width, 2px) * 2) var(--dile-calendar-selected-today-border-color, var(--dile-calendar-range-edge-text-color, var(--dile-on-primary-color, #fff)));
            }
            .calendar__day-button[range-preview] {
                background-color: var(--dile-calendar-range-preview-background-color, color-mix(in srgb, var(--dile-primary-color, #2563eb) 10%, transparent));
                color: var(--dile-calendar-day-text-color, #303030);
                outline: 1px dashed var(--dile-calendar-range-edge-background-color, var(--dile-primary-color, #2563eb));
                outline-offset: -1px;
            }
            @media(min-width: 350px) {
                .calendar__day-button {
                    min-width: var(--dile-calendar-day-size, 28px);
                    min-height: var(--dile-calendar-day-size, 28px);
                }
            }
            @media(min-width: 400px) {
                .calendar__day-button {
                    min-width: var(--dile-calendar-day-size, 32px);
                    min-height: var(--dile-calendar-day-size, 32px);
                }
            }
            @media(min-width: 500px) {
                .calendar__day-button {
                    min-width: var(--dile-calendar-day-size, 36px);
                    min-height: var(--dile-calendar-day-size, 36px);
                }
            }
            .calendar__navigation-toggle {
                min-height: 30px;
                padding: 0 4px;
                border: 0;
                border-bottom: 1px dotted currentColor;
                border-radius: 0;
                background: transparent;
                color: var(--dile-calendar-day-text-color, #303030);
                font: inherit;
                text-align: center;
                cursor: pointer;
            }
            .calendar__navigation-toggle[aria-expanded="true"] {
                border-bottom-style: solid;
            }
            .calendar__navigation-toggle:focus-visible {
                outline: 2px solid var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
                outline-offset: 2px;
            }
            .calendar-body {
                position: relative;
            }
            .calendar-body.month-year-open > :not(.month-year-layer) {
                visibility: hidden;
            }
            .month-year-layer {
                position: absolute;
                inset: 0;
                display: flex;
                flex-direction: column;
                align-items: stretch;
                gap: 0.25rem;
                padding-bottom: 12px;
                box-sizing: border-box;
                --dile-wheel-picker-item-height: var(--dile-calendar-wheel-item-height, 36px);
                --dile-wheel-picker-font-size: var(--dile-calendar-wheel-font-size, 1.1rem);
                --dile-wheel-picker-text-color: var(--dile-calendar-wheel-text-color, color-mix(in srgb, var(--dile-calendar-day-text-color, #303030) 60%, transparent));
                --dile-wheel-picker-selected-text-color: var(--dile-calendar-wheel-selected-text-color, var(--dile-calendar-day-text-color, #303030));
                --dile-wheel-picker-band-background-color: var(--dile-calendar-wheel-band-background-color, var(--dile-calendar-day-background-color, rgba(90, 90, 90, 0.08)));
            }
            .month-year-columns {
                flex: 1;
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            .month-year-accept {
                flex-shrink: 0;
                align-self: center;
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
            .month-year-accept:hover {
                background-color: var(--dile-calendar-day-background-color, rgba(90, 90, 90, 0.08));
            }
            .month-year-accept:focus-visible {
                outline: 2px solid var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
                outline-offset: 2px;
            }
            .month-year-accept svg {
                width: 18px;
                height: 18px;
                fill: currentColor;
            }
            .month-wheel {
                flex: 3;
            }
            .year-wheel {
                flex: 2;
            }
            .u-sr-only {
                position: absolute;
                top: 0;
                width: 1px;
                height: 1px;
                overflow: hidden;
                clip-path: inset(100%);
                clip: rect(1px, 1px, 1px, 1px);
                white-space: nowrap;
                border: 0;
                margin: 0;
                padding: 0;
            }
        `;
    }

    constructor() {
        super();
        this.selectedDate = undefined;
        this.centralDate = normalizeDate(new Date());
        this.__defaultCentralDate = this.centralDate;
        this.minDate = new Date(EARLIEST_DATE);
        this.maxDate = new Date(LATEST_DATE);
        this.disableDates = noDisabledDates;
        this.firstDayOfWeek = 0;
        this.weekdayHeaderNotation = 'short';
        this.locale = '';
        this.monthYearAcceptLabel = 'OK';
        this.selection = 'single';
        this.visibleMonths = 1;
        this.hideOutsideDays = false;
        this.__firstMonthIndex = null;
        this.rangeStart = null;
        this.rangeEnd = null;
        this.messages = {};
        this.__monthYearOpen = false;
        this.__previewDate = null;
        this.__announcement = '';
        this.__monthItemsCache = { key: '', items: [] };
        this.__yearItemsCache = { key: '', items: [] };
    }

    willUpdate(changedProperties) {
        super.willUpdate(changedProperties);
        // Empty or invalid values are replaced by the defaults.
        if (!isValidDate(this.minDate)) {
            this.minDate = new Date(EARLIEST_DATE);
        }
        if (!isValidDate(this.maxDate)) {
            this.maxDate = new Date(LATEST_DATE);
        }
        if (typeof this.disableDates !== 'function') {
            this.disableDates = noDisabledDates;
        }
        if (!isValidDate(this.centralDate)) {
            this.centralDate = normalizeDate(new Date());
        }
        if (this.selectedDate !== undefined && !isValidDate(this.selectedDate)) {
            this.selectedDate = undefined;
        }
        if (!isValidDate(this.rangeStart)) {
            this.rangeStart = null;
        }
        if (!isValidDate(this.rangeEnd) || !this.rangeStart) {
            this.rangeEnd = null;
        }
        if (changedProperties.has('selection') || changedProperties.has('rangeStart') || changedProperties.has('rangeEnd')) {
            this.__previewDate = null;
        }
        if (!this.hasUpdated) {
            // Without a centralDate of its own, the calendar starts on the selected date.
            const initialSelection = this.isRangeMode ? this.rangeStart : this.selectedDate;
            if (this.centralDate === this.__defaultCentralDate && initialSelection) {
                this.centralDate = normalizeDate(initialSelection);
            }
            if (!this.isEnabledDate(this.centralDate)) {
                this.centralDate = this.findNearestEnabledDate(this.centralDate);
            }
            this.__initialCentralDate = this.centralDate;
            this.__syncVisibleMonths();
            return;
        }
        const limitsChanged = ['minDate', 'maxDate', 'disableDates'].some(name => changedProperties.has(name));
        if (limitsChanged && !this.isEnabledDate(this.centralDate)) {
            this.centralDate = this.findNearestEnabledDate(this.centralDate);
        }
        this.__syncVisibleMonths();
    }

    /** Number of months shown: visibleMonths as an integer from 1 to 12 */
    get monthCount() {
        const count = Math.trunc(Number(this.visibleMonths));
        return Number.isFinite(count) ? Math.min(Math.max(count, 1), MAX_VISIBLE_MONTHS) : 1;
    }

    /** True when the days of the previous and next months are not shown in the grids */
    get outsideDaysHidden() {
        return this.hideOutsideDays || this.monthCount > 1;
    }

    /** First day of each visible month, in order */
    get visibleMonthDates() {
        const first = this.__firstMonthIndex ?? monthIndexOf(this.centralDate);
        const months = [];
        for (let i = 0; i < this.monthCount; i++) {
            months.push(monthFromIndex(first + i));
        }
        return months;
    }

    /**
     * Moves the window of visible months so that it contains the centralDate (the focused day)
     * and, when possible, doesn't show months completely out of minDate / maxDate.
     * The window only moves when the centralDate leaves it.
     */
    __syncVisibleMonths() {
        const count = this.monthCount;
        const central = monthIndexOf(this.centralDate);
        let first = this.__firstMonthIndex ?? central;
        if (count === 1 || central < first) {
            first = central;
        } else if (central > first + count - 1) {
            first = central - count + 1;
        }
        const maxMonth = monthIndexOf(this.maxDate);
        const minMonth = monthIndexOf(this.minDate);
        if (first + count - 1 > maxMonth) {
            first = maxMonth - count + 1;
        }
        if (first < minMonth) {
            first = minMonth;
        }
        this.__firstMonthIndex = first;
    }

    /** Moves the window of visible months, then the centralDate the same number of months */
    __shiftMonths(months) {
        this.__firstMonthIndex = (this.__firstMonthIndex ?? monthIndexOf(this.centralDate)) + months;
        this.centralDate = clampDate(addMonths(this.centralDate, months), this.minDate, this.maxDate);
        this.requestUpdate();
    }

    render() {
        return html`
            <div class="calendar" role="application" @keydown="${this.__onCalendarKeydown}">
                ${this.renderNavigation()}
                <div class="calendar-body ${this.__monthYearOpen ? 'month-year-open' : ''}">
                    ${this.renderGrid()}
                    ${this.__monthYearOpen ? this.__renderMonthYearLayer() : nothing}
                </div>
                <div class="u-sr-only" role="status" aria-live="polite">${this.__announcement}</div>
            </div>
        `;
    }

    /** true when the calendar selects a range of dates */
    get isRangeMode() {
        return this.selection === 'range';
    }

    /** Locale in use: `locale` or, when it is empty, the language of the page (closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, `lang` of the document), or `en-GB`. It sets the names of the months and days and the dates read by assistive technologies. */
    get resolvedLocale() {
        return resolveDateLocale(this.locale, this);
    }

    /** Texts of the calendar in its language, with the `messages` property over the built-in ones */
    get calendarMessages() {
        const language = this.resolvedLocale.slice(0, 2).toLowerCase();
        return { ...CALENDAR_MESSAGES.en, ...CALENDAR_MESSAGES[language], ...this.messages };
    }

    /** Date of the focused day, or null when no day has the focus */
    get focusedDate() {
        return this.shadowRoot?.activeElement?.classList.contains('calendar__day-button') ? this.centralDate : null;
    }

    /** `true` while the month and year columns are shown. Read-only. */
    get monthYearPickerOpened() {
        return this.__monthYearOpen;
    }

    /** Shows the next month, keeping the day when possible, without going out of `maxDate`. */
    goToNextMonth() {
        this.__shiftMonths(1);
    }

    /** Shows the previous month, keeping the day when possible, without going out of `minDate`. */
    goToPreviousMonth() {
        this.__shiftMonths(-1);
    }

    /** Shows the same month of the next year, without going out of `maxDate`. */
    goToNextYear() {
        this.__shiftMonths(12);
    }

    /** Shows the same month of the previous year, without going out of `minDate`. */
    goToPreviousYear() {
        this.__shiftMonths(-12);
    }

    /**
     * Shows the month of the given date, or of the nearest enabled date. With several visible months,
     * that month is the first one, unless maxDate doesn't allow it.
     * @param {Date} [date] defaults to today
     */
    goToDate(date = new Date()) {
        const target = isValidDate(date) ? normalizeDate(date) : normalizeDate(new Date());
        this.centralDate = this.isEnabledDate(target) ? target : this.findNearestEnabledDate(target);
        // With several visible months, the month of the date is the first one (when the limits allow it)
        this.__firstMonthIndex = monthIndexOf(this.centralDate);
        this.requestUpdate();
    }

    /**
     * Shows the date and moves the focus to it.
     * @param {Date} date
     */
    async focusDate(date) {
        this.centralDate = normalizeDate(date);
        await this.updateComplete;
        this.focusCentralDate();
    }

    /** Moves the focus to the day that has tabindex="0" (the centralDate) */
    focusCentralDate() {
        this.shadowRoot?.querySelector('#js-content-wrapper [tabindex="0"]')?.focus();
    }

    /** Moves the focus to the selected date (the start of the range in range mode), if there is one */
    async focusSelectedDate() {
        const date = this.isRangeMode ? this.rangeStart : this.selectedDate;
        if (isValidDate(date)) {
            await this.focusDate(date);
        }
    }

    /**
     * Goes back to the initial date (the selected date when there is one) and focuses it.
     */
    initCentralDate() {
        const selected = this.isRangeMode ? this.rangeStart : this.selectedDate;
        if (isValidDate(selected)) {
            this.focusSelectedDate();
            return;
        }
        const initial = this.__initialCentralDate || normalizeDate(new Date());
        this.focusDate(this.isEnabledDate(initial) ? initial : this.findNearestEnabledDate(initial));
    }

    /**
     * Checks whether a day can be selected.
     * @param {Date} date
     * @returns {boolean} true when the day can be selected: between minDate and maxDate and not disabled by disableDates
     */
    isEnabledDate(date) {
        if (!isValidDate(date)) {
            return false;
        }
        const key = dayKey(date);
        if (key < dayKey(this.minDate) || key > dayKey(this.maxDate)) {
            return false;
        }
        return !this.disableDates(normalizeDate(date));
    }

    /**
     * Nearest enabled date, searching up to 750 days before and after the date.
     * When there is none, returns the date moved inside minDate / maxDate.
     * @param {Date} [date] defaults to the centralDate
     * @returns {Date}
     */
    findNearestEnabledDate(date = this.centralDate) {
        return this.__findEnabledDate(date, 'both');
    }

    /**
     * First enabled date from the given date onwards (up to 750 days later).
     * @param {Date} [date] defaults to the centralDate
     * @returns {Date}
     */
    findNextEnabledDate(date = this.centralDate) {
        return this.__findEnabledDate(date, 'future');
    }

    /**
     * Last enabled date until the given date (up to 750 days before).
     * @param {Date} [date] defaults to the centralDate
     * @returns {Date}
     */
    findPreviousEnabledDate(date = this.centralDate) {
        return this.__findEnabledDate(date, 'past');
    }

    __findEnabledDate(date, mode) {
        const start = isValidDate(date) ? date : normalizeDate(new Date());
        return findEnabledDate(start, day => this.isEnabledDate(day), { mode, min: this.minDate, max: this.maxDate })
            || clampDate(start, this.minDate, this.maxDate);
    }

    /**
     * Shows the month and year selection layer instead of the days grid.
     * @param {'month'|'year'} focusColumn column that receives the focus
     */
    async openMonthYearPicker(focusColumn = 'year') {
        this.__monthYearOpen = true;
        await this.updateComplete;
        const wheel = this.shadowRoot.querySelector(focusColumn === 'month' ? '.month-wheel' : '.year-wheel');
        await wheel?.updateComplete;
        wheel?.focus();
    }

    /**
     * Hides the month and year selection layer and shows the days grid again.
     */
    closeMonthYearPicker() {
        this.__monthYearOpen = false;
    }

    // ---------- Navigation ----------

    /**
     * Template of the header with the month and year navigation.
     * @protected
     */
    renderNavigation() {
        const monthNames = getMonthNames(this.resolvedLocale);
        const firstMonth = this.visibleMonthDates[0];
        const month = monthNames[firstMonth.getMonth()];
        const year = firstMonth.getFullYear();
        return html`
            <div class="calendar__navigation">
                <div class="calendar__navigation__month">
                    ${this.__renderNavigationButton('previous', 'Month')}
                    <h2 class="calendar__navigation-heading" id="month" aria-atomic="true">
                        ${this.__renderToggle('month', month, this.__fieldLabel('month'))}
                    </h2>
                    ${this.__renderNavigationButton('next', 'Month')}
                </div>
                <div class="calendar__navigation__year">
                    ${this.__renderNavigationButton('previous', 'FullYear')}
                    <h2 class="calendar__navigation-heading" id="year" aria-atomic="true">
                        ${this.__renderToggle('year', year, this.__fieldLabel('year'))}
                    </h2>
                    ${this.__renderNavigationButton('next', 'FullYear')}
                </div>
            </div>
        `;
    }

    /** Content of the "previous" buttons */
    _previousIconTemplate() {
        return html`&lt;`;
    }

    /** Content of the "next" buttons */
    _nextIconTemplate() {
        return html`&gt;`;
    }

    __navigationDisabled(direction, type) {
        const months = this.visibleMonthDates;
        const first = months[0];
        const last = months[months.length - 1];
        const year = this.centralDate.getFullYear();
        if (type === 'Month') {
            return direction === 'previous'
                ? dayKey(createDate(first.getFullYear(), first.getMonth(), 0)) < dayKey(this.minDate)
                : dayKey(createDate(last.getFullYear(), last.getMonth() + 1, 1)) > dayKey(this.maxDate);
        }
        return direction === 'previous'
            ? year - 1 < this.minDate.getFullYear()
            : year + 1 > this.maxDate.getFullYear();
    }

    __renderNavigationButton(direction, type) {
        const step = direction === 'previous' ? -1 : 1;
        const target = clampDate(
            type === 'Month' ? addMonths(this.centralDate, step) : addYears(this.centralDate, step),
            this.minDate,
            this.maxDate,
        );
        const monthName = getMonthNames(this.resolvedLocale)[target.getMonth()];
        const label = `${this.calendarMessages[`${direction}${type}`]}, ${monthName} ${target.getFullYear()}`;
        const action = () => {
            if (type === 'Month') {
                direction === 'previous' ? this.goToPreviousMonth() : this.goToNextMonth();
            } else {
                direction === 'previous' ? this.goToPreviousYear() : this.goToNextYear();
            }
        };
        return html`
            <button
                type="button"
                class="calendar__${direction}-button"
                aria-label="${label}"
                title="${label}"
                @click="${action}"
                ?disabled="${this.__navigationDisabled(direction, type)}"
            >${direction === 'previous' ? this._previousIconTemplate() : this._nextIconTemplate()}</button>
        `;
    }

    __renderToggle(column, text, fieldLabel) {
        return html`
            <button
                type="button"
                class="calendar__navigation-toggle calendar__navigation-toggle--${column}"
                aria-expanded="${this.__monthYearOpen ? 'true' : 'false'}"
                aria-controls="month-year-layer"
                aria-label="${fieldLabel}: ${text}"
                title="${fieldLabel}"
                @click="${() => this.__toggleMonthYear(column)}"
            >${text}</button>
        `;
    }

    // ---------- Days grid ----------

    /**
     * Template of the grids of the visible months.
     * @protected
     */
    renderGrid() {
        const months = this.visibleMonthDates;
        return html`
            <div
                id="js-content-wrapper"
                class="calendar__months"
                @click="${this.__onGridClick}"
                @keydown="${this.__onGridKeydown}"
                @mouseover="${this.__onGridPointer}"
                @mouseleave="${this.__onGridLeave}"
            >
                ${months.map((monthDate, index) => this.renderMonthGrid(monthDate, index, months.length > 1))}
            </div>
        `;
    }

    /**
     * Grid of the days of a month.
     * @param {Date} monthDate - first day of the month
     * @param {number} index - position of the month among the visible ones
     * @param {boolean} withTitle - true to show the name of the month above the grid (several visible months)
     */
    renderMonthGrid(monthDate, index, withTitle) {
        const locale = this.resolvedLocale;
        const notation = WEEKDAY_NOTATIONS.includes(this.weekdayHeaderNotation) ? this.weekdayHeaderNotation : 'short';
        const headers = getWeekdayNames(locale, notation, this.firstDayOfWeek);
        const longNames = getWeekdayNames(locale, 'long', this.firstDayOfWeek);
        const weeks = createMonthGrid(monthDate, this.firstDayOfWeek);
        const titleId = `month-title-${index}`;
        return html`
            <div class="calendar__month">
                ${withTitle
                    ? html`<div class="calendar__month-title" id="${titleId}">${formatWithIntl(monthDate, locale, { month: 'long', year: 'numeric' })}</div>`
                    : nothing}
                <table
                    role="grid"
                    aria-readonly="true"
                    aria-multiselectable="${this.isRangeMode ? 'true' : nothing}"
                    class="calendar__grid"
                    aria-labelledby="${withTitle ? titleId : 'month year'}"
                >
                    <thead>
                        <tr role="row">
                            ${headers.map((header, i) => html`
                                <th role="columnheader" class="calendar__weekday-header" scope="col" aria-label="${longNames[i]}">${header}</th>
                            `)}
                        </tr>
                    </thead>
                    <tbody>
                        ${weeks.map(week => {
                            const days = week.map(date => this.createDay(date, monthDate));
                            const empty = days.every(day => day.hidden);
                            return html`
                                <tr role="row" aria-hidden="${empty ? 'true' : nothing}">${days.map(day => this.renderDay(day))}</tr>
                            `;
                        })}
                    </tbody>
                </table>
            </div>
        `;
    }

    /**
     * Data of a day of the grid, used by renderDay().
     * @param {Date} date
     * @param {Date} [monthDate] - a day of the month of the grid (the centralDate by default)
     * @returns {Object} day data
     */
    createDay(date, monthDate = this.centralDate) {
        const today = normalizeDate(new Date());
        const key = dayKey(date);
        const centralMonth = monthDate.getFullYear() * 100 + monthDate.getMonth();
        const month = date.getFullYear() * 100 + date.getMonth();
        const range = this.__rangeBounds();
        const inBounds = Boolean(range && range.end && isDayInRange(date, range.start, range.end));
        const isStart = Boolean(range && isSameDay(date, range.start));
        const isEnd = Boolean(range && range.end && isSameDay(date, range.end));
        const selected = this.__selectedRange();
        const selectedStart = Boolean(selected && isSameDay(date, selected.start));
        const selectedEnd = Boolean(selected && selected.end && isSameDay(date, selected.end));
        const disabledInfo = this.__disabledInfo(date);
        return {
            date,
            dayNumber: date.getDate(),
            central: isSameDay(date, this.centralDate),
            previousMonth: month < centralMonth,
            currentMonth: month === centralMonth,
            nextMonth: month > centralMonth,
            hidden: month !== centralMonth && this.outsideDaysHidden,
            today: key === dayKey(today),
            past: key < dayKey(today),
            future: key > dayKey(today),
            selected: !this.isRangeMode && isSameDay(date, this.selectedDate),
            disabled: disabledInfo !== '',
            disabledInfo,
            rangeStart: isStart,
            rangeEnd: isEnd,
            inRange: Boolean(inBounds && !isStart && !isEnd),
            rangePreview: Boolean(range && range.preview && inBounds && !isSameDay(date, this.rangeStart)),
            selectedRangeStart: selectedStart,
            selectedRangeEnd: selectedEnd,
            inSelectedRange: Boolean(selected && selected.end && !selectedStart && !selectedEnd
                && isDayInRange(date, selected.start, selected.end)),
        };
    }

    /**
     * Template of a day of the grid. Override it, or renderDayContent(), to add marks to the days.
     * @param {Object} day - data returned by createDay()
     */
    renderDay(day) {
        if (day.hidden) {
            // Days of other months, when they are hidden: an empty cell, ignored by assistive technologies
            return html`<td class="calendar__day-cell calendar__day-cell--empty" aria-hidden="true"></td>`;
        }
        const pressed = day.selected || day.selectedRangeStart || day.selectedRangeEnd || day.inSelectedRange;
        return html`
            <td role="gridcell" class="calendar__day-cell" ?current-month="${day.currentMonth}">
                <div
                    role="button"
                    .date="${day.date}"
                    class="calendar__day-button"
                    tabindex="${day.central ? '0' : '-1'}"
                    aria-pressed="${pressed ? 'true' : 'false'}"
                    aria-current="${day.today ? 'date' : nothing}"
                    aria-disabled="${day.disabled ? 'true' : 'false'}"
                    ?selected="${day.selected}"
                    ?past="${day.past}"
                    ?today="${day.today}"
                    ?future="${day.future}"
                    ?previous-month="${day.previousMonth}"
                    ?current-month="${day.currentMonth}"
                    ?next-month="${day.nextMonth}"
                    ?range-start="${day.rangeStart}"
                    ?range-end="${day.rangeEnd}"
                    ?in-range="${day.inRange}"
                    ?range-preview="${day.rangePreview}"
                >${this.renderDayContent(day)}</div>
            </td>
        `;
    }

    /**
     * Content of the button of a day: the visible number and the text for assistive technologies.
     * @param {Object} day - data returned by createDay()
     */
    renderDayContent(day) {
        return html`
            <span class="calendar__day-button__text">${day.dayNumber}</span>
            <span class="u-sr-only">${this.__dayDescription(day)}</span>
        `;
    }

    __dayDescription(day) {
        const messages = this.calendarMessages;
        const parts = [formatWithIntl(day.date, this.resolvedLocale, FULL_DATE)];
        if (day.selectedRangeStart) {
            parts.push(messages.rangeStart);
        }
        if (day.selectedRangeEnd) {
            parts.push(messages.rangeEnd);
        }
        if (day.inSelectedRange) {
            parts.push(messages.inRange);
        }
        if (day.disabledInfo) {
            parts.push(day.disabledInfo);
        }
        return parts.join('. ');
    }

    __disabledInfo(date) {
        const messages = this.calendarMessages;
        const key = dayKey(date);
        if (key < dayKey(this.minDate)) {
            return messages.beforeDisabledDate.replace('{date}', this.__longDate(this.minDate));
        }
        if (key > dayKey(this.maxDate)) {
            return messages.afterDisabledDate.replace('{date}', this.__longDate(this.maxDate));
        }
        return this.disableDates(normalizeDate(date)) ? messages.defaultDisabledDate : '';
    }

    __longDate(date) {
        return formatWithIntl(date, this.resolvedLocale, LONG_DATE);
    }

    __formatRange(start, end) {
        if (isSameDay(start, end)) {
            return this.__longDate(start);
        }
        const formatter = dateFormatter(this.resolvedLocale, LONG_DATE);
        if (typeof formatter.formatRange === 'function') {
            return formatter.formatRange(start, end).replace(/[‎‏]/g, '').replace(/[  ]/g, ' ');
        }
        return `${this.__longDate(start)} – ${this.__longDate(end)}`;
    }

    /** Selected range, in order: { start, end } (end is null until it is chosen), or null */
    __selectedRange() {
        if (!this.isRangeMode || !this.rangeStart) {
            return null;
        }
        if (!this.rangeEnd) {
            return { start: this.rangeStart, end: null };
        }
        const [start, end] = orderDates(this.rangeStart, this.rangeEnd);
        return { start, end };
    }

    /** Start and end of the range to paint, with the preview while the end is being chosen */
    __rangeBounds() {
        if (!this.isRangeMode || !this.rangeStart) {
            return null;
        }
        if (this.rangeEnd) {
            const [start, end] = orderDates(this.rangeStart, this.rangeEnd);
            return { start, end, preview: false };
        }
        if (this.__previewDate) {
            const [start, end] = orderDates(this.rangeStart, this.__previewDate);
            return { start, end, preview: true };
        }
        return { start: this.rangeStart, end: null, preview: false };
    }

    __onGridClick(e) {
        const button = dayButtonOf(e);
        if (button && button.getAttribute('aria-disabled') !== 'true') {
            this.__selectDate(button.date);
        }
    }

    __onGridPointer(e) {
        if (!this.isRangeMode || !this.rangeStart || this.rangeEnd) {
            return;
        }
        const button = dayButtonOf(e);
        if (button && button.getAttribute('aria-disabled') !== 'true' && !isSameDay(button.date, this.__previewDate)) {
            this.__previewDate = button.date;
        }
    }

    __onGridLeave() {
        if (this.__previewDate && !this.focusedDate) {
            this.__previewDate = null;
        }
    }

    __onGridKeydown(e) {
        const button = dayButtonOf(e);
        if (!button) {
            return;
        }
        const date = this.centralDate;
        let target;
        switch (e.key) {
            case 'ArrowLeft':
                target = addDays(date, -1);
                break;
            case 'ArrowRight':
                target = addDays(date, 1);
                break;
            case 'ArrowUp':
                target = addDays(date, -7);
                break;
            case 'ArrowDown':
                target = addDays(date, 7);
                break;
            case 'PageUp':
                target = e.altKey || e.shiftKey ? addYears(date, -1) : addMonths(date, -1);
                break;
            case 'PageDown':
                target = e.altKey || e.shiftKey ? addYears(date, 1) : addMonths(date, 1);
                break;
            case 'Home':
                target = startOfWeek(date, this.firstDayOfWeek);
                break;
            case 'End':
                target = endOfWeek(date, this.firstDayOfWeek);
                break;
            case 'Enter':
            case ' ':
                e.preventDefault();
                if (button.getAttribute('aria-disabled') !== 'true') {
                    this.__selectDate(button.date);
                }
                return;
            default:
                return;
        }
        e.preventDefault();
        this.__moveFocus(target);
    }

    async __moveFocus(date) {
        const target = clampDate(date, this.minDate, this.maxDate);
        this.centralDate = target;
        if (this.isRangeMode && this.rangeStart && !this.rangeEnd) {
            this.__previewDate = target;
        }
        await this.updateComplete;
        this.focusCentralDate();
    }

    __selectDate(date) {
        const day = normalizeDate(date);
        this.centralDate = day;
        if (this.isRangeMode) {
            this.__selectRangeDate(day);
        } else {
            this.selectedDate = day;
            for (const name of ['dile-calendar-date-selected', 'user-selected-date-changed']) {
                // 'user-selected-date-changed' is the deprecated name, dispatched too during 4.x.
                this.dispatchEvent(new CustomEvent(name, {
                    detail: { selectedDate: day },
                }));
            }
        }
        // When the grid shows another month, the focused element gets another date: keep the focus on the selected day.
        this.updateComplete.then(() => {
            if (this.focusedDate) {
                this.focusCentralDate();
            }
        });
    }

    __selectRangeDate(day) {
        const messages = this.calendarMessages;
        this.__previewDate = null;
        if (!this.rangeStart || this.rangeEnd) {
            this.rangeStart = day;
            this.rangeEnd = null;
            this.__announcement = messages.rangeStartSelected.replace('{date}', this.__longDate(day));
        } else {
            const [start, end] = orderDates(this.rangeStart, day);
            this.rangeStart = start;
            this.rangeEnd = end;
            this.__announcement = messages.rangeSelected.replace('{range}', this.__formatRange(start, end));
        }
        for (const name of ['dile-calendar-range-selected', 'user-selected-range-changed']) {
            // 'user-selected-range-changed' is the deprecated name, dispatched too during 4.x.
            this.dispatchEvent(new CustomEvent(name, {
                detail: { start: this.rangeStart, end: this.rangeEnd },
            }));
        }
    }

    // ---------- Month and year layer ----------

    __renderMonthYearLayer() {
        return html`
            <div
                id="month-year-layer"
                class="month-year-layer"
                @dile-wheel-picker-changed="${this.__stopEvent}"
                @element-changed="${this.__stopEvent}"
            >
                <div class="month-year-columns">
                <dile-wheel-picker
                    class="month-wheel"
                    label="${this.__fieldLabel('month')}"
                    .items="${this.__monthItems()}"
                    .value="${this.visibleMonthDates[0].getMonth()}"
                    @dile-wheel-picker-changed="${this.__onMonthChanged}"
                ></dile-wheel-picker>
                <dile-wheel-picker
                    class="year-wheel"
                    label="${this.__fieldLabel('year')}"
                    .items="${this.__yearItems()}"
                    .value="${this.visibleMonthDates[0].getFullYear()}"
                    @dile-wheel-picker-changed="${this.__onYearChanged}"
                ></dile-wheel-picker>
                </div>
                <button
                    type="button"
                    class="month-year-accept"
                    aria-label="${this.monthYearAcceptLabel}"
                    title="${this.monthYearAcceptLabel}"
                    @click="${this.__acceptMonthYear}"
                ><svg viewBox="0 0 24 24" aria-hidden="true">${checkIcon}</svg></button>
            </div>
        `;
    }

    __fieldLabel(field) {
        const fallback = field === 'year' ? 'Year' : 'Month';
        try {
            return new Intl.DisplayNames([this.resolvedLocale], { type: 'dateTimeField' }).of(field) || fallback;
        } catch (e) {
            return fallback;
        }
    }

    __monthItems() {
        const year = this.visibleMonthDates[0].getFullYear();
        const names = getMonthNames(this.resolvedLocale);
        const minKey = dayKey(this.minDate);
        const maxKey = dayKey(this.maxDate);
        const key = [names.join(), year, minKey, maxKey].join('|');
        if (this.__monthItemsCache.key !== key) {
            const items = names.map((label, month) => {
                const firstDay = dayKey(createDate(year, month, 1));
                const lastDay = dayKey(createDate(year, month + 1, 0));
                return { value: month, label, disabled: lastDay < minKey || firstDay > maxKey };
            });
            this.__monthItemsCache = { key, items };
        }
        return this.__monthItemsCache.items;
    }

    __yearRange() {
        const currentYear = new Date().getFullYear();
        let from = Number.isFinite(this.minYear) ? this.minYear : currentYear - DEFAULT_YEAR_RANGE;
        let to = Number.isFinite(this.maxYear) ? this.maxYear : currentYear + DEFAULT_YEAR_RANGE;
        from = Math.max(from, this.minDate.getFullYear());
        to = Math.min(to, this.maxDate.getFullYear());
        const centralYear = this.visibleMonthDates[0].getFullYear();
        return { from: Math.min(from, centralYear), to: Math.max(to, centralYear) };
    }

    __yearItems() {
        const { from, to } = this.__yearRange();
        const key = `${from}|${to}`;
        if (this.__yearItemsCache.key !== key) {
            const items = [];
            for (let year = from; year <= to; year++) {
                items.push(year);
            }
            this.__yearItemsCache = { key, items };
        }
        return this.__yearItemsCache.items;
    }

    __toggleMonthYear(column) {
        if (this.__monthYearOpen) {
            this.closeMonthYearPicker();
        } else {
            this.openMonthYearPicker(column);
        }
    }

    __acceptMonthYear() {
        this.closeMonthYearPicker();
        this.updateComplete.then(() => {
            this.shadowRoot.querySelector('.calendar__navigation-toggle--year')?.focus();
        });
    }

    __stopEvent(e) {
        e.stopPropagation();
    }

    __onMonthChanged(e) {
        this.__setCentralMonthYear(this.visibleMonthDates[0].getFullYear(), Number(e.detail.value));
    }

    __onYearChanged(e) {
        this.__setCentralMonthYear(Number(e.detail.value), this.visibleMonthDates[0].getMonth());
    }

    __setCentralMonthYear(year, month) {
        if (!Number.isFinite(year) || !Number.isFinite(month)) {
            return;
        }
        // The chosen month becomes the first visible month
        this.centralDate = clampDate(setMonthYear(this.centralDate, year, month), this.minDate, this.maxDate);
        this.__firstMonthIndex = monthIndexOf(this.centralDate);
        this.requestUpdate();
    }

    __onCalendarKeydown(e) {
        if (!this.__monthYearOpen) {
            return;
        }
        const inLayer = e.composedPath().some(node => node.id === 'month-year-layer');
        if (e.key === 'Escape' || (e.key === 'Enter' && inLayer)) {
            e.preventDefault();
            e.stopPropagation();
            const column = e.composedPath().some(node => node.classList?.contains('month-wheel')) ? 'month' : 'year';
            this.closeMonthYearPicker();
            this.updateComplete.then(() => {
                this.shadowRoot.querySelector(`.calendar__navigation-toggle--${column}`)?.focus();
            });
        }
    }
}
