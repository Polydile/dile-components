import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { LitElement, html } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';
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

  it('finds a country by its other names', async () => {
    const el = await render('language="es"');
    await type(el, 'birmania');
    expect(visible(el)).toEqual(['MM']);
    expect(combobox(el).options.find((option) => option.value === 'MM').textContent).toBe('Myanmar');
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

describe('dile-country-select multiple', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const combobox = (el) => el.shadowRoot.querySelector('dile-combobox');
  const chips = (el) => [...combobox(el).shadowRoot.querySelectorAll('[part="chip"]')].map((chip) => chip.textContent.trim());
  async function settle(el) {
    await el.updateComplete;
    await Promise.all(combobox(el).options.map((option) => option.updateComplete));
    await combobox(el).updateComplete;
    await el.updateComplete;
  }
  async function render(attributes = '', wrap = (field) => field) {
    document.body.innerHTML = wrap(`<dile-country-select name="countries" multiple language="en" ${attributes}></dile-country-select>`);
    const el = document.querySelector('dile-country-select');
    await settle(el);
    return el;
  }

  it('chooses several countries, without needing searchable', async () => {
    const el = await render('value="ES, MM"');
    const changed = vi.fn();
    const elementChanged = vi.fn();
    el.addEventListener('dile-country-changed', (e) => changed(e.detail));
    el.addEventListener('element-changed', (e) => elementChanged(e.detail));
    expect(el.value).toEqual(['ES', 'MM']);
    expect(chips(el)).toEqual(['Spain', 'Myanmar']);
    expect(combobox(el).label).toBe('Countries');
    combobox(el).focus();
    await userEvent.keyboard('franc{Enter}');
    await settle(el);
    expect(el.value).toEqual(['ES', 'MM', 'FR']);
    expect(changed.mock.calls).toEqual([[{ value: ['ES', 'MM', 'FR'] }]]);
    expect(elementChanged.mock.calls).toEqual([[{ name: 'countries', value: ['ES', 'MM', 'FR'] }]]);
    el.value = ['IT'];
    await settle(el);
    expect(chips(el)).toEqual(['Italy']);
    el.language = 'es';
    await settle(el);
    await vi.waitFor(() => expect(chips(el)).toEqual(['Italia']));
  });

  it('limits the countries with max', async () => {
    const el = await render('max="1" max-message="Only one" value="ES"');
    expect(combobox(el).shadowRoot.querySelector('[part="max"]').textContent).toBe('Only one');
    combobox(el).options.find((option) => option.value === 'FR').click();
    await settle(el);
    expect(el.value).toEqual(['ES']);
  });

  it('passes max-chips to the combobox', async () => {
    const el = await render('max-chips="1" value="ES,FR"');
    expect(chips(el)).toEqual(['Spain']);
    expect(combobox(el).shadowRoot.querySelector('[part="summary"]').textContent).toContain('+1');
  });

  it('changes the type of the value with the property', async () => {
    const el = await render('value="ES,FR"');
    el.multiple = false;
    await el.updateComplete;
    expect(el.value).toBe('ES');
    expect(el.shadowRoot.querySelector('dile-select')).toBeTruthy();
    el.multiple = true;
    await settle(el);
    expect(el.value).toEqual(['ES']);
    expect(chips(el)).toEqual(['Spain']);
  });

  it('works in native forms like a select multiple', async () => {
    const el = await render('required value="ES,FR"', (field) => `<form>${field}</form>`);
    const form = document.querySelector('form');
    const all = (name) => new FormData(form).getAll(name);
    expect(all('countries')).toEqual(['ES', 'FR']);
    el.name = 'places';
    await settle(el);
    expect(all('places')).toEqual(['ES', 'FR']);
    expect(all('countries')).toEqual([]);
    // The initial value is a copy.
    el.value.push('IT');
    el.value = [];
    await settle(el);
    expect(all('places')).toEqual([]);
    expect(el.validity.valueMissing).toBe(true);
    form.reset();
    await settle(el);
    expect(all('places')).toEqual(['ES', 'FR']);
    expect(chips(el)).toEqual(['Spain', 'France']);
  });

  it('gets and sets arrays in a DileForm', async () => {
    customElements.define('test-countries-form', class extends DileForm(LitElement) {
      render() {
        return html`<dile-country-select multiple language="en" name="countries" value="ES"></dile-country-select>`;
      }
    });
    const form = document.createElement('test-countries-form');
    document.body.append(form);
    await form.updateComplete;
    const el = form.shadowRoot.querySelector('dile-country-select');
    await settle(el);
    expect(form.getData()).toEqual({ countries: ['ES'] });
    expect(form.isDirty()).toBe(false);
    form.setData({ countries: ['FR', 'IT'] });
    await settle(el);
    expect(chips(el)).toEqual(['France', 'Italy']);
    expect(form.isDirty()).toBe(true);
    form.showErrors({ 'countries.0': 'Wrong country' });
    await settle(el);
    expect(el.message).toBe('Wrong country');
    form.resetData();
    await settle(el);
    expect(form.getData()).toEqual({ countries: ['ES'] });
    form.clearData();
    await settle(el);
    expect(form.getData()).toEqual({ countries: [] });
  });
});
