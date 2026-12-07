import { describe, it, expect, afterEach } from 'vitest';
import { DileRouterLink } from './DileRouterLink.js';

if (!customElements.get('dile-router-link')) {
  customElements.define('dile-router-link', DileRouterLink);
}

describe('dile-router-link', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderLink(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-router-link');
    await el.updateComplete;
    return el;
  }

  it('renders an anchor with the href and the slotted content', async () => {
    const el = await renderLink('<dile-router-link href="/games">Games</dile-router-link>');
    expect(el.shadowRoot.querySelector('a').getAttribute('href')).toBe('/games');
    expect(el.textContent.trim()).toBe('Games');
  });

  it('takes pageTitle without setting the native title (no tooltip)', async () => {
    const el = await renderLink('<dile-router-link href="/games" pageTitle="Games section">Games</dile-router-link>');
    expect(el.pageTitle).toBe('Games section');
    expect(el.title).toBe('');
    expect(el.hasAttribute('title')).toBe(false);
  });

  it('dispatches dile-router-link-clicked and dile-lib-navigate with the pageTitle on click', async () => {
    const el = await renderLink('<dile-router-link href="/games" pageTitle="Games section" name="games">Games</dile-router-link>');
    let clicked, navigate;
    const onClicked = (e) => { clicked = e; };
    const onNavigate = (e) => { navigate = e; };
    document.addEventListener('dile-router-link-clicked', onClicked);
    document.addEventListener('dile-lib-navigate', onNavigate);
    el.shadowRoot.querySelector('a').click();
    document.removeEventListener('dile-router-link-clicked', onClicked);
    document.removeEventListener('dile-lib-navigate', onNavigate);

    expect(clicked.detail).toEqual({ href: '/games', pageTitle: 'Games section', name: 'games' });
    expect(navigate.detail).toEqual({ url: '/games', title: 'Games section' });
  });

  it('leaves clicks with a modifier key to the browser', async () => {
    const el = await renderLink('<dile-router-link href="/games">Games</dile-router-link>');
    let clicked = false;
    let navigate = false;
    const onClicked = () => { clicked = true; };
    const onNavigate = () => { navigate = true; };
    document.addEventListener('dile-router-link-clicked', onClicked);
    document.addEventListener('dile-lib-navigate', onNavigate);
    const anchor = el.shadowRoot.querySelector('a');
    const event = new MouseEvent('click', { bubbles: true, composed: true, cancelable: true, button: 0, metaKey: true });
    // Stop the native navigation of the test page; the component must not prevent it itself.
    let preventedByComponent;
    anchor.addEventListener('click', (e) => { preventedByComponent = e.defaultPrevented; }, { once: true });
    el.addEventListener('click', (e) => e.preventDefault(), { once: true });
    anchor.dispatchEvent(event);
    document.removeEventListener('dile-router-link-clicked', onClicked);
    document.removeEventListener('dile-lib-navigate', onNavigate);

    expect(preventedByComponent).toBe(false);
    expect(clicked).toBe(false);
    expect(navigate).toBe(false);
  });
});
