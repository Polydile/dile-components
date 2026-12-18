import { describe, it, expect, afterEach, vi } from 'vitest';
import { html } from 'lit';
import { CrudConfigBuilder } from '../../lib/CrudConfigBuilder.js';
import { DileCrudItemActions } from './src/DileCrudItemActions.js';
import './crud-item-actions.js';

describe('dile-crud-item-actions', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const sampleItem = { id: 10, name: 'Sample Item', deleted_at: null };
  const deletedItem = { id: 20, name: 'Deleted Item', deleted_at: '2026-01-01' };

  it('renders edit and delete buttons by default', async () => {
    const el = document.createElement('dile-crud-item-actions');
    el.item = sampleItem;
    document.body.appendChild(el);
    await el.updateComplete;

    const editBtn = el.shadowRoot.querySelector('dile-button.edit');
    const deleteBtn = el.shadowRoot.querySelector('dile-button.delete');
    const restoreBtn = el.shadowRoot.querySelector('dile-button.restore');

    expect(editBtn).toBeTruthy();
    expect(deleteBtn).toBeTruthy();
    expect(restoreBtn).toBeNull();
  });

  it('renders restore button when item has deleted_at or isDeleted is true', async () => {
    const el = document.createElement('dile-crud-item-actions');
    el.item = deletedItem;
    document.body.appendChild(el);
    await el.updateComplete;

    const editBtn = el.shadowRoot.querySelector('dile-button.edit');
    const deleteBtn = el.shadowRoot.querySelector('dile-button.delete');
    const restoreBtn = el.shadowRoot.querySelector('dile-button.restore');

    expect(editBtn).toBeNull();
    expect(deleteBtn).toBeNull();
    expect(restoreBtn).toBeTruthy();
  });

  it('respects global customization and item-level callbacks from config', async () => {
    const config = new CrudConfigBuilder('https://example.test/api/items', {
      customization: {
        disableEdit: false,
        disableDelete: true,
      },
      isItemEditable: (item) => item.id !== 99,
      computeItemId: (item) => `custom-${item.id}`,
    }).getConfig();

    const el = document.createElement('dile-crud-item-actions');
    el.item = { id: 99, name: 'Not editable' };
    el.config = config;
    document.body.appendChild(el);
    await el.updateComplete;

    // Both edit (via isItemEditable returning false) and delete (via disableDelete: true) should be hidden
    expect(el.shadowRoot.querySelector('dile-button.edit')).toBeNull();
    expect(el.shadowRoot.querySelector('dile-button.delete')).toBeNull();
  });

  it('hides all actions when disableListActions is true in config', async () => {
    const config = new CrudConfigBuilder('https://example.test/api/items', {
      customization: {
        disableListActions: true,
      },
    }).getConfig();

    expect(DileCrudItemActions.hasActions(config)).toBe(false);

    const el = document.createElement('dile-crud-item-actions');
    el.item = sampleItem;
    el.config = config;
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('dile-button.edit')).toBeNull();
    expect(el.shadowRoot.querySelector('dile-button.delete')).toBeNull();
    expect(el.shadowRoot.querySelector('dile-button.restore')).toBeNull();
  });

  it('DileCrudItemActions.hasActions returns false if edit, delete and restore are all disabled', () => {
    const config = new CrudConfigBuilder('https://example.test/api/items', {
      customization: {
        disableEdit: true,
        disableDelete: true,
        disableRestore: true,
      },
    }).getConfig();

    expect(DileCrudItemActions.hasActions(config)).toBe(false);
  });

  it('dispatches crud-item-edit with computed itemId from config', async () => {
    const config = new CrudConfigBuilder('https://example.test/api/items', {
      computeItemId: (item) => `computed-${item.id}`,
    }).getConfig();

    const el = document.createElement('dile-crud-item-actions');
    el.item = sampleItem;
    el.config = config;
    document.body.appendChild(el);
    await el.updateComplete;

    let emittedDetail = null;
    el.addEventListener('crud-item-edit', (e) => {
      emittedDetail = e.detail;
    });

    const editBtn = el.shadowRoot.querySelector('dile-button.edit');
    editBtn.click();

    expect(emittedDetail).toEqual({
      item: sampleItem,
      itemId: 'computed-10',
    });
  });

  async function createActions({ item = sampleItem, language = 'en', ...options } = {}) {
    const el = document.createElement('dile-crud-item-actions');
    el.item = item;
    el.language = language;
    el.config = new CrudConfigBuilder('https://example.test/api/items', options).getConfig();
    document.body.appendChild(el);
    await vi.waitFor(() => expect(el.translations.restore_label).toBeTruthy());
    await el.updateComplete;
    return el;
  }

  const button = (el, name) => el.shadowRoot.querySelector(`dile-button.${name}`);

  it('only shows icons by default, with a translated accessible name', async () => {
    const el = await createActions({ language: 'es' });
    expect(button(el, 'edit').textContent.trim()).toBe('');
    expect(button(el, 'edit').label).toBe('Editar');
    expect(button(el, 'delete').label).toBe('Borrar');

    const deleted = await createActions({ language: 'es', item: deletedItem });
    expect(button(deleted, 'restore').label).toBe('Restaurar');
  });

  it('shows the texts with customization.showItemActionLabels', async () => {
    const el = await createActions({ customization: { showItemActionLabels: true }, labels: { deleteItemAction: 'Remove' } });
    expect(button(el, 'edit').textContent.trim()).toBe('Edit');
    expect(button(el, 'delete').textContent.trim()).toBe('Remove');
    expect(button(el, 'delete').label).toBe('Remove');
  });

  it('has its own text transform, by default the one of the other buttons', async () => {
    const el = await createActions({ customization: { showItemActionLabels: true } });
    el.style.setProperty('--dile-button-text-transform', 'uppercase');
    await button(el, 'edit').updateComplete;
    const textTransform = () => getComputedStyle(button(el, 'edit').shadowRoot.querySelector('button')).textTransform;
    expect(textTransform()).toBe('uppercase');

    el.style.setProperty('--dile-crud-list-item-action-button-text-transform', 'none');
    expect(textTransform()).toBe('none');
  });

  it('replaces the icons with the ones of the config', async () => {
    const el = await createActions({ icons: { edit: 'lucide.pencil' } });
    expect(button(el, 'edit').icon).toBe('lucide.pencil');
    expect(button(el, 'delete').icon).toBe('material.delete');
  });
});
