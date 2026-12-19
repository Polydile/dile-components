import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { CrudConfigBuilder } from '../../lib/CrudConfigBuilder.js';
import { filterToRequest } from '../../lib/dateFilters.js';
import '../crud/crud.js';

const EMPLOYEES = [
  { id: 1, name: 'Ana López' },
  { id: 2, name: 'Ana Ruiz' },
  { id: 3, name: 'Luis Gil' },
];
const ENDPOINT = 'https://example.test/api/employees';
const wait = (ms = 40) => new Promise(resolve => setTimeout(resolve, ms));
// The list groups its requests for 200ms
const listRequested = () => wait(300);
const ok = (data) => Promise.resolve({ status: 200, data });

describe('dile-crud select_ajax filters with search', () => {
  let searches;
  let texts;
  let lists;
  // One for each test: the late request of a previous test is not counted
  let listUrl;
  let testNumber = 0;
  let respond;

  beforeEach(() => {
    searches = [];
    texts = [];
    lists = [];
    listUrl = `https://example.test/api/clockings-${++testNumber}`;
    respond = {};
    window.axiosInstance = {
      get: vi.fn((url, options) => {
        if (url === ENDPOINT) {
          searches.push(options.params);
          const keyword = String(options.params.q ?? options.params.search ?? '').toLowerCase();
          return respond.search?.(keyword) ?? ok({ data: EMPLOYEES.filter(({ name }) => name.toLowerCase().includes(keyword)) });
        }
        if (url.startsWith(ENDPOINT)) {
          texts.push(url);
          return respond.text?.(url) ?? ok({ data: EMPLOYEES.find(({ id }) => url.endsWith(`/${id}`)) });
        }
        if (url === listUrl) {
          lists.push(options);
        }
        return new Promise(() => {});
      }),
    };
  });

  afterEach(() => {
    document.body.innerHTML = '';
    delete window.axiosInstance;
  });

  const employee = (extra = {}) => ({
    name: 'employee', label: 'Employee', type: 'select_ajax', searchable: true, active: false, value: '', endpoint: ENDPOINT, ...extra,
  });

  async function mount(filters, { inline = true } = {}) {
    const el = document.createElement('dile-crud');
    el.config = new CrudConfigBuilder(listUrl, {
      customization: { disableFilter: false },
      availableFilters: filters,
    }).getConfig();
    el.filtersAlwaysVisible = inline;
    el.language = 'en';
    document.body.appendChild(el);
    await el.updateComplete;
    await listRequested();
    return el;
  }

  const form = (el) => el.filtersElement.shadowRoot.querySelector('dile-crud-filters-form');
  const field = (el, name = 'employee') => form(el).shadowRoot.querySelector(`[name="${name}"]`);
  const options = (el) => Array.from(field(el).select.shadowRoot.querySelectorAll('[role="option"]'));
  const status = (el) => field(el).shadowRoot.querySelector('.status')?.textContent.trim();
  const shownText = (el) => field(el).shadowRoot.getElementById('result')?.value;
  const filter = (el) => el.filtersElement.filters.find(({ name }) => name === 'employee');

  async function chips(el) {
    await el.listElement.updateComplete;
    const list = el.listElement.shadowRoot.querySelector('dile-crud-filters-list')
      ?? el.shadowRoot.querySelector('dile-crud-filters-list');
    await list.updateComplete;
    return Array.from(list.shadowRoot.querySelectorAll('dile-crud-filters-list-item')).filter(i => i.active).map(i => i.label);
  }

  async function search(el, text) {
    const input = field(el).search;
    input.focus();
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await wait(field(el).delay + 100);
  }

  async function pick(el, text, index = 0) {
    await search(el, text);
    options(el)[index].click();
    await wait();
  }

  for (const inline of [true, false]) {
    it(`searches in the server and applies the chosen option, with its name in the chip (${inline ? 'inline' : 'menu'})`, async () => {
      const el = await mount([employee()], { inline });
      expect(searches).toHaveLength(0);
      await listRequested();
    const requests = lists.length;

      await search(el, 'ana');
      expect(searches).toEqual([{ q: 'ana' }]);
      expect(options(el).map(o => o.textContent.trim())).toEqual(['Ana López', 'Ana Ruiz']);
      // Typing does not apply the filter
      await listRequested();
      expect(lists).toHaveLength(requests);
      expect(filter(el).active).toBe(false);

      options(el)[1].click();
      await wait();
      expect(filter(el)).toMatchObject({ active: true, value: '2', valueLabel: 'Ana Ruiz' });
      expect(await chips(el)).toEqual(['Ana Ruiz']);
      await listRequested();
      expect(lists).toHaveLength(requests + 1);
    });
  }

  it('moves the focus to the chosen option, with the keyboard too', async () => {
    const el = await mount([employee()]);
    await search(el, 'ana');
    const press = (key) => field(el).search.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }));
    press('ArrowDown');
    press('ArrowDown');
    press('Enter');
    await wait();
    expect(filter(el).value).toBe('2');
    expect(field(el).shadowRoot.activeElement?.id).toBe('result');
  });

  it('changes the option: clearing it removes the filter once, and a new one can be searched', async () => {
    const el = await mount([employee()]);
    await pick(el, 'ana');
    await listRequested();
    const requests = lists.length;

    field(el).shadowRoot.getElementById('result').clear();
    await wait();
    expect(filter(el)).toMatchObject({ active: false, value: '', valueLabel: '' });
    expect(await chips(el)).toEqual([]);
    await listRequested();
    expect(lists).toHaveLength(requests + 1);

    await pick(el, 'luis');
    expect(filter(el)).toMatchObject({ active: true, value: '3' });
    expect(await chips(el)).toEqual(['Luis Gil']);
    await listRequested();
    expect(lists).toHaveLength(requests + 2);
  });

  it('empties the field when the filter is removed from its chip', async () => {
    const el = await mount([employee()]);
    await pick(el, 'ana');
    await listRequested();
    const requests = lists.length;

    el.removeFilter({ detail: { name: 'employee' } });
    await wait();
    expect(field(el).isSelected).toBe(false);
    expect(field(el).search.value).toBe('');
    expect(filter(el)).toMatchObject({ active: false, value: '' });
    expect(await chips(el)).toEqual([]);
    await listRequested();
    expect(lists).toHaveLength(requests + 1);
  });

  it('keeps the name when another filter changes, without requesting it', async () => {
    const el = await mount([employee(), { name: 'late', label: 'Late', type: 'boolean', active: false, value: false }]);
    await pick(el, 'ana');
    form(el).shadowRoot.querySelector('dile-checkbox').checked = true;
    await wait();
    expect(filter(el)).toMatchObject({ active: true, value: '1', valueLabel: 'Ana López' });
    expect(await chips(el)).toEqual(['Ana López', 'Late']);
    expect(texts).toHaveLength(0);
  });

  it('keeps the name when the filters are rendered again', async () => {
    const el = await mount([employee()], { inline: false });
    await pick(el, 'ana');
    el.filtersAlwaysVisible = true;
    await wait();
    expect(shownText(el)).toBe('Ana López');
    expect(texts).toHaveLength(0);
    expect(await chips(el)).toEqual(['Ana López']);
  });

  it('requests the name of the initial value, without loading the list again', async () => {
    const el = await mount([employee({ active: true, value: 2 })]);
    expect(texts).toEqual([`${ENDPOINT}/2`]);
    expect(shownText(el)).toBe('Ana Ruiz');
    expect(await chips(el)).toEqual(['Ana Ruiz']);
    await listRequested();
    expect(lists).toHaveLength(1);
  });

  it('does not request the name of the initial value when it has a valueLabel', async () => {
    const el = await mount([employee({ active: true, value: '2', valueLabel: 'Ana R.' })]);
    expect(texts).toHaveLength(0);
    expect(shownText(el)).toBe('Ana R.');
    expect(await chips(el)).toEqual(['Ana R.']);
    await listRequested();
    expect(lists).toHaveLength(1);
  });

  it('shows the value, and the label of the filter in the chip, when the API does not give the name', async () => {
    respond.text = () => Promise.reject(new Error('404'));
    const el = await mount([employee({ active: true, value: '2' })]);
    expect(shownText(el)).toBe('2');
    expect(await chips(el)).toEqual(['Employee']);
    expect(filter(el)).toMatchObject({ active: true, value: '2' });

    // The error of the name does not stay for the searches
    field(el).shadowRoot.getElementById('result').clear();
    await wait();
    await search(el, 'nobody');
    expect(status(el)).toBe('No results found');
  });

  it('follows a value changed in the config', async () => {
    const el = await mount([employee()]);
    el.config = { ...el.config, availableFilters: [employee({ active: true, value: '3' })] };
    await wait();
    expect(shownText(el)).toBe('Luis Gil');
    el.config = { ...el.config, availableFilters: [employee()] };
    await wait();
    expect(field(el).isSelected).toBe(false);
  });

  it('shows and announces that there are no results, and the errors of the request', async () => {
    const el = await mount([employee({ emptyMessage: 'Nobody', ajaxErrorMessage: 'Failed' })]);
    const live = () => field(el).shadowRoot.querySelector('[aria-live]').textContent;
    await listRequested();
    const requests = lists.length;
    await search(el, 'zzz');
    expect(status(el)).toBe('Nobody');
    expect(live()).toBe('Nobody');

    respond.search = () => Promise.reject(new Error('Network Error'));
    await search(el, 'ana');
    expect(status(el)).toBe('Failed');
    expect(live()).toBe('Failed');

    respond.search = undefined;
    await search(el, 'luis');
    expect(status(el)).toBeUndefined();
    expect(options(el)).toHaveLength(1);
    await listRequested();
    expect(lists).toHaveLength(requests);
  });

  it('accepts the options of select_ajax and the ones of the search', async () => {
    respond.search = () => ok({ result: [{ code: 'x1', title: 'Xavi' }] });
    const shared = { active: 1 };
    const el = await mount([
      employee({
        optionLabelField: 'title', optionValueField: 'code', getSelectResultList: (response) => response.result,
        additionalQueryString: shared, pageParamName: 'per_page', maxResults: 20, queryStringVariable: 'search',
        placeholder: 'Name of the employee', message: 'Help',
      }),
      employee({ name: 'other', additionalQueryString: shared, disabled: true }),
    ]);
    expect(field(el).search.placeholder).toBe('Name of the employee');
    expect(field(el, 'other').search.placeholder).toBe('Type to search...');
    expect(field(el, 'other').search.disabled).toBe(true);
    expect(field(el).shadowRoot.querySelector('.message').textContent).toBe('Help');

    await pick(el, 'xa');
    expect(searches).toEqual([{ active: 1, per_page: 20, search: 'xa' }]);
    expect(shared).toEqual({ active: 1 });
    expect(await chips(el)).toEqual(['Xavi']);
  });

  it('does not send the options of the search to the server', () => {
    const sent = filterToRequest(employee({ queryStringVariable: 'search', placeholder: 'x' }));
    expect(sent).toEqual({ name: 'employee', label: 'Employee', type: 'select_ajax', active: false, value: '', endpoint: ENDPOINT });
  });

  it('keeps the select without search when searchable is not set', async () => {
    const el = await mount([employee({ searchable: undefined })]);
    expect(field(el).localName).toBe('dile-select-ajax-simple');
    expect(window.axiosInstance.get).toHaveBeenCalledWith(ENDPOINT, { params: {} });
  });
});
