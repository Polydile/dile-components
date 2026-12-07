import { describe, it, expect, afterEach, vi } from 'vitest';
import './many-relation.js';
import './many-relation-overlay.js';
import { labelIcon } from '@dile/icons/index.js';
import '@dile/iconlib/material-icons/label.js';

const VARIANTS = [
  { tag: 'dile-many-relation', selectTag: 'dile-ajax-select-crud' },
  { tag: 'dile-many-relation-overlay', selectTag: 'dile-ajax-select-crud-overlay' },
];

describe.each(VARIANTS)('$tag (select: $selectTag)', ({ tag, selectTag }) => {
  afterEach(() => {
    document.body.innerHTML = '';
    delete window.axiosInstance;
  });

  function mockAxios({ get = vi.fn(), post = vi.fn(), delete: del = vi.fn() } = {}) {
    window.axiosInstance = { get, post, delete: del };
    return window.axiosInstance;
  }

  async function renderManyRelation(attrs = '') {
    document.body.innerHTML = `
      <${tag}
        endpointGet="/api/tags"
        endpointList="/api/board-games/1/tags"
        endpointAdd="/api/board-games/1/tags"
        endpointRemove="/api/board-games/1/tags"
        idProperty="id"
        displayProperty="name"
        ${attrs}
      ></${tag}>
    `;
    const el = document.body.querySelector(tag);
    await el.updateComplete;
    return el;
  }

  function select(el) {
    return el.shadowRoot.getElementById('theselect');
  }

  it(`renders a ${selectTag} as the select control`, async () => {
    mockAxios({ get: vi.fn(() => Promise.resolve({ status: 200, data: [] })) });
    const el = await renderManyRelation();

    const theselect = select(el);
    expect(theselect).toBeTruthy();
    expect(theselect.tagName.toLowerCase()).toBe(selectTag);
  });

  it('passes iconProperty and icon through to the internal select', async () => {
    mockAxios({ get: vi.fn(() => Promise.resolve({ status: 200, data: [] })) });
    const el = await renderManyRelation('iconProperty="iconName" icon="lucide.globe"');

    const theselect = select(el);
    expect(theselect.getAttribute('iconproperty')).toBe('iconName');
    expect(theselect.getAttribute('icon')).toBe('lucide.globe');
  });

  it('loads the related items list from endpointList on connect', async () => {
    const get = vi.fn(() =>
      Promise.resolve({ status: 200, data: { data: [{ id: 1, name: 'Strategy' }] } })
    );
    mockAxios({ get });
    const el = await renderManyRelation('loadFromEndpoint');
    await vi.waitFor(() => expect(el._items).toEqual([{ id: 1, name: 'Strategy' }]));

    expect(get).toHaveBeenCalledWith('/api/board-games/1/tags', { params: undefined });
  });

  it('adds the item selected through the select control', async () => {
    const post = vi.fn(() => Promise.resolve({ status: 201, data: {} }));
    const get = vi.fn(() => Promise.resolve({ status: 200, data: { data: [] } }));
    mockAxios({ post, get });
    const el = await renderManyRelation();

    select(el).dispatchEvent(
      new CustomEvent('element-changed', { detail: { value: '5' } })
    );
    await el.updateComplete;
    expect(el._selectedId).toBe('5');

    el.shadowRoot.querySelector('button.add-btn').click();
    // adding successfully triggers a list auto-refresh; wait it out before mocks are torn down
    await vi.waitFor(() => expect(get).toHaveBeenCalled());

    expect(post).toHaveBeenCalledWith('/api/board-games/1/tags', { id: '5' }, undefined);
  });

  it('removes an item and dispatches many-relation-remove-success', async () => {
    const del = vi.fn(() => Promise.resolve({ status: 200, data: {} }));
    const get = vi.fn(() => Promise.resolve({ status: 200, data: { data: [] } }));
    mockAxios({ get, delete: del });
    const el = await renderManyRelation();
    el.relatedItems = [{ id: 9, name: 'Party' }];

    const removeListener = vi.fn();
    el.addEventListener('many-relation-remove-success', removeListener);

    await vi.waitFor(() =>
      expect(el.shadowRoot.querySelector('button.remove-btn')).toBeTruthy()
    );
    el.shadowRoot.querySelector('button.remove-btn').click();
    await vi.waitFor(() => expect(removeListener).toHaveBeenCalled());
    // wait out the list auto-refresh triggered by the removal before mocks are torn down
    await vi.waitFor(() => expect(get).toHaveBeenCalled());

    expect(del).toHaveBeenCalledWith('/api/board-games/1/tags/9', {}, undefined);
  });
});

describe('dile-many-relation-overlay icons (only the overlay select supports them)', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    delete window.axiosInstance;
  });

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  it('reaches the internal dile-select-overlay popup as data-icon on the generated options', async () => {
    const get = vi.fn(() =>
      Promise.resolve({ status: 200, data: [{ id: 1, name: 'Strategy', iconName: 'material.star' }] })
    );
    window.axiosInstance = { get };

    document.body.innerHTML = `
      <dile-many-relation-overlay
        endpointGet="/api/tags"
        endpointList="/api/board-games/1/tags"
        endpointAdd="/api/board-games/1/tags"
        endpointRemove="/api/board-games/1/tags"
        idProperty="id"
        displayProperty="name"
        iconProperty="iconName"
        icon="lucide.globe"
      ></dile-many-relation-overlay>
    `;
    const el = document.body.querySelector('dile-many-relation-overlay');
    await el.updateComplete;

    const theselect = el.shadowRoot.getElementById('theselect');
    const input = theselect.shadowRoot.getElementById('search');
    input.value = 'str';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await wait(theselect.delay + 50);
    await theselect.updateComplete;

    const options = theselect.select.options;
    // Only result has its own iconName, taking precedence over the select-level default.
    expect(options[0].icon).toBe('material.star');
  });
});

describe('dile-many-relation listIcon', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    delete window.axiosInstance;
  });

  async function renderWithItems(attrs, setup = () => {}) {
    window.axiosInstance = { get: vi.fn(() => Promise.resolve({ status: 200, data: { data: [] } })), post: vi.fn(), delete: vi.fn() };
    document.body.innerHTML = `
      <dile-many-relation endpointGet="/api/tags" endpointList="/api/board-games/1/tags"
        endpointAdd="/api/board-games/1/tags" endpointRemove="/api/board-games/1/tags"
        idProperty="id" displayProperty="name" ${attrs}></dile-many-relation>`;
    const el = document.body.querySelector('dile-many-relation');
    setup(el);
    el.relatedItems = [{ id: 1, name: 'Strategy' }, { id: 2, name: 'Party' }];
    await vi.waitFor(() => expect(el.shadowRoot.querySelectorAll('.relation-item').length).toBe(2));
    return el;
  }

  it('shows a family.name string listIcon from the attribute before each item', async () => {
    const el = await renderWithItems('listIcon="material.label"');
    const icons = el.shadowRoot.querySelectorAll('.relation-item > dile-icon');
    expect(icons.length).toBe(2);
    await icons[0].updateComplete;
    const iconlib = icons[0].shadowRoot.querySelector('dile-iconlib');
    expect(iconlib.getAttribute('icon')).toBe('material.label');
    expect(iconlib.shadowRoot.querySelector('dile-material-icon-label')).toBeTruthy();
  });

  it('shows a template listIcon', async () => {
    const el = await renderWithItems('', (el) => { el.listIcon = labelIcon; });
    const icon = el.shadowRoot.querySelector('.relation-item > dile-icon');
    await icon.updateComplete;
    expect(icon.shadowRoot.querySelector('svg')).toBeTruthy();
    expect(icon.shadowRoot.querySelector('dile-iconlib')).toBeNull();
  });

  it('shows no icon when listIcon is empty', async () => {
    const el = await renderWithItems('');
    expect(el.shadowRoot.querySelector('.relation-item > dile-icon')).toBeNull();
  });
});
