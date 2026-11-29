import { describe, it, expect, afterEach } from 'vitest';
import './input-integer.js';
import { typeText, blur, typeAndBlur, nativeInput, renderInDileForm, renderInNativeForm } from './numeric-input-test-helpers.js';

describe('dile-input-integer', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderInputInteger(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-input-integer');
    await el.updateComplete;
    return el;
  }

  it('renders a native text input with the given value', async () => {
    const el = await renderInputInteger('<dile-input-integer name="qty" value="5"></dile-input-integer>');
    const input = el.shadowRoot.querySelector('input');
    expect(input).toBeTruthy();
    expect(input.value).toBe('5');
  });

  it('normalizes an integer on blur', async () => {
    const el = await renderInputInteger('<dile-input-integer name="qty"></dile-input-integer>');
    const input = el.shadowRoot.querySelector('input');
    input.value = ' +007 ';
    input.dispatchEvent(new Event('blur'));

    expect(el.value).toBe('7');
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

  it('dispatches element-changed once per value change, with string values', async () => {
    const el = await renderInputInteger('<dile-input-integer name="qty"></dile-input-integer>');
    expect(await typeAndBlur(el, '12')).toEqual(['12']);
  });

  it('dispatches element-changed again only when blur changes the value', async () => {
    const el = await renderInputInteger('<dile-input-integer name="qty"></dile-input-integer>');
    expect(await typeAndBlur(el, '012')).toEqual(['12']);
    expect(el.shadowRoot.querySelector('input').value).toBe('12');
  });

  describe('text that is not an integer', () => {
    it('is left as it is on blur, with a validation error', async () => {
      const el = await renderInputInteger('<dile-input-integer name="qty"></dile-input-integer>');
      await typeAndBlur(el, 'abc');
      expect(el.value).toBe('abc');
      expect(nativeInput(el).value).toBe('abc');
      expect(el.getValidationError()).toBe('Enter a whole number.');
      expect(el.validity.customError).toBe(true);
    });

    it('reports decimals instead of truncating them', async () => {
      const el = await renderInputInteger('<div lang="es"><dile-input-integer></dile-input-integer></div>');
      await typeAndBlur(el, '12.7');
      expect(el.value).toBe('12.7');
      expect(el.getValidationError()).toBe('Introduce un número entero.');
    });

    it('has no error when it is empty', async () => {
      const el = await renderInputInteger('<dile-input-integer></dile-input-integer>');
      await typeAndBlur(el, '');
      expect(el.getValidationError()).toBe('');
      expect(el.validity.valid).toBe(true);
    });
  });

  it('keeps value normalized while typing', async () => {
    const el = await renderInputInteger('<dile-input-integer></dile-input-integer>');
    await typeText(el, '+05');
    expect(el.value).toBe('5');
    expect(nativeInput(el).value).toBe('+05');
    await typeText(el, '5a');
    expect(el.value).toBe('5a');
    await blur(el);
    expect(el.value).toBe('5a');
  });

  describe('forms', () => {
    it('DileForm.validate() collects the error', async () => {
      const { form, field } = await renderInDileForm('<dile-input-integer name="qty"></dile-input-integer>', 'dile-input-integer');
      await typeAndBlur(field, 'abc');
      const result = await form.validate({ focus: false });
      expect(result.errors.qty).toBe('Enter a whole number.');
    });

    it('a native form is not submitted', async () => {
      const ctx = await renderInNativeForm('<dile-input-integer name="qty"></dile-input-integer>', 'dile-input-integer');
      await typeAndBlur(ctx.field, '3.5');
      ctx.form.requestSubmit();
      expect(ctx.submits).toBe(0);
      await typeAndBlur(ctx.field, '3');
      ctx.form.requestSubmit();
      expect(ctx.submits).toBe(1);
    });
  });
});
