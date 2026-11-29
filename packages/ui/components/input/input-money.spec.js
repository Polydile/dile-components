import { describe, it, expect, afterEach } from 'vitest';
import './input-money.js';
import { typeText, blur, typeAndBlur, nativeInput, renderInDileForm, renderInNativeForm } from './numeric-input-test-helpers.js';

describe('dile-input-money', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderInputMoney(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-input-money');
    await el.updateComplete;
    return el;
  }

  it('renders a native text input with the given value', async () => {
    const el = await renderInputMoney('<dile-input-money name="price" value="9.5"></dile-input-money>');
    const input = el.shadowRoot.querySelector('input');
    expect(input).toBeTruthy();
    expect(input.value).toBe('9.5');
  });

  it('formats the value to two decimals via set()', async () => {
    const el = await renderInputMoney('<dile-input-money name="price"></dile-input-money>');
    el.set('9.5');
    await el.updateComplete;

    expect(el.value).toBe('9.50');
  });

  it('inherits accessibleLabel from dile-input', async () => {
    const el = await renderInputMoney('<dile-input-money accessiblelabel="Price"></dile-input-money>');
    expect(el.shadowRoot.querySelector('input').getAttribute('aria-label')).toBe('Price');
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
    const el = await renderInputMoney('<dile-input-money name="price"></dile-input-money>');
    expect(await typeAndBlur(el, '12')).toEqual(['12', '12.00']);
  });

  it('does not dispatch element-changed on blur when the value is already formatted', async () => {
    const el = await renderInputMoney('<dile-input-money name="price"></dile-input-money>');
    expect(await typeAndBlur(el, '12.00')).toEqual(['12.00']);
  });

  it('formats numeric and null values with doFormat()', async () => {
    const el = await renderInputMoney('<dile-input-money></dile-input-money>');
    el.value = 3;
    el.doFormat();
    await el.updateComplete;
    expect(el.value).toBe('3.00');
    el.value = null;
    el.doFormat();
    await el.updateComplete;
    expect(el.value).toBe('');
  });

  describe('text that is not an amount', () => {
    it('is left as it is on blur, with a validation error', async () => {
      const el = await renderInputMoney('<dile-input-money name="price"></dile-input-money>');
      await typeAndBlur(el, 'abc');
      expect(el.value).toBe('abc');
      expect(nativeInput(el).value).toBe('abc');
      expect(el.getValidationError()).toBe('Enter a valid amount.');
      expect(el.validity.customError).toBe(true);
    });

    it('uses the language of the page for the message', async () => {
      const el = await renderInputMoney('<div lang="es"><dile-input-money></dile-input-money></div>');
      await typeAndBlur(el, 'doce');
      expect(el.getValidationError()).toBe('Introduce un importe válido.');
    });

    it('does not accept grouping separators', async () => {
      const el = await renderInputMoney('<dile-input-money decimalSeparator=","></dile-input-money>');
      await typeAndBlur(el, '1.234,5');
      expect(el.value).toBe('1.234,5');
      expect(el.getValidationError()).not.toBe('');
    });

    it('has no error when it is empty', async () => {
      const el = await renderInputMoney('<dile-input-money></dile-input-money>');
      await typeAndBlur(el, '');
      expect(el.value).toBe('');
      expect(el.getValidationError()).toBe('');
      expect(el.validity.valid).toBe(true);
    });
  });

  describe('decimal separator', () => {
    it('normalizes 12,5 to 12.50 on blur and shows it with the separator', async () => {
      const el = await renderInputMoney('<dile-input-money decimalSeparator=","></dile-input-money>');
      await typeAndBlur(el, '12,5');
      expect(el.value).toBe('12.50');
      expect(nativeInput(el).value).toBe('12,50');
      expect(el.getValidationError()).toBe('');
    });

    it('keeps value normalized while typing, without rewriting the typed text', async () => {
      const el = await renderInputMoney('<dile-input-money decimalSeparator=","></dile-input-money>');
      await typeText(el, '10,');
      expect(el.value).toBe('10');
      expect(nativeInput(el).value).toBe('10,');
      await typeText(el, '10,5');
      expect(el.value).toBe('10.5');
      expect(nativeInput(el).value).toBe('10,5');
      await typeText(el, '10,5x');
      expect(el.value).toBe('10,5x');
    });

    it('shows values set later with the separator', async () => {
      const el = await renderInputMoney('<dile-input-money decimalSeparator=","></dile-input-money>');
      await typeText(el, '3,1');
      el.set('7.25');
      await el.updateComplete;
      expect(el.value).toBe('7.25');
      expect(nativeInput(el).value).toBe('7,25');
    });
  });

  describe('decimals and roundDecimals', () => {
    it('rounds to decimals by default', async () => {
      const el = await renderInputMoney('<dile-input-money decimals="3"></dile-input-money>');
      await typeAndBlur(el, '1.23456');
      expect(el.value).toBe('1.235');
      el.decimals = 0;
      await typeAndBlur(el, '4.6');
      expect(el.value).toBe('5');
    });

    it('does not round with roundDecimals=false and reports the extra decimals', async () => {
      const el = await renderInputMoney('<dile-input-money roundDecimals="false"></dile-input-money>');
      expect(el.roundDecimals).toBe(false);
      await typeAndBlur(el, '12.345');
      expect(el.value).toBe('12.345');
      expect(el.getValidationError()).toBe('Enter an amount with up to 2 decimals.');
      await typeAndBlur(el, '12.3');
      expect(el.value).toBe('12.30');
      expect(el.getValidationError()).toBe('');
    });
  });

  describe('forms', () => {
    it('DileForm.validate() collects the error', async () => {
      const { form, field } = await renderInDileForm('<dile-input-money name="price" decimalSeparator=","></dile-input-money>', 'dile-input-money');
      await typeAndBlur(field, 'doce');
      const result = await form.validate({ focus: false });
      expect(result.valid).toBe(false);
      expect(result.errors.price).toBe('Enter a valid amount.');
      expect(form.getData().price).toBe('doce');
    });

    it('a native form is not submitted', async () => {
      const ctx = await renderInNativeForm('<dile-input-money name="price"></dile-input-money>', 'dile-input-money');
      await typeAndBlur(ctx.field, 'abc');
      ctx.form.requestSubmit();
      expect(ctx.submits).toBe(0);
      await typeAndBlur(ctx.field, '12');
      ctx.form.requestSubmit();
      expect(ctx.submits).toBe(1);
    });
  });
});
