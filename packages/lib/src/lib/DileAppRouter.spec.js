import { describe, it, expect, afterEach } from 'vitest';
import { LitElement, html } from 'lit';
import { DileAppRouter } from './DileAppRouter.js';
import { DileAppNavigate } from './DileAppNavigate.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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
      { path: '/*', render: () => html`<p id="page">other</p>` },
    ]);
  }
  render() {
    return html`${this._routes.outlet()}`;
  }
}
customElements.define('test-router-app', TestRouterApp);
const navigator = new (DileAppNavigate(class {}))();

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
});
