import { describe, it, expect, afterEach } from 'vitest';
import './input-number.js';
import { typeText, blur, typeAndBlur as typeAndLeave, nativeInput, renderInDileForm, renderInNativeForm } from './numeric-input-test-helpers.js';

describe('dile-input-number', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderInputNumber(content) {
    document.body.innerHTML = content;
    const el = document.body.querySelector('dile-input-number');
    await el.updateComplete;
    return el;
  }

  it('keeps its decimal keyboard, ignoring inputmode', async () => {
    const el = await renderInputNumber('<dile-input-number name="amount" inputmode="text"></dile-input-number>');
    const input = el.shadowRoot.querySelector('input');
    expect(input.getAttribute('inputmode')).toBe('decimal');

    el.inputMode = 'email';
    await el.updateComplete;
    expect(input.getAttribute('inputmode')).toBe('decimal');
  });

  it('normalizes comma separator to dot by default', async () => {
    const el = await renderInputNumber('<dile-input-number name="amount"></dile-input-number>');
    const input = el.shadowRoot.querySelector('input');

    input.value = '12,75';
    input.dispatchEvent(new Event('input'));
    await el.updateComplete;

    expect(el.value).toBe('12.75');
    expect(input.value).toBe('12.75');
  });

  it('normalizes dot separator to comma when configured', async () => {
    const el = await renderInputNumber('<dile-input-number name="amount" decimalSeparator=","></dile-input-number>');
    const input = el.shadowRoot.querySelector('input');

    input.value = '12.75';
    input.dispatchEvent(new Event('input'));
    await el.updateComplete;

    expect(el.value).toBe('12.75');
    expect(input.value).toBe('12,75');
  });

  it('applies min, max and decimals on blur', async () => {
    const el = await renderInputNumber('<dile-input-number name="amount" min="1" max="10" decimals="2"></dile-input-number>');
    const input = el.shadowRoot.querySelector('input');

    input.value = '10.987';
    input.dispatchEvent(new Event('blur'));
    await el.updateComplete;

    expect(el.value).toBe('10.00');
    expect(input.value).toBe('10.00');
  });

  it('applies step rounding and decimal separator formatting on blur', async () => {
    const el = await renderInputNumber('<dile-input-number name="amount" decimalSeparator="," step="0.25" decimals="2"></dile-input-number>');
    const input = el.shadowRoot.querySelector('input');

    input.value = '1.37';
    input.dispatchEvent(new Event('blur'));
    await el.updateComplete;

    expect(el.value).toBe('1.25');
    expect(input.value).toBe('1,25');
  });

  it('normalizes separator only on blur when normalizeOn is blur', async () => {
    const el = await renderInputNumber('<dile-input-number name="amount" decimalSeparator="," normalizeOn="blur"></dile-input-number>');
    const input = el.shadowRoot.querySelector('input');

    input.dispatchEvent(new Event('focus'));
    input.value = '12.75';
    input.dispatchEvent(new Event('input'));
    await el.updateComplete;

    expect(el.value).toBe('12.75');
    expect(input.value).toBe('12.75');

    input.dispatchEvent(new Event('blur'));
    await el.updateComplete;

    expect(el.value).toBe('12.75');
    expect(input.value).toBe('12,75');
  });

  it('falls back to input normalization when normalizeOn is invalid', async () => {
    const el = await renderInputNumber('<dile-input-number name="amount" decimalSeparator="," normalizeOn="foo"></dile-input-number>');
    const input = el.shadowRoot.querySelector('input');

    await el.updateComplete;
    expect(el.normalizeOn).toBe('input');

    input.value = '12.75';
    input.dispatchEvent(new Event('input'));
    await el.updateComplete;

    expect(el.value).toBe('12.75');
    expect(input.value).toBe('12,75');
  });

  it('keeps canonical value when normalizeOn fallback applies', async () => {
    const el = await renderInputNumber('<dile-input-number name="amount" decimalSeparator="," normalizeOn="foo"></dile-input-number>');
    const input = el.shadowRoot.querySelector('input');

    input.value = '8,5';
    input.dispatchEvent(new Event('input'));
    await el.updateComplete;

    expect(el.value).toBe('8.5');
    expect(input.value).toBe('8,5');
  });

  async function typeAndBlur(el, text) {
    const events = [];
    el.addEventListener('element-changed', (e) => events.push(e.detail.value));
    const input = el.shadowRoot.querySelector('input');
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await el.updateComplete;
    input.dispatchEvent(new Event('blur'));
    await el.updateComplete;
    return events;
  }

  it('dispatches element-changed once per value change', async () => {
    const el = await renderInputNumber('<dile-input-number name="n"></dile-input-number>');
    expect(await typeAndBlur(el, '12')).toEqual(['12']);
  });

  it('dispatches element-changed on blur when constraints change the value', async () => {
    const el = await renderInputNumber('<dile-input-number name="n" max="10"></dile-input-number>');
    expect(await typeAndBlur(el, '12')).toEqual(['12', '10']);
  });

  describe('text that is not a number', () => {
    it('keeps an incomplete number on blur instead of emptying it, with a validation error', async () => {
      const el = await renderInputNumber('<dile-input-number name="n"></dile-input-number>');
      await typeAndLeave(el, '-');
      expect(el.value).toBe('-');
      expect(nativeInput(el).value).toBe('-');
      expect(el.getValidationError()).toBe('Enter a number.');
      expect(el.validity.customError).toBe(true);
    });

    it('shows and reports a value set from outside that is not a number', async () => {
      const el = await renderInputNumber('<div lang="es"><dile-input-number name="n" min="0"></dile-input-number></div>');
      el.value = 'abc';
      await el.updateComplete;
      expect(el.value).toBe('abc');
      expect(nativeInput(el).value).toBe('abc');
      expect(el.getValidationError()).toBe('Introduce un número.');
    });

    it('has no error when it is empty', async () => {
      const el = await renderInputNumber('<dile-input-number></dile-input-number>');
      await typeAndLeave(el, '');
      expect(el.value).toBe('');
      expect(el.getValidationError()).toBe('');
      expect(el.validity.valid).toBe(true);
    });
  });

  it('normalizes 12,5 with the "," separator and keeps value normalized while typing', async () => {
    const el = await renderInputNumber('<dile-input-number decimalSeparator="," normalizeOn="blur"></dile-input-number>');
    await typeText(el, '12,5');
    expect(el.value).toBe('12.5');
    expect(nativeInput(el).value).toBe('12,5');
    await blur(el);
    expect(el.value).toBe('12.5');
    expect(el.getValidationError()).toBe('');
  });

  it('constrains min, max and decimals silently, without a validation error', async () => {
    const el = await renderInputNumber('<dile-input-number max="10" decimals="1"></dile-input-number>');
    await typeAndLeave(el, '12.34');
    expect(el.value).toBe('10.0');
    expect(el.getValidationError()).toBe('');
  });

  describe('forms', () => {
    it('DileForm.validate() collects the error', async () => {
      const { form, field } = await renderInDileForm('<dile-input-number name="n"></dile-input-number>', 'dile-input-number');
      await typeAndLeave(field, '.');
      const result = await form.validate({ focus: false });
      expect(result.errors.n).toBe('Enter a number.');
    });

    it('a native form is not submitted', async () => {
      const ctx = await renderInNativeForm('<dile-input-number name="n"></dile-input-number>', 'dile-input-number');
      await typeAndLeave(ctx.field, '-');
      ctx.form.requestSubmit();
      expect(ctx.submits).toBe(0);
      await typeAndLeave(ctx.field, '-3');
      ctx.form.requestSubmit();
      expect(ctx.submits).toBe(1);
    });
  });
});
