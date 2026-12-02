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

const dayButtonOf = (e) => e.composedPath().find(node => node.classList?.contains('calendar__day-button'));

/**
 * Calendar to select a date (selection="single", the default) or a range of dates (selection="range").
 *
 * @fires user-selected-date-changed - single mode: the user selected a day. detail: { selectedDate }
 * @fires user-selected-range-changed - range mode: the user selected the start or the end of the range. detail: { start, end }
 */
export class DileCalendar extends LitElement {
    static get properties() {
        return {
            selectedDate: { attribute: false },
            centralDate: { attribute: false },
            minDate: { attribute: false },
            maxDate: { attribute: false },
            disableDates: { attribute: false },
            firstDayOfWeek: { type: Number },
            weekdayHeaderNotation: { type: String },
            locale: { type: String },
            minYear: { type: Number },
            maxYear: { type: Number },
            monthYearAcceptLabel: { type: String },
            selection: { type: String, reflect: true },
            rangeStart: { attribute: false },
            rangeEnd: { attribute: false },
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
                border: 1px solid green;
            }
            .calendar__day-button:focus {
                border: 1px solid blue;
                outline: none;
            }
            .calendar__day-button[selected] {
                background: #ccc;
            }
            .calendar__day-button[today] {
                background-color: var(--dile-calendar-today-background-color, rgba(90, 90, 90, 0.20));
            }
            .calendar__day-button[next-month],
            .calendar__day-button[previous-month] {
                color: var(--dile-calendar-out-day-text-color, #777);
                opacity: 0.6;
            }
            .calendar__day-button[aria-disabled='true'] {
                background-color: #fff;
                color: #eee;
                outline: none;
                cursor: default;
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
            return;
        }
        const limitsChanged = ['minDate', 'maxDate', 'disableDates'].some(name => changedProperties.has(name));
        if (limitsChanged && !this.isEnabledDate(this.centralDate)) {
            this.centralDate = this.findNearestEnabledDate(this.centralDate);
        }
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

    /** Locale used for the names of the months and days and the dates read by assistive technologies */
    get effectiveLocale() {
        return resolveDateLocale(this.locale);
    }

    /** Texts of the calendar in its language, with the `messages` property over the built-in ones */
    get calendarMessages() {
        const language = this.effectiveLocale.slice(0, 2).toLowerCase();
        return { ...CALENDAR_MESSAGES.en, ...CALENDAR_MESSAGES[language], ...this.messages };
    }

    /** Date of the focused day, or null when no day has the focus */
    get focusedDate() {
        return this.shadowRoot?.activeElement?.classList.contains('calendar__day-button') ? this.centralDate : null;
    }

    get monthYearPickerOpened() {
        return this.__monthYearOpen;
    }

    goToNextMonth() {
        this.centralDate = clampDate(addMonths(this.centralDate, 1), this.minDate, this.maxDate);
    }

    goToPreviousMonth() {
        this.centralDate = clampDate(addMonths(this.centralDate, -1), this.minDate, this.maxDate);
    }

    goToNextYear() {
        this.centralDate = clampDate(addYears(this.centralDate, 1), this.minDate, this.maxDate);
    }

    goToPreviousYear() {
        this.centralDate = clampDate(addYears(this.centralDate, -1), this.minDate, this.maxDate);
    }

    /**
     * Shows the month of the given date, or of the nearest enabled date.
     * @param {Date} [date] defaults to today
     */
    goToDate(date = new Date()) {
        const target = isValidDate(date) ? normalizeDate(date) : normalizeDate(new Date());
        this.centralDate = this.isEnabledDate(target) ? target : this.findNearestEnabledDate(target);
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

    renderNavigation() {
        const monthNames = getMonthNames(this.effectiveLocale);
        const month = monthNames[this.centralDate.getMonth()];
        const year = this.centralDate.getFullYear();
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
        const year = this.centralDate.getFullYear();
        const month = this.centralDate.getMonth();
        if (type === 'Month') {
            return direction === 'previous'
                ? dayKey(createDate(year, month, 0)) < dayKey(this.minDate)
                : dayKey(createDate(year, month + 1, 1)) > dayKey(this.maxDate);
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
        const monthName = getMonthNames(this.effectiveLocale)[target.getMonth()];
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

    renderGrid() {
        const locale = this.effectiveLocale;
        const notation = WEEKDAY_NOTATIONS.includes(this.weekdayHeaderNotation) ? this.weekdayHeaderNotation : 'short';
        const headers = getWeekdayNames(locale, notation, this.firstDayOfWeek);
        const longNames = getWeekdayNames(locale, 'long', this.firstDayOfWeek);
        const weeks = createMonthGrid(this.centralDate, this.firstDayOfWeek);
        return html`
            <div
                id="js-content-wrapper"
                @click="${this.__onGridClick}"
                @keydown="${this.__onGridKeydown}"
                @mouseover="${this.__onGridPointer}"
                @mouseleave="${this.__onGridLeave}"
            >
                <table
                    role="grid"
                    aria-readonly="true"
                    aria-multiselectable="${this.isRangeMode ? 'true' : nothing}"
                    class="calendar__grid"
                    aria-labelledby="month year"
                >
                    <thead>
                        <tr role="row">
                            ${headers.map((header, i) => html`
                                <th role="columnheader" class="calendar__weekday-header" scope="col" aria-label="${longNames[i]}">${header}</th>
                            `)}
                        </tr>
                    </thead>
                    <tbody>
                        ${weeks.map(week => html`
                            <tr role="row">${week.map(date => this.renderDay(this.createDay(date)))}</tr>
                        `)}
                    </tbody>
                </table>
            </div>
        `;
    }

    /**
     * Data of a day of the grid, used by renderDay().
     * @param {Date} date
     * @returns {Object} day data
     */
    createDay(date) {
        const today = normalizeDate(new Date());
        const key = dayKey(date);
        const centralMonth = this.centralDate.getFullYear() * 100 + this.centralDate.getMonth();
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
        const parts = [formatWithIntl(day.date, this.effectiveLocale, FULL_DATE)];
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
        return formatWithIntl(date, this.effectiveLocale, LONG_DATE);
    }

    __formatRange(start, end) {
        if (isSameDay(start, end)) {
            return this.__longDate(start);
        }
        const formatter = dateFormatter(this.effectiveLocale, LONG_DATE);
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
            this.dispatchEvent(new CustomEvent('user-selected-date-changed', {
                detail: { selectedDate: day },
            }));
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
        this.dispatchEvent(new CustomEvent('user-selected-range-changed', {
            detail: { start: this.rangeStart, end: this.rangeEnd },
        }));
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
                    .value="${this.centralDate.getMonth()}"
                    @dile-wheel-picker-changed="${this.__onMonthChanged}"
                ></dile-wheel-picker>
                <dile-wheel-picker
                    class="year-wheel"
                    label="${this.__fieldLabel('year')}"
                    .items="${this.__yearItems()}"
                    .value="${this.centralDate.getFullYear()}"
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
            return new Intl.DisplayNames([this.effectiveLocale], { type: 'dateTimeField' }).of(field) || fallback;
        } catch (e) {
            return fallback;
        }
    }

    __monthItems() {
        const year = this.centralDate.getFullYear();
        const names = getMonthNames(this.effectiveLocale);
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
        const centralYear = this.centralDate.getFullYear();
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
        this.__setCentralMonthYear(this.centralDate.getFullYear(), Number(e.detail.value));
    }

    __onYearChanged(e) {
        this.__setCentralMonthYear(Number(e.detail.value), this.centralDate.getMonth());
    }

    __setCentralMonthYear(year, month) {
        if (!Number.isFinite(year) || !Number.isFinite(month)) {
            return;
        }
        this.centralDate = clampDate(setMonthYear(this.centralDate, year, month), this.minDate, this.maxDate);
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
