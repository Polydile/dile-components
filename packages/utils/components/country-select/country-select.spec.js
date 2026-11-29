import { describe, it, expect, afterEach } from 'vitest';
import './country-select.js';

describe('dile-country-select', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderCountrySelect(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-country-select');
    await el.updateComplete;
    return el;
  }

  it('renders a dile-select with country options', async () => {
    const el = await renderCountrySelect('<dile-country-select name="country"></dile-country-select>');
    const select = el.shadowRoot.querySelector('dile-select');
    expect(select).toBeTruthy();
    expect(el.shadowRoot.querySelectorAll('option').length).toBeGreaterThan(1);
  });

  it('updates value and dispatches country-changed on selection change', async () => {
    const el = await renderCountrySelect('<dile-country-select name="country"></dile-country-select>');
    let detail = null;
    el.addEventListener('country-changed', (e) => { detail = e.detail; });

    el.shadowRoot.querySelector('dile-select').dispatchEvent(
      new CustomEvent('element-changed', { detail: { value: 'ES' } })
    );

    expect(el.value).toBe('ES');
    expect(detail).toEqual({ value: 'ES' });
  });
});

describe('dile-country-select required', () => {
  const indicator = (label) => getComputedStyle(label, '::after').content;

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('passes required to the inner select', async () => {
    document.body.innerHTML = '<dile-country-select required></dile-country-select>';
    const el = document.body.querySelector('dile-country-select');
    await el.updateComplete;
    const inner = el.shadowRoot.querySelector('dile-select');
    await inner.updateComplete;
    expect(inner.hasAttribute('required')).toBe(true);
    expect(indicator(inner.shadowRoot.querySelector('label'))).toBe('"*"');
  });

});

async function renderInForm(markup, tag) {
  const form = document.createElement('form');
  form.innerHTML = markup;
  document.body.appendChild(form);
  const el = form.querySelector(tag);
  await el.updateComplete;
  return { form, el };
}

describe('dile-country-select in native forms', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('sends its value, validates required and restores the value on reset', async () => {
    const { form, el } = await renderInForm('<dile-country-select name="country" required></dile-country-select>', 'dile-country-select');
    expect(el.validity.valueMissing).toBe(true);
    expect(form.checkValidity()).toBe(false);
    el.value = 'ES';
    await el.updateComplete;
    expect(new FormData(form).get('country')).toBe('ES');
    expect(form.checkValidity()).toBe(true);
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe('');
    expect(el.validity.valueMissing).toBe(true);
  });
});
