import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import { formatDate as formatWithLocale, resolveDateLocale } from './src/date-utils.js';

const formatDate = (date) => formatWithLocale(date, resolveDateLocale());
import { LitElement, html } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';
import './datepicker.js';

class DatepickerTestForm extends DileForm(LitElement) {
  render() {
    return html`<dile-datepicker name="date" locale="es-ES" minDate="2024-01-10" maxDate="2024-01-20"></dile-datepicker>`;
  }
}
if (!customElements.get('datepicker-test-form')) {
  customElements.define('datepicker-test-form', DatepickerTestForm);
}

describe('dile-datepicker', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderDatepicker(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-datepicker');
    await el.updateComplete;
    return el;
  }

  it('renders the text input and a calendar trigger icon', async () => {
    const el = await renderDatepicker('<dile-datepicker name="birthdate" label="Birthdate"></dile-datepicker>');
    expect(el.shadowRoot.querySelector('input')).toBeTruthy();
    expect(el.shadowRoot.querySelector('dile-menu-overlay')).toBeTruthy();
    expect(el.shadowRoot.querySelector('dile-iconlib')).toBeTruthy();
  });

  it('updates value when a date is selected from the calendar and closes overlay', async () => {
    const el = await renderDatepicker('<dile-datepicker name="birthdate"></dile-datepicker>');
    const calendar = el.shadowRoot.querySelector('dile-calendar');
    const menu = el.shadowRoot.getElementById('menu');
    const selectedDate = new Date(2024, 0, 15);

    calendar.dispatchEvent(new CustomEvent('dile-calendar-date-selected', {
      detail: { selectedDate },
      bubbles: true,
      composed: true,
    }));
    await el.updateComplete;

    expect(el.value).toBe(formatDate(selectedDate));
    expect(menu._overlayClass).toBe('');
  });

  it('jumps to and selects a date before 1970 through the datepicker', async () => {
    const el = await renderDatepicker('<dile-datepicker name="birthdate"></dile-datepicker>');
    const calendar = el.shadowRoot.querySelector('dile-calendar');
    calendar.centralDate = new Date(2026, 0, 15);
    await calendar.updateComplete;

    calendar.shadowRoot.querySelector('.calendar__navigation-toggle--year').click();
    await calendar.updateComplete;
    const yearWheel = calendar.shadowRoot.querySelector('.year-wheel');
    await yearWheel.updateComplete;
    [...yearWheel.shadowRoot.querySelectorAll('[role="option"]')]
      .find(o => o.textContent.trim() === '1940')
      .click();
    calendar.closeMonthYearPicker();
    await calendar.updateComplete;

    expect(el.value).toBe('');
    expect(calendar.centralDate.getFullYear()).toBe(1940);

    const dayButton = [...calendar.shadowRoot.querySelectorAll('.calendar__day-button')]
      .find(button => button.date.getFullYear() === 1940
        && button.date.getMonth() === 0
        && button.date.getDate() === 15);
    dayButton.click();
    await el.updateComplete;

    expect(el.value).toBe(formatDate(new Date(1940, 0, 15)));
    expect(el.opened).toBe(false);
  });

  it('passes firstDayOfWeek to the dile-calendar child', async () => {
    const el = await renderDatepicker('<dile-datepicker name="birthdate" firstDayOfWeek="1"></dile-datepicker>');
    await el.updateComplete;
    const calendar = el.shadowRoot.querySelector('dile-calendar');
    expect(calendar.firstDayOfWeek).toBe(1);
  });

  function dayButtons(calendar, year, month) {
    return [...calendar.shadowRoot.querySelectorAll('.calendar__day-button')]
      .filter(button => button.date.getFullYear() === year && button.date.getMonth() === month);
  }

  it('limits the selectable dates with minDate and maxDate attributes', async () => {
    const el = await renderDatepicker('<dile-datepicker minDate="2024-03-10" maxDate="2024-03-20"></dile-datepicker>');
    const calendar = el.shadowRoot.querySelector('dile-calendar');
    await calendar.updateComplete;

    expect(calendar.minDate.getFullYear()).toBe(2024);
    expect(calendar.minDate.getMonth()).toBe(2);
    expect(calendar.minDate.getDate()).toBe(10);
    expect(calendar.maxDate.getDate()).toBe(20);
    expect(calendar.centralDate.getFullYear()).toBe(2024);
    expect(calendar.centralDate.getMonth()).toBe(2);

    const days = dayButtons(calendar, 2024, 2);
    const enabled = days.filter(button => button.getAttribute('aria-disabled') === 'false')
      .map(button => button.date.getDate());
    expect(enabled).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
  });

  it('accepts Date objects and disableDates, and updates the calendar when they change', async () => {
    const el = await renderDatepicker('<dile-datepicker></dile-datepicker>');
    el.minDate = new Date(2030, 0, 1);
    el.disableDates = date => date.getDay() === 0 || date.getDay() === 6;
    await el.updateComplete;
    const calendar = el.shadowRoot.querySelector('dile-calendar');
    await calendar.updateComplete;

    expect(calendar.centralDate >= new Date(2030, 0, 1)).toBe(true);
    const weekend = dayButtons(calendar, 2030, 0).find(button => button.date.getDay() === 6);
    const weekday = dayButtons(calendar, 2030, 0).find(button => button.date.getDay() === 3);
    expect(weekend.getAttribute('aria-disabled')).toBe('true');
    expect(weekday.getAttribute('aria-disabled')).toBe('false');

    el.minDate = undefined;
    el.disableDates = undefined;
    await el.updateComplete;
    await calendar.updateComplete;
    expect(calendar.minDate.getFullYear()).toBe(1);
    expect(typeof calendar.disableDates).toBe('function');
    const central = calendar.centralDate;
    const saturday = dayButtons(calendar, central.getFullYear(), central.getMonth())
      .find(button => button.date.getDay() === 6);
    expect(saturday.getAttribute('aria-disabled')).toBe('false');
  });

  it('ignores invalid minDate values', async () => {
    const el = await renderDatepicker('<dile-datepicker minDate="not a date"></dile-datepicker>');
    const calendar = el.shadowRoot.querySelector('dile-calendar');
    await calendar.updateComplete;
    expect(calendar.minDate.getFullYear()).toBe(1);
  });

  it('passes minYear and maxYear to the dile-calendar child', async () => {
    const el = await renderDatepicker('<dile-datepicker minYear="1900" maxYear="2010"></dile-datepicker>');
    const calendar = el.shadowRoot.querySelector('dile-calendar');
    expect(calendar.minYear).toBe(1900);
    expect(calendar.maxYear).toBe(2010);
  });

  it('closes the month and year layer with Escape but keeps the calendar open', async () => {
    const el = await renderDatepicker('<dile-datepicker name="birthdate"></dile-datepicker>');
    el.openDatepicker();
    await new Promise((resolve) => setTimeout(resolve, 100));
    const calendar = el.shadowRoot.querySelector('dile-calendar');
    await calendar.openMonthYearPicker('year');

    await userEvent.keyboard('{Escape}');
    await calendar.updateComplete;

    expect(calendar.monthYearPickerOpened).toBe(false);
    expect(el.opened).toBe(true);
  });

  it('shows the days again when the calendar is reopened', async () => {
    const el = await renderDatepicker('<dile-datepicker name="birthdate"></dile-datepicker>');
    el.openDatepicker();
    await new Promise((resolve) => setTimeout(resolve, 100));
    const calendar = el.shadowRoot.querySelector('dile-calendar');
    await calendar.openMonthYearPicker('year');

    el.close();
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(calendar.monthYearPickerOpened).toBe(false);
  });

  function deepActiveElement() {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement) {
      active = active.shadowRoot.activeElement;
    }
    return active;
  }

  async function openAndWait(el) {
    el.openDatepicker();
    await new Promise((resolve) => setTimeout(resolve, 150));
    const calendar = el.shadowRoot.querySelector('dile-calendar');
    await calendar.updateComplete;
    return calendar;
  }

  it('marks the current value in the calendar and focuses it when opened', async () => {
    const el = await renderDatepicker('<dile-datepicker></dile-datepicker>');
    el.value = formatDate(new Date(1940, 4, 15));
    await el.updateComplete;

    const calendar = await openAndWait(el);
    expect(calendar.selectedDate.getFullYear()).toBe(1940);
    expect(calendar.selectedDate.getMonth()).toBe(4);
    expect(calendar.selectedDate.getDate()).toBe(15);
    expect(calendar.centralDate.getFullYear()).toBe(1940);
    expect(calendar.centralDate.getMonth()).toBe(4);

    const focused = deepActiveElement();
    expect(focused.classList.contains('calendar__day-button')).toBe(true);
    expect(focused.date.getDate()).toBe(15);
    expect(focused.hasAttribute('selected')).toBe(true);
  });

  it('reads ISO values and shows today when the value is empty or invalid', async () => {
    const el = await renderDatepicker('<dile-datepicker value="2024-02-29"></dile-datepicker>');
    let calendar = await openAndWait(el);
    expect(calendar.selectedDate.getMonth()).toBe(1);
    expect(calendar.selectedDate.getDate()).toBe(29);
    el.close();
    await new Promise((resolve) => setTimeout(resolve, 100));

    el.value = 'not a date';
    await el.updateComplete;
    calendar = await openAndWait(el);
    const today = new Date();
    expect(calendar.selectedDate).toBeUndefined();
    expect(calendar.centralDate.getFullYear()).toBe(today.getFullYear());
    expect(calendar.centralDate.getMonth()).toBe(today.getMonth());
  });

  it('returns the focus to the trigger after selecting a day with the keyboard', async () => {
    const el = await renderDatepicker('<dile-datepicker></dile-datepicker>');
    el.shadowRoot.querySelector('.input-icon-btn').focus();
    await openAndWait(el);
    expect(deepActiveElement().classList.contains('calendar__day-button')).toBe(true);

    await userEvent.keyboard('{Enter}');
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(el.value).not.toBe('');
    expect(el.opened).toBe(false);
    expect(deepActiveElement()).toBe(el.shadowRoot.querySelector('.input-icon-btn'));
  });

  it('passes weekdayHeaderNotation to the calendar', async () => {
    const el = await renderDatepicker('<dile-datepicker weekdayHeaderNotation="narrow"></dile-datepicker>');
    const calendar = el.shadowRoot.querySelector('dile-calendar');
    await calendar.updateComplete;
    expect(calendar.weekdayHeaderNotation).toBe('narrow');
    const headers = [...calendar.shadowRoot.querySelectorAll('.calendar__weekday-header')];
    expect(headers).toHaveLength(7);
    headers.forEach(header => expect(header.textContent.trim()).toHaveLength(1));
    expect(headers[0].getAttribute('aria-label').length).toBeGreaterThan(1);
  });

  it('uses its own locale for the calendar and the value', async () => {
    const el = await renderDatepicker('<dile-datepicker locale="es-ES"></dile-datepicker>');
    const calendar = el.shadowRoot.querySelector('dile-calendar');
    calendar.centralDate = new Date(2024, 10, 15);
    await calendar.updateComplete;
    expect(calendar.locale).toBe('es-ES');
    expect(calendar.shadowRoot.querySelector('.calendar__navigation-toggle--month').textContent.trim()).toBe('noviembre');

    calendar.dispatchEvent(new CustomEvent('dile-calendar-date-selected', {
      detail: { selectedDate: new Date(2024, 10, 5) },
      bubbles: true,
      composed: true,
    }));
    await el.updateComplete;
    expect(el.value).toBe('05/11/2024');

    const opened = await openAndWait(el);
    expect(opened.selectedDate.getMonth()).toBe(10);
    expect(opened.selectedDate.getDate()).toBe(5);
  });

  it('writes dates in en-GB when there is no locale nor lang, padding years under 1000', async () => {
    const lang = document.documentElement.lang;
    document.documentElement.lang = '';
    try {
      const el = await renderDatepicker('<dile-datepicker></dile-datepicker>');
      const old = new Date(2000, 0, 1);
      old.setFullYear(850, 2, 5);
      expect(el.dateToValue(new Date(2024, 0, 15))).toBe('15/01/2024');
      expect(el.dateToValue(old)).toBe('05/03/0850');
      el.value = '05/03/0850';
      await el.updateComplete;
      expect(el.getDateValidation().date.getFullYear()).toBe(850);
    } finally {
      document.documentElement.lang = lang;
    }
  });

  it('takes the locale from the closest lang attribute and the default language when locale is empty', async () => {
    const { setDefaultLanguage } = await import('@dile/ui/lib/language/language.js');
    document.body.innerHTML = '<div lang="en-US"><dile-datepicker></dile-datepicker></div><dile-datepicker id="explicit" locale="es-ES"></dile-datepicker><dile-datepicker id="plain"></dile-datepicker>';
    const [nested, explicit, plain] = document.body.querySelectorAll('dile-datepicker');
    await nested.updateComplete;
    expect(nested.resolvedLocale).toBe('en-US');
    expect(nested.dateToValue(new Date(2024, 2, 5))).toBe('03/05/2024');
    expect(nested.shadowRoot.querySelector('dile-calendar').locale).toBe('en-US');
    expect(explicit.resolvedLocale).toBe('es-ES');

    const lang = document.documentElement.lang;
    document.documentElement.lang = '';
    try {
      expect(plain.resolvedLocale).toBe('en-GB');
      setDefaultLanguage('en-US');
      expect(plain.resolvedLocale).toBe('en-US');
    } finally {
      setDefaultLanguage(null);
      document.documentElement.lang = lang;
    }
  });

  it('reads 2-digit years as 2000-2049 and 1950-1999', async () => {
    const el = await renderDatepicker('<dile-datepicker locale="es-ES"></dile-datepicker>');
    el.value = '15/01/24';
    await el.updateComplete;
    expect(el.getDateValidation().date.getFullYear()).toBe(2024);
    el.value = '15/01/75';
    await el.updateComplete;
    expect(el.getDateValidation().date.getFullYear()).toBe(1975);
  });

  it('passes calendarMessages to the calendar', async () => {
    const el = await renderDatepicker('<dile-datepicker></dile-datepicker>');
    el.calendarMessages = { nextMonth: 'Forward' };
    await el.updateComplete;
    const calendar = el.shadowRoot.querySelector('dile-calendar');
    await calendar.updateComplete;
    expect(calendar.shadowRoot.querySelector('.calendar__next-button').getAttribute('aria-label')).toMatch(/^Forward, /);
  });

  describe('validateDate', () => {
    async function typeAndBlur(el, text) {
      const input = el.shadowRoot.querySelector('input');
      input.focus();
      input.value = text;
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new FocusEvent('blur'));
      await el.updateComplete;
    }

    function messageText(el) {
      return el.shadowRoot.querySelector('.message')?.textContent.trim() ?? '';
    }

    it('does not validate unless enabled', async () => {
      const el = await renderDatepicker('<dile-datepicker></dile-datepicker>');
      await typeAndBlur(el, 'not a date');
      expect(el.errored).toBeFalsy();
      expect(el.value).toBe('not a date');
    });

    it('marks the native validity even without validateDate, without showing the error', async () => {
      const el = await renderDatepicker('<dile-datepicker></dile-datepicker>');
      await typeAndBlur(el, 'not a date');
      await el.updateComplete;
      expect(el.errored).toBeFalsy();
      expect(el.validity.customError).toBe(true);
      expect(el.validationMessage).toBe(el.getValidationError());
    });

    it('shows an error for text that is not a date and marks the field invalid', async () => {
      const el = await renderDatepicker('<dile-datepicker validateDate locale="es-ES"></dile-datepicker>');
      await typeAndBlur(el, '31/02/2024');
      expect(el.errored).toBe(true);
      expect(messageText(el)).toBe(`Introduce una fecha válida, por ejemplo 31/12/${new Date().getFullYear()}.`);
      expect(el.internals.validity.valid).toBe(false);
    });

    it('checks minDate, maxDate and disableDates', async () => {
      const el = await renderDatepicker('<dile-datepicker validateDate locale="es-ES" minDate="2024-01-10" maxDate="2024-12-20"></dile-datepicker>');
      await typeAndBlur(el, '09/01/2024');
      expect(messageText(el)).toBe('La fecha debe ser igual o posterior al 10/01/2024.');
      await typeAndBlur(el, '21/12/2024');
      expect(messageText(el)).toBe('La fecha debe ser igual o anterior al 20/12/2024.');

      el.disableDates = date => date.getDay() === 0;
      await typeAndBlur(el, '14/01/2024');
      expect(messageText(el)).toBe('Esta fecha no está disponible.');
      expect(el.getDateValidation().reason).toBe('disabled');
    });

    it('normalizes a valid date and restores the previous message', async () => {
      const el = await renderDatepicker('<dile-datepicker validateDate locale="es-ES" message="Your birthdate"></dile-datepicker>');
      await typeAndBlur(el, 'nope');
      expect(el.errored).toBe(true);

      await typeAndBlur(el, '5/3/2024');
      expect(el.value).toBe('05/03/2024');
      expect(el.errored).toBe(false);
      expect(messageText(el)).toBe('Your birthdate');
      expect(el.internals.validity.valid).toBe(true);
    });

    it('accepts an empty value and custom messages', async () => {
      const el = await renderDatepicker('<dile-datepicker validateDate></dile-datepicker>');
      el.validationMessages = { invalid: 'Wrong date' };
      await typeAndBlur(el, '');
      expect(el.errored).toBeFalsy();
      await typeAndBlur(el, 'abc');
      expect(messageText(el)).toBe('Wrong date');
      expect(el.validate()).toBe(false);
    });

    it('clears the error when a date is selected in the calendar', async () => {
      const el = await renderDatepicker('<dile-datepicker validateDate></dile-datepicker>');
      await typeAndBlur(el, 'abc');
      expect(el.errored).toBe(true);

      el.shadowRoot.querySelector('dile-calendar').dispatchEvent(new CustomEvent('dile-calendar-date-selected', {
        detail: { selectedDate: new Date(2024, 0, 15) },
        bubbles: true,
        composed: true,
      }));
      await el.updateComplete;
      expect(el.errored).toBe(false);
      expect(el.value).toBe(formatDate(new Date(2024, 0, 15)));
    });
  });

  it('closes the calendar with Escape', async () => {
    const el = await renderDatepicker('<dile-datepicker name="birthdate" label="Birthdate"></dile-datepicker>');
    el.openDatepicker();
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(el.opened).toBe(true);

    await userEvent.keyboard('{Escape}');

    expect(el.opened).toBe(false);
    expect(el.shadowRoot.querySelector('dile-menu-overlay')._overlayClass).toBe('');
  });
});

describe('dile-datepicker valueFormat="iso"', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderIso(attributes = '', wrap = (html) => html) {
    document.body.innerHTML = wrap(`<dile-datepicker name="date" locale="es-ES" valueFormat="iso" ${attributes}></dile-datepicker>`);
    const el = document.body.querySelector('dile-datepicker');
    await el.updateComplete;
    return el;
  }

  const input = (el) => el.shadowRoot.querySelector('input');

  async function type(el, text) {
    input(el).value = text;
    input(el).dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await el.updateComplete;
  }

  it('shows the date in the format of the locale and keeps the ISO value', async () => {
    const el = await renderIso('value="2026-12-25"');
    expect(input(el).value).toBe('25/12/2026');
    expect(el.value).toBe('2026-12-25');

    el.value = '2026-03-05T00:00:00.000000Z';
    await el.updateComplete;
    expect(input(el).value).toBe('05/03/2026');
    expect(el.value).toBe('2026-03-05');

    el.value = '07/04/2026';
    await el.updateComplete;
    expect(input(el).value).toBe('07/04/2026');
    expect(el.value).toBe('2026-04-07');
  });

  it('does not rewrite the text while typing, and formats it on blur', async () => {
    const el = await renderIso();
    for (const text of ['5', '5/3', '5/3/2', '5/3/20', '5/3/202', '5/3/2026']) {
      await type(el, text);
      expect(input(el).value).toBe(text);
    }
    expect(el.value).toBe('2026-03-05');

    input(el).dispatchEvent(new FocusEvent('blur'));
    await el.updateComplete;
    expect(input(el).value).toBe('05/03/2026');
    expect(el.value).toBe('2026-03-05');
  });

  it('formats on blur a text that gives the same date as before', async () => {
    const el = await renderIso('value="2026-03-05"');
    await type(el, '5-3-2026');
    expect(input(el).value).toBe('5-3-2026');

    input(el).dispatchEvent(new FocusEvent('blur'));
    await el.updateComplete;
    expect(input(el).value).toBe('05/03/2026');
  });

  it('keeps an invalid text in the value, so that it is not valid nor empty', async () => {
    const el = await renderIso('validateDate');
    await type(el, '31/02/2026');
    input(el).dispatchEvent(new FocusEvent('blur'));
    await el.updateComplete;

    expect(el.value).toBe('31/02/2026');
    expect(input(el).value).toBe('31/02/2026');
    expect(el.errored).toBe(true);

    await type(el, '');
    expect(el.value).toBe('');
  });

  it('gives the ISO date of the day selected in the calendar, in the event and in native forms', async () => {
    const el = await renderIso('', (html) => `<form>${html}</form>`);
    const values = [];
    el.addEventListener('element-changed', (e) => values.push(e.detail.value));

    el.calendar.dispatchEvent(new CustomEvent('dile-calendar-date-selected', { detail: { selectedDate: new Date(2026, 11, 25) } }));
    await el.updateComplete;

    expect(input(el).value).toBe('25/12/2026');
    expect(values).toEqual(['2026-12-25']);
    expect(new FormData(document.querySelector('form')).get('date')).toBe('2026-12-25');
  });

  it('shows the initial date again when the form is reset, also if the same date was typed', async () => {
    const el = await renderIso('value="2026-03-05"', (html) => `<form>${html}</form>`);
    await type(el, '5/3/26');
    document.querySelector('form').reset();
    await el.updateComplete;

    expect(el.value).toBe('2026-03-05');
    expect(input(el).value).toBe('05/03/2026');
  });

  it('validates the limits and marks the date in the calendar', async () => {
    const el = await renderIso('minDate="2026-03-10" value="2026-03-05"');
    expect(el.getDateValidation().reason).toBe('beforeMin');

    el.value = '2026-03-12';
    await el.updateComplete;
    expect(el.getDateValidation().valid).toBe(true);
    el.syncCalendarWithValue();
    expect(el.calendar.selectedDate.getDate()).toBe(12);
  });

  it('sets and gets ISO dates in a DileForm without converting them', async () => {
    class DatepickerIsoForm extends DileForm(LitElement) {
      render() {
        return html`<dile-datepicker name="date" locale="es-ES" valueFormat="iso"></dile-datepicker>`;
      }
    }
    if (!customElements.get('datepicker-iso-form')) {
      customElements.define('datepicker-iso-form', DatepickerIsoForm);
    }
    document.body.innerHTML = '<datepicker-iso-form></datepicker-iso-form>';
    const form = document.body.firstElementChild;
    await form.setData({ date: '2026-12-25' });
    const el = form.shadowRoot.querySelector('dile-datepicker');
    await el.updateComplete;

    expect(input(el).value).toBe('25/12/2026');
    expect(form.getData()).toEqual({ date: '2026-12-25' });
  });
});

describe('dile-datepicker getValidationError', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function render(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-datepicker');
    await el.updateComplete;
    return el;
  }

  it('returns the error without changing the component state, even without validateDate', async () => {
    const el = await render('<dile-datepicker locale="es-ES" minDate="2024-01-10"></dile-datepicker>');
    el.value = 'not a date';
    await el.updateComplete;
    expect(el.getValidationError()).not.toBe('');
    el.value = '09/01/2024';
    await el.updateComplete;
    expect(el.getValidationError()).toBe('La fecha debe ser igual o posterior al 10/01/2024.');
    expect(el.errored).toBeFalsy();
    expect(el.message ?? '').toBe('');
  });

  it('returns an empty string for a valid or empty value', async () => {
    const el = await render('<dile-datepicker locale="es-ES"></dile-datepicker>');
    expect(el.getValidationError()).toBe('');
    el.value = '15/01/2024';
    await el.updateComplete;
    expect(el.getValidationError()).toBe('');
  });
});

describe('dile-datepicker in a DileForm', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderForm() {
    const form = document.createElement('datepicker-test-form');
    document.body.appendChild(form);
    await form.updateComplete;
    return form;
  }

  it('uses the messages of the form for its own validation (field.reason)', async () => {
    const form = await renderForm();
    form.validationMessages = {
      'date.beforeMin': 'No antes del {date}.',
      'date.afterMax': 'No después del {date}.',
    };
    await form.setData({ date: '09/01/2024' });
    expect((await form.validate()).errors).toEqual({ date: 'No antes del 10/01/2024.' });
    await form.setData({ date: '21/01/2024' });
    expect((await form.validate()).errors).toEqual({ date: 'No después del 20/01/2024.' });
  });

  it('keeps its validationMessages over the messages of the form', async () => {
    const form = await renderForm();
    form.validationMessages = { 'date.beforeMin': 'From the form.' };
    form.shadowRoot.querySelector('dile-datepicker').validationMessages = { beforeMin: 'From the field.' };
    await form.setData({ date: '09/01/2024' });
    expect((await form.validate()).errors).toEqual({ date: 'From the field.' });
  });

  it('uses its default messages when the form has none', async () => {
    const form = await renderForm();
    await form.setData({ date: '09/01/2024' });
    expect((await form.validate()).errors).toEqual({ date: 'La fecha debe ser igual o posterior al 10/01/2024.' });
  });
});

describe('dile-datepicker calendarOnly', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const wait = (ms = 600) => new Promise(resolve => setTimeout(resolve, ms));
  const trigger = (el) => el.shadowRoot.querySelector('.trigger');
  const clearButton = (el) => el.shadowRoot.querySelector('.clear-button');

  async function render(markup) {
    document.body.innerHTML = markup;
    const el = document.body.querySelector('dile-datepicker');
    await el.updateComplete;
    return el;
  }

  it('replaces the input and the icon button with a labelled combobox', async () => {
    const el = await render('<dile-datepicker calendarOnly required label="Date" locale="es-ES"></dile-datepicker>');
    expect(el.shadowRoot.querySelector('input, .input-icon-btn')).toBeNull();
    expect(trigger(el).getAttribute('role')).toBe('combobox');
    expect(trigger(el).getAttribute('aria-labelledby')).toBe('label');
    expect(trigger(el).getAttribute('aria-required')).toBe('true');
    expect(trigger(el).textContent).toContain('Selecciona una fecha');
    expect(trigger(el).querySelector('dile-iconlib')).toBeTruthy();
    el.messages = { placeholder: 'Elige día' };
    await el.updateComplete;
    expect(trigger(el).textContent).toContain('Elige día');
    el.placeholder = 'Día';
    await el.updateComplete;
    expect(trigger(el).textContent).toContain('Día');
  });

  it('uses accessibleLabel when there is no label', async () => {
    const el = await render('<dile-datepicker calendarOnly accessibleLabel="Birthday"></dile-datepicker>');
    expect(trigger(el).getAttribute('aria-label')).toBe('Birthday');
    expect(trigger(el).hasAttribute('aria-labelledby')).toBe(false);
  });

  it('shows the date in the format of the locale with valueFormat="iso"', async () => {
    const el = await render('<dile-datepicker calendarOnly valueFormat="iso" locale="es-ES" value="2026-12-25"></dile-datepicker>');
    expect(trigger(el).textContent).toContain('25/12/2026');
    expect(el.value).toBe('2026-12-25');
  });

  it('opens with a click, chooses a date with the keyboard and returns the focus', async () => {
    const el = await render('<dile-datepicker calendarOnly valueFormat="iso" locale="es-ES" value="2026-12-25"></dile-datepicker>');
    await userEvent.click(trigger(el).querySelector('.trigger-text'));
    await wait();
    expect(el.opened).toBe(true);
    expect(trigger(el).getAttribute('aria-expanded')).toBe('true');
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await wait();
    expect(el.value).toBe('2026-12-26');
    expect(el.opened).toBe(false);
    expect(el.shadowRoot.activeElement).toBe(trigger(el));
  });

  it('opens with Enter and the arrows, without dile-enter-pressed, and typing does nothing', async () => {
    const el = await render('<dile-datepicker calendarOnly></dile-datepicker>');
    let entered = 0;
    el.addEventListener('dile-enter-pressed', () => entered++);
    el.focus();
    expect(el.shadowRoot.activeElement).toBe(trigger(el));
    await userEvent.keyboard('12');
    expect(el.value).toBe('');
    for (const key of ['{Enter}', '{ArrowDown}', '{ArrowUp}']) {
      await userEvent.keyboard(key);
      expect(el.opened).toBe(true);
      el.closeDatepicker();
      await wait();
      el.focus();
    }
    expect(entered).toBe(0);
  });

  it('clears the date, closes the calendar and returns the focus', async () => {
    const el = await render('<dile-datepicker calendarOnly value="25/12/2026" locale="es-ES"></dile-datepicker>');
    await userEvent.click(trigger(el));
    await wait();
    await userEvent.click(clearButton(el));
    await wait();
    expect(el.value).toBe('');
    expect(el.opened).toBe(false);
    expect(el.shadowRoot.activeElement).toBe(trigger(el));
    expect(clearButton(el)).toBeNull();
  });

  it('has no clear button when required, empty or without calendarOnly', async () => {
    const el = await render('<dile-datepicker calendarOnly required value="2026-12-25"></dile-datepicker>');
    expect(clearButton(el)).toBeNull();
    el.required = false;
    await el.updateComplete;
    expect(clearButton(el)).toBeTruthy();
    el.calendarOnly = false;
    await el.updateComplete;
    expect(clearButton(el)).toBeNull();
  });

  it('does not open when disabled, in a disabled fieldset or readonly', async () => {
    for (const markup of [
      '<dile-datepicker calendarOnly disabled></dile-datepicker>',
      '<fieldset disabled><dile-datepicker calendarOnly></dile-datepicker></fieldset>',
      '<dile-datepicker calendarOnly readonly></dile-datepicker>',
    ]) {
      const el = await render(markup);
      await el.updateComplete;
      trigger(el).click();
      el.openDatepicker();
      expect(el.opened).toBe(false);
      expect(trigger(el).disabled).toBe(!markup.includes('readonly'));
    }
  });

  it('keeps the native validation', async () => {
    const el = await render('<dile-datepicker calendarOnly required minDate="2026-01-10" valueFormat="iso"></dile-datepicker>');
    expect(el.validity.valueMissing).toBe(true);
    el.value = '2026-01-05';
    await el.updateComplete;
    expect(el.validity.customError).toBe(true);
    el.value = '2026-01-15';
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
  });

  it('hides the error when a date is chosen with hideErrorOnInput', async () => {
    const el = await render('<dile-datepicker calendarOnly hideErrorOnInput errored message="Required"></dile-datepicker>');
    el.showDate({ detail: { selectedDate: new Date(2026, 0, 15) } });
    expect(el.errored).toBe(false);
    expect(el.message).toBe('');
  });

  it('places the calendar under the field, unless the position is set', async () => {
    const menu = (el) => el.shadowRoot.getElementById('menu');
    let el = await render('<dile-datepicker calendarOnly></dile-datepicker>');
    expect([menu(el).horizontalAlign, menu(el).verticalAlign]).toEqual(['under_left', 'bottom']);
    el = await render('<dile-datepicker calendarOnly horizontalAlign="under_right" verticalAlign="center"></dile-datepicker>');
    expect([menu(el).horizontalAlign, menu(el).verticalAlign]).toEqual(['under_right', 'center']);
    el = await render('<dile-datepicker></dile-datepicker>');
    expect([menu(el).horizontalAlign, menu(el).verticalAlign]).toEqual(['under_right', 'center']);
  });

  it('shows the addons next to the field', async () => {
    const el = await render('<dile-datepicker calendarOnly addonStart="From"></dile-datepicker>');
    expect(el.shadowRoot.querySelector('.has-addon-start .trigger')).toBeTruthy();
    expect(trigger(el).getAttribute('aria-describedby')).toBe('addon-start');
  });

  it('uses its own panel colors, or the ones of the menu overlay', async () => {
    document.body.innerHTML = `
      <div style="--dile-menu-overlay-background-color: rgb(1, 2, 3); --dile-menu-overlay-color: rgb(4, 5, 6)">
        <dile-datepicker></dile-datepicker>
      </div>`;
    const el = document.body.querySelector('dile-datepicker');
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
