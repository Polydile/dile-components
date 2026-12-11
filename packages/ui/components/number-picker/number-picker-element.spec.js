import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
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

describe('dile-number-picker-element keyboard and accessibility', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderElement(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-number-picker-element');
    await el.updateComplete;
    await el.updateComplete;
    return el;
  }

  it('changes the value with the arrow keys, within min and max', async () => {
    const el = await renderElement('<dile-number-picker-element value="4" min="3" max="5"></dile-number-picker-element>');
    el.focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(el.value).toBe('5');
    await userEvent.keyboard('{ArrowUp}');
    expect(el.value).toBe('5');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(el.value).toBe('3');
  });

  it('does not change with the arrow keys when disabled', async () => {
    const el = await renderElement('<dile-number-picker-element value="4" disabled></dile-number-picker-element>');
    el.elinput.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    expect(el.value).toBe('4');
  });

  it('exposes the input as a spinbutton with its value and limits', async () => {
    const el = await renderElement('<dile-number-picker-element value="6" digits="3" leadingZeros accessibleLabel="Units"></dile-number-picker-element>');
    const attributes = () => ['role', 'aria-label', 'aria-valuenow', 'aria-valuemin', 'aria-valuemax'].map((name) => el.elinput.getAttribute(name));
    expect(attributes()).toEqual(['spinbutton', 'Units', '6', '0', '999']);

    el.min = 2;
    el.max = 20;
    el.increment();
    await el.updateComplete;
    expect(attributes()).toEqual(['spinbutton', 'Units', '7', '2', '20']);
  });

  it('keeps the arrow icons out of the accessibility tree, usable with the mouse', async () => {
    const el = await renderElement('<dile-number-picker-element value="3"></dile-number-picker-element>');
    expect(el.shadowRoot.querySelector('.controls').getAttribute('aria-hidden')).toBe('true');
    el.shadowRoot.querySelectorAll('dile-icon')[0].click();
    expect(el.value).toBe('4');
  });
});
