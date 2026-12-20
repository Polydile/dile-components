import { describe, it, expect, afterEach } from 'vitest';
import { setDefaultLanguage } from '@dile/ui/lib/language/language.js';
import { DileCountrySelect } from './index.js';
import './country-select.js';
import { getCountries } from './src/countriesData.js';

describe('dile-country-select', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is registered by country-select.js, and the class can be registered with another tag', async () => {
    expect(customElements.get('dile-country-select')).toBe(DileCountrySelect);
    class MyCountrySelect extends DileCountrySelect {}
    customElements.define('my-country-select', MyCountrySelect);
    document.body.innerHTML = '<my-country-select></my-country-select>';
    const el = document.body.querySelector('my-country-select');
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('dile-select')).toBeTruthy();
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

  it('updates value and dispatches dile-country-changed on selection change', async () => {
    const el = await renderCountrySelect('<dile-country-select name="country"></dile-country-select>');
    let detail = null;
    el.addEventListener('dile-country-changed', (e) => { detail = e.detail; });

    el.shadowRoot.querySelector('dile-select').dispatchEvent(
      new CustomEvent('element-changed', { detail: { value: 'ES' } })
    );

    expect(el.value).toBe('ES');
    expect(detail).toEqual({ value: 'ES' });
  });

  it('dispatches the deprecated country-changed too, after dile-country-changed', async () => {
    const el = await renderCountrySelect('<dile-country-select name="country"></dile-country-select>');
    const events = [];
    el.addEventListener('dile-country-changed', (e) => events.push(['dile-country-changed', e.detail.value]));
    el.addEventListener('country-changed', (e) => events.push(['country-changed', e.detail.value]));

    el.shadowRoot.querySelector('dile-select').dispatchEvent(
      new CustomEvent('element-changed', { detail: { value: 'FR' } })
    );

    expect(events).toEqual([['dile-country-changed', 'FR'], ['country-changed', 'FR']]);
  });
});

describe('countries list', () => {
  it.each(['es', 'en'])('has one entry per code in %s', (language) => {
    const codes = getCountries(language).map(({ iso }) => iso);
    expect(codes.filter((iso, index) => codes.indexOf(iso) !== index)).toEqual([]);
    expect(codes).toEqual(expect.arrayContaining(['MF', 'SX']));
  });

  it('shows the well known aliases in the select, which has no search', async () => {
    document.body.innerHTML = '<dile-country-select language="es"></dile-country-select>';
    const el = document.body.querySelector('dile-country-select');
    await el.updateComplete;
    const textOf = (iso) => el.shadowRoot.querySelector(`option[value="${iso}"]`).textContent;
    expect(textOf('MM')).toBe('Myanmar (Birmania)');
    expect(textOf('ZA')).toBe('Sudáfrica');
    document.body.innerHTML = '';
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

describe('dile-country-select language of the page', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    setDefaultLanguage(null);
  });

  it('follows the closest lang attribute and setDefaultLanguage() when language is not set', async () => {
    document.body.innerHTML = '<div lang="es"><dile-country-select></dile-country-select></div><dile-country-select id="en"></dile-country-select>';
    const [es, en] = document.body.querySelectorAll('dile-country-select');
    await Promise.all([es.updateComplete, en.updateComplete]);
    const optionTexts = (el) => [...el.shadowRoot.querySelectorAll('option')].map((option) => option.textContent.trim());
    expect(es.language).toBeUndefined();
    expect(optionTexts(es)).toContain('España');
    expect(optionTexts(en)).toContain('Spain');

    setDefaultLanguage('es');
    en.requestUpdate();
    await en.updateComplete;
    expect(optionTexts(en)).toContain('España');
  });

  it('gives priority to the language property', async () => {
    document.body.innerHTML = '<div lang="es"><dile-country-select language="en"></dile-country-select></div>';
    const el = document.body.querySelector('dile-country-select');
    await el.updateComplete;
    expect([...el.shadowRoot.querySelectorAll('option')].map((option) => option.textContent.trim())).toContain('Spain');
  });
});
