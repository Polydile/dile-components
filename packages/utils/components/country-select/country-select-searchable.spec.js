import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import './country-select.js';

describe('dile-country-select searchable', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function render(attributes = '', wrap = (field) => field) {
    document.body.innerHTML = wrap(`<dile-country-select name="country" searchable ${attributes}></dile-country-select>`);
    const el = document.querySelector('dile-country-select');
    await settle(el);
    return el;
  }
  const combobox = (el) => el.shadowRoot.querySelector('dile-combobox');
  async function settle(el) {
    await el.updateComplete;
    await Promise.all(combobox(el).options.map((option) => option.updateComplete));
    await combobox(el).updateComplete;
    await el.updateComplete;
  }
  const visible = (el) => combobox(el).options.filter((option) => option.checkVisibility()).map((option) => option.value);
  async function type(el, keys) {
    combobox(el).focus();
    combobox(el).el.select();
    await userEvent.keyboard(keys);
    await settle(el);
  }

  it('finds a country by typing, without accents', async () => {
    const el = await render('language="es"');
    const changed = vi.fn();
    const elementChanged = vi.fn();
    const inner = vi.fn();
    el.addEventListener('dile-country-changed', (e) => changed(e.detail));
    el.addEventListener('element-changed', (e) => elementChanged(e.detail));
    el.addEventListener('dile-combobox-changed', inner);
    await type(el, 'belgi');
    expect(visible(el)).toEqual(['BE']);
    await type(el, '{Enter}');
    expect(el.value).toBe('BE');
    expect(combobox(el).el.value).toBe('Bélgica');
    expect(changed.mock.calls).toEqual([[{ value: 'BE' }]]);
    expect(elementChanged.mock.calls).toEqual([[{ name: 'country', value: 'BE' }]]);
    expect(inner).not.toHaveBeenCalled();
  });

  it('shows the country of a value set by code, in the current language', async () => {
    const el = await render('language="en" value="DE"');
    expect(combobox(el).el.value).toBe('Germany');
    el.value = 'ES';
    await settle(el);
    expect(combobox(el).el.value).toBe('Spain');
    el.language = 'es';
    await settle(el);
    await vi.waitFor(() => expect(combobox(el).el.value).toBe('España'));
    expect(el.value).toBe('ES');
  });

  it('shows its texts in the language of the component', async () => {
    const el = await render('language="es"');
    expect(combobox(el).el.placeholder).toBe('Selecciona un país');
    await type(el, 'xyz');
    expect(combobox(el).shadowRoot.querySelector('[part="empty"]').textContent).toBe('No se han encontrado resultados');
  });

  it('lists the priority countries first, with a divider', async () => {
    const el = await render('language="en" priority-countries="US|FR"');
    expect(combobox(el).options.slice(0, 2).map((option) => option.value)).toEqual(['US', 'FR']);
    expect(combobox(el).children[2].localName).toBe('dile-menu-divider');
    expect(combobox(el).options.filter((option) => option.value === 'FR')).toHaveLength(1);
  });

  it('works in a native form', async () => {
    const el = await render('required language="en"', (field) => `<form>${field}</form>`);
    const form = document.querySelector('form');
    expect(form.checkValidity()).toBe(false);
    await type(el, 'spai{Enter}');
    expect(new FormData(form).get('country')).toBe('ES');
    expect(form.checkValidity()).toBe(true);
    form.reset();
    await settle(el);
    expect(el.value).toBe('');
    expect(combobox(el).el.value).toBe('');
  });

  it('shows the error, and clears it with hideErrorOnInput', async () => {
    const el = await render('errored message="Wrong" hideErrorOnInput');
    expect(combobox(el).el.getAttribute('aria-invalid')).toBe('true');
    await type(el, 's');
    expect(el.errored).toBe(false);
    expect(combobox(el).shadowRoot.querySelector('.message')).toBe(null);
  });
});
