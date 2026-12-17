import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { html, render } from 'lit';
import './tabs.js';
import '@dile/iconlib/lucide-icons/clock.js';

describe('dile-tabs', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderTabs(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-tabs');
    await el.updateComplete;
    return el;
  }

  it('renders slotted dile-tab items', async () => {
    const el = await renderTabs(`
      <dile-tabs selected="0">
        <dile-tab>One</dile-tab>
        <dile-tab>Two</dile-tab>
      </dile-tabs>
    `);

    const tabs = el.querySelectorAll('dile-tab');
    expect(tabs.length).toBe(2);
    await tabs[0].updateComplete;
    expect(tabs[0].selected).toBe(true);
  });

  it('selects a tab when clicked', async () => {
    const el = await renderTabs(`
      <dile-tabs>
        <dile-tab>One</dile-tab>
        <dile-tab>Two</dile-tab>
      </dile-tabs>
    `);

    const tabs = el.querySelectorAll('dile-tab');
    await tabs[1].updateComplete;
    tabs[1].shadowRoot.querySelector('button').click();
    await el.updateComplete;

    expect(el.selected).toBe(1);
  });

  it('renders a native link when the tab has an href', async () => {
    const el = await renderTabs(`
      <dile-tabs>
        <dile-tab href="/one">One</dile-tab>
        <dile-tab href="https://example.com" target="_blank">Two</dile-tab>
        <dile-tab>Three</dile-tab>
      </dile-tabs>
    `);

    const tabs = el.querySelectorAll('dile-tab');
    await Promise.all([...tabs].map((tab) => tab.updateComplete));

    const link1 = tabs[0].shadowRoot.querySelector('a');
    expect(link1.getAttribute('href')).toBe('/one');
    expect(link1.hasAttribute('target')).toBe(false);
    expect(link1.getAttribute('role')).toBe('tab');

    const link2 = tabs[1].shadowRoot.querySelector('a');
    expect(link2.getAttribute('target')).toBe('_blank');

    expect(tabs[2].shadowRoot.querySelector('a')).toBeNull();
  });

  it('keeps selection working for tabs with href', async () => {
    const el = await renderTabs(`
      <dile-tabs attrForSelected="name" selected="two">
        <dile-tab name="one" href="#one">One</dile-tab>
        <dile-tab name="two" href="#two">Two</dile-tab>
      </dile-tabs>
    `);

    const tabs = el.querySelectorAll('dile-tab');
    await tabs[1].updateComplete;
    expect(tabs[1].selected).toBe(true);

    tabs[0].shadowRoot.querySelector('a').click();
    await el.updateComplete;
    expect(el.selected).toBe('one');
  });

  for (const modifier of ['metaKey', 'ctrlKey', 'shiftKey', 'altKey']) {
    it(`does not select a tab with href when clicked with ${modifier}, but selects one without it`, async () => {
      const el = await renderTabs(`
        <dile-tabs attrForSelected="name" selected="one">
          <dile-tab name="one" href="#one">One</dile-tab>
          <dile-tab name="two" href="#two">Two</dile-tab>
          <dile-tab name="three">Three</dile-tab>
        </dile-tabs>
      `);
      const tabs = el.querySelectorAll('dile-tab');
      await Promise.all([...tabs].map((tab) => tab.updateComplete));
      const changes = [];
      el.addEventListener('dile-selected-changed', (e) => changes.push(e.detail.selected));
      let prevented;
      // Keeps the test browser from opening the link, after checking that the tab lets it do so
      el.addEventListener('click', (e) => {
        prevented = e.defaultPrevented;
        e.preventDefault();
      });
      const click = (tab) => tab.shadowRoot.querySelector('.tab').dispatchEvent(
        new MouseEvent('click', { bubbles: true, composed: true, cancelable: true, [modifier]: true })
      );

      click(tabs[1]);
      await el.updateComplete;
      expect(prevented).toBe(false);
      expect(changes).toEqual([]);
      expect(tabs[0].selected).toBe(true);
      expect(tabs[1].selected).toBe(false);

      click(tabs[2]);
      await el.updateComplete;
      expect(changes).toEqual(['three']);
    });
  }

  describe('keyboard and ARIA', () => {
    const threeTabs = `
      <dile-tab>One</dile-tab>
      <dile-tab>Two</dile-tab>
      <dile-tab>Three</dile-tab>
    `;

    async function renderSurrounded(html) {
      window.location.hash = '';
      document.body.innerHTML = `<button id="before">Before</button>${html}<button id="after">After</button>`;
      const el = document.body.querySelector('dile-tabs');
      await el.updateComplete;
      const tabs = el.querySelectorAll('dile-tab');
      await Promise.all([...tabs].map((tab) => tab.updateComplete));
      return { el, tabs };
    }

    const roleControl = (tab) => tab.shadowRoot.querySelector('[role="tab"]');

    it('applies the tablist and tab roles, and aria-selected', async () => {
      const { el, tabs } = await renderSurrounded(`<dile-tabs selected="1">${threeTabs}</dile-tabs>`);

      expect(el.getAttribute('role')).toBe('tablist');
      expect(roleControl(tabs[0]).getAttribute('aria-selected')).toBe('false');
      expect(roleControl(tabs[1]).getAttribute('aria-selected')).toBe('true');

      el.selected = 2;
      await el.updateComplete;
      await tabs[2].updateComplete;
      await tabs[1].updateComplete;
      expect(roleControl(tabs[1]).getAttribute('aria-selected')).toBe('false');
      expect(roleControl(tabs[2]).getAttribute('aria-selected')).toBe('true');
    });

    it('respects a role set by the page', async () => {
      const { el } = await renderSurrounded(`<dile-tabs role="navigation">${threeTabs}</dile-tabs>`);
      expect(el.getAttribute('role')).toBe('navigation');
    });

    it('is only one stop in the tab sequence, on the selected tab', async () => {
      const { tabs } = await renderSurrounded(`<dile-tabs selected="1">${threeTabs}</dile-tabs>`);

      document.getElementById('before').focus();
      await userEvent.keyboard('{Tab}');
      expect(document.activeElement).toBe(tabs[1]);
      await userEvent.keyboard('{Tab}');
      expect(document.activeElement).toBe(document.getElementById('after'));
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
      expect(document.activeElement).toBe(tabs[1]);
    });

    it('enters on the first tab when nothing is selected', async () => {
      const { tabs } = await renderSurrounded(`<dile-tabs>${threeTabs}</dile-tabs>`);
      document.getElementById('before').focus();
      await userEvent.keyboard('{Tab}');
      expect(document.activeElement).toBe(tabs[0]);
    });

    it('moves with the arrows, wrapping, and with Home and End, without changing the selection', async () => {
      const { el, tabs } = await renderSurrounded(`<dile-tabs selected="0">${threeTabs}</dile-tabs>`);
      let changes = 0;
      el.addEventListener('dile-selected-changed', () => { changes++; });
      tabs[0].focus();

      await userEvent.keyboard('{ArrowRight}');
      expect(document.activeElement).toBe(tabs[1]);
      await userEvent.keyboard('{ArrowLeft}');
      expect(document.activeElement).toBe(tabs[0]);
      await userEvent.keyboard('{ArrowLeft}');
      expect(document.activeElement).toBe(tabs[2]);
      await userEvent.keyboard('{ArrowRight}');
      expect(document.activeElement).toBe(tabs[0]);
      await userEvent.keyboard('{End}');
      expect(document.activeElement).toBe(tabs[2]);
      await userEvent.keyboard('{Home}');
      expect(document.activeElement).toBe(tabs[0]);

      expect(el.selected).toBe('0');
      expect(changes).toBe(0);
    });

    it('inverts the left and right arrows in right to left pages', async () => {
      const { tabs } = await renderSurrounded(`<dile-tabs dir="rtl" selected="0">${threeTabs}</dile-tabs>`);
      tabs[0].focus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(document.activeElement).toBe(tabs[1]);
      await userEvent.keyboard('{ArrowRight}');
      expect(document.activeElement).toBe(tabs[0]);
    });

    it('does not capture the arrows with modifier keys', async () => {
      const { tabs } = await renderSurrounded(`<dile-tabs selected="0">${threeTabs}</dile-tabs>`);
      tabs[0].focus();
      const event = new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true, bubbles: true, composed: true, cancelable: true });
      roleControl(tabs[0]).dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(tabs[0]);
    });

    for (const [keyName, key] of [['Enter', '{Enter}'], ['Space', '[Space]']]) {
      it(`selects the focused tab with ${keyName}`, async () => {
        const { el, tabs } = await renderSurrounded(`<dile-tabs selected="0">${threeTabs}</dile-tabs>`);
        const changes = [];
        el.addEventListener('dile-selected-changed', (e) => changes.push(e.detail.selected));

        tabs[0].focus();
        await userEvent.keyboard('{ArrowRight}');
        await userEvent.keyboard(key);
        await el.updateComplete;

        expect(changes).toEqual([1]);
        expect(el.selected).toBe(1);
        expect(tabs[1].selected).toBe(true);
        expect(document.activeElement).toBe(tabs[1]);
      });

      it(`selects and follows a link tab with ${keyName}`, async () => {
        const { el, tabs } = await renderSurrounded(`
          <dile-tabs attrForSelected="name" selected="one">
            <dile-tab name="one" href="#tabs-no-target-one">One</dile-tab>
            <dile-tab name="two" href="#tabs-no-target-two">Two</dile-tab>
          </dile-tabs>
        `);
        tabs[0].focus();
        await userEvent.keyboard('{ArrowRight}');
        expect(document.activeElement).toBe(tabs[1]);
        expect(window.location.hash).toBe('');

        await userEvent.keyboard(key);
        await el.updateComplete;

        expect(el.selected).toBe('two');
        expect(window.location.hash).toBe('#tabs-no-target-two');
        window.location.hash = '';
      });
    }

    it('returns to the selected tab after leaving a tab that is not selected', async () => {
      const { tabs } = await renderSurrounded(`<dile-tabs selected="0">${threeTabs}</dile-tabs>`);
      tabs[0].focus();
      await userEvent.keyboard('{ArrowRight}');
      await userEvent.keyboard('{Tab}');
      expect(document.activeElement).toBe(document.getElementById('after'));
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
      expect(document.activeElement).toBe(tabs[0]);
    });

    it('works with attrForSelected, hashSelection and selectorId', async () => {
      const { el, tabs } = await renderSurrounded(`
        <dile-tabs attrForSelected="name" selected="kb-one" hashSelection selectorId="tabs-keyboard">
          <dile-tab name="kb-one">One</dile-tab>
          <dile-tab name="kb-two">Two</dile-tab>
        </dile-tabs>
      `);
      const details = [];
      el.addEventListener('dile-selected-changed', (e) => details.push(e.detail));

      tabs[0].focus();
      await userEvent.keyboard('{End}');
      await userEvent.keyboard('{Enter}');
      await el.updateComplete;

      expect(el.selected).toBe('kb-two');
      expect(window.location.hash).toBe('#kb-two');
      expect(details.at(-1).selected).toBe('kb-two');
      expect(details.at(-1).selectorId).toBe('tabs-keyboard');
      expect(document.activeElement).toBe(tabs[1]);
      window.location.hash = '';
    });

    it('selects with a real mouse click, without showing a focus ring', async () => {
      const { el, tabs } = await renderSurrounded(`<dile-tabs selected="0">${threeTabs}</dile-tabs>`);
      await userEvent.click(tabs[1]);
      await el.updateComplete;
      expect(el.selected).toBe(1);
      expect(roleControl(tabs[1]).matches(':focus-visible')).toBe(false);
    });

    it('shows a focus ring configurable with CSS custom properties', async () => {
      const { tabs } = await renderSurrounded(`
        <dile-tabs selected="0" style="--dile-tab-focus-ring-width: 4px; --dile-tab-focus-ring-color: rgb(255, 0, 0);">${threeTabs}</dile-tabs>
      `);
      document.getElementById('before').focus();
      await userEvent.keyboard('{Tab}');
      const control = roleControl(tabs[0]);
      expect(control.matches(':focus-visible')).toBe(true);
      const styles = getComputedStyle(control);
      expect(styles.outlineWidth).toBe('4px');
      expect(styles.outlineColor).toBe('rgb(255, 0, 0)');
    });
  });

  describe('icon', () => {
    async function renderTab(markup) {
      document.body.innerHTML = markup;
      const tab = document.querySelector('dile-tab');
      await tab.updateComplete;
      return tab;
    }

    it('renders no icon by default', async () => {
      const tab = await renderTab('<dile-tab>One</dile-tab>');
      expect(tab.shadowRoot.querySelector('dile-icon')).toBe(null);
    });

    it('renders a decorative dile-iconlib icon before the label, in buttons and links', async () => {
      for (const href of ['', 'href="#one"']) {
        const tab = await renderTab(`<dile-tab icon="lucide.clock" ${href}>One</dile-tab>`);
        const icon = tab.shadowRoot.querySelector('[role="tab"] dile-icon');
        await icon.updateComplete;
        expect(icon.getAttribute('aria-hidden')).toBe('true');
        expect(icon.shadowRoot.querySelector('dile-iconlib').getAttribute('icon')).toBe('lucide.clock');
        const slot = tab.shadowRoot.querySelector('slot');
        expect(icon.getBoundingClientRect().right).toBeLessThan(slot.parentElement.getBoundingClientRect().left);
      }
    });

    it('accepts a Lit template', async () => {
      render(html`<dile-tab .icon=${html`<svg id="custom"></svg>`}>One</dile-tab>`, document.body);
      const tab = document.querySelector('dile-tab');
      await tab.updateComplete;
      const icon = tab.shadowRoot.querySelector('dile-icon');
      await icon.updateComplete;
      expect(icon.shadowRoot.querySelector('#custom')).not.toBe(null);
    });

    it('adds and removes the icon keeping the label', async () => {
      const tab = await renderTab('<dile-tab>One</dile-tab>');
      tab.icon = 'lucide.clock';
      await tab.updateComplete;
      expect(tab.shadowRoot.querySelector('dile-icon')).not.toBe(null);
      expect(tab.shadowRoot.querySelector('slot').assignedNodes()[0].textContent).toBe('One');
      tab.icon = '';
      await tab.updateComplete;
      expect(tab.shadowRoot.querySelector('dile-icon')).toBe(null);
    });

    it('uses the text colors of each state unless the icon has its own', async () => {
      const el = await renderTabs(`
        <dile-tabs selected="0" style="--dile-tab-text-color: red; --dile-tab-selected-text-color: green;">
          <dile-tab icon="lucide.clock">One</dile-tab>
          <dile-tab icon="lucide.clock">Two</dile-tab>
        </dile-tabs>
      `);
      const tabs = [...el.querySelectorAll('dile-tab')];
      await Promise.all(tabs.map((tab) => tab.updateComplete));
      const colors = () => tabs.map((tab) => getComputedStyle(tab.shadowRoot.querySelector('dile-icon')).getPropertyValue('--dile-icon-color'));
      expect(colors()).toEqual(['green', 'red']);
      el.style.setProperty('--dile-tab-icon-color', 'blue');
      el.style.setProperty('--dile-tab-selected-icon-color', 'orange');
      expect(colors()).toEqual(['orange', 'blue']);
    });
  });

  describe('icon-only', () => {
    it('hides the label keeping the accessible name, with a tooltip', async () => {
      await renderTabs('<dile-tabs><dile-tab icon="lucide.clock" icon-only>Clock label</dile-tab></dile-tabs>');
      const tab = document.querySelector('dile-tab');
      await tab.updateComplete;
      expect(tab.shadowRoot.querySelector('.text').getBoundingClientRect().width).toBe(1);
      await expect.element(page.getByRole('tab', { name: 'Clock label' })).toBeInTheDocument();
      const control = tab.shadowRoot.querySelector('[role="tab"]');
      control.dispatchEvent(new PointerEvent('pointerenter'));
      expect(control.title).toBe('Clock label');
      tab.iconOnly = false;
      control.dispatchEvent(new PointerEvent('pointerenter'));
      expect(control.hasAttribute('title')).toBe(false);
    });

    it('keeps the label of a tab without icon', async () => {
      await renderTabs('<dile-tabs><dile-tab icon-only>Clock label</dile-tab></dile-tabs>');
      expect(document.querySelector('dile-tab').getBoundingClientRect().width).toBeGreaterThan(60);
    });
  });

  describe('collapse-labels', () => {
    const iconTabs = `
      <dile-tab icon="lucide.clock">First long label</dile-tab>
      <dile-tab icon="lucide.clock">Second long label</dile-tab>
      <dile-tab icon="lucide.clock">Third long label</dile-tab>
    `;
    const frames = async () => {
      for (let i = 0; i < 4; i++) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
    };
    const collapsed = () => [...document.querySelectorAll('dile-tab')].map((tab) => tab.iconOnly);
    const all = (value) => [value, value, value];
    let resizeErrors;
    const onError = (e) => resizeErrors.push(e.message);

    beforeEach(() => {
      resizeErrors = [];
      window.addEventListener('error', onError);
    });
    afterEach(() => {
      window.removeEventListener('error', onError);
      expect(resizeErrors).toEqual([]);
    });

    async function renderBox(markup, width = 1000) {
      document.body.innerHTML = `<div id="box" style="width: ${width}px">${markup}</div>`;
      await frames();
      return document.getElementById('box');
    }

    it('is opt-in: by default the labels are always shown', async () => {
      await renderBox(`<dile-tabs>${iconTabs}</dile-tabs>`, 100);
      expect(collapsed()).toEqual(all(false));
    });

    const layouts = {
      'a block': (tabs) => tabs,
      'a box that shrinks to its content': (tabs) => `<div style="display: inline-block; padding: 4px">${tabs}</div>`,
      'a flex row': (tabs) => `<div style="display: flex"><span>Title</span><div style="padding: 4px">${tabs}</div></div>`,
      'a flex row, as an item': (tabs) => `<div style="display: flex"><span>Title</span>${tabs}</div>`,
    };
    Object.entries(layouts).forEach(([name, layout]) => {
      it(`collapses and expands with the available space in ${name}`, async () => {
        const box = await renderBox(layout(`<dile-tabs collapse-labels>${iconTabs}</dile-tabs>`));
        const height = document.querySelector('dile-tab').offsetHeight;
        expect(collapsed()).toEqual(all(false));

        box.style.width = '250px';
        await frames();
        expect(collapsed()).toEqual(all(true));
        expect(document.querySelector('dile-tab').offsetHeight).toBe(height);

        box.style.width = '1000px';
        await frames();
        expect(collapsed()).toEqual(all(false));
      });
    });

    it('collapses exactly when the labels stop fitting', async () => {
      const box = await renderBox(`<dile-tabs collapse-labels>${iconTabs}</dile-tabs>`);
      const tabs = [...document.querySelectorAll('dile-tab')];
      const needed = Math.ceil(tabs[2].getBoundingClientRect().right - tabs[0].getBoundingClientRect().left) + 6;
      box.style.width = `${needed}px`;
      await frames();
      expect(collapsed()).toEqual(all(false));
      box.style.width = `${needed - 2}px`;
      await frames();
      expect(collapsed()).toEqual(all(true));
    });

    it('starts collapsed when there is no room', async () => {
      await renderBox(`<dile-tabs collapse-labels>${iconTabs}</dile-tabs>`, 250);
      expect(collapsed()).toEqual(all(true));
    });

    it('measures again when a label changes or a tab is removed', async () => {
      await renderBox(`<dile-tabs collapse-labels>${iconTabs}</dile-tabs>`, 330);
      expect(collapsed()).toEqual(all(true));
      const tabs = [...document.querySelectorAll('dile-tab')];
      tabs.forEach((tab) => { tab.firstChild.data = 'A'; });
      await frames();
      expect(collapsed()).toEqual(all(false));

      tabs[0].firstChild.data = 'A label that is far too long for the box';
      await frames();
      expect(collapsed()).toEqual(all(true));
      tabs[0].remove();
      await frames();
      expect(collapsed()).toEqual([false, false]);
      expect(tabs[0].iconOnly).toBe(false);
    });

    it('measures when the tabs are shown after being hidden', async () => {
      const box = await renderBox(`<dile-tabs collapse-labels>${iconTabs}</dile-tabs>`, 250);
      box.style.display = 'none';
      await frames();
      box.style.width = '1000px';
      box.style.display = '';
      await frames();
      expect(collapsed()).toEqual(all(false));
    });

    it('can be turned on and off, and works after moving the element', async () => {
      const box = await renderBox(`<dile-tabs>${iconTabs}</dile-tabs>`, 250);
      const el = document.querySelector('dile-tabs');
      el.collapseLabels = true;
      await frames();
      expect(collapsed()).toEqual(all(true));
      el.collapseLabels = false;
      await frames();
      expect(collapsed()).toEqual(all(false));

      el.collapseLabels = true;
      await frames();
      const wideBox = document.createElement('div');
      wideBox.style.width = '1000px';
      document.body.append(wideBox);
      wideBox.append(el);
      await frames();
      expect(collapsed()).toEqual(all(false));
      box.append(el);
      await frames();
      expect(collapsed()).toEqual(all(true));
    });

    it('follows its container after being updated while it was disconnected', async () => {
      const box = await renderBox(`<div id="inner" style="display: inline-block"><dile-tabs collapse-labels>${iconTabs}</dile-tabs></div>`, 250);
      const el = document.querySelector('dile-tabs');
      const inner = document.getElementById('inner');
      el.remove();
      el.selected = 1;
      await el.updateComplete;
      inner.append(el);
      await frames();
      expect(collapsed()).toEqual(all(true));
      box.style.width = '1000px';
      await frames();
      expect(collapsed()).toEqual(all(false));
    });

    it('keeps the focus and the selection when it collapses', async () => {
      const box = await renderBox(`<dile-tabs collapse-labels selected="1">${iconTabs}</dile-tabs>`);
      const tab = document.querySelectorAll('dile-tab')[1];
      tab.focus();
      box.style.width = '250px';
      await frames();
      expect(tab.matches(':focus-within')).toBe(true);
      expect(tab.selected).toBe(true);
    });
  });

  it('can be styled as pills', async () => {
    const el = await renderTabs(`
      <dile-tabs selected="0" style="
        --dile-tab-border-radius: 8px; --dile-tab-bottom-border-radius: 8px; --dile-tab-selected-line-height: 0;
        --dile-tab-margin: 0; --dile-tab-font-weight: 500; --dile-tab-selected-font-weight: 700;
        --dile-tab-selected-box-shadow: 0 1px 2px red;">
        <dile-tab>One</dile-tab>
        <dile-tab>Two</dile-tab>
      </dile-tabs>
    `);
    const tabs = [...el.querySelectorAll('dile-tab')];
    await Promise.all(tabs.map((tab) => tab.updateComplete));
    tabs.forEach((tab) => tab.shadowRoot.querySelector('.tab').getAnimations().forEach((animation) => animation.finish()));
    const [selected, other] = tabs.map((tab) => getComputedStyle(tab.shadowRoot.querySelector('[role="tab"]')));
    expect(selected.borderRadius).toBe('8px');
    expect(other.borderRadius).toBe('8px');
    expect([selected.fontWeight, other.fontWeight]).toEqual(['700', '500']);
    expect(selected.boxShadow).not.toBe('none');
    expect(other.boxShadow).toBe('none');
    expect(getComputedStyle(tabs[0]).margin).toBe('0px');
  });

  describe('aria-controls', () => {
    it('links the inner tab with the panel set by the controls attribute', async () => {
      document.body.innerHTML = `
        <div id="panel">Panel</div>
        <dile-tab controls="panel">One</dile-tab>
      `;
      const tab = document.querySelector('dile-tab');
      await tab.updateComplete;

      const inner = tab.shadowRoot.querySelector('[role="tab"]');
      expect(inner.ariaControlsElements).toEqual([document.getElementById('panel')]);
    });

    it('links the inner tab with the controlsElement property', async () => {
      document.body.innerHTML = `
        <section>Panel</section>
        <dile-tab>One</dile-tab>
      `;
      const tab = document.querySelector('dile-tab');
      const panel = document.querySelector('section');
      tab.controlsElement = panel;
      await tab.updateComplete;

      const inner = tab.shadowRoot.querySelector('[role="tab"]');
      expect(inner.ariaControlsElements).toEqual([panel]);

      tab.controlsElement = undefined;
      await tab.updateComplete;
      expect(inner.ariaControlsElements).toBe(null);
    });
  });
});
