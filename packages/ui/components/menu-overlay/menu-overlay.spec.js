import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './menu-overlay.js';

describe('dile-menu-overlay', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderMenuOverlay(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-menu-overlay');
    await el.updateComplete;
    return el;
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  it('takes aria-haspopup from the role of the content when there is no panelRole', async () => {
    const el = await renderMenuOverlay(`
      <dile-menu-overlay triggerAria>
        <button slot="trigger">Open</button>
        <late-menu slot="content"></late-menu>
      </dile-menu-overlay>
    `);
    const trigger = el.querySelector('button');
    expect(trigger.hasAttribute('aria-haspopup')).toBe(false);

    customElements.define('late-menu', class extends HTMLElement {
      connectedCallback() {
        this.setAttribute('role', 'menu');
      }
    });
    await wait(0);
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');

    el.panelRole = 'dialog';
    await el.updateComplete;
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
  });

  it('renders the trigger and content slots', async () => {
    const el = await renderMenuOverlay(`
      <dile-menu-overlay>
        <button slot="trigger">Open</button>
        <div slot="content">Menu content</div>
      </dile-menu-overlay>
    `);
    expect(el.shadowRoot.getElementById('trigger')).toBeTruthy();
    expect(el.shadowRoot.getElementById('overlay')).toBeTruthy();
  });

  it('opens the overlay when the trigger is clicked', async () => {
    const el = await renderMenuOverlay(`
      <dile-menu-overlay>
        <button slot="trigger">Open</button>
        <div slot="content">Menu content</div>
      </dile-menu-overlay>
    `);

    el.shadowRoot.getElementById('trigger').click();
    await wait(100);

    expect(el.shadowRoot.getElementById('overlay').classList.contains('opened')).toBe(true);
  });

  it('repositions the overlay inside the page when its content grows after opening', async () => {
    const el = await renderMenuOverlay(`
      <div style="display: flex; justify-content: flex-end;">
        <dile-menu-overlay horizontalAlign="under_right" style="--dile-menu-overlay-width: max-content; --dile-menu-overlay-max-width: none;">
          <button slot="trigger">Open</button>
          <div slot="content" id="late-content"></div>
        </dile-menu-overlay>
      </div>
    `);

    el.open();
    // The content arrives after the overlay was positioned, like an asynchronous template.
    document.getElementById('late-content').style.width = '300px';
    await wait(100);

    const rect = el.shadowRoot.getElementById('overlay').getBoundingClientRect();
    expect(rect.width).toBeGreaterThanOrEqual(300);
    expect(rect.right).toBeLessThanOrEqual(document.documentElement.clientWidth);
    expect(rect.left).toBeGreaterThanOrEqual(0);
  });

  it('keeps the top of an overlay taller than the window visible', async () => {
    const el = await renderMenuOverlay(`
      <div style="padding-top: 200px;">
        <dile-menu-overlay>
          <button slot="trigger">Open</button>
          <div slot="content" style="height: ${document.documentElement.clientHeight * 2}px;">Menu content</div>
        </dile-menu-overlay>
      </div>
    `);
    el.open();

    // The style, not the box: the box moves during the opening transition.
    await expect.poll(() => el.shadowRoot.getElementById('overlay').style.top).toBe('10px');
  });

  describe('moveTop', () => {
    async function overlayTop(verticalAlign, moveTop) {
      const el = await renderMenuOverlay(`
        <div style="padding-top: 250px; padding-left: 200px;">
          <dile-menu-overlay verticalAlign="${verticalAlign}" horizontalAlign="center" moveTop="${moveTop}">
            <button slot="trigger">Open</button>
            <div slot="content" style="height: 40px;">Menu content</div>
          </dile-menu-overlay>
        </div>
      `);
      el.open();
      await wait(100);
      const top = el.shadowRoot.getElementById('overlay').getBoundingClientRect().top;
      document.body.innerHTML = '';
      return top;
    }

    for (const verticalAlign of ['bottom', 'top', 'center']) {
      it(`moves the overlay down with positive values when verticalAlign is ${verticalAlign}`, async () => {
        const base = await overlayTop(verticalAlign, 0);
        // Allow 1.5px for sub-pixel layout differences between renders.
        expect(Math.abs(await overlayTop(verticalAlign, 20) - (base + 20))).toBeLessThan(1.5);
        expect(Math.abs(await overlayTop(verticalAlign, -20) - (base - 20))).toBeLessThan(1.5);
      });
    }
  });

  describe('position', () => {
    // Without the transition, the rects are the final ones.
    async function openAt(wrapperStyle, attrs = '', content = 'height: 60px;') {
      document.body.innerHTML = `
        <div style="position: fixed; ${wrapperStyle}">
          <dile-menu-overlay ${attrs} style="--dile-menu-overlay-transition: none; --dile-menu-overlay-width: 150px;">
            <button slot="trigger" style="width: 60px; height: 24px; padding: 0;">Open</button>
            <div slot="content" style="${content}">Menu content</div>
          </dile-menu-overlay>
        </div>
      `;
      const el = document.querySelector('dile-menu-overlay');
      await el.updateComplete;
      el.open();
      await wait(100);
      return {
        el,
        panel: el.shadowRoot.getElementById('overlay').getBoundingClientRect(),
        trigger: el.querySelector('button').getBoundingClientRect(),
      };
    }

    it('is placed next to the trigger inside an ancestor with a transform', async () => {
      const { el, panel, trigger } = await openAt('top: 100px; left: 100px; transform: translateX(20px);', 'arrow');
      expect(panel.left).toBeCloseTo(trigger.left, 0);
      expect(panel.top).toBeGreaterThan(trigger.bottom);
      expect(panel.top).toBeLessThan(trigger.bottom + 30);
      const arrow = el.shadowRoot.getElementById('arrow');
      expect(arrow.dataset.placement).toBe('bottom');
      const arrowRect = arrow.getBoundingClientRect();
      expect(arrowRect.left + arrowRect.width / 2).toBeCloseTo(trigger.left + trigger.width / 2, 0);
    });

    it('flips horizontalAlign="right" to the left of the trigger without room', async () => {
      const { panel, trigger } = await openAt('top: 100px; right: 20px;', 'horizontalAlign="right" verticalAlign="center"');
      expect(panel.right).toBeLessThanOrEqual(trigger.left + 0.5);
    });

    it('flips horizontalAlign="left" to the right of the trigger without room', async () => {
      const { panel, trigger } = await openAt('top: 100px; left: 20px;', 'horizontalAlign="left" verticalAlign="center"');
      expect(panel.left).toBeGreaterThanOrEqual(trigger.right - 0.5);
    });

    it('scrolls inside the window when its content is taller', async () => {
      const { el, panel } = await openAt('top: 100px; left: 100px;', '', `height: ${document.documentElement.clientHeight * 2}px;`);
      const overlay = el.shadowRoot.getElementById('overlay');
      expect(panel.top).toBeCloseTo(10, 0);
      expect(panel.bottom).toBeLessThanOrEqual(document.documentElement.clientHeight - 10 + 0.5);
      expect(overlay.scrollHeight).toBeGreaterThan(overlay.clientHeight);
    });
  });

  describe('arrow', () => {
    // Triggers are placed with position: fixed, so their place in the viewport does not depend
    // on the size of the test runner window. Without the transition, the rects are the final
    // ones (the opening animation moves the panel and the arrow 10px).
    async function openWithArrow(triggerStyle, attrs = 'arrow', triggerWidth = 60) {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay ${attrs} style="position: fixed; --dile-menu-overlay-transition: none; --dile-menu-overlay-width: 150px; ${triggerStyle}">
          <button slot="trigger" style="width: ${triggerWidth}px; height: 24px; padding: 0;">Open</button>
          <div slot="content" style="height: 60px;">Menu content</div>
        </dile-menu-overlay>
      `);
      el.open();
      await wait(100);
      return el;
    }

    function rects(el) {
      const arrow = el.shadowRoot.getElementById('arrow');
      return {
        arrow,
        arrowRect: arrow?.getBoundingClientRect(),
        panel: el.shadowRoot.getElementById('overlay').getBoundingClientRect(),
        trigger: el.querySelector('button').getBoundingClientRect(),
      };
    }

    const centerX = (rect) => rect.left + rect.width / 2;
    const centerY = (rect) => rect.top + rect.height / 2;

    it('is off by default and does not change the position of the panel', async () => {
      const el = await openWithArrow('top: 200px; left: 200px;', 'verticalAlign="top"');
      const { arrow, panel, trigger } = rects(el);
      expect(el.arrow).toBe(false);
      expect(arrow).toBe(null);
      // Without the arrow, verticalAlign="top" keeps the panel touching the trigger.
      expect(Math.abs(panel.bottom - trigger.top)).toBeLessThan(1);
    });

    it('points up to the trigger centre when the panel is below it', async () => {
      const el = await openWithArrow('top: 50px; left: 200px;', 'arrow horizontalAlign="center"');
      const { arrow, arrowRect, panel, trigger } = rects(el);
      expect(arrow.dataset.placement).toBe('bottom');
      expect(arrow.getAttribute('aria-hidden')).toBe('true');
      expect(Math.abs(centerX(arrowRect) - centerX(trigger))).toBeLessThan(1);
      // Between the trigger and the panel, overlapping the panel edge by 1px.
      expect(arrowRect.top).toBeGreaterThanOrEqual(trigger.bottom);
      expect(Math.abs(arrowRect.bottom - (panel.top + 1))).toBeLessThan(1);
    });

    it('follows the panel when it flips above the trigger', async () => {
      const el = await openWithArrow('bottom: 10px; left: 200px;', 'arrow horizontalAlign="center"');
      const { arrow, arrowRect, panel, trigger } = rects(el);
      expect(panel.bottom).toBeLessThanOrEqual(trigger.top);
      expect(arrow.dataset.placement).toBe('top');
      expect(Math.abs(centerX(arrowRect) - centerX(trigger))).toBeLessThan(1);
      expect(Math.abs(arrowRect.top - (panel.bottom - 1))).toBeLessThan(1);
      expect(arrowRect.bottom).toBeLessThanOrEqual(trigger.top);
    });

    it('stays in front of the trigger when the panel is clamped to the viewport', async () => {
      const el = await openWithArrow('top: 50px; right: 30px;', 'arrow horizontalAlign="center"');
      const { arrowRect, panel, trigger } = rects(el);
      // The centered panel would overflow the right edge, so it was moved to the left.
      expect(centerX(panel)).toBeLessThan(centerX(trigger) - 1);
      expect(Math.abs(centerX(arrowRect) - centerX(trigger))).toBeLessThan(1);
    });

    it('stays inside the straight part of the panel edge', async () => {
      // The trigger centre is 8px from the panel edge, inside its rounded corner.
      const el = await openWithArrow('top: 50px; left: 10px;', 'arrow', 16);
      const { arrowRect, panel, trigger } = rects(el);
      expect(centerX(trigger) - panel.left).toBeLessThan(10);
      const radius = parseFloat(getComputedStyle(el.shadowRoot.getElementById('overlay')).borderTopLeftRadius);
      expect(arrowRect.left).toBeGreaterThanOrEqual(panel.left + radius - 0.5);
      expect(arrowRect.right).toBeLessThanOrEqual(panel.right);
    });

    it('leaves room for the arrow with verticalAlign="top"', async () => {
      const el = await openWithArrow('top: 200px; left: 200px;', 'arrow verticalAlign="top"');
      const { arrow, arrowRect, panel, trigger } = rects(el);
      expect(arrow.dataset.placement).toBe('top');
      expect(Math.abs(trigger.top - panel.bottom - 10)).toBeLessThan(1);
      expect(arrowRect.bottom).toBeLessThanOrEqual(trigger.top);
    });

    it('points left to the trigger when the panel is on its right', async () => {
      const el = await openWithArrow('top: 200px; left: 50px;', 'arrow horizontalAlign="right" verticalAlign="center"');
      const { arrow, arrowRect, panel, trigger } = rects(el);
      expect(arrow.dataset.placement).toBe('right');
      expect(Math.abs(panel.left - trigger.right - 10)).toBeLessThan(1);
      expect(Math.abs(centerY(arrowRect) - centerY(trigger))).toBeLessThan(1);
      expect(arrowRect.left).toBeGreaterThanOrEqual(trigger.right);
    });

    it('is hidden when the panel is not in front of the trigger', async () => {
      // Below and to the right of the trigger: the trigger centre is beyond the panel edge.
      const el = await openWithArrow('top: 50px; left: 50px;', 'arrow horizontalAlign="right"');
      const { arrow } = rects(el);
      expect(arrow.hasAttribute('data-placement')).toBe(false);
      expect(getComputedStyle(arrow).display).toBe('none');
    });

    it('fades with the panel and can be turned on while it is opened', async () => {
      const el = await openWithArrow('top: 50px; left: 200px;', 'horizontalAlign="center"');
      el.arrow = true;
      await el.updateComplete;
      const { arrow, arrowRect, trigger } = rects(el);
      expect(arrow.classList.contains('opened')).toBe(true);
      expect(Math.abs(centerX(arrowRect) - centerX(trigger))).toBeLessThan(1);

      el.close();
      await el.updateComplete;
      expect(arrow.classList.contains('opened')).toBe(false);
    });
  });

  describe('keyboard', () => {
    const markup = `
      <dile-menu-overlay>
        <button slot="trigger" id="open">Open</button>
        <div slot="content"><a href="#menu-no-target" id="option">Option</a></div>
      </dile-menu-overlay>
    `;

    function isOpened(el) {
      return el.shadowRoot.getElementById('overlay').classList.contains('opened');
    }

    it('opens with the keyboard from a focusable trigger and closes with Escape', async () => {
      const el = await renderMenuOverlay(markup);
      let closed = 0;
      el.addEventListener('dile-overlay-closed', () => { closed++; });

      document.getElementById('open').focus();
      await userEvent.keyboard('{Enter}');
      await wait(100);
      expect(isOpened(el)).toBe(true);

      await userEvent.keyboard('{Escape}');
      expect(isOpened(el)).toBe(false);
      expect(closed).toBe(1);
      expect(document.activeElement).toBe(document.getElementById('open'));
    });

    it('returns the focus to where it was when closing with Escape from the inside', async () => {
      const el = await renderMenuOverlay(markup);
      const trigger = document.getElementById('open');

      trigger.focus();
      await userEvent.keyboard('{Enter}');
      await wait(100);
      await userEvent.keyboard('{Tab}');
      expect(document.activeElement).toBe(document.getElementById('option'));

      await userEvent.keyboard('{Escape}');
      await el.updateComplete;
      expect(isOpened(el)).toBe(false);
      expect(document.activeElement).toBe(trigger);
    });

    it('closes with Escape when it was opened with the open() method and the focus is elsewhere', async () => {
      const el = await renderMenuOverlay(`${markup}<button id="other">Other</button>`);
      const other = document.getElementById('other');
      other.focus();

      el.open();
      await wait(100);
      await userEvent.keyboard('{Escape}');

      expect(isOpened(el)).toBe(false);
      expect(document.activeElement).toBe(other);
    });

    it('stays opened when its content consumes Escape with preventDefault()', async () => {
      const el = await renderMenuOverlay(markup);
      const option = document.getElementById('option');
      option.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') e.preventDefault();
      }, { once: true });

      el.open();
      await wait(100);
      option.focus();
      await userEvent.keyboard('{Escape}');
      expect(isOpened(el)).toBe(true);

      await userEvent.keyboard('{Escape}');
      expect(isOpened(el)).toBe(false);
    });

    it('lets the Escape key through when it is closed', async () => {
      await renderMenuOverlay(markup);
      let received = 0;
      const listener = (e) => { if (e.key === 'Escape') received++; };
      window.addEventListener('keydown', listener);

      await userEvent.keyboard('{Escape}');
      window.removeEventListener('keydown', listener);

      expect(received).toBe(1);
    });

    it('stops listening to the Escape key when removed from the document', async () => {
      const el = await renderMenuOverlay(markup);
      el.open();
      await wait(100);
      el.remove();

      await userEvent.keyboard('{Escape}');
      expect(isOpened(el)).toBe(true);
    });

    it('leaves the content out of the tab sequence while it is closing', async () => {
      const el = await renderMenuOverlay(`${markup}<button id="other">Other</button>`);
      const trigger = document.getElementById('open');

      trigger.focus();
      await userEvent.keyboard('{Enter}');
      await wait(100);
      await userEvent.keyboard('{Escape}');
      await el.updateComplete;
      await userEvent.keyboard('{Tab}');

      expect(document.activeElement).toBe(document.getElementById('other'));
    });

    it('dispatches dile-overlay-ready once the content can receive the focus', async () => {
      const el = await renderMenuOverlay(markup);
      let focused = null;
      el.addEventListener('dile-overlay-ready', () => {
        const option = document.getElementById('option');
        option.focus();
        focused = document.activeElement === option;
      });

      el.open();
      await wait(100);
      expect(focused).toBe(true);
    });

    it('keeps closeOnClickInside working with a real click', async () => {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay closeOnClickInside>
          <button slot="trigger" id="open">Open</button>
          <div slot="content"><span id="inside">Inside</span></div>
        </dile-menu-overlay>
      `);

      await userEvent.click(document.getElementById('open'));
      await wait(100);
      await userEvent.click(document.getElementById('inside'));
      expect(isOpened(el)).toBe(false);
    });

    it('stays opened on a real click inside without closeOnClickInside', async () => {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay>
          <button slot="trigger" id="open">Open</button>
          <div slot="content"><span id="inside">Inside</span></div>
        </dile-menu-overlay>
      `);

      await userEvent.click(document.getElementById('open'));
      await wait(100);
      await userEvent.click(document.getElementById('inside'));
      expect(isOpened(el)).toBe(true);
    });
  });

  describe('options', () => {
    function isOpened(el) {
      return el.shadowRoot.getElementById('overlay').classList.contains('opened');
    }

    it('reflects the opened property and keeps it in sync with open(), close() and toggle()', async () => {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay>
          <button slot="trigger">Open</button>
          <div slot="content">Content</div>
        </dile-menu-overlay>
      `);
      expect(el.opened).toBe(false);

      el.open();
      await el.updateComplete;
      expect(el.opened).toBe(true);
      expect(el.hasAttribute('opened')).toBe(true);

      await wait(100);
      el.toggle();
      await el.updateComplete;
      expect(el.opened).toBe(false);
      expect(el.hasAttribute('opened')).toBe(false);
    });

    it('opens and closes when the opened property is set', async () => {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay>
          <button slot="trigger">Open</button>
          <div slot="content">Content</div>
        </dile-menu-overlay>
      `);
      let opened = 0;
      let closed = 0;
      el.addEventListener('dile-overlay-opened', () => opened++);
      el.addEventListener('dile-overlay-closed', () => closed++);

      el.opened = true;
      await wait(100);
      expect(isOpened(el)).toBe(true);

      el.opened = false;
      await el.updateComplete;
      expect(isOpened(el)).toBe(false);
      expect([opened, closed]).toEqual([1, 1]);
    });

    it('is controlled by buttons outside the overlay that set opened', async () => {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay>
          <button slot="trigger">Open</button>
          <div slot="content">Content</div>
        </dile-menu-overlay>
        <button id="set-open">Set opened = true</button>
        <button id="set-closed">Set opened = false</button>
      `);
      document.getElementById('set-open').addEventListener('click', () => { el.opened = true; });
      document.getElementById('set-closed').addEventListener('click', () => { el.opened = false; });

      // The click that opens it also reaches the document, but it doesn't close the overlay.
      await userEvent.click(document.getElementById('set-open'));
      await wait(100);
      expect(isOpened(el)).toBe(true);
      expect(el.opened).toBe(true);

      await userEvent.click(document.getElementById('set-closed'));
      await el.updateComplete;
      expect(isOpened(el)).toBe(false);
      expect(el.opened).toBe(false);
    });

    it('treats a click on an outside control as a click outside unless the control stops it', async () => {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay>
          <button slot="trigger">Open</button>
          <div slot="content">Content</div>
        </dile-menu-overlay>
        <button id="plain">Set opened = true</button>
        <button id="stopped">Set opened = true, stopping the click</button>
      `);
      document.getElementById('plain').addEventListener('click', () => { el.opened = true; });
      document.getElementById('stopped').addEventListener('click', (e) => {
        e.stopPropagation();
        el.opened = true;
      });

      el.open();
      await wait(100);
      await userEvent.click(document.getElementById('stopped'));
      await wait(100);
      expect(el.opened).toBe(true);

      // Already opened: setting the property changes nothing, and the click closes it as any click outside.
      await userEvent.click(document.getElementById('plain'));
      await wait(100);
      expect(el.opened).toBe(false);
    });

    it('opens when the opened attribute is in the initial markup', async () => {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay opened>
          <button slot="trigger">Open</button>
          <div slot="content">Content</div>
        </dile-menu-overlay>
      `);
      await wait(100);
      expect(isOpened(el)).toBe(true);
    });

    // The outside element goes before the menu: after it, the panel covers it when the opening
    // transition ends, and a real click only reaches it if it comes early enough.
    it('updates opened when it closes with Escape or a click outside', async () => {
      const el = await renderMenuOverlay(`
        <p id="outside">Outside</p>
        <dile-menu-overlay>
          <button slot="trigger">Open</button>
          <div slot="content">Content</div>
        </dile-menu-overlay>
      `);
      el.open();
      await wait(100);
      await userEvent.keyboard('{Escape}');
      expect(el.opened).toBe(false);

      el.open();
      await wait(100);
      await userEvent.click(document.getElementById('outside'));
      expect(el.opened).toBe(false);
    });

    it('stays opened on a click outside with disableCloseOnClickOutside', async () => {
      const el = await renderMenuOverlay(`
        <p id="outside">Outside</p>
        <dile-menu-overlay disableCloseOnClickOutside>
          <button slot="trigger">Open</button>
          <div slot="content">Content</div>
        </dile-menu-overlay>
      `);
      el.open();
      await wait(100);
      await userEvent.click(document.getElementById('outside'));
      expect(isOpened(el)).toBe(true);

      await userEvent.keyboard('{Escape}');
      expect(isOpened(el)).toBe(false);
    });

    it('closes the other overlays when it opens', async () => {
      await renderMenuOverlay(`
        <dile-menu-overlay id="first"><button slot="trigger">1</button><div slot="content">1</div></dile-menu-overlay>
        <dile-menu-overlay id="second"><button slot="trigger">2</button><div slot="content">2</div></dile-menu-overlay>
      `);
      const first = document.getElementById('first');
      const second = document.getElementById('second');
      first.open();
      await wait(100);
      second.open();
      await wait(100);
      expect(isOpened(first)).toBe(false);
      expect(isOpened(second)).toBe(true);
    });

    it('keeps several overlays opened with allowMultiple', async () => {
      await renderMenuOverlay(`
        <dile-menu-overlay id="first" allowMultiple><button slot="trigger">1</button><div slot="content">1</div></dile-menu-overlay>
        <dile-menu-overlay id="second" allowMultiple><button slot="trigger">2</button><div slot="content">2</div></dile-menu-overlay>
        <dile-menu-overlay id="third"><button slot="trigger">3</button><div slot="content">3</div></dile-menu-overlay>
      `);
      const [first, second, third] = ['first', 'second', 'third'].map((id) => document.getElementById(id));
      first.open();
      await wait(100);
      second.open();
      await wait(100);
      third.open();
      await wait(100);
      expect([isOpened(first), isOpened(second), isOpened(third)]).toEqual([true, true, true]);

      first.open();
      await wait(100);
      expect(isOpened(third)).toBe(true);
    });

    it('does not close its parent overlay when it opens inside it', async () => {
      await renderMenuOverlay(`
        <dile-menu-overlay id="parent">
          <button slot="trigger">Parent</button>
          <div slot="content">
            <dile-menu-overlay id="child">
              <button slot="trigger" id="child-trigger">Child</button>
              <div slot="content">Child content</div>
            </dile-menu-overlay>
          </div>
        </dile-menu-overlay>
      `);
      const parent = document.getElementById('parent');
      const child = document.getElementById('child');
      parent.open();
      await wait(100);
      await userEvent.click(document.getElementById('child-trigger'));
      await wait(100);
      expect(isOpened(parent)).toBe(true);
      expect(isOpened(child)).toBe(true);

      await userEvent.keyboard('{Escape}');
      expect(isOpened(child)).toBe(false);
      expect(isOpened(parent)).toBe(true);
    });

    it('does not close its parent overlay when it opens inside the slot of another component', async () => {
      document.body.innerHTML = '<div id="host"><dile-menu-overlay id="child"><button slot="trigger">2</button><div slot="content">2</div></dile-menu-overlay></div>';
      const root = document.getElementById('host').attachShadow({ mode: 'open' });
      root.innerHTML = '<dile-menu-overlay><button slot="trigger">1</button><div slot="content"><slot></slot></div></dile-menu-overlay>';
      const parent = root.querySelector('dile-menu-overlay');
      const child = document.getElementById('child');
      await parent.updateComplete;
      await child.updateComplete;
      parent.open();
      await wait(100);
      child.open();
      await wait(100);
      expect([isOpened(parent), isOpened(child)]).toEqual([true, true]);
    });

    it('sets the ARIA of the trigger with triggerAria', async () => {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay triggerAria panelRole="dialog" panelLabel="Details">
          <button slot="trigger" id="open">Open</button>
          <div slot="content" id="details">Content</div>
        </dile-menu-overlay>
      `);
      const trigger = document.getElementById('open');
      const panel = el.shadowRoot.getElementById('overlay');
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
      expect(trigger.getAttribute('aria-controls')).toBe('details');
      expect(panel.getAttribute('role')).toBe('dialog');
      expect(panel.getAttribute('aria-label')).toBe('Details');

      el.open();
      await el.updateComplete;
      expect(trigger.getAttribute('aria-expanded')).toBe('true');

      el.triggerAria = false;
      await el.updateComplete;
      expect(trigger.hasAttribute('aria-expanded')).toBe(false);
    });

    it('does not touch the trigger nor the panel by default', async () => {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay>
          <button slot="trigger" id="open">Open</button>
          <div slot="content" id="details">Content</div>
        </dile-menu-overlay>
      `);
      el.open();
      await wait(100);
      const trigger = document.getElementById('open');
      const panel = el.shadowRoot.getElementById('overlay');
      expect(trigger.hasAttribute('aria-expanded')).toBe(false);
      expect(panel.hasAttribute('role')).toBe(false);
      expect(panel.hasAttribute('tabindex')).toBe(false);
    });

    it('moves the focus to the first focusable element with focusOnOpen="first"', async () => {
      await renderMenuOverlay(`
        <dile-menu-overlay focusOnOpen="first">
          <button slot="trigger" id="open">Open</button>
          <div slot="content"><p>Text</p><input id="name"><button>Save</button></div>
        </dile-menu-overlay>
      `);
      document.getElementById('open').focus();
      await userEvent.keyboard('{Enter}');
      await wait(100);
      expect(document.activeElement).toBe(document.getElementById('name'));
    });

    it('moves the focus to the panel with focusOnOpen="panel"', async () => {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay focusOnOpen="panel">
          <button slot="trigger" id="open">Open</button>
          <div slot="content"><p>Text</p></div>
        </dile-menu-overlay>
      `);
      el.open();
      await wait(100);
      expect(el.shadowRoot.activeElement).toBe(el.shadowRoot.getElementById('overlay'));
    });

    it('returns the focus to the trigger when it closes with the focus inside', async () => {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay focusOnOpen="first">
          <button slot="trigger" id="open">Open</button>
          <div slot="content"><button id="done">Done</button></div>
        </dile-menu-overlay>
      `);
      document.getElementById('done').addEventListener('click', () => el.close());
      const trigger = document.getElementById('open');
      trigger.focus();
      await userEvent.keyboard('{Enter}');
      await wait(100);
      expect(document.activeElement).toBe(document.getElementById('done'));

      await userEvent.keyboard('{Enter}');
      expect(el.opened).toBe(false);
      expect(document.activeElement).toBe(trigger);
    });

    it('leaves the focus where the user clicked when it closes with a click outside', async () => {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay focusOnOpen="first">
          <button slot="trigger" id="open">Open</button>
          <div slot="content"><button id="done">Done</button></div>
        </dile-menu-overlay>
        <button id="other">Other</button>
      `);
      el.open();
      await wait(100);
      await userEvent.click(document.getElementById('other'));
      expect(el.opened).toBe(false);
      expect(document.activeElement).toBe(document.getElementById('other'));
    });

    it('stays opened when the focus leaves with Tab by default', async () => {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay focusOnOpen="first">
          <button slot="trigger">Open</button>
          <div slot="content"><button>Inside</button></div>
        </dile-menu-overlay>
        <button id="other">Other</button>
      `);
      el.open();
      await wait(100);
      await userEvent.keyboard('{Tab}');
      expect(document.activeElement).toBe(document.getElementById('other'));
      expect(el.opened).toBe(true);
    });

    it('closes when the focus leaves with closeOnFocusOut, but not when it goes back to the trigger', async () => {
      const el = await renderMenuOverlay(`
        <dile-menu-overlay focusOnOpen="first" closeOnFocusOut>
          <button slot="trigger" id="open">Open</button>
          <div slot="content"><button>Inside</button></div>
        </dile-menu-overlay>
        <button id="other">Other</button>
      `);
      el.open();
      await wait(100);
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
      expect(document.activeElement).toBe(document.getElementById('open'));
      expect(el.opened).toBe(true);

      await userEvent.keyboard('{Tab}{Tab}');
      expect(document.activeElement).toBe(document.getElementById('other'));
      expect(el.opened).toBe(false);
    });
  });
});

describe('dile-menu-overlay event names', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  it('dispatches the dile-overlay-* events and the deprecated overlay-* names', async () => {
    document.body.innerHTML = '<dile-menu-overlay><button slot="trigger">Open</button><div slot="content">Menu</div></dile-menu-overlay>';
    const el = document.body.querySelector('dile-menu-overlay');
    await el.updateComplete;
    const events = [];
    ['dile-overlay-opened', 'overlay-opened', 'dile-overlay-ready', 'overlay-ready', 'dile-overlay-closed', 'overlay-closed']
      .forEach((name) => el.addEventListener(name, () => events.push(name)));

    const ready = new Promise((resolve) => el.addEventListener('dile-overlay-ready', resolve, { once: true }));
    el.open();
    await ready;
    el.close();

    expect(events).toEqual(['dile-overlay-opened', 'overlay-opened', 'dile-overlay-ready', 'overlay-ready', 'dile-overlay-closed', 'overlay-closed']);
  });
});
