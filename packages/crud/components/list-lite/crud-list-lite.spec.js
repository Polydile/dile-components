import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import './crud-list-lite.js';

const countries = [
  { id: 1, name: 'Spain' },
  { id: 2, name: 'France' },
  { id: 3, name: 'Italy' },
];

function mockApi(responses) {
  const get = vi.fn();
  responses.forEach(data => get.mockResolvedValueOnce({ status: 200, data: { data } }));
  window.axiosInstance = { get };
  return get;
}

async function createList(props = {}) {
  const el = document.createElement('dile-crud-list-lite');
  el.endpoint = 'https://example.test/api/countries';
  Object.assign(el, props);
  document.body.appendChild(el);
  await vi.waitFor(() => expect(el.loading).toBe(false));
  await el.updateComplete;
  return el;
}

function listItems(el) {
  return [...el.shadowRoot.querySelectorAll('dile-crud-list-item')];
}

async function checkboxOf(item) {
  await item.updateComplete;
  return item.shadowRoot.querySelector('dile-checkbox');
}

describe('dile-crud-list-lite checkbox selection', () => {
  beforeEach(() => {
    mockApi([countries, countries]);
  });

  afterEach(() => {
    document.body.innerHTML = '';
    delete window.axiosInstance;
  });

  it('does not show checkboxes by default', async () => {
    const el = await createList();

    expect(await checkboxOf(listItems(el)[0])).toBeNull();
  });

  it('shows a checkbox in each item with checkboxSelection, checked for the preselected ids', async () => {
    const el = await createList({ checkboxSelection: true, selectedIds: ['2'] });

    const checkboxes = await Promise.all(listItems(el).map(checkboxOf));
    expect(checkboxes.map(checkbox => checkbox.hasAttribute('checked'))).toEqual([false, true, false]);
  });

  it('updates selectedIds and dispatches crud-list-lite-selection-changed when an item is checked', async () => {
    const el = await createList({ checkboxSelection: true, selectedIds: [2] });
    const listener = vi.fn();
    el.addEventListener('crud-list-lite-selection-changed', listener);
    const outerItemEvent = vi.fn();
    document.body.addEventListener('item-checkbox-changed', outerItemEvent);

    listItems(el)[0].dispatchEvent(new CustomEvent('item-checkbox-changed', {
      bubbles: true,
      composed: true,
      detail: { checked: true, itemId: '1' },
    }));

    expect(el.selectedIds).toEqual([2, 1]);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0][0].detail).toEqual({
      selectedIds: [2, 1],
      itemId: 1,
      item: countries[0],
      checked: true,
    });
    expect(outerItemEvent).not.toHaveBeenCalled();
    document.body.removeEventListener('item-checkbox-changed', outerItemEvent);
  });

  it('removes the id when an item is unchecked, comparing ids as strings', async () => {
    const el = await createList({ checkboxSelection: true, selectedIds: ['2', '3'] });

    listItems(el)[1].dispatchEvent(new CustomEvent('item-checkbox-changed', {
      bubbles: true,
      composed: true,
      detail: { checked: false, itemId: '2' },
    }));

    expect(el.selectedIds).toEqual(['3']);
  });

  it('keeps the selected ids that are not in the data after a refresh with other records', async () => {
    const get = mockApi([countries, [{ id: 4, name: 'Portugal' }]]);
    const el = await createList({ checkboxSelection: true, selectedIds: [1] });

    el.additionalQueryString = { keyword: 'port' };
    el.refresh();
    await vi.waitFor(() => expect(listItems(el).length).toBe(1));
    await vi.waitFor(() => expect(el.loading).toBe(false));

    expect(get).toHaveBeenLastCalledWith('https://example.test/api/countries', { params: { keyword: 'port' } });
    listItems(el)[0].dispatchEvent(new CustomEvent('item-checkbox-changed', {
      bubbles: true,
      composed: true,
      detail: { checked: true, itemId: '4' },
    }));
    expect(el.selectedIds).toEqual([1, 4]);
  });

  it('unchecks every item with clearSelection()', async () => {
    const el = await createList({ checkboxSelection: true, selectedIds: [1, 2] });

    el.clearSelection();
    await el.updateComplete;

    expect(el.selectedIds).toEqual([]);
    const checkboxes = await Promise.all(listItems(el).map(checkboxOf));
    expect(checkboxes.some(checkbox => checkbox.hasAttribute('checked'))).toBe(false);
  });
});
