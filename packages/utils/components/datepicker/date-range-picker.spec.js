import { describe, it, expect, afterEach } from 'vitest';
import { userEvent, page } from 'vitest/browser';
import { LitElement, html } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';
import { toIsoDate, addDays, normalizeDate } from './src/date-utils.js';
import { parseDateRange, formatDateRange } from './src/DileDateRangePicker.js';
import './date-range-picker.js';

class RangeTestForm extends DileForm(LitElement) {
  render() {
    return html`<dile-date-range-picker name="period" label="Period" locale="en-GB" minDate="2026-01-01" maxDate="2026-12-31" required></dile-date-range-picker>`;
  }
}
if (!customElements.get('range-test-form')) {
  customElements.define('range-test-form', RangeTestForm);
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function deepActiveElement() {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

async function render(markup) {
  document.body.innerHTML = markup;
  const el = document.body.querySelector('dile-date-range-picker');
  await el.updateComplete;
  return el;
}

async function openAndWait(el) {
  el.open();
  await wait(150);
  const calendar = el.shadowRoot.querySelector('dile-calendar');
  await calendar.updateComplete;
  return calendar;
}

function selectInCalendar(el, start, end) {
  el.shadowRoot.querySelector('dile-calendar').dispatchEvent(new CustomEvent('dile-calendar-range-selected', {
    detail: { start, end },
  }));
}

describe('parseDateRange / formatDateRange', () => {
  it('reads and writes ISO intervals, in order', () => {
    expect(parseDateRange('')).toBeNull();
    expect(parseDateRange('abc')).toBeUndefined();
    expect(parseDateRange('2026-02-30/2026-03-01')).toBeUndefined();
    const range = parseDateRange('2026-03-10/2026-03-01');
    expect(toIsoDate(range.start)).toBe('2026-03-01');
    expect(toIsoDate(range.end)).toBe('2026-03-10');
    expect(formatDateRange(new Date(2026, 2, 10), '2026-03-01')).toBe('2026-03-01/2026-03-10');
    expect(formatDateRange('nope', '2026-03-01')).toBe('');
  });
});

describe('dile-date-range-picker', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders a labelled combobox trigger with the placeholder', async () => {
    const el = await render('<dile-date-range-picker label="Stay" locale="en-GB"></dile-date-range-picker>');
    const trigger = el.shadowRoot.querySelector('.trigger');
    expect(trigger.getAttribute('role')).toBe('combobox');
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-labelledby')).toBe('label');
    expect(el.shadowRoot.getElementById('label').textContent).toBe('Stay');
    expect(trigger.textContent).toContain('Select a date range');
    expect(el.shadowRoot.querySelector('dile-calendar').getAttribute('selection')).toBe('range');
  });

  it('uses accessibleLabel as a hidden label when there is no visible label', async () => {
    const el = await render('<dile-date-range-picker accessibleLabel="Report period"></dile-date-range-picker>');
    const label = el.shadowRoot.getElementById('label');
    expect(label.textContent).toBe('Report period');
    expect(label.classList.contains('u-sr-only')).toBe(true);
    expect(el.shadowRoot.getElementById('panel').getAttribute('aria-label')).toBe('Report period');
  });

  it('normalizes a reversed value and exposes start, end and the display text', async () => {
    const el = await render('<dile-date-range-picker locale="en-GB" value="2026-01-31/2026-01-05"></dile-date-range-picker>');
    expect(el.value).toBe('2026-01-05/2026-01-31');
    expect(el.start).toBe('2026-01-05');
    expect(el.end).toBe('2026-01-31');
    expect(el.shadowRoot.querySelector('.trigger-text').textContent).toBe('05/01/2026 – 31/01/2026');
    el.setRange('2026-02-01', '2026-02-01');
    await el.updateComplete;
    expect(el.value).toBe('2026-02-01/2026-02-01');
    expect(el.shadowRoot.querySelector('.trigger-text').textContent).toBe('01/02/2026');
  });

  it('marks the current range in the calendar when it opens', async () => {
    const el = await render('<dile-date-range-picker value="2026-03-02/2026-03-09"></dile-date-range-picker>');
    const calendar = await openAndWait(el);
    expect(el.opened).toBe(true);
    expect(el.shadowRoot.querySelector('.trigger').getAttribute('aria-expanded')).toBe('true');
    expect(toIsoDate(calendar.rangeStart)).toBe('2026-03-02');
    expect(toIsoDate(calendar.rangeEnd)).toBe('2026-03-09');
    expect(calendar.centralDate.getMonth()).toBe(2);
    expect(deepActiveElement().classList.contains('calendar__day-button')).toBe(true);
  });

  it('sets the value when the start and the end are selected, and notifies it', async () => {
    const el = await render('<dile-date-range-picker name="period"></dile-date-range-picker>');
    await openAndWait(el);
    const changes = [];
    const elementChanges = [];
    el.addEventListener('dile-date-range-changed', (e) => changes.push(e.detail));
    el.addEventListener('element-changed', (e) => elementChanges.push(e.detail));

    selectInCalendar(el, new Date(2026, 4, 10), null);
    await el.updateComplete;
    expect(el.value).toBe('');
    expect(el.opened).toBe(true);
    expect(el.shadowRoot.querySelector('.summary').textContent).toContain('…');

    selectInCalendar(el, new Date(2026, 4, 10), new Date(2026, 4, 20));
    await el.updateComplete;
    expect(el.value).toBe('2026-05-10/2026-05-20');
    expect(changes).toEqual([{ name: 'period', value: '2026-05-10/2026-05-20', start: '2026-05-10', end: '2026-05-20' }]);
    expect(elementChanges).toEqual([{ name: 'period', value: '2026-05-10/2026-05-20' }]);
    expect(el.shadowRoot.querySelector('dile-menu-overlay')._overlayClass).toBe('');
    expect(deepActiveElement()).toBe(el.shadowRoot.querySelector('.trigger'));
  });

  it('selects a range with the keyboard and returns the focus to the trigger', async () => {
    const el = await render('<dile-date-range-picker value="2026-03-02/2026-03-02"></dile-date-range-picker>');
    el.focus();
    await userEvent.keyboard('{ArrowDown}');
    await wait(150);
    expect(el.opened).toBe(true);
    expect(deepActiveElement().date.getDate()).toBe(2);

    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    await userEvent.keyboard('{Enter}');
    await wait(100);

    expect(el.value).toBe('2026-03-02/2026-03-05');
    expect(el.opened).toBe(false);
    expect(deepActiveElement()).toBe(el.shadowRoot.querySelector('.trigger'));
  });

  it('closes with Escape without changing the value and returns the focus', async () => {
    const el = await render('<dile-date-range-picker value="2026-03-02/2026-03-04"></dile-date-range-picker>');
    el.focus();
    await openAndWait(el);
    selectInCalendar(el, new Date(2026, 5, 1), null);
    await userEvent.keyboard('{Escape}');
    await el.updateComplete;
    expect(el.opened).toBe(false);
    expect(el.value).toBe('2026-03-02/2026-03-04');
    expect(deepActiveElement()).toBe(el.shadowRoot.querySelector('.trigger'));
  });

  it('renders localized quick ranges from the attribute and applies them', async () => {
    const el = await render('<dile-date-range-picker locale="es-ES" quick-ranges="today, last7Days, unknown"></dile-date-range-picker>');
    const buttons = el.shadowRoot.querySelectorAll('.quick-range');
    expect(buttons.length).toBe(2);
    expect(buttons[0].textContent).toBe('Hoy');
    expect(buttons[1].textContent).toBe('Últimos 7 días');
    expect(el.shadowRoot.querySelector('.quick-ranges').getAttribute('aria-label')).toBe('Rangos rápidos');

    buttons[1].click();
    await el.updateComplete;
    const today = normalizeDate(new Date());
    expect(el.value).toBe(`${toIsoDate(addDays(today, -6))}/${toIsoDate(today)}`);
    expect(el.shadowRoot.querySelectorAll('.quick-range')[1].getAttribute('aria-pressed')).toBe('true');
  });

  it('clamps quick ranges to the limits and disables the ones out of them', async () => {
    const el = await render('<dile-date-range-picker quick-ranges="thisYear,lastYear,thisMonth"></dile-date-range-picker>');
    const today = normalizeDate(new Date());
    el.maxDate = today;
    el.minDate = new Date(today.getFullYear(), 0, 1);
    await el.updateComplete;
    const ranges = el.resolvedQuickRanges;
    expect(ranges[0].value).toBe(`${today.getFullYear()}-01-01/${toIsoDate(today)}`);
    expect(ranges[1].enabled).toBe(false);
    expect(el.shadowRoot.querySelectorAll('.quick-range')[1].disabled).toBe(true);
  });

  it('accepts custom quick ranges and custom texts', async () => {
    const el = await render('<dile-date-range-picker></dile-date-range-picker>');
    el.messages = { today: 'Just today', placeholder: 'Pick dates' };
    el.quickRanges = [
      'today',
      { label: 'Q1 2026', start: '2026-01-01', end: '2026-03-31' },
      { label: 'Next 3 days', range: (today) => ({ start: today, end: addDays(today, 2) }) },
    ];
    await el.updateComplete;
    const buttons = el.shadowRoot.querySelectorAll('.quick-range');
    expect([...buttons].map(b => b.textContent)).toEqual(['Just today', 'Q1 2026', 'Next 3 days']);
    expect(el.shadowRoot.querySelector('.trigger-text').textContent).toBe('Pick dates');
    buttons[1].click();
    await el.updateComplete;
    expect(el.value).toBe('2026-01-01/2026-03-31');
  });

  it('clears the value with the clear button', async () => {
    const el = await render('<dile-date-range-picker value="2026-03-02/2026-03-04"></dile-date-range-picker>');
    await openAndWait(el);
    const changes = [];
    el.addEventListener('dile-date-range-changed', (e) => changes.push(e.detail));
    el.shadowRoot.querySelector('.clear-button').click();
    await el.updateComplete;
    expect(el.value).toBe('');
    expect(changes).toEqual([{ name: '', value: '', start: '', end: '' }]);
  });

  it('passes the calendar options to dile-calendar', async () => {
    const el = await render('<dile-date-range-picker firstDayOfWeek="1" locale="es-ES" minDate="2026-01-10" maxDate="2026-02-10" weekdayHeaderNotation="narrow"></dile-date-range-picker>');
    const disable = (date) => date.getDay() === 0;
    el.disableDates = disable;
    el.calendarMessages = { nextMonth: 'Next!' };
    await el.updateComplete;
    const calendar = el.shadowRoot.querySelector('dile-calendar');
    expect(calendar.firstDayOfWeek).toBe(1);
    expect(calendar.locale).toBe('es-ES');
    expect(calendar.weekdayHeaderNotation).toBe('narrow');
    expect(toIsoDate(calendar.minDate)).toBe('2026-01-10');
    expect(toIsoDate(calendar.maxDate)).toBe('2026-02-10');
    expect(calendar.disableDates).toBe(disable);
    expect(calendar.messages).toEqual({ nextMonth: 'Next!' });
  });

  it('renders a disabled trigger without overlay', async () => {
    const el = await render('<dile-date-range-picker disabled value="2026-03-02/2026-03-04"></dile-date-range-picker>');
    expect(el.shadowRoot.querySelector('.trigger').disabled).toBe(true);
    expect(el.shadowRoot.querySelector('dile-menu-overlay')).toBeNull();
    el.open();
    expect(el.opened).toBe(false);
  });

  describe('validation', () => {
    it('reports errors without changing the component state', async () => {
      const el = await render('<dile-date-range-picker locale="en-GB" minDate="2026-01-10" maxDate="2026-01-20"></dile-date-range-picker>');
      el.disableDates = (date) => date.getDate() === 15;
      expect(el.getValidationError()).toBe('');
      el.value = 'nope';
      expect(el.getValidationError()).toBe('Enter a valid date range.');
      el.value = '2026-01-05/2026-01-12';
      expect(el.getValidationError()).toBe('The range must start on or after 10/01/2026.');
      el.value = '2026-01-12/2026-01-25';
      expect(el.getValidationError()).toBe('The range must end on or before 20/01/2026.');
      el.value = '2026-01-15/2026-01-18';
      expect(el.getValidationError()).toBe('The range cannot start or end on an unavailable date.');
      el.value = '2026-01-12/2026-01-18';
      expect(el.getValidationError()).toBe('');
      await el.updateComplete;
      expect(el.errored).toBeFalsy();
      expect(el.message).toBeFalsy();
    });

    it('uses its validationMessages and the messages of the form', async () => {
      const el = await render('<dile-date-range-picker locale="es-ES" minDate="2026-01-10"></dile-date-range-picker>');
      el.value = '2026-01-05/2026-01-12';
      expect(el.getValidationError()).toBe('El rango debe empezar el 10/01/2026 o después.');
      expect(el.getValidationError({ messages: { beforeMin: 'From the form' } })).toBe('From the form');
      el.validationMessages = { beforeMin: 'From the field {date}' };
      expect(el.getValidationError({ messages: { beforeMin: 'From the form' } })).toBe('From the field 10/01/2026');
    });

    it('keeps the native validity up to date', async () => {
      const el = await render('<dile-date-range-picker required></dile-date-range-picker>');
      expect(el.isEmpty()).toBe(true);
      expect(el.checkValidity()).toBe(false);
      expect(el.validity.valueMissing).toBe(true);
      el.value = '2026-01-01/2026-01-02';
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
      el.value = 'bad';
      await el.updateComplete;
      expect(el.validity.customError).toBe(true);
    });
  });

  describe('inside a DileForm', () => {
    async function renderForm() {
      document.body.innerHTML = '<range-test-form></range-test-form>';
      const form = document.body.querySelector('range-test-form');
      await form.updateComplete;
      const field = form.shadowRoot.querySelector('dile-date-range-picker');
      await field.updateComplete;
      return { form, field };
    }

    it('reads and writes the value with getData() and setData()', async () => {
      const { form, field } = await renderForm();
      expect(form.getData()).toEqual({ period: '' });
      await form.setData({ period: '2026-04-10/2026-04-01' });
      await field.updateComplete;
      expect(form.getData()).toEqual({ period: '2026-04-01/2026-04-10' });
      form.clearData();
      await field.updateComplete;
      expect(field.value).toBe('');
    });

    it('validates required and its own errors, and the form shows them', async () => {
      const { form, field } = await renderForm();
      let result = await form.validate();
      expect(result.errors).toEqual({ period: 'This field is required.' });
      await field.updateComplete;
      const trigger = field.shadowRoot.querySelector('.trigger');
      expect(field.errored).toBe(true);
      expect(trigger.getAttribute('aria-invalid')).toBe('true');
      expect(trigger.getAttribute('aria-describedby')).toBe('field-message');
      expect(field.shadowRoot.getElementById('field-message').textContent).toContain('This field is required.');

      field.value = '2025-12-20/2026-01-05';
      result = await form.validate();
      expect(result.errors).toEqual({ period: 'The range must start on or after 01/01/2026.' });

      field.value = '2026-01-20/2026-01-25';
      result = await form.validate();
      expect(result.valid).toBe(true);
      await field.updateComplete;
      expect(field.errored).toBe(false);
    });

    it('hides the error when the user picks a range with hideErrorOnInput', async () => {
      const { form, field } = await renderForm();
      field.hideErrorOnInput = true;
      await form.validate({ focus: false });
      expect(field.errored).toBe(true);
      selectInCalendar(field, new Date(2026, 1, 1), new Date(2026, 1, 3));
      await field.updateComplete;
      expect(field.errored).toBe(false);
      expect(field.value).toBe('2026-02-01/2026-02-03');
    });
  });

  describe('visibleMonths', () => {
    afterEach(async () => {
      await page.viewport(414, 896);
    });

    it('shows two months on wide screens and one on narrow screens', async () => {
      await page.viewport(1000, 800);
      const el = await render('<dile-date-range-picker visibleMonths="2" value="2026-03-28/2026-04-04"></dile-date-range-picker>');
      const calendar = await openAndWait(el);
      expect(el.effectiveVisibleMonths).toBe(2);
      expect(calendar.visibleMonths).toBe(2);
      expect(el.shadowRoot.querySelector('dile-menu-overlay').classList.contains('multiple-months')).toBe(true);
      expect(calendar.visibleMonthDates.map(date => date.getMonth())).toEqual([2, 3]);
      expect(calendar.shadowRoot.querySelectorAll('[role="grid"]')).toHaveLength(2);
      expect(calendar.shadowRoot.querySelectorAll('[range-start], [range-end]')).toHaveLength(2);

      await page.viewport(500, 800);
      await wait(50);
      await el.updateComplete;
      await calendar.updateComplete;
      expect(el.effectiveVisibleMonths).toBe(1);
      expect(calendar.visibleMonths).toBe(1);
      expect(el.shadowRoot.querySelector('dile-menu-overlay').classList.contains('multiple-months')).toBe(false);
      expect(calendar.shadowRoot.querySelectorAll('[role="grid"]')).toHaveLength(1);

      await page.viewport(1000, 800);
      await wait(50);
      await el.updateComplete;
      expect(el.effectiveVisibleMonths).toBe(2);
    });

    it('uses multipleMonthsMinWidth as the breakpoint', async () => {
      await page.viewport(1000, 800);
      const el = await render('<dile-date-range-picker visibleMonths="2" multipleMonthsMinWidth="1200"></dile-date-range-picker>');
      expect(el.effectiveVisibleMonths).toBe(1);
      el.multipleMonthsMinWidth = 900;
      await el.updateComplete;
      await el.updateComplete;
      expect(el.effectiveVisibleMonths).toBe(2);
      expect(el.shadowRoot.querySelector('dile-calendar').visibleMonths).toBe(2);
    });

    it('shows one month by default, whatever the width', async () => {
      await page.viewport(1000, 800);
      const el = await render('<dile-date-range-picker></dile-date-range-picker>');
      expect(el.effectiveVisibleMonths).toBe(1);
      expect(el.shadowRoot.querySelector('dile-calendar').visibleMonths).toBe(1);
    });

    it('selects a range across both months', async () => {
      await page.viewport(1000, 800);
      const el = await render('<dile-date-range-picker visibleMonths="2" value="2026-03-02/2026-03-02"></dile-date-range-picker>');
      const calendar = await openAndWait(el);
      const day = (month, date) => [...calendar.shadowRoot.querySelectorAll('.calendar__day-button')]
        .find(button => button.date.getMonth() === month && button.date.getDate() === date);
      day(2, 28).click();
      day(3, 4).click();
      await el.updateComplete;
      expect(el.value).toBe('2026-03-28/2026-04-04');
    });
  });

  it('uses its own panel colors, or the ones of the menu overlay', async () => {
    document.body.innerHTML = `
      <div style="--dile-menu-overlay-background-color: rgb(1, 2, 3); --dile-menu-overlay-color: rgb(4, 5, 6)">
        <dile-date-range-picker></dile-date-range-picker>
      </div>`;
    const el = document.body.querySelector('dile-date-range-picker');
    await el.updateComplete;
    const overlay = el.shadowRoot.querySelector('dile-menu-overlay');
    await overlay.updateComplete;
    const panel = getComputedStyle(overlay.shadowRoot.getElementById('overlay'));
    expect(panel.backgroundColor).toBe('rgb(1, 2, 3)');
    expect(panel.color).toBe('rgb(4, 5, 6)');

    el.style.setProperty('--dile-calendar-panel-background-color', 'rgb(7, 8, 9)');
    expect(panel.backgroundColor).toBe('rgb(7, 8, 9)');
    el.style.setProperty('--dile-calendar-panel-text-color', 'rgb(10, 11, 12)');
    expect(panel.color).toBe('rgb(10, 11, 12)');

    document.body.append(el);
    el.removeAttribute('style');
    expect(panel.backgroundColor).toBe('rgb(255, 255, 255)');
    expect(panel.color).toBe('rgb(48, 48, 48)');
  });
});
