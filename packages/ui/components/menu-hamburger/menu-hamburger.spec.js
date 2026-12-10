import { describe, it, expect, afterEach } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import './menu-hamburger.js';

describe('dile-menu-hamburger', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderMenuHamburger(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-menu-hamburger');
    await el.updateComplete;
    return el;
  }

  it('renders a hamburger and a drawer, closed by default', async () => {
    const el = await renderMenuHamburger('<dile-menu-hamburger><nav slot="menu">Links</nav></dile-menu-hamburger>');
    expect(el.opened).toBe(false);
    expect(el.shadowRoot.querySelector('dile-hamburger')).toBeTruthy();
    expect(el.shadowRoot.querySelector('dile-app-drawer')).toBeTruthy();
  });

  it('opens on toggle and dispatches dile-menu-hamburger-opened', async () => {
    const el = await renderMenuHamburger('<dile-menu-hamburger><nav slot="menu">Links</nav></dile-menu-hamburger>');
    let opened = false;
    el.addEventListener('dile-menu-hamburger-opened', () => { opened = true; });

    el.toggle();
    await el.updateComplete;

    expect(el.opened).toBe(true);
    expect(opened).toBe(true);
  });

  it('does not dispatch dile-menu-hamburger-closed on the first render', async () => {
    let closed = 0;
    const listener = () => closed++;
    document.addEventListener('dile-menu-hamburger-closed', listener);
    try {
      const el = await renderMenuHamburger('<dile-menu-hamburger><nav slot="menu">Links</nav></dile-menu-hamburger>');
      await el.updateComplete;
      expect(closed).toBe(0);
    } finally {
      document.removeEventListener('dile-menu-hamburger-closed', listener);
    }
  });

  it('dispatches dile-menu-hamburger-closed when it closes after opening', async () => {
    const el = await renderMenuHamburger('<dile-menu-hamburger><nav slot="menu">Links</nav></dile-menu-hamburger>');
    let closed = 0;
    el.addEventListener('dile-menu-hamburger-closed', () => closed++);
    el.toggle();
    await el.updateComplete;
    el.toggle();
    await el.updateComplete;
    expect(closed).toBe(1);
  });

  it('has a single button, which tells whether the menu is open', async () => {
    const el = await renderMenuHamburger('<dile-menu-hamburger><nav slot="menu">Links</nav></dile-menu-hamburger>');
    const hamburger = el.shadowRoot.querySelector('dile-hamburger');
    expect(hamburger.hasAttribute('role')).toBe(false);
    expect(hamburger.getAttributeNames().filter((name) => name.startsWith('aria-'))).toEqual([]);
    expect(page.getByRole('button').elements()).toHaveLength(1);

    const button = page.getByRole('button', { name: 'Navigation menu' }).element();
    expect(button.getAttribute('aria-expanded')).toBe('false');

    button.focus();
    await userEvent.keyboard('{Enter}');
    await el.updateComplete;
    await hamburger.updateComplete;
    expect(el.opened).toBe(true);
    expect(button.getAttribute('aria-expanded')).toBe('true');
  });

  it('names the button with accessibleLabel or in the language of the page', async () => {
    const el = await renderMenuHamburger('<div lang="es"><dile-menu-hamburger><nav slot="menu">Links</nav></dile-menu-hamburger></div>');
    const hamburger = el.shadowRoot.querySelector('dile-hamburger');
    await hamburger.updateComplete;
    const button = hamburger.shadowRoot.querySelector('button');
    expect(button.getAttribute('aria-label')).toBe('Menú de navegación');

    el.accessibleLabel = 'Secciones';
    await el.updateComplete;
    await hamburger.updateComplete;
    expect(button.getAttribute('aria-label')).toBe('Secciones');
  });

  describe('Focus management', () => {
    async function openWithKeyboard() {
      const el = await renderMenuHamburger(`
        <dile-menu-hamburger><nav slot="menu"><a id="a" href="#">A</a><a id="b" href="#">B</a></nav></dile-menu-hamburger>
        <button id="out">Out</button>
      `);
      const button = page.getByRole('button', { name: 'Navigation menu' }).element();
      button.focus();
      await userEvent.keyboard('{Enter}');
      await el.updateComplete;
      const drawer = el.shadowRoot.querySelector('dile-app-drawer');
      await drawer.updateComplete;
      expect(drawer.shadowRoot.activeElement).toBe(drawer.shadowRoot.querySelector('.menu'));
      return { el, button };
    }

    it('Tab and Shift+Tab cycle through the menu while it is open', async () => {
      await openWithKeyboard();

      const visited = [];
      for (const keys of ['{Tab}', '{Tab}', '{Tab}', '{Shift>}{Tab}{/Shift}']) {
        await userEvent.keyboard(keys);
        visited.push(document.activeElement.id);
      }

      expect(visited).toEqual(['a', 'b', 'a', 'b']);
    });

    it('returns the focus to the hamburger button when it closes', async () => {
      const { el, button } = await openWithKeyboard();
      await userEvent.keyboard('{Tab}');

      await userEvent.keyboard('{Escape}');
      await el.updateComplete;

      expect(el.opened).toBe(false);
      await expect.poll(() => button.getRootNode().activeElement).toBe(button);
    });
  });
});
