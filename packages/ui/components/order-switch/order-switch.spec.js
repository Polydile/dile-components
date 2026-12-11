import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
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
    expect(el.shadowRoot.querySelector('dile-button')).toBeTruthy();
    expect(el.shadowRoot.querySelector('button').textContent.trim()).toBe('Name');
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

    el.shadowRoot.querySelector('button').click();
    await el.updateComplete;

    expect(el.value).toBe('asc'); // unchanged
    expect(receivedDetail).toEqual({ name: 'name', value: 'asc' });
  });

  it('clicking the label toggles the order when selected', async () => {
    const el = await renderOrderSwitch('<dile-order-switch name="name" label="Name" value="asc" selected></dile-order-switch>');

    let receivedDetail = null;
    el.addEventListener('element-changed', (e) => { receivedDetail = e.detail; });

    el.shadowRoot.querySelector('button').click();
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

describe('dile-order-switch label', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is a button that works with the keyboard', async () => {
    document.body.innerHTML = '<dile-order-switch name="name" label="Name" selected></dile-order-switch>';
    const el = document.body.querySelector('dile-order-switch');
    await el.updateComplete;

    el.shadowRoot.querySelector('button').focus();
    await userEvent.keyboard(' ');

    expect(el.value).toBe('desc');
  });

  it('is not rendered without a label', async () => {
    document.body.innerHTML = '<dile-order-switch name="name"></dile-order-switch>';
    const el = document.body.querySelector('dile-order-switch');
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('button')).toBeNull();
  });
});

describe('dile-order-switch icon button', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is named by the label and the current order', async () => {
    document.body.innerHTML = '<dile-order-switch label="Name"></dile-order-switch><dile-order-switch lang="es"></dile-order-switch>';
    const [el, spanish] = document.body.querySelectorAll('dile-order-switch');
    await spanish.updateComplete;
    const name = async (element) => {
      const button = element.shadowRoot.querySelector('dile-button');
      await button.updateComplete;
      return button.shadowRoot.querySelector('button').getAttribute('aria-label');
    };
    expect(await name(el)).toBe('Name: Ascending order');
    expect(await name(spanish)).toBe('Orden ascendente');

    el.toggle();
    await el.updateComplete;
    expect(await name(el)).toBe('Name: Descending order');
  });
});
