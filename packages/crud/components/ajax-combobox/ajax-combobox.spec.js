import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { html } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';
import { LitElement } from 'lit';
import './ajax-combobox.js';

const COUNTRIES = [
  { id: 1, name: 'Spain' },
  { id: 2, name: 'France' },
  { id: 3, name: 'Portugal' },
  { id: 4, name: 'Italy' },
];

describe('dile-ajax-combobox', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    delete window.axiosInstance;
  });

  /** An API that searches the countries by name, and returns one with `/id`. */
  function mockApi({ fail = false } = {}) {
    const get = vi.fn((url, config) => {
      if (fail) {
        return Promise.reject(new Error('Network'));
      }
      const id = url.match(/\/(\d+)$/)?.[1];
      if (id) {
        return Promise.resolve({ status: 200, data: { error: false, data: COUNTRIES.find((item) => String(item.id) === id) } });
      }
      const params = config?.params ?? {};
      if (params.ids) {
        const ids = params.ids.split(',');
        return Promise.resolve({ status: 200, data: { data: COUNTRIES.filter((item) => ids.includes(String(item.id))) } });
      }
      const text = (params.q ?? '').toLowerCase();
      return Promise.resolve({ status: 200, data: { data: COUNTRIES.filter((item) => item.name.toLowerCase().includes(text)) } });
    });
    window.axiosInstance = { get };
    return get;
  }

  const options = (el) => el.options.filter((option) => !option.hidden).map((option) => option.textContent.trim());
  const chips = (el) => [...el.shadowRoot.querySelectorAll('[part="chip"]')].map((chip) => chip.textContent.trim());
  const part = (el, name) => el.shadowRoot.querySelector(`[part="${name}"]`);
  const text = (el) => el.el.value;

  async function settle(el) {
    for (let i = 0; i < 3; i++) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      await el.updateComplete;
      await Promise.all(el.options.map((option) => option.updateComplete));
    }
    await el.updateComplete;
  }
  async function render(attributes = '') {
    document.body.innerHTML = `<dile-ajax-combobox endpoint="/api/countries" resultDataProperty="data" delay="0" ${attributes}></dile-ajax-combobox>`;
    const el = document.querySelector('dile-ajax-combobox');
    await settle(el);
    return el;
  }
  async function type(el, value) {
    el.focus();
    el.el.select();
    await userEvent.keyboard(value);
    await settle(el);
  }

  it('shows the first results when it opens, and searches the typed text in the server', async () => {
    const get = mockApi();
    const el = await render('label="Country" name="country" maxResults="10" pageParamName="per_page"');
    el.additionalQueryString = { active: 1 };
    el.focus();
    el.open();
    await settle(el);
    expect(get).toHaveBeenLastCalledWith('/api/countries', { params: { active: 1, per_page: 10, q: '' } });
    expect(options(el)).toEqual(['Spain', 'France', 'Portugal', 'Italy']);
    await type(el, 'ain');
    expect(get).toHaveBeenLastCalledWith('/api/countries', { params: { active: 1, per_page: 10, q: 'ain' } });
    expect(options(el)).toEqual(['Spain']);
    await userEvent.keyboard('{Enter}');
    await settle(el);
    expect(el.value).toBe('1');
    expect(text(el)).toBe('Spain');
    expect(el.selectedItems).toEqual([COUNTRIES[0]]);
    // The text stays when a new search replaces the options.
    await type(el, 'fra');
    expect(options(el)).toEqual(['France']);
    await userEvent.keyboard('{Escape}');
    await settle(el);
    expect(text(el)).toBe('Spain');
  });

  it('keeps the chips of multiple when the results change, and does not filter them again', async () => {
    mockApi();
    const el = await render('multiple');
    await type(el, 'a');
    // Server results that the typed text would not find: they are all shown.
    el.getSelectResultList = (body) => body.data.concat({ id: 9, name: 'Zzz' });
    await type(el, 'an');
    expect(options(el)).toEqual(['France', 'Zzz']);
    await userEvent.keyboard('{Enter}');
    await type(el, 'tug');
    await userEvent.keyboard('{Enter}');
    await settle(el);
    expect(el.value).toEqual(['2', '3']);
    expect(chips(el)).toEqual(['France', 'Portugal']);
    await type(el, 'ital');
    expect(chips(el)).toEqual(['France', 'Portugal']);
  });

  it('gets the texts of the values set from outside', async () => {
    const get = mockApi();
    const el = await render('value="2"');
    expect(get).toHaveBeenCalledWith('/api/countries/2');
    expect(text(el)).toBe('France');
    el.multiple = true;
    el.value = ['2', '4'];
    await settle(el);
    expect(chips(el)).toEqual(['France', 'Italy']);
    // France was already known.
    expect(get.mock.calls.filter(([url]) => url === '/api/countries/2')).toHaveLength(1);
  });

  it('gets the texts of several values in one request with idsQueryStringVariable', async () => {
    const get = mockApi();
    const el = await render('multiple idsQueryStringVariable="ids" value="1,3"');
    expect(get).toHaveBeenCalledTimes(1);
    expect(get).toHaveBeenCalledWith('/api/countries', { params: { ids: '1,3' } });
    expect(chips(el)).toEqual(['Spain', 'Portugal']);
  });

  it('asks for a minimum of characters, and shows the loading state and the errors', async () => {
    const get = mockApi();
    const el = await render('min-chars="2" lang="es"');
    el.focus();
    el.open();
    await settle(el);
    expect(get).not.toHaveBeenCalled();
    expect(part(el, 'empty').textContent).toBe('Escribe al menos 2 caracteres para buscar');
    await type(el, 'p');
    expect(get).not.toHaveBeenCalled();
    let resolve;
    get.mockImplementationOnce(() => new Promise((done) => { resolve = done; }));
    await type(el, 'po');
    expect(part(el, 'loading').textContent).toBe('Cargando...');
    resolve({ status: 200, data: { data: [COUNTRIES[2]] } });
    await settle(el);
    expect(part(el, 'loading')).toBe(null);
    expect(options(el)).toEqual(['Portugal']);
    get.mockImplementationOnce(() => Promise.reject(new Error('Network')));
    await type(el, 'pol');
    expect(options(el)).toEqual([]);
    expect(part(el, 'empty').textContent).toBe('Error al cargar los datos');
  });

  it('discards the responses of old searches', async () => {
    const get = mockApi();
    const el = await render();
    const pending = [];
    get.mockImplementation((url, { params }) => new Promise((done) => pending.push({ params, done })));
    await type(el, 'sp');
    await type(el, 'fr');
    pending.find(({ params }) => params.q === 'fr').done({ status: 200, data: { data: [COUNTRIES[1]] } });
    await settle(el);
    pending.find(({ params }) => params.q === 'sp').done({ status: 200, data: { data: [COUNTRIES[0]] } });
    await settle(el);
    expect(options(el)).toEqual(['France']);
  });

  it('shows the text of the items added without requesting them', async () => {
    const get = mockApi();
    const el = await render('multiple creatable');
    el.addEventListener('dile-combobox-create', (e) => {
      el.addItems([{ id: 10, name: e.detail.text }]);
      el.value = [...el.value, '10'];
    });
    await type(el, 'Andorra');
    await userEvent.keyboard('{Enter}');
    await settle(el);
    expect(chips(el)).toEqual(['Andorra']);
    expect(get).not.toHaveBeenCalledWith('/api/countries/10');
  });

  it('renders the options with optionRenderer, with the text of displayProperty', async () => {
    mockApi();
    const el = await render();
    el.optionRenderer = (item) => html`<strong>${item.name}</strong> <small>#${item.id}</small>`;
    await type(el, 'spa');
    expect(el.options[0].querySelector('small').textContent).toBe('#1');
    await userEvent.keyboard('{Enter}');
    await settle(el);
    expect(text(el)).toBe('Spain');
  });

  it('sends the values in a DileForm and gets their texts', async () => {
    mockApi();
    class TestForm extends DileForm(LitElement) {
      render() {
        return html`<dile-ajax-combobox name="countries" multiple endpoint="/api/countries" resultDataProperty="data"></dile-ajax-combobox>`;
      }
    }
    customElements.define('ajax-combobox-test-form', TestForm);
    document.body.innerHTML = '<ajax-combobox-test-form></ajax-combobox-test-form>';
    const form = document.querySelector('ajax-combobox-test-form');
    await form.updateComplete;
    const el = form.shadowRoot.querySelector('dile-ajax-combobox');
    form.setData({ countries: ['3', '4'] });
    await settle(el);
    expect(chips(el)).toEqual(['Portugal', 'Italy']);
    expect(form.getData()).toEqual({ countries: ['3', '4'] });
  });
});
