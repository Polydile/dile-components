import { describe, it, expect, afterEach } from 'vitest';
import './calendar.js';

describe('dile-calendar', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderCalendar(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-calendar');
    await el.updateComplete;
    return el;
  }

  it('renders the month navigation and day grid', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.calendar__navigation')).toBeTruthy();
    expect(el.shadowRoot.querySelectorAll('.calendar__day-button').length).toBeGreaterThan(0);
  });

  it('has accessible navigation buttons with aria-label', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    await el.updateComplete;

    const prevButtons = el.shadowRoot.querySelectorAll('.calendar__previous-button');
    const nextButtons = el.shadowRoot.querySelectorAll('.calendar__next-button');

    expect(prevButtons.length).toBe(2); // Year and Month prev
    expect(nextButtons.length).toBe(2); // Year and Month next

    prevButtons.forEach(btn => {
      expect(btn.getAttribute('aria-label')).toBeTruthy();
    });
    nextButtons.forEach(btn => {
      expect(btn.getAttribute('aria-label')).toBeTruthy();
    });
  });

  it('has accessible grid semantics and screen-reader day labels', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    await el.updateComplete;

    const gridcells = el.shadowRoot.querySelectorAll('[role="gridcell"]');
    expect(gridcells.length).toBeGreaterThan(0);

    const dayButtons = el.shadowRoot.querySelectorAll('.calendar__day-button[role="button"]');
    expect(dayButtons.length).toBeGreaterThan(0);

    const srLabels = el.shadowRoot.querySelectorAll('.calendar__day-button .u-sr-only');
    expect(srLabels.length).toBe(dayButtons.length);
    expect(srLabels[0].textContent.trim().length).toBeGreaterThan(0);
    expect(getComputedStyle(el.shadowRoot.querySelector('.calendar__day-button__text')).fontWeight).toBe('400');
  });

  it('supports roving tabindex where only one active date has tabindex 0', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    await el.updateComplete;

    const focusableDays = el.shadowRoot.querySelectorAll('.calendar__day-button[tabindex="0"]');
    expect(focusableDays.length).toBe(1);

    const unfocusableDays = el.shadowRoot.querySelectorAll('.calendar__day-button[tabindex="-1"]');
    expect(unfocusableDays.length).toBeGreaterThan(0);
  });

  async function openMonthYear(el, column = 'year') {
    el.shadowRoot.querySelector(`.calendar__navigation-toggle--${column}`).click();
    await el.updateComplete;
    const monthWheel = el.shadowRoot.querySelector('.month-wheel');
    const yearWheel = el.shadowRoot.querySelector('.year-wheel');
    await monthWheel?.updateComplete;
    await yearWheel?.updateComplete;
    return { monthWheel, yearWheel };
  }

  function chooseWheelValue(wheel, value) {
    const option = [...wheel.shadowRoot.querySelectorAll('[role="option"]')]
      .find(o => o.textContent.trim() === String(value));
    option.click();
  }

  function keydown(target, key) {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));
  }

  it('opens the month and year layer from the header and hides the days', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    el.centralDate = new Date(2026, 0, 15);
    await el.updateComplete;

    const yearToggle = el.shadowRoot.querySelector('.calendar__navigation-toggle--year');
    expect(yearToggle.textContent.trim()).toBe('2026');
    expect(yearToggle.getAttribute('aria-expanded')).toBe('false');
    expect(el.shadowRoot.querySelector('.month-year-layer')).toBeNull();

    const { monthWheel, yearWheel } = await openMonthYear(el);
    expect(el.monthYearPickerOpened).toBe(true);
    expect(yearToggle.getAttribute('aria-expanded')).toBe('true');
    expect(monthWheel.items).toHaveLength(12);
    expect(monthWheel.value).toBe(0);
    expect(yearWheel.value).toBe(2026);
    expect(el.shadowRoot.activeElement).toBe(yearWheel);
    expect(getComputedStyle(el.shadowRoot.getElementById('js-content-wrapper')).visibility).toBe('hidden');

    yearToggle.click();
    await el.updateComplete;
    expect(el.monthYearPickerOpened).toBe(false);
    expect(el.shadowRoot.querySelector('.month-year-layer')).toBeNull();
  });

  it('changes month and year from the wheels and allows selecting a date before 1970', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    el.centralDate = new Date(2026, 0, 15);
    await el.updateComplete;
    let selectionEvents = 0;
    let wheelEventsOutside = 0;
    el.addEventListener('dile-calendar-date-selected', () => selectionEvents++);
    el.addEventListener('dile-wheel-picker-changed', () => wheelEventsOutside++);
    el.addEventListener('element-changed', () => wheelEventsOutside++);

    const { monthWheel, yearWheel } = await openMonthYear(el);
    chooseWheelValue(yearWheel, 1940);
    await el.updateComplete;
    chooseWheelValue(monthWheel, monthWheel.items[4].label);
    await el.updateComplete;

    expect(el.centralDate.getFullYear()).toBe(1940);
    expect(el.centralDate.getMonth()).toBe(4);
    expect(el.centralDate.getDate()).toBe(15);
    expect(el.selectedDate).toBeUndefined();
    expect(selectionEvents).toBe(0);
    expect(wheelEventsOutside).toBe(0);

    keydown(yearWheel, 'Enter');
    await el.updateComplete;
    expect(el.monthYearPickerOpened).toBe(false);
    expect(el.shadowRoot.activeElement).toBe(el.shadowRoot.querySelector('.calendar__navigation-toggle--year'));

    const dayButton = [...el.shadowRoot.querySelectorAll('.calendar__day-button')]
      .find(button => button.date.getFullYear() === 1940
        && button.date.getMonth() === 4
        && button.date.getDate() === 15);
    dayButton.click();
    await el.updateComplete;
    expect(el.selectedDate.getFullYear()).toBe(1940);
  });

  it('keeps the day valid when the new month is shorter', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    el.centralDate = new Date(2024, 0, 31);
    await el.updateComplete;

    const { monthWheel } = await openMonthYear(el, 'month');
    expect(el.shadowRoot.activeElement).toBe(monthWheel);
    chooseWheelValue(monthWheel, monthWheel.items[1].label);
    await el.updateComplete;

    expect(el.centralDate.getMonth()).toBe(1);
    expect(el.centralDate.getDate()).toBe(29);
  });

  it('closes the layer with the accept button', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    el.centralDate = new Date(2026, 0, 15);
    await el.updateComplete;

    const { yearWheel } = await openMonthYear(el);
    chooseWheelValue(yearWheel, 2000);
    await el.updateComplete;

    const accept = el.shadowRoot.querySelector('.month-year-accept');
    expect(accept.getAttribute('aria-label')).toBe('OK');
    accept.click();
    await el.updateComplete;

    expect(el.monthYearPickerOpened).toBe(false);
    expect(el.centralDate.getFullYear()).toBe(2000);
    expect(el.shadowRoot.activeElement).toBe(el.shadowRoot.querySelector('.calendar__navigation-toggle--year'));
  });

  it('closes the layer with Escape without propagating the key', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    let escapesOutside = 0;
    window.addEventListener('keydown', function listener(e) {
      if (e.key === 'Escape') escapesOutside++;
    }, { once: true });

    const { monthWheel } = await openMonthYear(el, 'month');
    keydown(monthWheel, 'Escape');
    await el.updateComplete;

    expect(el.monthYearPickerOpened).toBe(false);
    expect(escapesOutside).toBe(0);
    expect(el.shadowRoot.activeElement).toBe(el.shadowRoot.querySelector('.calendar__navigation-toggle--month'));
  });

  it('limits the years with minYear, maxYear, minDate and maxDate', async () => {
    const el = await renderCalendar('<dile-calendar min-year="1900"></dile-calendar>');
    el.minYear = 1990;
    el.maxYear = 2030;
    el.centralDate = new Date(2026, 0, 15);
    await el.updateComplete;

    let { yearWheel } = await openMonthYear(el);
    expect(yearWheel.items[0]).toBe(1990);
    expect(yearWheel.items.at(-1)).toBe(2030);

    el.minDate = new Date(2000, 5, 10);
    el.maxDate = new Date(2027, 2, 1);
    await el.updateComplete;
    await yearWheel.updateComplete;
    expect(yearWheel.items[0]).toBe(2000);
    expect(yearWheel.items.at(-1)).toBe(2027);

    chooseWheelValue(yearWheel, 2000);
    await el.updateComplete;
    const monthWheel = el.shadowRoot.querySelector('.month-wheel');
    await monthWheel.updateComplete;
    expect(monthWheel.items[4].disabled).toBe(true);
    expect(monthWheel.items[5].disabled).toBe(false);
    expect(el.centralDate >= el.minDate).toBe(true);
  });

  it('enables the days of years before 1901', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    el.centralDate = new Date(1850, 11, 15);
    await el.updateComplete;

    const currentMonthDays = [...el.shadowRoot.querySelectorAll('.calendar__day-button')]
      .filter(button => button.date.getFullYear() === 1850 && button.date.getMonth() === 11);
    expect(currentMonthDays).toHaveLength(31);
    expect(currentMonthDays.every(button => button.getAttribute('aria-disabled') === 'false')).toBe(true);

    currentMonthDays[14].click();
    await el.updateComplete;
    expect(el.selectedDate.getFullYear()).toBe(1850);
    expect(el.selectedDate.getDate()).toBe(15);
  });

  it('uses a range of 100 years around the current year by default', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    const { yearWheel } = await openMonthYear(el);
    const currentYear = new Date().getFullYear();
    expect(yearWheel.items[0]).toBe(currentYear - 100);
    expect(yearWheel.items.at(-1)).toBe(currentYear + 100);
  });

  function focusedDay(el) {
    return el.shadowRoot.querySelector('.calendar__day-button[tabindex="0"]');
  }

  async function pressOnDay(el, key, options = {}) {
    focusedDay(el).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, ...options }));
    await el.updateComplete;
  }

  const ymd = date => [date.getFullYear(), date.getMonth() + 1, date.getDate()];

  it('navigates days with keyboard arrow keys and keeps a single focusable day', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    el.centralDate = new Date(2026, 0, 15);
    await el.updateComplete;
    focusedDay(el).focus();

    await pressOnDay(el, 'ArrowRight');
    expect(el.centralDate.getDate()).toBe(16);
    await pressOnDay(el, 'ArrowLeft');
    expect(el.centralDate.getDate()).toBe(15);
    await pressOnDay(el, 'ArrowDown');
    expect(el.centralDate.getDate()).toBe(22);
    await pressOnDay(el, 'ArrowUp');
    expect(el.centralDate.getDate()).toBe(15);

    expect(el.shadowRoot.querySelectorAll('.calendar__day-button[tabindex="0"]')).toHaveLength(1);
    expect(el.shadowRoot.activeElement).toBe(focusedDay(el));
    expect(el.shadowRoot.activeElement.date.getDate()).toBe(15);
  });

  it('changes month and year with PageUp / PageDown and goes to the week limits with Home / End', async () => {
    const el = await renderCalendar('<dile-calendar firstDayOfWeek="1"></dile-calendar>');
    el.centralDate = new Date(2024, 0, 31);
    await el.updateComplete;

    await pressOnDay(el, 'PageDown');
    expect(ymd(el.centralDate)).toEqual([2024, 2, 29]);
    await pressOnDay(el, 'PageUp');
    expect(ymd(el.centralDate)).toEqual([2024, 1, 29]);
    await pressOnDay(el, 'PageDown', { altKey: true });
    expect(ymd(el.centralDate)).toEqual([2025, 1, 29]);
    await pressOnDay(el, 'PageUp', { altKey: true });
    expect(ymd(el.centralDate)).toEqual([2024, 1, 29]);

    // Monday 29 January 2024: the week goes from Monday 29 to Sunday 4 February
    await pressOnDay(el, 'End');
    expect(ymd(el.centralDate)).toEqual([2024, 2, 4]);
    await pressOnDay(el, 'Home');
    expect(ymd(el.centralDate)).toEqual([2024, 1, 29]);
  });

  it('does not move the focus out of minDate and maxDate', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    el.minDate = new Date(2024, 0, 10);
    el.maxDate = new Date(2024, 0, 20);
    el.centralDate = new Date(2024, 0, 12);
    await el.updateComplete;

    await pressOnDay(el, 'ArrowUp');
    expect(ymd(el.centralDate)).toEqual([2024, 1, 10]);
    await pressOnDay(el, 'PageDown');
    expect(ymd(el.centralDate)).toEqual([2024, 1, 20]);
  });

  it('selects the focused day with Enter and Space', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    el.centralDate = new Date(2024, 0, 15);
    await el.updateComplete;
    const selected = [];
    el.addEventListener('dile-calendar-date-selected', e => selected.push(ymd(e.detail.selectedDate)));

    await pressOnDay(el, 'Enter');
    await pressOnDay(el, 'ArrowRight');
    await pressOnDay(el, ' ');

    expect(selected).toEqual([[2024, 1, 15], [2024, 1, 16]]);
    expect(ymd(el.selectedDate)).toEqual([2024, 1, 16]);
  });

  it('works with the years 0-99', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    const date = new Date(2000, 0, 1);
    date.setFullYear(50, 2, 15);
    el.centralDate = date;
    await el.updateComplete;

    const days = [...el.shadowRoot.querySelectorAll('.calendar__day-button[current-month]')];
    expect(days).toHaveLength(31);
    expect(days.every(day => day.date.getFullYear() === 50 && day.getAttribute('aria-disabled') === 'false')).toBe(true);
    await pressOnDay(el, 'PageDown');
    expect(ymd(el.centralDate)).toEqual([50, 4, 15]);
    expect(el.minDate.getFullYear()).toBe(1);
  });

  it('describes unavailable days with the limits and accepts custom messages', async () => {
    const el = await renderCalendar('<dile-calendar locale="es-ES"></dile-calendar>');
    el.centralDate = new Date(2024, 0, 15);
    el.minDate = new Date(2024, 0, 10);
    el.disableDates = date => date.getDate() === 16;
    await el.updateComplete;
    const day = n => [...el.shadowRoot.querySelectorAll('.calendar__day-button[current-month]')][n - 1];

    expect(day(9).querySelector('.u-sr-only').textContent).toContain('10 de enero de 2024');
    expect(day(16).querySelector('.u-sr-only').textContent).toContain('Esta fecha no está disponible');
    expect(el.shadowRoot.querySelector('.calendar__next-button').getAttribute('aria-label')).toBe('Mes siguiente, febrero 2024');

    el.messages = { defaultDisabledDate: 'Cerrado' };
    await el.updateComplete;
    expect(day(16).querySelector('.u-sr-only').textContent).toContain('Cerrado');
  });

  it('moves the centralDate to an enabled date when the limits change and accepts empty limits', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    el.centralDate = new Date(2024, 0, 15);
    await el.updateComplete;

    el.minDate = new Date(2024, 1, 1);
    await el.updateComplete;
    expect(ymd(el.centralDate)).toEqual([2024, 2, 1]);

    el.minDate = undefined;
    el.maxDate = null;
    el.disableDates = undefined;
    await el.updateComplete;
    expect(el.minDate.getFullYear()).toBe(1);
    expect(el.maxDate instanceof Date).toBe(true);
    expect(typeof el.disableDates).toBe('function');
    expect(el.shadowRoot.querySelectorAll('.calendar__day-button[aria-disabled="true"]')).toHaveLength(0);
  });

  it('renders the weekdays starting on firstDayOfWeek with the long name as label', async () => {
    const el = await renderCalendar('<dile-calendar firstDayOfWeek="1" locale="en-GB"></dile-calendar>');
    const headers = [...el.shadowRoot.querySelectorAll('.calendar__weekday-header')];
    expect(headers.map(header => header.textContent.trim())).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    expect(headers[0].getAttribute('aria-label')).toBe('Monday');
  });

  it('lets subclasses add content to the days with renderDayContent()', async () => {
    const { DileCalendar } = await import('./src/DileCalendar.js');
    const { html } = await import('lit');
    class HolidayCalendar extends DileCalendar {
      renderDayContent(day) {
        return html`${super.renderDayContent(day)}${day.date.getDate() === 25 ? html`<span class="holiday">*</span>` : ''}`;
      }
    }
    if (!customElements.get('holiday-calendar')) {
      customElements.define('holiday-calendar', HolidayCalendar);
    }
    document.body.innerHTML = '<holiday-calendar></holiday-calendar>';
    const el = document.body.querySelector('holiday-calendar');
    el.centralDate = new Date(2024, 11, 10);
    await el.updateComplete;
    const marked = el.shadowRoot.querySelectorAll('.calendar__day-button[current-month] .holiday');
    expect(marked).toHaveLength(1);
  });

  describe('range selection', () => {
    function dayButton(el, year, month, day) {
      return [...el.shadowRoot.querySelectorAll('.calendar__day-button')]
        .find(button => button.date.getFullYear() === year
          && button.date.getMonth() === month
          && button.date.getDate() === day);
    }

    async function renderRange() {
      const el = await renderCalendar('<dile-calendar selection="range" locale="en-GB"></dile-calendar>');
      el.centralDate = new Date(2024, 2, 15);
      await el.updateComplete;
      return el;
    }

    it('selects the start with the first click and the end with the second one', async () => {
      const el = await renderRange();
      const events = [];
      let singleEvents = 0;
      el.addEventListener('dile-calendar-range-selected', e => events.push(e.detail));
      el.addEventListener('dile-calendar-date-selected', () => singleEvents++);

      dayButton(el, 2024, 2, 3).click();
      await el.updateComplete;
      expect(ymd(el.rangeStart)).toEqual([2024, 3, 3]);
      expect(el.rangeEnd).toBeNull();
      expect(dayButton(el, 2024, 2, 3).hasAttribute('range-start')).toBe(true);

      dayButton(el, 2024, 2, 10).click();
      await el.updateComplete;
      expect(ymd(el.rangeEnd)).toEqual([2024, 3, 10]);

      expect(events).toHaveLength(2);
      expect(events[0].end).toBeNull();
      expect(ymd(events[1].start)).toEqual([2024, 3, 3]);
      expect(ymd(events[1].end)).toEqual([2024, 3, 10]);
      expect(singleEvents).toBe(0);
      expect(el.selectedDate).toBeUndefined();

      const start = dayButton(el, 2024, 2, 3);
      const middle = dayButton(el, 2024, 2, 6);
      const end = dayButton(el, 2024, 2, 10);
      expect(start.hasAttribute('range-start')).toBe(true);
      expect(end.hasAttribute('range-end')).toBe(true);
      expect(middle.hasAttribute('in-range')).toBe(true);
      expect(dayButton(el, 2024, 2, 11).hasAttribute('in-range')).toBe(false);
      [start, middle, end].forEach(day => expect(day.getAttribute('aria-pressed')).toBe('true'));
      expect(start.querySelector('.u-sr-only').textContent).toContain('Start of the range');
      expect(end.querySelector('.u-sr-only').textContent).toContain('End of the range');
      expect(middle.querySelector('.u-sr-only').textContent).toContain('In the range');
      expect(el.shadowRoot.querySelector('[role="grid"]').getAttribute('aria-multiselectable')).toBe('true');
    });

    it('swaps the dates when the end is before the start and starts a new range with a third click', async () => {
      const el = await renderRange();
      dayButton(el, 2024, 2, 20).click();
      dayButton(el, 2024, 2, 5).click();
      await el.updateComplete;
      expect(ymd(el.rangeStart)).toEqual([2024, 3, 5]);
      expect(ymd(el.rangeEnd)).toEqual([2024, 3, 20]);

      dayButton(el, 2024, 2, 25).click();
      await el.updateComplete;
      expect(ymd(el.rangeStart)).toEqual([2024, 3, 25]);
      expect(el.rangeEnd).toBeNull();
      expect(el.shadowRoot.querySelectorAll('[in-range]')).toHaveLength(0);
    });

    it('announces the start and the selected range in a live region', async () => {
      const el = await renderRange();
      const live = el.shadowRoot.querySelector('[aria-live="polite"]');
      dayButton(el, 2024, 2, 3).click();
      await el.updateComplete;
      expect(live.textContent).toContain('Range start: 3 March 2024');
      dayButton(el, 2024, 2, 10).click();
      await el.updateComplete;
      expect(live.textContent.replace(/\s+/g, ' ')).toContain('Selected range: 3');
      expect(live.textContent).toContain('10 March 2024');
    });

    it('previews the range while the pointer or the keyboard moves to the end', async () => {
      const el = await renderRange();
      dayButton(el, 2024, 2, 3).click();
      await el.updateComplete;

      dayButton(el, 2024, 2, 6).dispatchEvent(new MouseEvent('mouseover', { bubbles: true, composed: true }));
      await el.updateComplete;
      expect(dayButton(el, 2024, 2, 5).hasAttribute('range-preview')).toBe(true);
      expect(dayButton(el, 2024, 2, 6).hasAttribute('range-end')).toBe(true);
      expect(dayButton(el, 2024, 2, 5).getAttribute('aria-pressed')).toBe('false');
      expect(el.rangeEnd).toBeNull();

      el.shadowRoot.getElementById('js-content-wrapper').dispatchEvent(new MouseEvent('mouseleave'));
      await el.updateComplete;
      expect(el.shadowRoot.querySelectorAll('[range-preview]')).toHaveLength(0);

      await pressOnDay(el, 'ArrowDown');
      expect(dayButton(el, 2024, 2, 9).hasAttribute('range-preview')).toBe(true);
      expect(dayButton(el, 2024, 2, 10).hasAttribute('range-end')).toBe(true);
      await pressOnDay(el, 'Enter');
      expect(ymd(el.rangeEnd)).toEqual([2024, 3, 10]);
      expect(el.shadowRoot.querySelectorAll('[range-preview]')).toHaveLength(0);
    });

    it('accepts a range set by code and ignores unavailable days', async () => {
      const el = await renderRange();
      el.maxDate = new Date(2024, 2, 20);
      el.rangeStart = new Date(2024, 2, 12);
      el.rangeEnd = new Date(2024, 2, 8);
      await el.updateComplete;
      expect(dayButton(el, 2024, 2, 8).hasAttribute('range-start')).toBe(true);
      expect(dayButton(el, 2024, 2, 12).hasAttribute('range-end')).toBe(true);

      let events = 0;
      el.addEventListener('dile-calendar-range-selected', () => events++);
      dayButton(el, 2024, 2, 25).click();
      await el.updateComplete;
      expect(events).toBe(0);
    });
  });

  it('selects date when clicking a day button', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    await el.updateComplete;

    let selectedDate = null;
    el.addEventListener('dile-calendar-date-selected', (e) => {
      selectedDate = e.detail.selectedDate;
    });

    const activeDayButton = el.shadowRoot.querySelector('.calendar__day-button[tabindex="0"]');
    activeDayButton.click();
    await el.updateComplete;

    expect(selectedDate).toBeTruthy();
    expect(selectedDate instanceof Date).toBe(true);
  });

  it('marks selected and unavailable dates and ignores clicks on unavailable dates', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    const selectedDate = new Date(2024, 0, 15);
    el.centralDate = selectedDate;
    el.selectedDate = selectedDate;
    el.minDate = new Date(2024, 0, 10);
    el.maxDate = new Date(2024, 0, 20);
    el.disableDates = date => date.getDate() === 16;
    await el.updateComplete;

    const findDayButton = day => [...el.shadowRoot.querySelectorAll('.calendar__day-button')]
      .find(button => button.date.getFullYear() === 2024
        && button.date.getMonth() === 0
        && button.date.getDate() === day);
    const selectedButton = findDayButton(15);
    const beforeMinButton = findDayButton(9);
    const afterMaxButton = findDayButton(21);
    const disabledButton = findDayButton(16);
    let selectionEvents = 0;
    el.addEventListener('dile-calendar-date-selected', () => selectionEvents++);

    expect(selectedButton.hasAttribute('selected')).toBe(true);
    expect(selectedButton.getAttribute('aria-pressed')).toBe('true');
    expect(beforeMinButton.getAttribute('aria-disabled')).toBe('true');
    expect(afterMaxButton.getAttribute('aria-disabled')).toBe('true');
    expect(disabledButton.getAttribute('aria-disabled')).toBe('true');

    beforeMinButton.click();
    disabledButton.click();
    await el.updateComplete;

    expect(el.selectedDate).toEqual(selectedDate);
    expect(selectionEvents).toBe(0);
  });

  it('navigates next and previous months and years', async () => {
    const el = await renderCalendar('<dile-calendar></dile-calendar>');
    el.centralDate = new Date(2026, 5, 15); // June 2026
    await el.updateComplete;

    const yearNavigation = el.shadowRoot.querySelector('.calendar__navigation__year');
    expect(getComputedStyle(yearNavigation).display).toBe('flex');
    const yearToggle = el.shadowRoot.querySelector('.calendar__navigation-toggle--year').getBoundingClientRect();
    const monthToggle = el.shadowRoot.querySelector('.calendar__navigation-toggle--month').getBoundingClientRect();
    expect(Math.abs((yearToggle.top + yearToggle.bottom) / 2
      - (monthToggle.top + monthToggle.bottom) / 2)).toBeLessThan(1);

    yearNavigation.querySelector('.calendar__previous-button').click();
    await el.updateComplete;
    expect(el.centralDate.getFullYear()).toBe(2025);

    yearNavigation.querySelector('.calendar__next-button').click();
    await el.updateComplete;
    expect(el.centralDate.getFullYear()).toBe(2026);

    el.goToNextMonth();
    await el.updateComplete;
    expect(el.centralDate.getMonth()).toBe(6); // July

    el.goToPreviousMonth();
    await el.updateComplete;
    expect(el.centralDate.getMonth()).toBe(5); // June

    el.goToNextYear();
    await el.updateComplete;
    expect(el.centralDate.getFullYear()).toBe(2027);

    el.goToPreviousYear();
    await el.updateComplete;
    expect(el.centralDate.getFullYear()).toBe(2026);
  });

  describe('hideOutsideDays and visibleMonths', () => {
    const buttons = el => [...el.shadowRoot.querySelectorAll('.calendar__day-button')];
    const findDay = (el, year, month, day) => buttons(el).find(button => button.date.getFullYear() === year
      && button.date.getMonth() === month && button.date.getDate() === day);

    async function render(attributes, central = new Date(2024, 2, 15)) {
      const el = await renderCalendar(`<dile-calendar locale="en-GB" ${attributes}></dile-calendar>`);
      el.centralDate = central;
      await el.updateComplete;
      return el;
    }

    it('shows the days of the previous and next months by default', async () => {
      const el = await render('');
      expect(buttons(el)).toHaveLength(42);
      expect(el.shadowRoot.querySelectorAll('.calendar__day-cell--empty')).toHaveLength(0);
    });

    it('hides the outside days with empty cells ignored by assistive technologies', async () => {
      const el = await render('hideOutsideDays');
      // March 2024 has 31 days
      expect(buttons(el)).toHaveLength(31);
      expect(buttons(el).every(button => button.date.getMonth() === 2)).toBe(true);
      const empty = el.shadowRoot.querySelectorAll('.calendar__day-cell--empty');
      expect(empty).toHaveLength(11);
      empty.forEach(cell => {
        expect(cell.getAttribute('aria-hidden')).toBe('true');
        expect(cell.textContent.trim()).toBe('');
      });
      const hiddenRows = () => [...el.shadowRoot.querySelectorAll('tbody tr')].filter(row => row.getAttribute('aria-hidden') === 'true');
      expect(hiddenRows()).toHaveLength(0);
      // February 2026 starts on Sunday and has 28 days: the last two weeks are empty
      el.centralDate = new Date(2026, 1, 10);
      await el.updateComplete;
      expect(hiddenRows()).toHaveLength(2);
    });

    it('keeps the keyboard on visible days when the outside days are hidden', async () => {
      const el = await render('hideOutsideDays', new Date(2024, 2, 1));
      await el.focusDate(new Date(2024, 2, 1));
      await pressOnDay(el, 'ArrowLeft');
      expect(ymd(el.centralDate)).toEqual([2024, 2, 29]);
      const focused = focusedDay(el);
      expect(ymd(focused.date)).toEqual([2024, 2, 29]);
      expect(el.shadowRoot.activeElement).toBe(focused);
      expect(buttons(el).every(button => button.date.getMonth() === 1)).toBe(true);
    });

    it('renders several months with their titles, one focusable day and no outside days', async () => {
      const el = await render('visibleMonths="2"');
      const grids = el.shadowRoot.querySelectorAll('[role="grid"]');
      expect(grids).toHaveLength(2);
      const titles = [...el.shadowRoot.querySelectorAll('.calendar__month-title')].map(title => title.textContent);
      expect(titles).toEqual(['March 2024', 'April 2024']);
      expect(grids[0].getAttribute('aria-labelledby')).toBe('month-title-0');
      expect(grids[1].getAttribute('aria-labelledby')).toBe('month-title-1');
      expect(buttons(el)).toHaveLength(31 + 30);
      expect(el.shadowRoot.querySelectorAll('.calendar__day-button[tabindex="0"]')).toHaveLength(1);
      expect(el.shadowRoot.querySelectorAll('[aria-live]')).toHaveLength(1);
      expect(el.shadowRoot.querySelector('.calendar__navigation-toggle--month').textContent).toBe('March');
    });

    it('moves the focus across the months and the window only when the focus leaves it', async () => {
      const el = await render('visibleMonths="2"');
      await el.focusDate(new Date(2024, 2, 31));
      await pressOnDay(el, 'ArrowRight');
      expect(ymd(el.centralDate)).toEqual([2024, 4, 1]);
      expect(el.visibleMonthDates.map(date => date.getMonth())).toEqual([2, 3]);
      expect(el.shadowRoot.activeElement.date.getMonth()).toBe(3);

      await el.focusDate(new Date(2024, 3, 30));
      await pressOnDay(el, 'ArrowRight');
      expect(ymd(el.centralDate)).toEqual([2024, 5, 1]);
      expect(el.visibleMonthDates.map(date => date.getMonth())).toEqual([3, 4]);

      await pressOnDay(el, 'PageUp');
      await pressOnDay(el, 'PageUp');
      expect(ymd(el.centralDate)).toEqual([2024, 3, 1]);
      expect(el.visibleMonthDates.map(date => date.getMonth())).toEqual([2, 3]);
    });

    it('moves the window one month with the navigation buttons and stops at the limits', async () => {
      const el = await render('visibleMonths="2"');
      el.minDate = new Date(2024, 1, 10);
      el.maxDate = new Date(2024, 4, 20);
      await el.updateComplete;
      const next = () => el.shadowRoot.querySelectorAll('.calendar__next-button')[0];
      const previous = () => el.shadowRoot.querySelectorAll('.calendar__previous-button')[0];

      next().click();
      await el.updateComplete;
      expect(el.visibleMonthDates.map(date => date.getMonth())).toEqual([3, 4]);
      expect(next().disabled).toBe(true);

      previous().click();
      await el.updateComplete;
      previous().click();
      await el.updateComplete;
      expect(el.visibleMonthDates.map(date => date.getMonth())).toEqual([1, 2]);
      expect(previous().disabled).toBe(true);
    });

    it('does not show months after maxDate when it can avoid it', async () => {
      const el = await render('visibleMonths="2"');
      el.maxDate = new Date(2024, 2, 20);
      el.goToDate(new Date(2024, 2, 18));
      await el.updateComplete;
      expect(el.visibleMonthDates.map(date => date.getMonth())).toEqual([1, 2]);
      expect(el.shadowRoot.activeElement).toBeNull();
    });

    it('shows the month of goToDate first and the month chosen in the month column first', async () => {
      const el = await render('visibleMonths="2"');
      el.goToDate(new Date(2024, 3, 20));
      await el.updateComplete;
      expect(el.visibleMonthDates.map(date => date.getMonth())).toEqual([3, 4]);

      const { monthWheel } = await openMonthYear(el, 'month');
      monthWheel.dispatchEvent(new CustomEvent('dile-wheel-picker-changed', { detail: { value: 8 }, bubbles: true, composed: true }));
      await el.updateComplete;
      expect(el.visibleMonthDates.map(date => date.getMonth())).toEqual([8, 9]);
    });

    it('previews and selects a range across two months', async () => {
      const el = await render('visibleMonths="2" selection="range"');
      findDay(el, 2024, 2, 28).click();
      await el.updateComplete;
      findDay(el, 2024, 3, 3).dispatchEvent(new MouseEvent('mouseover', { bubbles: true, composed: true }));
      await el.updateComplete;
      expect(findDay(el, 2024, 2, 30).hasAttribute('range-preview')).toBe(true);
      expect(findDay(el, 2024, 3, 2).hasAttribute('range-preview')).toBe(true);

      findDay(el, 2024, 3, 3).click();
      await el.updateComplete;
      expect(ymd(el.rangeEnd)).toEqual([2024, 4, 3]);
      expect(findDay(el, 2024, 2, 31).hasAttribute('in-range')).toBe(true);
      expect(findDay(el, 2024, 3, 1).hasAttribute('in-range')).toBe(true);
      expect(el.shadowRoot.querySelectorAll('[range-start]')).toHaveLength(1);
      expect(el.shadowRoot.querySelectorAll('[range-end]')).toHaveLength(1);
    });
  });

  describe('event names', () => {
    function dayButton(el, year, month, day) {
      return [...el.shadowRoot.querySelectorAll('.calendar__day-button')]
        .find(button => button.date.getFullYear() === year
          && button.date.getMonth() === month
          && button.date.getDate() === day);
    }

    function listen(el, names) {
      const events = [];
      names.forEach(name => el.addEventListener(name, () => events.push(name)));
      return events;
    }

    it('dispatches dile-calendar-date-selected and the deprecated user-selected-date-changed', async () => {
      const el = await renderCalendar('<dile-calendar></dile-calendar>');
      el.centralDate = new Date(2024, 2, 15);
      await el.updateComplete;
      const events = listen(el, ['dile-calendar-date-selected', 'user-selected-date-changed']);

      dayButton(el, 2024, 2, 3).click();

      expect(events).toEqual(['dile-calendar-date-selected', 'user-selected-date-changed']);
    });

    it('dispatches dile-calendar-range-selected and the deprecated user-selected-range-changed', async () => {
      const el = await renderCalendar('<dile-calendar selection="range"></dile-calendar>');
      el.centralDate = new Date(2024, 2, 15);
      await el.updateComplete;
      const events = listen(el, ['dile-calendar-range-selected', 'user-selected-range-changed']);

      dayButton(el, 2024, 2, 3).click();

      expect(events).toEqual(['dile-calendar-range-selected', 'user-selected-range-changed']);
    });
  });

  describe('colors of the days', () => {
    const SELECTED_COLORS = '--dile-calendar-selected-background-color: rgb(1, 2, 3); --dile-calendar-selected-text-color: rgb(4, 5, 6)';
    const DISABLED_COLORS = '--dile-calendar-disabled-day-background-color: rgb(7, 8, 9); --dile-calendar-disabled-day-text-color: rgb(10, 11, 12)';

    async function renderSelected(selectedDate, { style = '', centralDate = selectedDate, disableDates } = {}) {
      const el = await renderCalendar(`<dile-calendar style="${style}"></dile-calendar>`);
      Object.assign(el, { selectedDate, centralDate, ...(disableDates && { disableDates }) });
      await el.updateComplete;
      const { backgroundColor, color } = getComputedStyle(el.shadowRoot.querySelector('.calendar__day-button[selected]'));
      return [backgroundColor, color];
    }

    it('fills the selected day with the primary color by default, also today and the days of other months', async () => {
      const day = new Date(2024, 2, 15);
      const filled = ['rgb(37, 99, 235)', 'rgb(255, 255, 255)'];
      expect(await renderSelected(day)).toEqual(filled);
      expect(await renderSelected(new Date())).toEqual(filled);
      expect(await renderSelected(new Date(2024, 1, 29), { centralDate: day })).toEqual(filled);
      expect(await renderSelected(day, { disableDates: () => true })).toEqual(['rgb(255, 255, 255)', 'rgb(238, 238, 238)']);
    });

    it('takes the primary colors of the theme for the selected day', async () => {
      const style = '--dile-primary-color: rgb(1, 2, 3); --dile-on-primary-color: rgb(4, 5, 6)';
      expect(await renderSelected(new Date(2024, 2, 15), { style })).toEqual(['rgb(1, 2, 3)', 'rgb(4, 5, 6)']);
    });

    it('uses the colors of the selected day also for today and the days of other months', async () => {
      const day = new Date(2024, 2, 15);
      const colors = ['rgb(1, 2, 3)', 'rgb(4, 5, 6)'];
      expect(await renderSelected(day, { style: SELECTED_COLORS })).toEqual(colors);
      expect(await renderSelected(new Date(), { style: SELECTED_COLORS })).toEqual(colors);
      expect(await renderSelected(new Date(2024, 1, 29), { style: SELECTED_COLORS, centralDate: day })).toEqual(colors);
    });

    it('uses the colors of the disabled days, also when the day is selected', async () => {
      const style = `${SELECTED_COLORS}; ${DISABLED_COLORS}`;
      const colors = ['rgb(7, 8, 9)', 'rgb(10, 11, 12)'];
      expect(await renderSelected(new Date(2024, 2, 15), { style, disableDates: () => true })).toEqual(colors);
      expect(await renderSelected(new Date(), { style, disableDates: () => true })).toEqual(colors);
    });

    it('draws the focus outside the day, with its own color, so it is not confused with the ring of today', async () => {
      const el = await renderCalendar('<dile-calendar style="--dile-calendar-day-focus-border-color: rgb(1, 2, 3)"></dile-calendar>');
      const day = el.shadowRoot.querySelector('.calendar__day-button[tabindex="0"]');
      expect(day.hasAttribute('today')).toBe(true);
      day.focus();
      const style = getComputedStyle(day);
      expect([style.outlineStyle, style.outlineColor, style.outlineOffset]).toEqual(['solid', 'rgb(1, 2, 3)', '1px']);
      expect(style.boxShadow).toBe('rgb(37, 99, 235) 0px 0px 0px 2px inset');
      el.removeAttribute('style');
      expect(getComputedStyle(day).outlineColor).toBe('rgb(0, 0, 255)');
    });
  });

  describe('today', () => {
    function today(el) {
      return el.shadowRoot.querySelector('.calendar__day-button[today]');
    }

    function look(day) {
      const style = getComputedStyle(day);
      return {
        background: style.backgroundColor,
        ring: style.boxShadow,
        weight: getComputedStyle(day.querySelector('.calendar__day-button__text')).fontWeight,
      };
    }

    it('is marked with a ring and the number in bold, without a fill', async () => {
      const el = await renderCalendar('<dile-calendar></dile-calendar>');
      const other = el.shadowRoot.querySelector('.calendar__day-button[current-month]:not([today])');
      expect(look(today(el))).toEqual({
        background: getComputedStyle(other).backgroundColor,
        ring: 'rgb(37, 99, 235) 0px 0px 0px 2px inset',
        weight: '700',
      });
      expect(look(other)).toEqual({ background: 'rgba(90, 90, 90, 0.08)', ring: 'none', weight: '400' });
    });

    it('is different from the selected day', async () => {
      const el = await renderCalendar('<dile-calendar></dile-calendar>');
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      el.selectedDate = tomorrow;
      await el.updateComplete;
      const selected = look(el.shadowRoot.querySelector('.calendar__day-button[selected]'));
      expect(selected).toEqual({ background: 'rgb(37, 99, 235)', ring: 'none', weight: '700' });
      expect(look(today(el)).background).not.toBe(selected.background);
    });

    it('has the fill and a ring inside it when it is also the selected day', async () => {
      const el = await renderCalendar('<dile-calendar></dile-calendar>');
      el.selectedDate = new Date();
      await el.updateComplete;
      expect(look(today(el))).toEqual({
        background: 'rgb(37, 99, 235)',
        ring: 'rgb(37, 99, 235) 0px 0px 0px 2px inset, rgb(255, 255, 255) 0px 0px 0px 4px inset',
        weight: '700',
      });
    });

    it('has a ring inside the fill when it is the start or the end of the range', async () => {
      const el = await renderCalendar('<dile-calendar selection="range"></dile-calendar>');
      const end = new Date();
      end.setDate(end.getDate() + 3);
      Object.assign(el, { rangeStart: new Date(), rangeEnd: end });
      await el.updateComplete;
      expect(today(el).hasAttribute('range-start')).toBe(true);
      expect(look(today(el)).ring).toBe('rgb(37, 99, 235) 0px 0px 0px 2px inset, rgb(255, 255, 255) 0px 0px 0px 4px inset');
    });

    it('uses its custom properties', async () => {
      const el = await renderCalendar(`<dile-calendar style="
        --dile-calendar-today-background-color: rgb(1, 1, 1);
        --dile-calendar-today-border-color: rgb(2, 2, 2);
        --dile-calendar-today-border-width: 3px;
        --dile-calendar-today-font-weight: 600;
        --dile-calendar-selected-today-border-color: rgb(3, 3, 3);
        --dile-calendar-selected-font-weight: 500"></dile-calendar>`);
      expect(look(today(el))).toEqual({ background: 'rgb(1, 1, 1)', ring: 'rgb(2, 2, 2) 0px 0px 0px 3px inset', weight: '600' });
      el.selectedDate = new Date();
      await el.updateComplete;
      expect(look(today(el))).toEqual({
        background: 'rgb(37, 99, 235)',
        ring: 'rgb(37, 99, 235) 0px 0px 0px 3px inset, rgb(3, 3, 3) 0px 0px 0px 6px inset',
        weight: '500',
      });
    });
  });
});
