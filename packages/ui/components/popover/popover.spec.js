import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './popover.js';
import { DileMenuOverlay } from '../menu-overlay/src/DileMenuOverlay.js';

describe('dile-popover', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderPopover(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-popover');
    await el.updateComplete;
    return el;
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  it('is a preset of dile-menu-overlay without the native popover attribute', async () => {
    const el = await renderPopover(`
      <dile-popover>
        <button slot="trigger">Open</button>
        <div slot="content">Content</div>
      </dile-popover>
    `);
    expect(el).toBeInstanceOf(DileMenuOverlay);
    expect(el.hasAttribute('popover')).toBe(false);
    expect(el.shadowRoot.querySelector('[popover]')).toBe(null);
  });

  it('sets aria-expanded on the trigger by default and keeps it in sync', async () => {
    const el = await renderPopover(`
      <dile-popover>
        <button slot="trigger" id="open">Open</button>
        <div slot="content" id="info">Content</div>
      </dile-popover>
    `);
    const trigger = document.getElementById('open');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBe('info');
    expect(trigger.hasAttribute('aria-haspopup')).toBe(false);

    await userEvent.click(trigger);
    await wait(100);
    expect(el.opened).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('does not move the focus nor set a role for informative content', async () => {
    const el = await renderPopover(`
      <dile-popover>
        <button slot="trigger" id="open">Open</button>
        <div slot="content"><a href="#more">More</a></div>
      </dile-popover>
    `);
    const trigger = document.getElementById('open');
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await wait(100);
    expect(el.shadowRoot.getElementById('overlay').hasAttribute('role')).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('uses role="dialog" and moves the focus into the content when it is interactive', async () => {
    const el = await renderPopover(`
      <dile-popover interactive panelLabel="Edit name">
        <button slot="trigger" id="open">Edit</button>
        <form slot="content"><input id="name"><button type="button" id="save">Save</button></form>
      </dile-popover>
    `);
    const trigger = document.getElementById('open');
    const panel = el.shadowRoot.getElementById('overlay');
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.getAttribute('aria-label')).toBe('Edit name');
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');

    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await wait(100);
    expect(document.activeElement).toBe(document.getElementById('name'));

    await userEvent.keyboard('{Escape}');
    expect(el.opened).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('keeps explicit panelRole and focusOnOpen values over the interactive defaults', async () => {
    const el = await renderPopover(`
      <dile-popover interactive panelRole="menu" focusOnOpen="panel">
        <button slot="trigger">Open</button>
        <div slot="content">Content</div>
      </dile-popover>
    `);
    expect(el.panelRole).toBe('menu');
    expect(el.focusOnOpen).toBe('panel');

    el.interactive = false;
    await el.updateComplete;
    expect(el.panelRole).toBe('menu');
  });

  it('undoes the interactive defaults when the flag is removed', async () => {
    const el = await renderPopover(`
      <dile-popover interactive>
        <button slot="trigger">Open</button>
        <div slot="content">Content</div>
      </dile-popover>
    `);
    el.interactive = false;
    await el.updateComplete;
    expect(el.panelRole).toBe('');
    expect(el.focusOnOpen).toBe('none');
  });

  it('uses a wider panel with padding by default', async () => {
    const el = await renderPopover(`
      <dile-popover>
        <button slot="trigger">Open</button>
        <div slot="content">Content</div>
      </dile-popover>
    `);
    el.open();
    await wait(100);
    const style = getComputedStyle(el.shadowRoot.getElementById('overlay'));
    expect(style.width).toBe('340px');
    expect(style.paddingTop).toBe('16px');
  });

  it('takes the --dile-popover-* custom properties first and the overlay ones as fallback', async () => {
    const el = await renderPopover(`
      <div style="--dile-menu-overlay-padding: 4px;">
        <dile-popover style="--dile-popover-width: 200px;">
          <button slot="trigger">Open</button>
          <div slot="content">Content</div>
        </dile-popover>
      </div>
    `);
    el.open();
    await wait(100);
    const style = getComputedStyle(el.shadowRoot.getElementById('overlay'));
    expect(style.width).toBe('200px');
    expect(style.paddingTop).toBe('4px');
  });

  it('dispatches the overlay events', async () => {
    const el = await renderPopover(`
      <dile-popover>
        <button slot="trigger">Open</button>
        <div slot="content">Content</div>
      </dile-popover>
    `);
    const events = [];
    ['dile-overlay-opened', 'dile-overlay-ready', 'dile-overlay-closed'].forEach((name) => {
      el.addEventListener(name, () => events.push(`${name}:${el.opened}`));
    });
    el.open();
    await wait(100);
    el.close();
    expect(events).toEqual(['dile-overlay-opened:true', 'dile-overlay-ready:true', 'dile-overlay-closed:false']);
  });

  it('shows the arrow by default, and it can be turned off', async () => {
    const el = await renderPopover(`
      <dile-popover style="position: fixed; top: 50px; left: 200px;" horizontalAlign="center">
        <button slot="trigger">Open</button>
        <div slot="content">Content</div>
      </dile-popover>
    `);
    expect(el.arrow).toBe(true);
    el.open();
    await wait(100);
    const arrow = el.shadowRoot.getElementById('arrow');
    const arrowRect = arrow.getBoundingClientRect();
    const trigger = el.querySelector('button').getBoundingClientRect();
    expect(arrow.dataset.placement).toBe('bottom');
    expect(Math.abs(arrowRect.left + arrowRect.width / 2 - (trigger.left + trigger.width / 2))).toBeLessThan(1);
    // Takes the popover background color.
    el.style.setProperty('--dile-popover-background-color', 'rgb(1, 2, 3)');
    expect(getComputedStyle(arrow.firstElementChild).backgroundColor).toBe('rgb(1, 2, 3)');

    el.arrow = false;
    await el.updateComplete;
    expect(el.shadowRoot.getElementById('arrow')).toBe(null);
  });
});
