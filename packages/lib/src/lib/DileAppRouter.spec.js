import { describe, it, expect, afterEach, vi } from 'vitest';
import { LitElement, html } from 'lit';
import { DileAppRouter } from './DileAppRouter.js';
import { DileAppNavigate } from './DileAppNavigate.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const navigator = new (DileAppNavigate(class {}))();
let calls = [];

class TestRouterApp extends DileAppRouter(LitElement) {
  constructor() {
    super();
    this.createRoutes([
      { path: '/router-test/items', render: () => html`<p id="page">items</p>` },
      {
        path: '/router-test/slow',
        render: () => html`<p id="page">slow</p>`,
        enter: () => wait(200),
      },
      {
        path: '/router-test/broken',
        render: () => html`<p id="page">broken</p>`,
        enter: async () => {
          throw new Error('enter failed');
        },
      },
      {
        path: '/router-test/guarded',
        render: () => html`<p id="page">guarded</p>`,
        enter: () => {
          navigator.goToUrl('/router-test/items');
          return false;
        },
      },
      {
        path: '/router-test/redirect-without-cancel',
        render: () => html`<p id="page">redirect-without-cancel</p>`,
        enter: () => {
          navigator.goToUrl('/router-test/items');
          return wait(50);
        },
      },
      {
        path: '/router-test/logged',
        render: () => html`<p id="page">logged</p>`,
        enter: () => {
          calls.push('enter');
        },
      },
      { path: '/*', render: () => html`<p id="page">other</p>` },
    ]);
  }
  render() {
    return html`${this._routes.outlet()}`;
  }
}
customElements.define('test-router-app', TestRouterApp);

describe('DileAppRouter', () => {
  const initialUrl = window.location.href;
  const initialTitle = document.title;
  let app;

  async function renderApp() {
    app = document.createElement('test-router-app');
    document.body.appendChild(app);
    await app.updateComplete;
    await wait(0);
  }

  afterEach(() => {
    vi.restoreAllMocks();
    app.remove();
    history.replaceState(null, '', initialUrl);
    document.title = initialTitle;
  });

  const page = () => app.shadowRoot.querySelector('#page')?.textContent;

  it('goes to the route of a URL with a query string and a hash, and keeps them in the location', async () => {
    await renderApp();
    navigator.goToUrl('/router-test/items?page=2#top', 'Items');
    await wait(50);
    await app.updateComplete;

    expect(page()).toBe('items');
    expect(window.location.pathname).toBe('/router-test/items');
    expect(window.location.search).toBe('?page=2');
    expect(window.location.hash).toBe('#top');
    expect(document.title).toBe('Items');
  });

  it('runs the navigations in order: the last one requested wins, even after a slow enter()', async () => {
    await renderApp();
    navigator.goToUrl('/router-test/slow');
    navigator.goToUrl('/router-test/items');
    await wait(350);
    await app.updateComplete;

    expect(page()).toBe('items');
    expect(window.location.pathname).toBe('/router-test/items');
  });

  it('shows the initial route in the first render when it has no enter()', async () => {
    history.replaceState(null, '', '/router-test/items');
    app = document.createElement('test-router-app');
    document.body.appendChild(app);
    await app.updateComplete;

    expect(page()).toBe('items');
  });

  it('runs a navigation requested during a slow initial one after it', async () => {
    history.replaceState(null, '', '/router-test/slow');
    await renderApp();
    navigator.goToUrl('/router-test/items');
    await wait(350);
    await app.updateComplete;

    expect(page()).toBe('items');
    expect(window.location.pathname).toBe('/router-test/items');
  });

  it('runs a click on a link during a slow navigation after it', async () => {
    await renderApp();
    const link = document.createElement('a');
    link.href = '/router-test/items';
    document.body.appendChild(link);
    navigator.goToUrl('/router-test/slow');
    await wait(0);
    link.click();
    link.remove();
    await wait(350);
    await app.updateComplete;

    expect(page()).toBe('items');
    expect(window.location.pathname).toBe('/router-test/items');
  });

  it('runs the back button during a slow navigation after it', async () => {
    await renderApp();
    navigator.goToUrl('/router-test/items');
    await wait(50);
    navigator.goToUrl('/router-test/slow');
    await wait(0);
    history.back();
    await wait(400);
    await app.updateComplete;

    expect(page()).toBe('items');
    expect(window.location.pathname).toBe('/router-test/items');
  });

  it('logs a goToUrl() whose enter() fails, and runs the next navigation', async () => {
    const logError = vi.spyOn(console, 'error').mockImplementation(() => {});
    await renderApp();
    navigator.goToUrl('/router-test/broken');
    navigator.goToUrl('/router-test/items');
    await wait(50);
    await app.updateComplete;

    expect(logError).toHaveBeenCalledTimes(1);
    expect(logError.mock.calls[0][0].message).toBe('enter failed');
    expect(page()).toBe('items');
  });

  it('rejects a goto() whose enter() fails, and runs the next navigation', async () => {
    await renderApp();
    const failed = app._routes.goto('/router-test/broken');
    const next = app._routes.goto('/router-test/items');

    await expect(failed).rejects.toThrow('enter failed');
    await next;
    await app.updateComplete;
    expect(page()).toBe('items');
  });

  it('runs the redirection of an enter() that cancels the navigation', async () => {
    await renderApp();
    navigator.goToUrl('/router-test/guarded');
    await wait(50);
    await app.updateComplete;

    expect(page()).toBe('items');
    expect(window.location.pathname).toBe('/router-test/items');
  });

  it('runs the redirection of the initial enter(), even when it does not cancel the navigation', async () => {
    history.replaceState(null, '', '/router-test/redirect-without-cancel');
    await renderApp();
    await wait(150);
    await app.updateComplete;

    expect(page()).toBe('items');
    expect(window.location.pathname).toBe('/router-test/items');
  });

  it('runs the code that follows goToUrl() before the enter() of the route', async () => {
    calls = [];
    await renderApp();
    navigator.goToUrl('/router-test/logged');
    calls.push('after goToUrl');
    await wait(50);

    expect(calls).toEqual(['after goToUrl', 'enter']);
  });
});
