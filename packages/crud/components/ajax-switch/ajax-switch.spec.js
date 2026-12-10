import { describe, it, expect, afterEach } from 'vitest';
import './ajax-switch.js';

describe('dile-ajax-switch', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function render(attributes = '') {
    document.body.innerHTML = `
      <dile-ajax-switch endpoint="/api/items/1/publish" checkedLabel="Yes" uncheckedLabel="No" ${attributes}></dile-ajax-switch>
    `;
    const el = document.body.querySelector('dile-ajax-switch');
    await el.updateComplete;
    const innerSwitch = el.shadowRoot.querySelector('dile-switch');
    await innerSwitch.updateComplete;
    const ajax = el.shadowRoot.getElementById('elajax');
    const requests = [];
    ajax.generateRequest = () => requests.push(ajax.data);
    const control = innerSwitch.shadowRoot.querySelector('[role="switch"]');
    const textOf = (attribute) => innerSwitch.shadowRoot.getElementById(control.getAttribute(attribute)).textContent.trim();
    return { el, innerSwitch, ajax, requests, control, textOf };
  }

  it('names the switch with accessibleLabel, whatever its state is', async () => {
    const { el, innerSwitch, control, textOf } = await render('accessibleLabel="Published"');
    expect(control.getAttribute('aria-label')).toBe('Published');
    expect(textOf('aria-describedby')).toBe('No');

    el.value = true;
    await el.updateComplete;
    await innerSwitch.updateComplete;
    expect(control.getAttribute('aria-label')).toBe('Published');
    expect(textOf('aria-describedby')).toBe('Yes');
  });

  it('is named by the state label without accessibleLabel', async () => {
    const { control, textOf } = await render();
    expect(control.hasAttribute('aria-label')).toBe(false);
    expect(textOf('aria-labelledby')).toBe('No');
  });

  it('sends the new value and reverts it when the request fails', async () => {
    const { el, ajax, requests, control } = await render();
    let detail = null;
    el.addEventListener('dile-ajax-switch-error', (e) => { detail = e.detail; });

    control.click();
    expect(requests).toEqual([{ value: true }]);
    expect(el.value).toBe(true);
    expect(el.loading).toBe(true);

    ajax.dispatchEvent(new CustomEvent('ajax-error', { detail: { message: 'Error' } }));
    expect(el.value).toBe(false);
    expect(el.loading).toBe(false);
    expect(detail).toEqual({ message: 'Error' });
  });
});
