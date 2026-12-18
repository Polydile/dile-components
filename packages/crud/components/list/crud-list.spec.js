import { describe, it, expect, afterEach, vi } from 'vitest';
import { html } from 'lit';
import { userEvent } from 'vitest/browser';
import { CrudConfigBuilder } from '../../lib/CrudConfigBuilder.js';
import './crud-list.js';
import './crud-data-grid.js';
import '@dile/ui/components/data-grid/data-grid.js';

describe('dile-crud-list grid template integration', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const sampleElements = [
    { id: 1, name: 'Customer A', email: 'a@example.com' },
    { id: 2, name: 'Customer B', email: 'b@example.com' },
  ];

  it('renders default dile-crud-list-item when templates.grid is not provided', async () => {
    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      templates: {
        item: (item) => html`<span class="item-name">${item.name}</span>`,
      },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    el.elements = sampleElements;
    el.loading = false;
    document.body.appendChild(el);
    await el.updateComplete;

    const listItems = el.shadowRoot.querySelectorAll('dile-crud-list-item');
    expect(listItems.length).toBe(2);

    const gridContainer = el.shadowRoot.querySelector('.grid-container');
    expect(gridContainer).toBeNull();
  });

  it('passes the config and the language to the actions of each item', async () => {
    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.language = 'es';
    el.config = new CrudConfigBuilder('https://example.test/api/customers', {
      customization: { showItemActionLabels: true },
    }).getConfig();
    el.elements = sampleElements;
    el.loading = false;
    document.body.appendChild(el);
    await el.updateComplete;

    const item = el.shadowRoot.querySelector('dile-crud-list-item');
    await item.updateComplete;
    const actions = item.shadowRoot.querySelector('dile-crud-item-actions');
    await vi.waitFor(() => expect(actions.shadowRoot.querySelector('.edit').textContent.trim()).toBe('Editar'));
  });

  it('renders generic dile-crud-data-grid when config.grid.columns is defined', async () => {
    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      grid: {
        columns: [
          { field: 'id', header: 'ID' },
          { field: 'name', header: 'Customer Name' },
        ],
        striped: true,
      },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    el.elements = sampleElements;
    el.sort = { sortField: 'name', sortDirection: 'desc' };
    el.loading = false;
    document.body.appendChild(el);
    await el.updateComplete;

    const listItems = el.shadowRoot.querySelectorAll('dile-crud-list-item');
    expect(listItems.length).toBe(0);

    const crudDataGrid = el.shadowRoot.querySelector('dile-crud-data-grid');
    expect(crudDataGrid).toBeTruthy();
    expect(crudDataGrid.items).toEqual(sampleElements);
    expect(crudDataGrid.columns.length).toBe(3); // id, name + automatically injected Actions
    expect(crudDataGrid.columns[2].header).toBe('Actions');
    expect(crudDataGrid.sort).toEqual({ sortField: 'name', sortDirection: 'desc' });
  });

  it('hides actions in traditional list items when disableListActions is true', async () => {
    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      customization: {
        disableListActions: true,
      },
      templates: {
        item: (item) => html`<span class="item-name">${item.name}</span>`,
      },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    el.elements = sampleElements;
    el.loading = false;
    document.body.appendChild(el);
    await el.updateComplete;

    const listItems = el.shadowRoot.querySelectorAll('dile-crud-list-item');
    expect(listItems.length).toBe(2);

    for (const item of listItems) {
      const actionsDiv = item.shadowRoot.querySelector('.actions');
      expect(actionsDiv).toBeNull();
    }
  });

  it('renders custom grid template when templates.grid is configured', async () => {
    let receivedElements = null;
    let receivedActionIds = null;
    let receivedSort = null;

    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      templates: {
        grid: (elements, actionIds, config, sort) => {
          receivedElements = elements;
          receivedActionIds = actionIds;
          receivedSort = sort;
          return html`
            <dile-data-grid
              .items="${elements}"
              .selectedIds="${actionIds}"
              selectable
              .columns="${[
                { field: 'id', header: 'ID' },
                { field: 'name', header: 'Name' },
              ]}"
            ></dile-data-grid>
          `;
        },
      },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    el.elements = sampleElements;
    el.actionIds = [2];
    el.sort = { sortField: 'name', sortDirection: 'asc' };
    el.loading = false;
    document.body.appendChild(el);
    await el.updateComplete;

    const listItems = el.shadowRoot.querySelectorAll('dile-crud-list-item');
    expect(listItems.length).toBe(0);

    const gridContainer = el.shadowRoot.querySelector('.grid-container');
    expect(gridContainer).toBeTruthy();

    const dataGrid = el.shadowRoot.querySelector('dile-data-grid');
    expect(dataGrid).toBeTruthy();
    expect(receivedElements).toEqual(sampleElements);
    expect(receivedActionIds).toEqual([2]);
    expect(receivedSort).toEqual({ sortField: 'name', sortDirection: 'asc' });
  });

  it('updates sort when dile-data-grid-sort is dispatched', async () => {
    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      templates: {
        grid: (elements, actionIds) => html`
          <dile-data-grid
            .items="${elements}"
            sort-mode="external"
            .columns="${[
              { field: 'name', header: 'Name', sortable: true },
            ]}"
          ></dile-data-grid>
        `,
      },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    el.elements = sampleElements;
    el.loading = false;
    document.body.appendChild(el);
    await el.updateComplete;

    let sortApplied = null;
    el.setSort = (sortObj) => {
      sortApplied = sortObj;
    };

    const gridContainer = el.shadowRoot.querySelector('.grid-container');
    gridContainer.dispatchEvent(
      new CustomEvent('dile-data-grid-sort', {
        bubbles: true,
        composed: true,
        detail: {
          field: 'name',
          direction: 'asc',
        },
      })
    );

    expect(sortApplied).toEqual({
      sortField: 'name',
      sortDirection: 'asc',
    });
  });

  it('updates sort when dile-data-grid-sort is dispatched from the config.grid.columns branch', async () => {
    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      grid: {
        columns: [
          { field: 'name', header: 'Name', sortable: true },
        ],
      },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    el.elements = sampleElements;
    el.loading = false;
    document.body.appendChild(el);
    await el.updateComplete;

    let sortApplied = null;
    el.setSort = (sortObj) => {
      sortApplied = sortObj;
    };

    const gridContainer = el.shadowRoot.querySelector('.grid-container');
    gridContainer.dispatchEvent(
      new CustomEvent('dile-data-grid-sort', {
        bubbles: true,
        composed: true,
        detail: {
          field: 'name',
          direction: 'desc',
        },
      })
    );

    expect(sortApplied).toEqual({
      sortField: 'name',
      sortDirection: 'desc',
    });
  });

  it('translates dile-data-grid-item-selected from the grid to item-checkbox-changed', async () => {
    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      grid: {
        columns: [
          { field: 'name', header: 'Name' },
        ],
      },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    el.elements = sampleElements;
    el.loading = false;
    document.body.appendChild(el);
    await el.updateComplete;

    const received = [];
    document.body.addEventListener('item-checkbox-changed', (e) => received.push(e.detail));

    const crudDataGrid = el.shadowRoot.querySelector('dile-crud-data-grid');
    await crudDataGrid.updateComplete;
    const dataGrid = crudDataGrid.shadowRoot.querySelector('dile-data-grid');
    dataGrid.dispatchEvent(
      new CustomEvent('dile-data-grid-item-selected', {
        bubbles: true,
        composed: true,
        detail: { checked: true, itemId: 2, row: sampleElements[1], index: 1 },
      })
    );

    expect(received).toEqual([{ checked: true, itemId: 2 }]);
  });

  it('prefers templates.grid over config.grid.columns when both are configured', async () => {
    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      grid: {
        columns: [
          { field: 'id', header: 'ID' },
        ],
      },
      templates: {
        grid: (elements, actionIds) => html`
          <dile-data-grid
            .items="${elements}"
            .columns="${[{ field: 'name', header: 'Name' }]}"
          ></dile-data-grid>
        `,
      },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    el.elements = sampleElements;
    el.loading = false;
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('dile-crud-data-grid')).toBeNull();
    expect(el.shadowRoot.querySelector('dile-data-grid')).toBeTruthy();
  });

  it('dispatches crud-list-sort-changed with the new sort whenever setSort is called', async () => {
    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      grid: { columns: [{ field: 'name', header: 'Name', sortable: true }] },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    el.elements = sampleElements;
    el.loading = false;
    document.body.appendChild(el);
    await el.updateComplete;

    let receivedDetail = null;
    el.addEventListener('crud-list-sort-changed', (e) => {
      receivedDetail = e.detail;
    });

    el.setSort({ sortField: 'name', sortDirection: 'desc' });

    expect(receivedDetail).toEqual({ sortField: 'name', sortDirection: 'desc' });
  });

  it('keeps reporting the correct sort state to a freshly remounted grid after a loading round-trip', async () => {
    // Reproduces the real scenario: setSort() sets loading=true, which unmounts
    // elementsTemplate (and therefore <dile-crud-data-grid>/<dile-data-grid>) while
    // the request is in flight, then getSuccess() remounts it from scratch.
    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      grid: { columns: [{ field: 'name', header: 'Name', sortable: true }] },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    el.elements = sampleElements;
    el.loading = false;
    document.body.appendChild(el);
    await el.updateComplete;

    el.elservice.setSort = () => {}; // avoid a real network round-trip
    el.setSort({ sortField: 'name', sortDirection: 'asc' });
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('.grid-container')).toBeNull(); // unmounted while loading

    el.getSuccess({ detail: { elements: sampleElements, numItems: 2, paginationData: {} } });
    await el.updateComplete;

    const freshDataGrid = el.shadowRoot.querySelector('dile-crud-data-grid');
    expect(freshDataGrid).toBeTruthy();
    expect(freshDataGrid.sort).toEqual({ sortField: 'name', sortDirection: 'asc' });

    const innerGrid = freshDataGrid.shadowRoot.querySelector('dile-data-grid');
    await innerGrid.updateComplete;
    expect(innerGrid.sortField).toBe('name');
    expect(innerGrid.sortDirection).toBe('asc');
  });

  it('shows the item template by default when both templates.item and grid.columns are configured', async () => {
    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      grid: { columns: [{ field: 'name', header: 'Name' }] },
      templates: { item: (item) => html`<span class="item-name">${item.name}</span>` },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    el.elements = sampleElements;
    el.loading = false;
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot.querySelectorAll('dile-crud-list-item').length).toBe(2);
    expect(el.shadowRoot.querySelector('.grid-container')).toBeNull();
  });

  it('shows the grid when viewMode is "grid" and both templates.item and grid.columns are configured', async () => {
    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      grid: { columns: [{ field: 'name', header: 'Name' }] },
      templates: { item: (item) => html`<span class="item-name">${item.name}</span>` },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    el.elements = sampleElements;
    el.loading = false;
    el.viewMode = 'grid';
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot.querySelectorAll('dile-crud-list-item').length).toBe(0);
    expect(el.shadowRoot.querySelector('.grid-container')).toBeTruthy();
    expect(el.shadowRoot.querySelector('dile-crud-data-grid')).toBeTruthy();
  });

  it('still shows the grid when only grid.columns is configured, regardless of viewMode', async () => {
    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      grid: { columns: [{ field: 'name', header: 'Name' }] },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    el.elements = sampleElements;
    el.loading = false;
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('dile-crud-data-grid')).toBeTruthy();
  });
});

describe('dile-crud-list scope changes and page reset', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function createList({ belongsTo, relationId } = {}) {
    const config = new CrudConfigBuilder('https://example.test/api/invoices', {
      templates: { item: (item) => html`<span>${item.name}</span>` },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    if (belongsTo !== undefined) el.belongsTo = belongsTo;
    if (relationId !== undefined) el.relationId = relationId;
    document.body.appendChild(el);
    await el.updateComplete;
    await el.elservice.updateComplete;

    // Intercept the outgoing requests instead of hitting the network.
    const requests = [];
    const ajax = el.elservice.ajaxget;
    ajax.generateRequest = () => requests.push({ url: ajax.url, data: ajax.data });
    el.elservice.delayTime = 10;
    return { el, requests, ajax };
  }

  it('does not fire an extra request on the initial render when scope is set from the start', async () => {
    const { requests } = await createList({ belongsTo: 'customer', relationId: '10' });
    await wait(50);
    expect(requests).toHaveLength(0);
  });

  it('reloads from the first page with the new scope when belongsTo and relationId change', async () => {
    const { el, requests, ajax } = await createList({ belongsTo: 'customer', relationId: '10' });
    ajax.url = 'https://example.test/api/invoices?page=3';

    let refreshEvents = 0;
    el.addEventListener('crud-list-refresh', () => refreshEvents++);

    el.belongsTo = 'supplier';
    el.relationId = '20';
    await el.updateComplete;
    expect(el.loading).toBe(true);

    await wait(50);
    expect(refreshEvents).toBe(1);
    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe('https://example.test/api/invoices');
    expect(requests[0].data.belongsTo).toBe('supplier');
    expect(requests[0].data.relationId).toBe('20');
  });

  it('reloads when only relationId changes', async () => {
    const { el, requests } = await createList({ belongsTo: 'customer', relationId: '10' });

    el.relationId = '11';
    await el.updateComplete;
    await wait(50);

    expect(requests).toHaveLength(1);
    expect(requests[0].data.relationId).toBe('11');
  });

  it('keeps the current page on refresh() and goes back to page 1 on refresh({ resetPage: true })', async () => {
    const { el, requests, ajax } = await createList();
    const pagedUrl = 'https://example.test/api/invoices?page=3';

    ajax.url = pagedUrl;
    el.refresh();
    await wait(50);
    expect(requests.at(-1).url).toBe(pagedUrl);

    el.refresh({ resetPage: true });
    await wait(50);
    expect(requests.at(-1).url).toBe('https://example.test/api/invoices');
    expect(requests).toHaveLength(2);
  });
  it('setPageSize() converts a string size, like the detail of page-size-changed, to a number', async () => {
    const { el, requests } = await createList();
    el.setPageSize('50');
    await wait(50);

    expect(el.pageSize).toBe(50);
    expect(el.elservice.pageSize).toBe(50);
    expect(requests).toHaveLength(1);
  });
});

describe('dile-crud-list initial sort from config', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function buildConfig(sort) {
    return new CrudConfigBuilder('https://example.test/api/countries', {
      templates: { item: (item) => html`<span>${item.name}</span>` },
      sort,
    }).getConfig();
  }

  // Mounts the list and intercepts outgoing requests before the (delayed) first one fires.
  async function mountList(el) {
    const sortEvents = [];
    el.addEventListener('crud-list-sort-changed', (e) => sortEvents.push(e.detail));
    document.body.appendChild(el);
    await el.updateComplete;
    await el.elservice.updateComplete;
    const requests = [];
    const ajax = el.elservice.ajaxget;
    ajax.generateRequest = () => requests.push({ url: ajax.url, data: ajax.data });
    return { requests, sortEvents };
  }

  it('sends initialSortField and initialSortDirection in the first request', async () => {
    const el = document.createElement('dile-crud-list');
    el.config = buildConfig({ options: [], initialSortField: 'name', initialSortDirection: 'asc' });
    const { requests, sortEvents } = await mountList(el);
    await wait(300);

    expect(requests).toHaveLength(1);
    expect(requests[0].data.sortField).toBe('name');
    expect(requests[0].data.sortDirection).toBe('asc');
    expect(el.sort).toEqual({ sortField: 'name', sortDirection: 'asc' });
    expect(sortEvents).toHaveLength(0);
  });

  it('defaults the initial direction to "desc" when initialSortDirection is not set', async () => {
    const el = document.createElement('dile-crud-list');
    el.config = buildConfig({ options: [], initialSortField: 'name' });
    const { requests } = await mountList(el);
    await wait(300);

    expect(requests).toHaveLength(1);
    expect(requests[0].data.sortField).toBe('name');
    expect(requests[0].data.sortDirection).toBe('desc');
  });

  it('sends no sort when initialSortField is not configured', async () => {
    const el = document.createElement('dile-crud-list');
    el.config = buildConfig({ options: [], initialSortField: null });
    const { requests } = await mountList(el);
    await wait(300);

    expect(requests).toHaveLength(1);
    expect(requests[0].data.sortField).toBeUndefined();
    expect(requests[0].data.sortDirection).toBeUndefined();
    expect(el.sort).toBeUndefined();
  });

  it('does not overwrite a sort set from outside before firstUpdated', async () => {
    const el = document.createElement('dile-crud-list');
    el.config = buildConfig({ options: [], initialSortField: 'name', initialSortDirection: 'asc' });
    el.sort = { sortField: 'population', sortDirection: 'desc' };
    const { requests } = await mountList(el);
    await wait(300);

    expect(requests).toHaveLength(1);
    expect(requests[0].data.sortField).toBe('population');
    expect(requests[0].data.sortDirection).toBe('desc');
  });

  it('respects disableLoadOnStart and applies the initial sort to a later manual refresh()', async () => {
    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = buildConfig({ options: [], initialSortField: 'name' });
    const { requests } = await mountList(el);
    el.elservice.delayTime = 10;
    await wait(300);
    expect(requests).toHaveLength(0);

    el.refresh();
    await wait(50);
    expect(requests).toHaveLength(1);
    expect(requests[0].data.sortField).toBe('name');
    expect(requests[0].data.sortDirection).toBe('desc');
  });
});

describe('dile-crud-list item separators and padding', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function createList(style = {}) {
    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = new CrudConfigBuilder('https://example.test/api/customers', {
      templates: { item: (item) => html`<span>${item.name}</span>` },
    }).getConfig();
    el.elements = [{ id: 1, name: 'A' }, { id: 2, name: 'B' }, { id: 3, name: 'C' }];
    el.loading = false;
    Object.entries(style).forEach(([name, value]) => el.style.setProperty(name, value));
    document.body.appendChild(el);
    await el.updateComplete;
    const items = [...el.shadowRoot.querySelectorAll('dile-crud-list-item')];
    await Promise.all(items.map((item) => item.updateComplete));
    const borders = items.map((item) => getComputedStyle(item.shadowRoot.querySelector('section')).borderBottomWidth);
    return { el, borders };
  }

  it('shows the separator in every item and keeps the bottom space by default', async () => {
    const { el, borders } = await createList();

    expect(borders).toEqual(['1px', '1px', '1px']);
    expect(getComputedStyle(el).padding).toBe('0px 0px 16px');
  });

  it('uses --dile-crud-list-item-line-separator also in the last item', async () => {
    const { borders } = await createList({ '--dile-crud-list-item-line-separator': '3px solid red' });

    expect(borders).toEqual(['3px', '3px', '3px']);
  });

  it('removes only the last separator with --dile-crud-list-item-last-line-separator', async () => {
    const { el, borders } = await createList({
      '--dile-crud-list-item-last-line-separator': 'none',
      '--dile-crud-list-padding': '0',
    });

    expect(borders).toEqual(['1px', '1px', '0px']);
    expect(getComputedStyle(el).padding).toBe('0px');
  });
});

describe('dile-crud-list select all', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function createList(configOptions = {}) {
    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      customization: { hideCheckboxSelection: false, disablePagination: false },
      ...configOptions,
    }).getConfig();
    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    el.language = 'en';
    el.elements = [{ id: 1 }, { id: 2 }];
    el.numItems = 3;
    el.loading = false;
    document.body.appendChild(el);
    await vi.waitFor(() => expect(el.translations.select_all_count_changed).toBeTruthy());
    await el.updateComplete;
    return el;
  }

  it('uses the lower of config.maxBatchActionItems and the maxIds of the server', async () => {
    const el = await createList({ maxBatchActionItems: 100 });
    expect(el.batchLimit).toBe(100);

    let limit;
    el.addEventListener('crud-list-batch-limit-changed', (e) => { limit = e.detail.limit; });
    el.getSuccess({ detail: { elements: el.elements, numItems: 3, maxIds: 50, paginationData: {} } });
    await el.updateComplete;

    expect(el.batchLimit).toBe(50);
    expect(limit).toBe(50);
    expect(el.shadowRoot.querySelector('dile-crud-select-all').maxBatchActionItems).toBe(50);
  });

  it('sends the sort of the listing when requesting all ids', async () => {
    const el = await createList();
    el.sort = { sortField: 'name', sortDirection: 'desc' };
    el.ajaxgetallids.generateRequest = () => {};

    el.getAllIds();

    expect(el.ajaxgetallids.data).toMatchObject({ sortField: 'name', sortDirection: 'desc' });
  });

  it('selects the ids when they match the number of items', async () => {
    const el = await createList();
    let ids = null;
    el.addEventListener('crud-list-all-ids-selected', (e) => { ids = e.detail.ids; });

    el.doSuccessGetIds({ detail: { data: [1, 2, 3] } });

    expect(ids).toEqual([1, 2, 3]);
  });

  it('does not select ids when their number differs from the listing', async () => {
    const el = await createList();
    el.elservice.refresh = () => {};
    const selected = [];
    let error = null;
    el.addEventListener('crud-list-all-ids-selected', (e) => selected.push(e.detail.ids));
    el.addEventListener('crud-select-all-error', (e) => { error = e.detail.msg; });

    el.doSuccessGetIds({ detail: { data: [1, 2] } });

    expect(selected.every(ids => ids.length === 0)).toBe(true);
    expect(error).toBe('The list changed while you were selecting. Check the items and select them again.');
  });

  it('reports the server message when all ids cannot be requested', async () => {
    const el = await createList();
    let error = null;
    el.addEventListener('crud-select-all-error', (e) => { error = e.detail.msg; });

    el.doErrorGetIds({ detail: { message: 'The number of items (120) exceeds the maximum allowed (100).' } });

    expect(error).toBe('The number of items (120) exceeds the maximum allowed (100).');
  });

  it('empties the selection, including items checked one by one, from the select all menu', async () => {
    const el = await createList();
    el.actionIds = [1, 2];
    await el.updateComplete;
    const selectAll = el.shadowRoot.querySelector('dile-crud-select-all');
    await selectAll.updateComplete;
    expect(selectAll.selectedCount).toBe(2);
    let ids = null;
    el.addEventListener('crud-list-all-ids-selected', (e) => { ids = e.detail.ids; });

    selectAll.shadowRoot.querySelector('.clear').click();

    expect(ids).toEqual([]);
  });
});

describe('dile-crud-list pagination events', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function createPagedList() {
    const config = new CrudConfigBuilder('https://example.test/api/customers', {
      templates: { item: (item) => html`<span>${item.name}</span>` },
      customization: { disablePagination: false },
    }).getConfig();

    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = config;
    document.body.appendChild(el);
    await el.updateComplete;
    el.getSuccess({
      detail: {
        elements: [{ id: 1, name: 'Customer A' }],
        numItems: 40,
        paginationData: { currentPage: 2, nextPage: 'p3', prevPage: 'p1' },
      },
    });
    await el.updateComplete;
    const links = el.shadowRoot.querySelector('dile-crud-list-pagination-links');
    await links.updateComplete;
    return { el, links };
  }

  for (const [eventName, method] of [['crud-pagination-prev', 'goPrev'], ['crud-pagination-next', 'goNext']]) {
    it(`${eventName} bubbles out of the list and the list changes the page once`, async () => {
      const { el, links } = await createPagedList();
      const serviceCalls = vi.spyOn(el.elservice, method).mockImplementation(() => {});
      let hostEvents = 0;
      let documentEvents = 0;
      const onHost = () => hostEvents++;
      const onDocument = () => documentEvents++;
      el.addEventListener(eventName, onHost);
      document.addEventListener(eventName, onDocument);

      links[method]();

      document.removeEventListener(eventName, onDocument);
      expect(serviceCalls).toHaveBeenCalledTimes(1);
      expect(hostEvents).toBe(1);
      expect(documentEvents).toBe(1);
    });
  }

  it('dims the items and shows the loading state in the pagination until the page arrives', async () => {
    const { el, links } = await createPagedList();
    el.elservice.paginationData = el.paginationData;
    const request = vi.spyOn(el.elservice.ajaxget, 'generateRequest').mockImplementation(() => {});

    links.goNext();
    await el.updateComplete;
    await links.updateComplete;

    expect(el.shadowRoot.querySelector('.page-loading[aria-busy="true"] dile-crud-list-item')).not.toBeNull();
    expect(links.shadowRoot.querySelector('dile-spinner-icon')).not.toBeNull();
    const buttons = [...links.shadowRoot.querySelectorAll('dile-crud-pagination-nav-button')];
    expect(buttons.every(button => button.disabled)).toBe(true);

    links.goNext();
    el.goPrev();
    expect(request).toHaveBeenCalledTimes(1);

    el.getSuccess({
      detail: {
        elements: [{ id: 2, name: 'Customer B' }],
        numItems: 40,
        paginationData: { currentPage: 3, nextPage: 'p4', prevPage: 'p2' },
      },
    });
    await el.updateComplete;
    await links.updateComplete;
    expect(el.shadowRoot.querySelector('.page-loading')).toBeNull();
    expect(links.shadowRoot.querySelector('dile-spinner-icon')).toBeNull();
    expect(buttons.some(button => button.disabled)).toBe(false);
  });

  it('leaves the loading state when the page request fails', async () => {
    const { el, links } = await createPagedList();
    el.elservice.paginationData = el.paginationData;
    vi.spyOn(el.elservice.ajaxget, 'generateRequest').mockImplementation(() => {});

    links.goNext();
    el.elservice.doErrorGet({ detail: { message: 'Error' } });
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.error')).not.toBeNull();

    el.listError = null;
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.page-loading')).toBeNull();
  });

  it('does not enter the loading state when there is no next page', async () => {
    const { el } = await createPagedList();
    el.elservice.paginationData = { currentPage: 4, nextPage: null, prevPage: 'p3' };

    el.goNext();
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.page-loading')).toBeNull();
  });
});

describe('dile-crud-list load error', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const response = {
    detail: { elements: [{ id: 1, name: 'Customer A' }], numItems: 1, paginationData: {} },
  };

  async function createFailedList() {
    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = new CrudConfigBuilder('https://example.test/api/customers', {
      templates: { item: (item) => html`<span>${item.name}</span>` },
    }).getConfig();
    document.body.appendChild(el);
    await el.updateComplete;
    for (const method of ['refresh', 'cleanAndRefresh']) {
      vi.spyOn(el.elservice, method).mockImplementation(() => {});
    }
    const service = el.shadowRoot.querySelector('dile-crud-list-service');
    const respond = async (name, init) => {
      service.dispatchEvent(new CustomEvent(name, init));
      await el.updateComplete;
    };
    await respond('crud-list-data-error', { detail: { message: 'Error' } });
    return { el, respond };
  }

  const errorOf = (el) => el.shadowRoot.querySelector('.error');
  const itemsOf = (el) => el.shadowRoot.querySelectorAll('dile-crud-list-item');

  const reloads = {
    'refresh()': (el) => el.refresh(),
    'setFilters()': (el) => el.setFilters([]),
    'setKeyword()': (el) => el.setKeyword('a'),
    'setSort()': (el) => el.setSort({ sortField: 'name', sortDirection: 'asc' }),
    'setPageSize()': (el) => el.setPageSize(10),
    'the retry button': (el) => errorOf(el).querySelector('dile-button').click(),
  };

  for (const [name, reload] of Object.entries(reloads)) {
    it(`shows the items when they arrive after an error, with ${name}`, async () => {
      const { el, respond } = await createFailedList();
      expect(errorOf(el)).not.toBeNull();

      reload(el);
      await respond('crud-list-get-success', response);
      expect(errorOf(el)).toBeNull();
      expect(itemsOf(el)).toHaveLength(1);
    });
  }

  it('keeps the error when the next request fails too', async () => {
    const { el, respond } = await createFailedList();
    el.refresh();
    await respond('crud-list-data-error', { detail: { message: 'Error' } });
    expect(errorOf(el)).not.toBeNull();
  });
});

describe('dile-crud-list keyboard sorting in the grid', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const elements = [{ id: 1, name: 'Customer A' }, { id: 2, name: 'Customer B' }];

  // Element with the focus, through the shadow roots
  function deepActiveElement() {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement) {
      active = active.shadowRoot.activeElement;
    }
    return active;
  }

  async function createGridList(grid) {
    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.config = new CrudConfigBuilder('https://example.test/api/customers', {
      grid: { columns: [{ field: 'id', header: 'ID', sortable: true }, { field: 'name', header: 'Name', sortable: true }], responsiveMode: 'scroll' },
      ...grid,
    }).getConfig();
    el.style.width = '800px';
    document.body.appendChild(el);
    await el.updateComplete;
    vi.spyOn(el.elservice, 'cleanAndRefresh').mockImplementation(() => {});
    await respond(el, 'crud-list-get-success');
    return el;
  }

  async function respond(el, name) {
    const service = el.shadowRoot.querySelector('dile-crud-list-service');
    service.dispatchEvent(new CustomEvent(name, {
      detail: name === 'crud-list-data-error' ? { message: 'Error' } : { elements, numItems: 2, paginationData: {} },
    }));
    await el.updateComplete;
    const crudGrid = el.shadowRoot.querySelector('dile-crud-data-grid');
    await crudGrid?.updateComplete;
    await crudGrid?.shadowRoot.querySelector('dile-data-grid')?.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));
  }

  const headerButton = (el, index) => el.shadowRoot.querySelector('dile-crud-data-grid')
    .shadowRoot.querySelector('dile-data-grid').shadowRoot.querySelectorAll('th button')[index];

  it('keeps the focus on the sorted header when the data arrives', async () => {
    const el = await createGridList();
    const sorts = [];
    el.addEventListener('crud-list-sort-changed', (e) => sorts.push(e.detail));

    headerButton(el, 1).focus();
    await userEvent.keyboard('{Enter}');
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('dile-crud-data-grid')).toBeNull();

    await respond(el, 'crud-list-get-success');
    expect(deepActiveElement()).toBe(headerButton(el, 1));
    expect(sorts).toEqual([{ sortField: 'name', sortDirection: 'asc' }]);

    await userEvent.keyboard(' ');
    await respond(el, 'crud-list-get-success');
    expect(deepActiveElement()).toBe(headerButton(el, 1));
    expect(sorts.at(-1)).toEqual({ sortField: 'name', sortDirection: 'desc' });
    expect(sorts).toHaveLength(2);
  });

  it('does not take the focus when the user has moved it while loading, nor after a sort with no focus', async () => {
    const el = await createGridList();
    const outside = document.createElement('button');
    document.body.append(outside);

    headerButton(el, 1).focus();
    await userEvent.keyboard('{Enter}');
    outside.focus();
    await respond(el, 'crud-list-get-success');
    expect(document.activeElement).toBe(outside);

    // A sort from code, or from the sort form, doesn't move the focus to the grid
    outside.blur();
    el.setSort({ sortField: 'id', sortDirection: 'asc' });
    await respond(el, 'crud-list-get-success');
    expect(deepActiveElement()).toBe(document.body);
  });

  it('forgets the focus after a load error', async () => {
    const el = await createGridList();
    headerButton(el, 1).focus();
    await userEvent.keyboard('{Enter}');
    await respond(el, 'crud-list-data-error');
    el.refresh = () => {};
    await respond(el, 'crud-list-get-success');
    expect(deepActiveElement()).toBe(document.body);
  });
});

describe('dile-crud-list pagination footer', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderList({ elements, numItems, paginationData, ...options }) {
    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.language = 'en';
    el.config = new CrudConfigBuilder('https://example.test/api/customers', {
      pageSize: { available: [2], initial: 2 },
      ...options,
      customization: { disablePagination: false, paginationLayout: 'footer', ...options.customization },
    }).getConfig();
    document.body.appendChild(el);
    await el.updateComplete;
    el.getSuccess({ detail: { elements, numItems, paginationData } });
    await el.updateComplete;
    const links = el.shadowRoot.querySelector('dile-crud-list-pagination-links');
    await vi.waitFor(() => expect(links?.translations.prev_page_label ?? true).toBeTruthy());
    await links?.updateComplete;
    return { el, links, root: links?.shadowRoot };
  }

  const twoItems = [{ id: 1 }, { id: 2 }];
  const disabled = (root) => ['prev', 'next'].map(name => root.querySelector(`button.${name}`).getAttribute('aria-disabled'));

  it('shows the items, the page and the buttons', async () => {
    const { root } = await renderList({ elements: twoItems, numItems: 5, paginationData: { currentPage: 1, nextPage: 'p2', prevPage: null } });
    expect(root.querySelector('.footer-items').textContent).toBe('Showing 2 of 5 items');
    expect(root.querySelector('[role="status"]').textContent.trim()).toBe('Page 1 of 3');
    expect(root.querySelector('button.next').getAttribute('aria-label')).toBe('Next page');
    expect(disabled(root)).toEqual(['true', 'false']);
  });

  it('only dispatches the events of the enabled buttons, also with the keyboard', async () => {
    const { el, root } = await renderList({ elements: twoItems, numItems: 5, paginationData: { currentPage: 1, nextPage: 'p2', prevPage: null } });
    const prev = vi.fn();
    const next = vi.fn();
    el.goNext = () => {};
    el.addEventListener('crud-pagination-prev', prev);
    el.addEventListener('crud-pagination-next', next);

    root.querySelector('button.prev').click();
    root.querySelector('button.next').focus();
    await userEvent.keyboard('{Enter}');
    expect(prev).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('is also shown with one page and in an empty list', async () => {
    const one = await renderList({ elements: twoItems, numItems: 2, paginationData: {} });
    expect(one.root.querySelector('[role="status"]').textContent.trim()).toBe('Page 1 of 1');
    expect(disabled(one.root)).toEqual(['true', 'true']);

    const empty = await renderList({ elements: [], numItems: 0, paginationData: {} });
    expect(empty.el.shadowRoot.querySelector('.empty')).toBeTruthy();
    expect(empty.root.querySelector('.footer-items').textContent).toBe('Showing 0 of 0 items');
  });

  it('uses labels.shownItems and the icons of the config', async () => {
    const { root } = await renderList({
      elements: twoItems,
      numItems: 5,
      paginationData: {},
      labels: { shownItems: (shown, total) => `${shown}/${total}` },
      icons: { nextPage: 'lucide.chevron-right' },
    });
    expect(root.querySelector('.footer-items').textContent).toBe('2/5');
    expect(root.querySelector('.prev dile-icon').icon).toBe('material.chevron-left');
    expect(root.querySelector('.next dile-icon').icon).toBe('lucide.chevron-right');
  });

  it('keeps the centered pagination by default, hidden in an empty list', async () => {
    const customization = { paginationLayout: undefined };
    const { root } = await renderList({ elements: twoItems, numItems: 5, paginationData: {}, customization });
    expect(root.querySelector('.pagination')).toBeTruthy();
    expect(root.querySelector('.footer')).toBeNull();

    const empty = await renderList({ elements: [], numItems: 0, paginationData: {}, customization });
    expect(empty.links).toBeNull();
  });

  it('is hidden with hidePageReport', async () => {
    const { links } = await renderList({ elements: [], numItems: 0, paginationData: {}, customization: { hidePageReport: true } });
    expect(links).toBeNull();
  });
});

describe('dile-crud-list empty state', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderEmpty({ keyword = '', filters = [], ...options } = {}) {
    const el = document.createElement('dile-crud-list');
    el.disableLoadOnStart = true;
    el.language = 'en';
    el.config = new CrudConfigBuilder('https://example.test/api/customers', options).getConfig();
    el.keyword = keyword;
    el.filters = filters;
    document.body.appendChild(el);
    await vi.waitFor(() => expect(el.translations.empty_filtered_list).toBeTruthy());
    el.getSuccess({ detail: { elements: [], numItems: 0, paginationData: {} } });
    await el.updateComplete;
    const empty = el.shadowRoot.querySelector('.empty');
    return { el, empty, text: (selector) => empty.querySelector(selector)?.textContent.trim() };
  }

  const activeFilter = { name: 'type', label: 'Type', active: true, value: true };

  it('shows the default message and the insert button, also with filters', async () => {
    const { empty, text } = await renderEmpty({ keyword: 'abc' });
    expect(text('.empty-title')).toBe('There are no items yet');
    expect(empty.querySelector('.empty-icon')).toBeNull();
    expect(empty.querySelector('.empty-description')).toBeNull();
    expect(text('dile-button')).toBe('Create');
  });

  it('shows the icon and the texts of the config', async () => {
    const options = {
      icons: { empty: 'lucide.users' },
      labels: { emptyTitle: 'No customers', emptyDescription: 'Create one', emptyFilteredTitle: 'No matches', emptyFilteredDescription: 'Try another' },
    };
    const all = await renderEmpty(options);
    expect(all.empty.querySelector('.empty-icon dile-icon').icon).toBe('lucide.users');
    expect([all.text('.empty-title'), all.text('.empty-description')]).toEqual(['No customers', 'Create one']);

    const filtered = await renderEmpty({ ...options, filters: [activeFilter] });
    expect([filtered.text('.empty-title'), filtered.text('.empty-description')]).toEqual(['No matches', 'Try another']);
  });

  it('shows a button to clear the filters with showEmptyClearFilters', async () => {
    const customization = { showEmptyClearFilters: true };
    const { el, empty, text } = await renderEmpty({ customization, keyword: 'abc' });
    expect(text('.empty-title')).toBe('No items match the filters');
    expect(empty.querySelectorAll('dile-button').length).toBe(1);
    expect(text('.clear-filters')).toBe('Clear filter');

    const listener = vi.fn();
    el.addEventListener('crud-list-clear-filters', listener);
    empty.querySelector('.clear-filters').click();
    expect(listener).toHaveBeenCalledTimes(1);

    const both = await renderEmpty({ customization, keyword: 'abc', filters: [activeFilter] });
    expect(both.text('.clear-filters')).toBe('Clear filters');
  });

  it('does not offer to clear anything without filters or with only hidden ones', async () => {
    const customization = { showEmptyClearFilters: true };
    for (const filters of [[], [{ ...activeFilter, hidden: true }]]) {
      const { empty, text } = await renderEmpty({ customization, filters });
      expect(empty.querySelector('.clear-filters')).toBeNull();
      expect(text('.empty-title')).toBe('There are no items yet');
    }
  });
});

describe('dile-crud-list centered pagination with the keyboard', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('changes the page with Enter, and the disabled button does nothing', async () => {
    const links = document.createElement('dile-crud-list-pagination-links');
    Object.assign(links, { language: 'en', numItems: 30, pageSize: 10, paginationData: { currentPage: 1, nextPage: 'p2', prevPage: null } });
    const prev = vi.fn();
    const next = vi.fn();
    links.addEventListener('crud-pagination-prev', prev);
    links.addEventListener('crud-pagination-next', next);
    document.body.appendChild(links);
    await vi.waitFor(() => expect(links.translations.next_page_label).toBeTruthy());
    await links.updateComplete;

    const [prevButton, nextButton] = [...links.shadowRoot.querySelectorAll('dile-crud-pagination-nav-button')]
      .map(element => element.shadowRoot.querySelector('button'));
    await vi.waitFor(() => expect(nextButton.getAttribute('aria-label')).toBe('Next page'));
    expect(prevButton.getAttribute('aria-disabled')).toBe('true');

    nextButton.focus();
    await userEvent.keyboard('{Enter}');
    expect(next).toHaveBeenCalledTimes(1);
    prevButton.focus();
    await userEvent.keyboard('{Enter}');
    prevButton.click();
    expect(prev).not.toHaveBeenCalled();
  });
});
