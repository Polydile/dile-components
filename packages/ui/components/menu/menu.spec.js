import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './menu.js';
import '../menu-overlay/menu-overlay.js';

const MENU = `
  <button id="before">Before</button>
  <dile-menu aria-label="Edit">
    <dile-menu-item value="undo">Undo</dile-menu-item>
    <dile-menu-item value="redo">Redo</dile-menu-item>
    <dile-menu-divider></dile-menu-divider>
    <dile-menu-item type="checkbox" value="extensions">Extensions</dile-menu-item>
    <dile-menu-item type="checkbox" value="addons" checked>Add ons</dile-menu-item>
    <dile-menu-divider></dile-menu-divider>
    <dile-menu-item type="radio" value="start" checked>Start</dile-menu-item>
    <dile-menu-item type="radio" value="end">End</dile-menu-item>
  </dile-menu>
  <button id="after">After</button>
`;

describe('dile-menu', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function settle(root = document.body) {
    const elements = [...root.querySelectorAll('dile-menu, dile-menu-item, dile-menu-overlay')];
    await Promise.all(elements.map((element) => element.updateComplete));
    await new Promise((resolve) => setTimeout(resolve));
    await Promise.all(elements.map((element) => element.updateComplete));
  }

  async function renderMenu(html = MENU) {
    document.body.innerHTML = html;
    await settle();
    return document.body.querySelector('dile-menu');
  }

  const item = (value) => document.querySelector(`dile-menu-item[value="${value}"]`);
  const tabbables = (menu) => [...menu.querySelectorAll('dile-menu-item')].filter((el) => el.tabIndex === 0).map((el) => el.value);
  const recordEvents = (target) => {
    const details = [];
    target.addEventListener('dile-menu-item-selected', (e) => details.push(e.detail));
    return details;
  };

  describe('semantics', () => {
    it('sets the roles and states on the hosts', async () => {
      const menu = await renderMenu();
      expect(menu.getAttribute('role')).toBe('menu');
      expect(menu.querySelector('dile-menu-divider').getAttribute('role')).toBe('separator');
      expect(item('undo').getAttribute('role')).toBe('menuitem');
      expect(item('undo').hasAttribute('aria-checked')).toBe(false);
      expect(item('extensions').getAttribute('role')).toBe('menuitemcheckbox');
      expect(item('extensions').getAttribute('aria-checked')).toBe('false');
      expect(item('addons').getAttribute('aria-checked')).toBe('true');
      expect(item('start').getAttribute('role')).toBe('menuitemradio');
      expect(item('start').getAttribute('aria-checked')).toBe('true');
    });

    it('updates the role and the states when the properties change', async () => {
      await renderMenu();
      item('undo').type = 'checkbox';
      item('undo').checked = true;
      item('undo').disabled = true;
      await settle();
      expect(item('undo').getAttribute('role')).toBe('menuitemcheckbox');
      expect(item('undo').getAttribute('aria-checked')).toBe('true');
      expect(item('undo').getAttribute('aria-disabled')).toBe('true');
    });

    it('shows the mark only in the checked items', async () => {
      await renderMenu();
      const mark = (value) => item(value).shadowRoot.querySelector('dile-icon');
      expect(mark('addons')).toBeTruthy();
      expect(mark('start')).toBeTruthy();
      expect(mark('extensions')).toBe(null);
      expect(mark('undo')).toBe(null);
    });
  });

  describe('indicator space', () => {
    const labelLeft = (value) => item(value).shadowRoot.querySelector('.label').getBoundingClientRect().left;
    const indicatorWidth = (value) => item(value).shadowRoot.querySelector('.indicator').getBoundingClientRect().width;

    it('aligns the labels of all the items when some can be checked', async () => {
      await renderMenu();
      expect(indicatorWidth('undo')).toBeGreaterThan(0);
      expect(labelLeft('undo')).toBeCloseTo(labelLeft('addons'), 1);
      expect(labelLeft('undo')).toBeCloseTo(labelLeft('start'), 1);
    });

    it('takes no space in a menu with only actions, and appears with the first checkable item', async () => {
      const menu = await renderMenu('<dile-menu><dile-menu-item value="undo">Undo</dile-menu-item></dile-menu>');
      expect(indicatorWidth('undo')).toBe(0);
      menu.insertAdjacentHTML('beforeend', '<dile-menu-item type="checkbox">Check</dile-menu-item>');
      await settle();
      expect(indicatorWidth('undo')).toBeGreaterThan(0);
    });
  });

  describe('keyboard navigation', () => {
    it('is a single tab stop that starts in the first item', async () => {
      const menu = await renderMenu();
      expect(tabbables(menu)).toEqual(['undo']);
      document.getElementById('before').focus();
      await userEvent.keyboard('{Tab}');
      expect(document.activeElement).toBe(item('undo'));
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      expect(document.activeElement).toBe(item('extensions'));
      expect(tabbables(menu)).toEqual(['extensions']);
      await userEvent.keyboard('{Tab}');
      expect(document.activeElement.id).toBe('after');
      expect(tabbables(menu)).toEqual(['undo']);
    });

    it('moves with the arrows, wrapping around, and with Home and End', async () => {
      const menu = await renderMenu();
      menu.focus();
      await userEvent.keyboard('{ArrowUp}');
      expect(document.activeElement).toBe(item('end'));
      await userEvent.keyboard('{ArrowDown}');
      expect(document.activeElement).toBe(item('undo'));
      await userEvent.keyboard('{End}');
      expect(document.activeElement).toBe(item('end'));
      await userEvent.keyboard('{Home}');
      expect(document.activeElement).toBe(item('undo'));
    });

    it('reaches disabled items and skips hidden ones', async () => {
      const menu = await renderMenu();
      item('redo').disabled = true;
      item('extensions').hidden = true;
      await settle();
      menu.focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(document.activeElement).toBe(item('redo'));
      await userEvent.keyboard('{ArrowDown}');
      expect(document.activeElement).toBe(item('addons'));
    });

    it('moves to the item that starts with the typed letters', async () => {
      const menu = await renderMenu();
      menu.focus();
      await userEvent.keyboard('e');
      expect(document.activeElement).toBe(item('extensions'));
      await userEvent.keyboard('e');
      expect(document.activeElement).toBe(item('end'));
      await new Promise((resolve) => setTimeout(resolve, 550));
      await userEvent.keyboard('ex');
      expect(document.activeElement).toBe(item('extensions'));
    });

    it('ignores accents when searching', async () => {
      const menu = await renderMenu(`
        <dile-menu>
          <dile-menu-item value="first">Primera</dile-menu-item>
          <dile-menu-item value="last">Última</dile-menu-item>
        </dile-menu>
      `);
      menu.focus();
      await userEvent.keyboard('u');
      expect(document.activeElement).toBe(item('last'));
    });

    it('keeps one tab stop when the item that has it is removed', async () => {
      const menu = await renderMenu();
      item('undo').remove();
      await settle();
      expect(tabbables(menu)).toEqual(['redo']);
    });
  });

  describe('activation', () => {
    it('dispatches the event and a click with the mouse, Enter and Space', async () => {
      const menu = await renderMenu();
      const details = recordEvents(menu);
      let clicks = 0;
      item('undo').addEventListener('click', () => clicks++);
      await userEvent.click(item('undo'));
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard(' ');
      expect(clicks).toBe(3);
      expect(details).toEqual(Array(3).fill({ value: 'undo', type: 'action', checked: false }));
    });

    it('toggles the checkbox items', async () => {
      const menu = await renderMenu();
      const details = recordEvents(menu);
      item('extensions').focus();
      await userEvent.keyboard(' ');
      await userEvent.keyboard('{Enter}');
      expect(details.map(({ checked }) => checked)).toEqual([true, false]);
      expect(item('addons').checked).toBe(true);
    });

    it('checks one radio of the group, already updated when the event is dispatched', async () => {
      await renderMenu();
      let startChecked;
      item('end').addEventListener('dile-menu-item-selected', () => {
        startChecked = item('start').checked;
      });
      await userEvent.click(item('end'));
      expect(startChecked).toBe(false);
      expect(item('end').checked).toBe(true);
      await userEvent.click(item('end'));
      expect(item('end').checked).toBe(true);
    });

    it('does nothing in disabled items', async () => {
      const menu = await renderMenu();
      const details = recordEvents(menu);
      let clicks = 0;
      menu.addEventListener('click', () => clicks++);
      item('extensions').disabled = true;
      await settle();
      item('extensions').click();
      item('extensions').focus();
      await userEvent.keyboard('{Enter} ');
      expect(item('extensions').checked).toBe(false);
      expect(details).toEqual([]);
      expect(clicks).toBe(0);
    });

    it('ignores a key held down', async () => {
      const menu = await renderMenu();
      const details = recordEvents(menu);
      const event = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true });
      item('undo').dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
      expect(details).toEqual([]);
    });
  });

  describe('radio groups', () => {
    const checkedValues = () => [...document.querySelectorAll('dile-menu-item')].filter((el) => el.checked).map((el) => el.value);

    it('are delimited by a divider', async () => {
      await renderMenu(`
        <dile-menu>
          <dile-menu-item type="radio" value="a1" checked>A1</dile-menu-item>
          <dile-menu-item type="radio" value="a2">A2</dile-menu-item>
          <dile-menu-divider></dile-menu-divider>
          <dile-menu-item type="radio" value="b1" checked>B1</dile-menu-item>
          <dile-menu-item type="radio" value="b2">B2</dile-menu-item>
        </dile-menu>
      `);
      item('a2').click();
      expect(checkedValues()).toEqual(['a2', 'b1']);
    });

    it('are delimited by role="group" elements, whose items are part of the menu', async () => {
      const menu = await renderMenu(`
        <dile-menu>
          <div role="group" aria-label="A">
            <dile-menu-item type="radio" value="a1" checked>A1</dile-menu-item>
            <dile-menu-item type="radio" value="a2">A2</dile-menu-item>
          </div>
          <div role="group" aria-label="B">
            <dile-menu-item type="radio" value="b1" checked>B1</dile-menu-item>
            <dile-menu-item type="radio" value="b2">B2</dile-menu-item>
          </div>
        </dile-menu>
      `);
      item('b2').click();
      expect(checkedValues()).toEqual(['a1', 'b2']);
      menu.focus();
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      expect(document.activeElement).toBe(item('b1'));
    });
  });

  describe('links', () => {
    const NAV = `
      <nav>
        <dile-menu aria-label="Sections">
          <dile-menu-item value="home" href="#home">Home</dile-menu-item>
          <dile-menu-item value="docs" href="#docs" aria-current="page">Docs</dile-menu-item>
          <dile-menu-item value="off" href="#off" disabled>Off</dile-menu-item>
        </dile-menu>
      </nav>
    `;

    afterEach(() => {
      history.replaceState(null, '', location.pathname + location.search);
    });

    it('are followed with the mouse and the keyboard, with the focus in the item', async () => {
      const menu = await renderMenu(NAV);
      const details = recordEvents(menu);
      await userEvent.click(item('docs'));
      expect(location.hash).toBe('#docs');
      expect(document.activeElement).toBe(item('docs'));
      expect(item('docs').shadowRoot.activeElement).toBe(null);
      await userEvent.keyboard('{ArrowUp}{Enter}');
      expect(location.hash).toBe('#home');
      expect(details.map(({ value }) => value)).toEqual(['docs', 'home']);
    });

    it('are not followed when disabled', async () => {
      await renderMenu(NAV);
      item('off').click();
      expect(location.hash).toBe('');
      expect(item('off').shadowRoot.querySelector('a')).toBe(null);
    });

    it('can be intercepted by a router, which finds the anchor in the path of the click', async () => {
      const menu = await renderMenu(NAV);
      let href;
      menu.addEventListener('click', (e) => {
        href = e.composedPath().find((node) => node.localName === 'a')?.getAttribute('href');
        e.preventDefault();
      });
      menu.focus();
      await userEvent.keyboard('{Enter}');
      expect(href).toBe('#home');
      expect(location.hash).toBe('');
    });

    it('highlights the current page', async () => {
      await renderMenu(NAV);
      expect(getComputedStyle(item('docs')).fontWeight).toBe('700');
      expect(getComputedStyle(item('home')).fontWeight).toBe('400');
    });
  });

  describe('inside dile-menu-overlay', () => {
    it('opens with the keyboard, focuses the first item, and closes returning the focus', async () => {
      document.body.innerHTML = `
        <dile-menu-overlay triggerAria focusOnOpen="first" closeOnClickInside>
          <button slot="trigger">Open</button>
          <dile-menu slot="content" id="menu" aria-label="Edit">
            <dile-menu-item value="undo">Undo</dile-menu-item>
            <dile-menu-item value="redo">Redo</dile-menu-item>
          </dile-menu>
        </dile-menu-overlay>
      `;
      await settle();
      const overlay = document.querySelector('dile-menu-overlay');
      const trigger = document.querySelector('button');
      const details = recordEvents(overlay);
      expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
      expect(trigger.getAttribute('aria-controls')).toBe('menu');

      trigger.focus();
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => document.activeElement).toBe(item('undo'));
      await userEvent.keyboard('{ArrowDown}{Enter}');
      expect(details.map(({ value }) => value)).toEqual(['redo']);
      expect(overlay.opened).toBe(false);
      expect(document.activeElement).toBe(trigger);

      await new Promise((resolve) => setTimeout(resolve, 600));
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => document.activeElement).toBe(item('undo'));
      await userEvent.keyboard('{Escape}');
      expect(overlay.opened).toBe(false);
      expect(document.activeElement).toBe(trigger);
    });
  });
});
