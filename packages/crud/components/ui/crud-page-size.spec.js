import { describe, it, expect, afterEach, vi } from 'vitest';
import './crud-page-size.js';

describe('dile-crud-page-size', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function createPageSize(language) {
    const el = document.createElement('dile-crud-page-size');
    if (language) {
      el.language = language;
    }
    el.pageSizes = [10, 25];
    el.pageSize = 10;
    document.body.appendChild(el);
    await el.updateComplete;
    return el;
  }

  async function selectLabel(el) {
    const pageSizeSelect = el.shadowRoot.querySelector('dile-crud-page-size-select');
    await pageSizeSelect.updateComplete;
    return pageSizeSelect.shadowRoot.querySelector('dile-select').getAttribute('label');
  }

  it('labels the select in English by default', async () => {
    const el = await createPageSize();
    await vi.waitFor(async () => expect(await selectLabel(el)).toBe('Page size'));
  });

  it('labels the select in the language of the component', async () => {
    const el = await createPageSize('es');
    await vi.waitFor(async () => expect(await selectLabel(el)).toBe('Tamaño de página'));
  });

  it('dispatches page-size-changed when the user picks a size', async () => {
    const el = await createPageSize();
    const pageSizeSelect = el.shadowRoot.querySelector('dile-crud-page-size-select');
    await pageSizeSelect.updateComplete;
    const handler = vi.fn();
    el.addEventListener('page-size-changed', handler);
    const select = pageSizeSelect.shadowRoot.querySelector('dile-select select');
    select.value = '25';
    select.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(handler).toHaveBeenCalled());
    expect(handler.mock.calls.at(-1)[0].detail.pageSize).toBe('25');
  });
});
