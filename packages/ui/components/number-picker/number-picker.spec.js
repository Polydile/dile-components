import { describe, it, expect, afterEach, vi } from 'vitest';
import './number-picker.js';

describe('dile-number-picker', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderNumberPicker(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-number-picker');
    await el.updateComplete;
    return el;
  }

  it('renders an inner dile-number-picker-element with the given value', async () => {
    const el = await renderNumberPicker('<dile-number-picker name="qty" value="5"></dile-number-picker>');

    const inner = el.shadowRoot.querySelector('dile-number-picker-element');
    expect(inner).toBeTruthy();
    expect(el.value).toBe('5');
  });

  it('renders the label when set', async () => {
    const el = await renderNumberPicker('<dile-number-picker label="Quantity"></dile-number-picker>');
    const label = el.shadowRoot.querySelector('label');
    expect(label).toBeTruthy();
    expect(label.textContent.trim()).toBe('Quantity');
  });

  it('marks the inner input as invalid and describes it with the message', async () => {
    const el = await renderNumberPicker('<dile-number-picker errored message="Too many"></dile-number-picker>');
    const inner = el.shadowRoot.querySelector('dile-number-picker-element');
    await inner.updateComplete;
    const input = inner.shadowRoot.querySelector('input');

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-description')).toBe('Too many');

    el.errored = false;
    el.message = '';
    await el.updateComplete;
    await inner.updateComplete;
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.hasAttribute('aria-description')).toBe(false);
  });

  it('dispatches element-changed once when the user types a new value', async () => {
    const el = await renderNumberPicker('<dile-number-picker name="qty" value="5"></dile-number-picker>');
    const inner = el.shadowRoot.querySelector('dile-number-picker-element');
    await inner.updateComplete;
    const handler = vi.fn();
    el.addEventListener('element-changed', handler);
    inner.elinput.value = '7';
    inner.elinput.dispatchEvent(new Event('input'));
    await inner.updateComplete;
    await el.updateComplete;
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail).toEqual({ name: 'qty', value: '7' });
  });

});

describe('dile-number-picker required', () => {
  const indicator = (label) => getComputedStyle(label, '::after').content;

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('shows the indicator and sets aria-required on the inner input', async () => {
    document.body.innerHTML = '<dile-number-picker label="Units" required></dile-number-picker>';
    const el = document.body.querySelector('dile-number-picker');
    await el.updateComplete;
    const inner = el.shadowRoot.querySelector('dile-number-picker-element');
    await inner.updateComplete;
    expect(indicator(el.shadowRoot.querySelector('label'))).toBe('"*"');
    expect(inner.shadowRoot.getElementById('elinput').getAttribute('aria-required')).toBe('true');
  });
});

describe('dile-number-picker accessible name', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('names the input with label or, without it, with accessibleLabel', async () => {
    document.body.innerHTML = '<dile-number-picker label="Units" accessibleLabel="Other"></dile-number-picker><dile-number-picker accessibleLabel="Quantity"></dile-number-picker>';
    const names = [];
    for (const el of document.body.querySelectorAll('dile-number-picker')) {
      await el.updateComplete;
      await el.el.updateComplete;
      names.push(el.el.elinput.getAttribute('aria-label'));
    }
    expect(names).toEqual(['Units', 'Quantity']);
  });
});

describe('dile-number-picker disabled background', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('can be customized', async () => {
    document.body.innerHTML = '<dile-number-picker disabled></dile-number-picker>';
    const el = document.body.querySelector('dile-number-picker');
    await el.updateComplete;
    await el.el.updateComplete;
    const field = getComputedStyle(el.el.elinput);
    expect(field.backgroundColor).toBe('rgb(245, 245, 245)');
    el.style.setProperty('--dile-input-disabled-background-color', 'rgb(1, 2, 3)');
    expect(field.backgroundColor).toBe('rgb(1, 2, 3)');
  });
});

describe('dile-number-picker disabled text color', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is softer than the normal one and can be customized', async () => {
    document.body.innerHTML = '<dile-number-picker disabled></dile-number-picker>';
    const el = document.body.querySelector('dile-number-picker');
    await el.updateComplete;
    await el.el.updateComplete;
    const field = getComputedStyle(el.el.elinput);
    expect(field.color).toBe('color(srgb 0.188235 0.188235 0.188235 / 0.72)');
    el.style.setProperty('--dile-input-disabled-color', 'rgb(1, 2, 3)');
    expect(field.color).toBe('rgb(1, 2, 3)');
  });
});
