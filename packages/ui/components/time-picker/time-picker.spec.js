import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './time-picker.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

describe('dile-time-picker', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderTimePicker(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-time-picker');
    await el.updateComplete;
    return el;
  }

  async function openPicker(el) {
    el.open();
    await wait(150);
    await el.updateComplete;
  }

  async function type(el, text) {
    const input = el.shadowRoot.querySelector('input');
    input.focus();
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await el.updateComplete;
    input.dispatchEvent(new Event('blur'));
    await el.updateComplete;
    return input;
  }

  const wheel = (el, name) => el.shadowRoot.querySelector(`.${name}-wheel`);
  const wheelItems = (w) => [...w.shadowRoot.querySelectorAll('.item')];
  const wheelItem = (w, label) => wheelItems(w).find((item) => item.textContent.trim() === label);

  it('renders a text input with a clock trigger and an empty value by default', async () => {
    const el = await renderTimePicker('<dile-time-picker name="start"></dile-time-picker>');
    expect(el.value).toBe('');
    expect(el.shadowRoot.querySelector('input')).toBeTruthy();
    expect(el.shadowRoot.querySelector('dile-iconlib').getAttribute('icon')).toBe('lucide.clock');
    expect(el.shadowRoot.querySelector('dile-wheel-picker')).toBeNull();
  });

  it('renders the label when provided', async () => {
    const el = await renderTimePicker('<dile-time-picker label="Start time"></dile-time-picker>');
    expect(el.shadowRoot.querySelector('label').textContent.trim()).toBe('Start time');
  });

  it('marks the input as invalid and describes it with the message', async () => {
    const el = await renderTimePicker('<dile-time-picker errored message="Invalid time"></dile-time-picker>');
    const input = el.shadowRoot.querySelector('input');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBeTruthy();
  });

  it('normalizes the typed time on blur', async () => {
    const el = await renderTimePicker('<dile-time-picker></dile-time-picker>');
    const input = await type(el, '930');
    expect(el.value).toBe('09:30');
    expect(input.value).toBe('09:30');
  });

  it('keeps the typed text while the user is writing', async () => {
    const el = await renderTimePicker('<dile-time-picker></dile-time-picker>');
    const input = el.shadowRoot.querySelector('input');
    input.value = '9';
    input.dispatchEvent(new Event('input'));
    await el.updateComplete;
    expect(input.value).toBe('9');
    expect(el.value).toBe('09:00');
  });

  it('uses the HH:mm:ss format with showSeconds', async () => {
    const el = await renderTimePicker('<dile-time-picker showSeconds></dile-time-picker>');
    await type(el, '9:30');
    expect(el.value).toBe('09:30:00');
  });

  it('shows the 12-hour notation and keeps the value in 24-hour notation', async () => {
    const el = await renderTimePicker('<dile-time-picker hourCycle="12" value="21:15"></dile-time-picker>');
    const input = el.shadowRoot.querySelector('input');
    expect(input.value).toBe('09:15 PM');
    await type(el, '7:05 am');
    expect(el.value).toBe('07:05');
    expect(input.value).toBe('07:05 AM');
  });

  it('dispatches element-changed with the normalized value', async () => {
    const el = await renderTimePicker('<dile-time-picker name="start"></dile-time-picker>');
    let detail;
    el.addEventListener('element-changed', (e) => { detail = e.detail; });
    await type(el, '1845');
    expect(detail).toEqual({ name: 'start', value: '18:45' });
  });

  it('shows the time of the value in the wheels when opened', async () => {
    const el = await renderTimePicker('<dile-time-picker value="10:25"></dile-time-picker>');
    await openPicker(el);
    expect(el.opened).toBe(true);
    expect(wheel(el, 'hours').value).toBe(10);
    expect(wheel(el, 'minutes').value).toBe(25);
    expect(wheel(el, 'seconds')).toBeNull();
  });

  it('shows the current time rounded down to the minuteStep when opened without value', async () => {
    const el = await renderTimePicker('<dile-time-picker minuteStep="15"></dile-time-picker>');
    await openPicker(el);
    expect(el.selectedTime).toMatch(/^\d{2}:(00|15|30|45)$/);
    expect(wheelItems(wheel(el, 'minutes')).map((item) => item.textContent.trim())).toEqual(['00', '15', '30', '45']);
  });

  it('keeps a value out of the minuteStep in the minutes wheel', async () => {
    const el = await renderTimePicker('<dile-time-picker minuteStep="15" value="10:20"></dile-time-picker>');
    await openPicker(el);
    expect(wheelItems(wheel(el, 'minutes')).map((item) => item.textContent.trim())).toEqual(['00', '15', '20', '30', '45']);
  });

  it('changes the value only when the time is accepted', async () => {
    const el = await renderTimePicker('<dile-time-picker value="10:30"></dile-time-picker>');
    await openPicker(el);
    wheelItem(wheel(el, 'hours'), '08').click();
    await el.updateComplete;
    expect(el.selectedTime).toBe('08:30');
    expect(el.value).toBe('10:30');

    el.shadowRoot.querySelector('.accept-button').click();
    await el.updateComplete;
    expect(el.value).toBe('08:30');
    expect(el.shadowRoot.querySelector('input').value).toBe('08:30');
    await wait(50);
    expect(el.opened).toBe(false);
  });

  it('discards the selected time when the picker is closed', async () => {
    const el = await renderTimePicker('<dile-time-picker value="10:30"></dile-time-picker>');
    await openPicker(el);
    wheelItem(wheel(el, 'hours'), '08').click();
    el.close();
    await el.updateComplete;
    expect(el.value).toBe('10:30');
  });

  it('does not dispatch the changes of the inner wheels', async () => {
    const el = await renderTimePicker('<dile-time-picker value="10:30"></dile-time-picker>');
    await openPicker(el);
    const events = [];
    el.addEventListener('element-changed', (e) => events.push(e.detail));
    document.body.addEventListener('dile-wheel-picker-changed', (e) => events.push(e.detail));
    wheelItem(wheel(el, 'hours'), '08').click();
    await el.updateComplete;
    expect(events).toEqual([]);
  });

  it('renders the seconds and AM/PM wheels', async () => {
    const el = await renderTimePicker('<dile-time-picker showSeconds hourCycle="12" value="15:10:20"></dile-time-picker>');
    await openPicker(el);
    expect(wheel(el, 'hours').value).toBe(3);
    expect(wheel(el, 'seconds').value).toBe(20);
    expect(wheel(el, 'meridiem').value).toBe('pm');

    wheelItem(wheel(el, 'meridiem'), 'AM').click();
    await el.updateComplete;
    expect(el.selectedTime).toBe('03:10:20');
  });

  it('disables the wheel items out of the min/max range', async () => {
    const el = await renderTimePicker('<dile-time-picker min="09:30" max="17:00" value="12:00"></dile-time-picker>');
    await openPicker(el);
    const hours = wheel(el, 'hours');
    expect(wheelItem(hours, '08').getAttribute('aria-disabled')).toBe('true');
    expect(wheelItem(hours, '09').getAttribute('aria-disabled')).toBe('false');
    expect(wheelItem(hours, '18').getAttribute('aria-disabled')).toBe('true');

    wheelItem(hours, '09').click();
    await el.updateComplete;
    expect(el.selectedTime).toBe('09:30');
    await wheel(el, 'minutes').updateComplete;
    expect(wheelItem(wheel(el, 'minutes'), '15').getAttribute('aria-disabled')).toBe('true');
  });

  it('allows ranges through midnight', async () => {
    const el = await renderTimePicker('<dile-time-picker min="22:00" max="02:00" value="23:00"></dile-time-picker>');
    await openPicker(el);
    const hours = wheel(el, 'hours');
    expect(wheelItem(hours, '01').getAttribute('aria-disabled')).toBe('false');
    expect(wheelItem(hours, '12').getAttribute('aria-disabled')).toBe('true');
  });

  it('validates the format and the range with validateTime', async () => {
    const el = await renderTimePicker('<dile-time-picker validateTime min="09:00" max="18:00"></dile-time-picker>');
    await type(el, 'abc');
    expect(el.errored).toBe(true);
    expect(el.message).toContain('valid time');

    await type(el, '8:00');
    expect(el.message).toBe('The time must be 09:00 or later.');

    await type(el, '19');
    expect(el.message).toBe('The time must be 18:00 or earlier.');

    await type(el, '10');
    expect(el.errored).toBe(false);
    expect(el.message).toBe('');
  });

  it('uses custom validation messages', async () => {
    const el = await renderTimePicker('<dile-time-picker validateTime min="22:00" max="02:00"></dile-time-picker>');
    el.validationMessages = { outOfRange: 'Night shift: {min} - {max}' };
    await type(el, '12:00');
    expect(el.message).toBe('Night shift: 22:00 - 02:00');
  });

  it('selects the current time with the now button', async () => {
    const el = await renderTimePicker('<dile-time-picker showNow></dile-time-picker>');
    await openPicker(el);
    const now = new Date();
    el.shadowRoot.querySelector('.now-button').click();
    await el.updateComplete;
    const [hours] = el.value.split(':').map(Number);
    expect(el.value).toMatch(/^\d{2}:\d{2}$/);
    expect([now.getHours(), (now.getHours() + 1) % 24]).toContain(hours);
  });

  it('does not open the picker when disabled', async () => {
    const el = await renderTimePicker('<dile-time-picker disabled></dile-time-picker>');
    expect(el.shadowRoot.querySelector('dile-menu-overlay')).toBeNull();
    expect(el.shadowRoot.querySelector('.input-icon-btn').disabled).toBe(true);
  });

  it('sends the value in the FormData of its form', async () => {
    document.body.innerHTML = '<form><dile-time-picker name="start" value="08:15"></dile-time-picker></form>';
    const el = document.body.querySelector('dile-time-picker');
    await el.updateComplete;
    expect(new FormData(document.body.querySelector('form')).get('start')).toBe('08:15');
  });
});

describe('dile-time-picker getValidationError', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('returns the error without changing the component state, even without validateTime', async () => {
    document.body.innerHTML = '<dile-time-picker min="09:30" max="17:00" value="08:00"></dile-time-picker>';
    const el = document.body.querySelector('dile-time-picker');
    await el.updateComplete;
    expect(el.getValidationError()).not.toBe('');
    expect(el.errored).toBeFalsy();
    el.value = '12:00';
    await el.updateComplete;
    expect(el.getValidationError()).toBe('');
    el.value = '';
    await el.updateComplete;
    expect(el.getValidationError()).toBe('');
  });
});

describe('dile-time-picker language', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  it('translates its default labels with language, and still reads the deprecated locale', async () => {
    document.body.innerHTML = '<dile-time-picker language="es"></dile-time-picker><dile-time-picker locale="es"></dile-time-picker><dile-time-picker></dile-time-picker>';
    const [byLanguage, byLocale, english] = document.body.querySelectorAll('dile-time-picker');
    await Promise.all([byLanguage.updateComplete, byLocale.updateComplete, english.updateComplete]);
    const trigger = (el) => el.shadowRoot.querySelector('.input-icon-btn');
    expect(trigger(byLanguage).getAttribute('aria-label')).toBe('Elegir la hora');
    expect(trigger(byLocale).getAttribute('aria-label')).toBe('Elegir la hora');
    expect(trigger(english).getAttribute('aria-label')).toBe('Choose time');
  });
});

describe('dile-time-picker pickerOnly', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  const trigger = (el) => el.shadowRoot.querySelector('.trigger');
  const clearButton = (el) => el.shadowRoot.querySelector('.clear-button');

  async function render(markup) {
    document.body.innerHTML = markup;
    const el = document.body.querySelector('dile-time-picker');
    await el.updateComplete;
    return el;
  }

  async function open(el) {
    el.open();
    await wait(600);
    await el.updateComplete;
  }

  it('replaces the input and the icon button with a labelled combobox', async () => {
    const el = await render('<dile-time-picker pickerOnly required label="Hora" language="es"></dile-time-picker>');
    expect(el.shadowRoot.querySelector('input, .input-icon-btn')).toBeNull();
    expect(trigger(el).getAttribute('role')).toBe('combobox');
    expect(trigger(el).getAttribute('aria-labelledby')).toBe('label');
    expect(trigger(el).textContent).toContain('Selecciona una hora');
    expect(trigger(el).querySelector('dile-iconlib').getAttribute('icon')).toBe('lucide.clock');
    el.placeholder = 'hh:mm';
    await el.updateComplete;
    expect(trigger(el).textContent).toContain('hh:mm');
  });

  it('shows the time in the notation of hourCycle', async () => {
    const el = await render('<dile-time-picker pickerOnly hourCycle="12" value="18:45"></dile-time-picker>');
    expect(trigger(el).textContent).toContain('06:45 PM');
    expect(el.value).toBe('18:45');
  });

  it('opens with a click, accepts with the keyboard and returns the focus', async () => {
    const el = await render('<dile-time-picker pickerOnly value="10:30"></dile-time-picker>');
    await userEvent.click(trigger(el).querySelector('.trigger-text'));
    await wait(600);
    expect(el.opened).toBe(true);
    expect(trigger(el).getAttribute('aria-expanded')).toBe('true');
    el.setTimePart('hours', 11);
    await userEvent.keyboard('{Enter}');
    await wait(600);
    expect(el.value).toBe('11:30');
    expect(trigger(el).textContent).toContain('11:30');
    expect(el.opened).toBe(false);
    expect(el.shadowRoot.activeElement).toBe(trigger(el));
  });

  it('opens with Enter and the arrows, and typing does nothing', async () => {
    const el = await render('<dile-time-picker pickerOnly></dile-time-picker>');
    el.focus();
    await userEvent.keyboard('12');
    expect(el.value).toBe('');
    for (const key of ['{Enter}', '{ArrowDown}', '{ArrowUp}']) {
      await userEvent.keyboard(key);
      expect(el.opened).toBe(true);
      el.close();
      await wait(600);
      el.focus();
    }
  });

  it('clears the time, hides the error and returns the focus', async () => {
    const el = await render('<dile-time-picker pickerOnly value="10:30" errored message="Error" hideErrorOnInput></dile-time-picker>');
    el.focus();
    await open(el);
    await userEvent.click(clearButton(el));
    await wait(600);
    expect(el.value).toBe('');
    expect(el.errored).toBe(false);
    expect(el.opened).toBe(false);
    expect(el.shadowRoot.activeElement).toBe(trigger(el));
  });

  it('has no clear button when required, empty or without pickerOnly', async () => {
    for (const attributes of ['pickerOnly required value="10:30"', 'pickerOnly', 'value="10:30"']) {
      const el = await render(`<dile-time-picker ${attributes}></dile-time-picker>`);
      await open(el);
      expect(el.opened).toBe(true);
      expect(clearButton(el)).toBeNull();
    }
  });

  it('does not open when disabled or readonly', async () => {
    for (const state of ['disabled', 'readonly']) {
      const el = await render(`<dile-time-picker pickerOnly ${state}></dile-time-picker>`);
      trigger(el).click();
      el.open();
      expect(el.opened).toBe(false);
      expect(trigger(el).disabled).toBe(state === 'disabled');
    }
  });

  it('keeps the native validation', async () => {
    const el = await render('<dile-time-picker pickerOnly required min="09:00"></dile-time-picker>');
    expect(el.validity.valueMissing).toBe(true);
    el.value = '08:00';
    await el.updateComplete;
    expect(el.validity.customError).toBe(true);
    el.value = '10:00';
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
  });

  it('places the picker under the field, unless the position is set', async () => {
    const align = (el) => [el.menu.horizontalAlign, el.menu.verticalAlign];
    expect(align(await render('<dile-time-picker pickerOnly></dile-time-picker>'))).toEqual(['under_left', 'bottom']);
    expect(align(await render('<dile-time-picker pickerOnly horizontalAlign="under_right" verticalAlign="center"></dile-time-picker>'))).toEqual(['under_right', 'center']);
    expect(align(await render('<dile-time-picker></dile-time-picker>'))).toEqual(['under_right', 'center']);
  });

  it('uses its own panel colors, or the ones of the menu overlay', async () => {
    document.body.innerHTML = `
      <div style="--dile-menu-overlay-background-color: rgb(1, 2, 3); --dile-menu-overlay-color: rgb(4, 5, 6)">
        <dile-time-picker></dile-time-picker>
      </div>`;
    const el = document.body.querySelector('dile-time-picker');
    await el.updateComplete;
    const overlay = el.shadowRoot.querySelector('dile-menu-overlay');
    await overlay.updateComplete;
    const panel = getComputedStyle(overlay.shadowRoot.getElementById('overlay'));
    expect(panel.backgroundColor).toBe('rgb(1, 2, 3)');
    expect(panel.color).toBe('rgb(4, 5, 6)');

    el.style.setProperty('--dile-time-picker-panel-background-color', 'rgb(7, 8, 9)');
    expect(panel.backgroundColor).toBe('rgb(7, 8, 9)');

    document.body.append(el);
    el.removeAttribute('style');
    expect(panel.backgroundColor).toBe('rgb(255, 255, 255)');
    expect(panel.color).toBe('rgb(48, 48, 48)');
  });

  it('customizes the background of the disabled field', async () => {
    for (const [mode, selector] of [['', 'input'], ['pickerOnly', '.trigger']]) {
      const el = await render(`<dile-time-picker ${mode} disabled></dile-time-picker>`);
      const field = getComputedStyle(el.shadowRoot.querySelector(selector));
      expect(field.backgroundColor).toBe('rgb(245, 245, 245)');
      el.style.setProperty('--dile-input-disabled-background-color', 'rgb(1, 2, 3)');
      expect(field.backgroundColor).toBe('rgb(1, 2, 3)');
    }
  });

  it('softens the text of the disabled field', async () => {
    for (const [mode, selector] of [['', 'input'], ['pickerOnly', '.trigger']]) {
      const el = await render(`<dile-time-picker ${mode} disabled></dile-time-picker>`);
      const field = getComputedStyle(el.shadowRoot.querySelector(selector));
      expect(field.color).toBe('color(srgb 0.188235 0.188235 0.188235 / 0.72)');
      el.style.setProperty('--dile-input-disabled-color', 'rgb(1, 2, 3)');
      expect(field.color).toBe('rgb(1, 2, 3)');
    }
  });
});
