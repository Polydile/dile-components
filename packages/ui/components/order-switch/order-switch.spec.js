import { describe, it, expect, afterEach } from 'vitest';
import './order-switch.js';

describe('dile-order-switch', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderOrderSwitch(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-order-switch');
    await el.updateComplete;
    return el;
  }

  it('defaults to ascending order', async () => {
    const el = await renderOrderSwitch('<dile-order-switch label="Name"></dile-order-switch>');

    expect(el.value).toBe('asc');
    expect(el.shadowRoot.querySelector('dile-button-icon')).toBeTruthy();
    expect(el.shadowRoot.querySelector('a').textContent.trim()).toBe('Name');
  });

  it('toggles between asc and desc', async () => {
    const el = await renderOrderSwitch('<dile-order-switch></dile-order-switch>');
    el.toggle();
    await el.updateComplete;

    expect(el.value).toBe('desc');
  });

  it('clicking the label re-announces the current value without toggling when not selected', async () => {
    const el = await renderOrderSwitch('<dile-order-switch name="name" label="Name" value="asc"></dile-order-switch>');

    let receivedDetail = null;
    el.addEventListener('element-changed', (e) => { receivedDetail = e.detail; });

    el.shadowRoot.querySelector('a').click();
    await el.updateComplete;

    expect(el.value).toBe('asc'); // unchanged
    expect(receivedDetail).toEqual({ name: 'name', value: 'asc' });
  });

  it('clicking the label toggles the order when selected', async () => {
    const el = await renderOrderSwitch('<dile-order-switch name="name" label="Name" value="asc" selected></dile-order-switch>');

    let receivedDetail = null;
    el.addEventListener('element-changed', (e) => { receivedDetail = e.detail; });

    el.shadowRoot.querySelector('a').click();
    await el.updateComplete;

    expect(el.value).toBe('desc'); // toggled
    expect(receivedDetail).toEqual({ name: 'name', value: 'desc' });
  });
});

async function renderInForm(markup, tag) {
  const form = document.createElement('form');
  form.innerHTML = markup;
  document.body.appendChild(form);
  const el = form.querySelector(tag);
  await el.updateComplete;
  return { form, el };
}

describe('dile-order-switch in native forms', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('sends its value and restores it on reset', async () => {
    const { form, el } = await renderInForm('<dile-order-switch name="order" value="desc"></dile-order-switch>', 'dile-order-switch');
    expect(new FormData(form).get('order')).toBe('desc');
    el.toggle();
    await el.updateComplete;
    expect(new FormData(form).get('order')).toBe('asc');
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe('desc');
    expect(el.willValidate).toBe(true);
    expect(el.checkValidity()).toBe(true);
  });
});
