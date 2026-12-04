import { describe, it, expect, afterEach } from 'vitest';
import './ajax-change.js';
import '../ajax-select-change/ajax-select-change.js';

describe('dile-ajax-change', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function render(tag, slotName) {
    document.body.innerHTML = `
      <${tag} endpoint="/api/items/1" dataFieldName="status">
        <input slot="${slotName}">
      </${tag}>
    `;
    const el = document.body.querySelector(tag);
    await el.updateComplete;
    const ajax = el.shadowRoot.getElementById('elajax');
    const requests = [];
    ajax.generateRequest = () => requests.push(ajax.data);
    return { el, input: el.querySelector('input'), requests };
  }

  function change(input, value) {
    input.value = value;
    input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  for (const [tag, slotName] of [['dile-ajax-change', 'input'], ['dile-ajax-select-change', 'select']]) {
    describe(tag, () => {
      it('sends { [dataFieldName]: value } with the default adapter', async () => {
        const { input, requests } = await render(tag, slotName);
        change(input, 'published');

        expect(requests).toEqual([{ status: 'published' }]);
      });

      it('builds the body with requestApiAdapter.adaptValueRequestData()', async () => {
        const { el, input, requests } = await render(tag, slotName);
        el.requestApiAdapter = {
          adaptValueRequestData: (data) => ({ data: { attributes: data } }),
        };
        change(input, 'draft');

        expect(requests).toEqual([{ data: { attributes: { status: 'draft' } } }]);
      });

      it('sends the data as it is with an adapter that lacks adaptValueRequestData()', async () => {
        const { el, input, requests } = await render(tag, slotName);
        el.requestApiAdapter = { adaptListRequestData: (data) => data };
        change(input, 'archived');

        expect(requests).toEqual([{ status: 'archived' }]);
      });
    });
  }
});
