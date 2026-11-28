import { describe, it, expect, afterEach } from 'vitest';
import './select-boolean.js';

describe('dile-select-boolean required', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('passes required to the inner select, which shows the indicator', async () => {
    document.body.innerHTML = '<dile-select-boolean label="Active" required></dile-select-boolean>';
    const el = document.body.querySelector('dile-select-boolean');
    await el.updateComplete;
    const inner = el.shadowRoot.querySelector('dile-select');
    await inner.updateComplete;
    expect(inner.hasAttribute('required')).toBe(true);
    expect(getComputedStyle(inner.shadowRoot.querySelector('label'), '::after').content).toBe('"*"');
    expect(inner.querySelector('select').getAttribute('aria-required')).toBe('true');
  });
});
