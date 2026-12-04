import { describe, it, expect, afterEach, vi } from 'vitest';
import './number-picker-element.js';

describe('dile-number-picker-element', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderNumberPickerElement(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-number-picker-element');
    await el.updateComplete;
    return el;
  }

  it('renders an input and increment/decrement icons', async () => {
    const el = await renderNumberPickerElement('<dile-number-picker-element value="3"></dile-number-picker-element>');

    expect(el.shadowRoot.querySelector('input')).toBeTruthy();
    expect(el.shadowRoot.querySelectorAll('dile-icon').length).toBe(2);
  });

  it('increments the value when calling increment()', async () => {
    const el = await renderNumberPickerElement('<dile-number-picker-element value="3" step="1"></dile-number-picker-element>');
    el.increment();
    await el.updateComplete;

    expect(el.value).toBe('4');
  });

  describe('dile-number-picker-value-changed', () => {
    async function renderCounting(html) {
      const handler = vi.fn();
      document.addEventListener('dile-number-picker-value-changed', handler);
      try {
        const el = await renderNumberPickerElement(html);
        await new Promise((resolve) => setTimeout(resolve));
        await el.updateComplete;
        return { el, handler };
      } finally {
        document.removeEventListener('dile-number-picker-value-changed', handler);
      }
    }

    async function countAfter(el, action) {
      const handler = vi.fn();
      el.addEventListener('dile-number-picker-value-changed', handler);
      action();
      await el.updateComplete;
      await el.updateComplete;
      return handler;
    }

    it('is dispatched once on the first render, with the formatted value', async () => {
      const { handler } = await renderCounting('<dile-number-picker-element value="3" digits="2" leadingzeros></dile-number-picker-element>');
      expect(handler).toHaveBeenCalledTimes(1);
      expect(handler.mock.calls[0][0].detail).toBe('03');
    });

    it('is dispatched once when the user types a new value', async () => {
      const el = await renderNumberPickerElement('<dile-number-picker-element value="3"></dile-number-picker-element>');
      const handler = await countAfter(el, () => {
        el.elinput.value = '7';
        el.elinput.dispatchEvent(new Event('input'));
      });
      expect(handler).toHaveBeenCalledTimes(1);
      expect(handler.mock.calls[0][0].detail).toBe('7');
    });

    it('is dispatched once per click on the increment arrow', async () => {
      const el = await renderNumberPickerElement('<dile-number-picker-element value="3"></dile-number-picker-element>');
      const handler = await countAfter(el, () => el.increment());
      expect(handler).toHaveBeenCalledTimes(1);
      expect(handler.mock.calls[0][0].detail).toBe('4');
    });

    it('is dispatched once when the value property is set', async () => {
      const el = await renderNumberPickerElement('<dile-number-picker-element value="3"></dile-number-picker-element>');
      const handler = await countAfter(el, () => { el.value = '8'; });
      expect(handler).toHaveBeenCalledTimes(1);
      expect(handler.mock.calls[0][0].detail).toBe('8');
    });
  });

  it('clear() sets the value to 0', async () => {
    const el = await renderNumberPickerElement('<dile-number-picker-element value="3"></dile-number-picker-element>');
    el.clear();
    await el.updateComplete;
    expect(el.elinput.value).toBe('0');
  });
});
