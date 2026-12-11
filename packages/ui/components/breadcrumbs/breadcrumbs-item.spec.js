import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './breadcrumbs-item.js';

describe('dile-breadcrumbs-item', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderItem(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-breadcrumbs-item');
    await el.updateComplete;
    return el;
  }

  it('renders an anchor when href is set', async () => {
    const el = await renderItem('<dile-breadcrumbs-item href="/home">Home</dile-breadcrumbs-item>');
    const anchor = el.shadowRoot.querySelector('a');
    expect(anchor).toBeTruthy();
    expect(anchor.getAttribute('href')).toBe('/home');
  });

  it('renders a span when href is not set', async () => {
    const el = await renderItem('<dile-breadcrumbs-item>Current</dile-breadcrumbs-item>');
    expect(el.shadowRoot.querySelector('span')).toBeTruthy();
    expect(el.shadowRoot.querySelector('a')).toBeNull();
  });
});

describe('dile-breadcrumbs-item with name', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is a button that dispatches dile-breadcrumbs-click, also with the keyboard', async () => {
    document.body.innerHTML = '<dile-breadcrumbs-item name="home">Home</dile-breadcrumbs-item>';
    const el = document.body.querySelector('dile-breadcrumbs-item');
    await el.updateComplete;
    const details = [];
    el.addEventListener('dile-breadcrumbs-click', (e) => details.push(e.detail));

    const button = el.shadowRoot.querySelector('button');
    button.click();
    button.focus();
    await userEvent.keyboard('{Enter}');

    expect(details).toEqual([{ name: 'home' }, { name: 'home' }]);
  });

  it('is not a button without name', async () => {
    document.body.innerHTML = '<dile-breadcrumbs-item>Current</dile-breadcrumbs-item>';
    const el = document.body.querySelector('dile-breadcrumbs-item');
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('button')).toBeNull();
  });
});
