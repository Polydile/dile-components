import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import { LitElement, html } from 'lit';
import './tooltip.js';
import '../button/button.js';

describe('dile-tooltip', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderTooltip(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-tooltip');
    await el.updateComplete;
    return el;
  }

  it('renders the tooltip text hidden by default', async () => {
    const el = await renderTooltip('<dile-tooltip tooltip="Hello there">Trigger</dile-tooltip>');
    const tooltipText = el.shadowRoot.querySelector('.tooltiptext');

    expect(tooltipText).toBeTruthy();
    expect(tooltipText.textContent.trim()).toBe('Hello there');
    expect(tooltipText.classList.contains('show')).toBe(false);
  });

  it('shows the tooltip on mouseover', async () => {
    const el = await renderTooltip('<dile-tooltip tooltip="Hello there">Trigger</dile-tooltip>');
    el.doMouseover();
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('.tooltiptext').classList.contains('show')).toBe(true);
  });
});

describe('dile-tooltip position', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function showAt(wrapperStyle, attrs = '') {
    document.body.innerHTML = `
      <div style="position: fixed; ${wrapperStyle}">
        <dile-tooltip tooltip="A tooltip with some text" ${attrs}><span style="display: inline-block; width: 40px; height: 20px;">T</span></dile-tooltip>
      </div>
    `;
    const el = document.querySelector('dile-tooltip');
    await el.updateComplete;
    el.doMouseover();
    await el.updateComplete;
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await el.updateComplete;
    const tooltip = el.shadowRoot.querySelector('.tooltiptext');
    return {
      el,
      tooltip,
      rect: tooltip.getBoundingClientRect(),
      trigger: el.shadowRoot.querySelector('.tooltip').getBoundingClientRect(),
    };
  }

  it('is placed on the side of position, centered on the trigger', async () => {
    const { rect, trigger } = await showAt('top: 200px; left: 300px;', 'position="top"');
    expect(rect.bottom).toBeLessThanOrEqual(trigger.top);
    expect(rect.left + rect.width / 2).toBeCloseTo(trigger.left + trigger.width / 2, 0);
  });

  it('goes to the other side of the trigger without room, and so does the arrow', async () => {
    const { tooltip, rect, trigger } = await showAt('top: 12px; left: 300px;', 'position="top" arrow');
    expect(rect.top).toBeGreaterThanOrEqual(trigger.bottom);
    expect(tooltip.classList.contains('arrow-bottom')).toBe(true);
  });

  it('goes to the other side horizontally too', async () => {
    const { rect, trigger } = await showAt('top: 200px; right: 12px;', 'position="right"');
    expect(rect.right).toBeLessThanOrEqual(trigger.left);
  });

  it('stays inside the window, with the arrow pointing to the trigger', async () => {
    const { tooltip, rect, trigger } = await showAt('top: 200px; left: 2px;', 'position="top" arrow');
    expect(rect.left).toBeCloseTo(10, 0);
    const arrowLeft = parseFloat(tooltip.style.getPropertyValue('--_arrow-offset'));
    expect(rect.left + arrowLeft).toBeCloseTo(trigger.left + trigger.width / 2, 0);
  });

  it('is placed next to the trigger inside an ancestor with a transform', async () => {
    const { rect, trigger } = await showAt('top: 200px; left: 300px; transform: translateX(40px);', 'position="bottom"');
    expect(rect.top).toBeCloseTo(trigger.bottom + 5, 0);
    expect(rect.left + rect.width / 2).toBeCloseTo(trigger.left + trigger.width / 2, 0);
  });
});

describe('dile-tooltip focus and description', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function settle(el) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    await el.updateComplete;
  }

  async function renderTooltip(markup) {
    document.body.innerHTML = `${markup}<button id="after">After</button>`;
    const el = document.body.querySelector('dile-tooltip');
    await settle(el);
    return el;
  }

  const trigger = (el) => el.shadowRoot.querySelector('.tooltip');
  const isShown = (el) => el.shadowRoot.querySelector('.tooltiptext').classList.contains('show');

  it('adds a tab stop described by the tooltip when the content is not focusable', async () => {
    const el = await renderTooltip('<dile-tooltip tooltip="Help">Text <b>bold</b></dile-tooltip>');
    const text = el.shadowRoot.getElementById(trigger(el).getAttribute('aria-describedby'));
    expect(text.textContent).toBe('Help');

    await userEvent.keyboard('{Tab}');
    await el.updateComplete;
    expect(el.shadowRoot.activeElement).toBe(trigger(el));
    expect(isShown(el)).toBe(true);

    await userEvent.keyboard('{Tab}');
    expect(document.activeElement.id).toBe('after');
  });

  it('does not add a tab stop to a button, which is described by the tooltip', async () => {
    const el = await renderTooltip('<dile-tooltip tooltip="Help"><button id="save">Save</button></dile-tooltip>');
    const button = document.getElementById('save');
    expect(trigger(el).hasAttribute('tabindex')).toBe(false);
    expect(trigger(el).hasAttribute('aria-describedby')).toBe(false);
    expect(button.getAttribute('aria-description')).toBe('Help');

    await userEvent.keyboard('{Tab}');
    await el.updateComplete;
    expect(document.activeElement).toBe(button);
    expect(isShown(el)).toBe(true);

    await userEvent.keyboard('{Escape}');
    await el.updateComplete;
    expect(isShown(el)).toBe(false);

    await userEvent.keyboard('{Tab}');
    expect(document.activeElement.id).toBe('after');
  });

  it('finds the button inside another component', async () => {
    const el = await renderTooltip('<dile-tooltip tooltip="Help"><dile-button>Save</dile-button></dile-tooltip>');
    const inner = document.querySelector('dile-button').shadowRoot.querySelector('button');
    expect(trigger(el).hasAttribute('tabindex')).toBe(false);
    expect(inner.getAttribute('aria-description')).toBe('Help');
  });

  it('finds the button of a component defined later', async () => {
    const el = await renderTooltip('<dile-tooltip tooltip="Help"><tooltip-late-button></tooltip-late-button></dile-tooltip>');
    expect(trigger(el).getAttribute('tabindex')).toBe('0');

    customElements.define('tooltip-late-button', class extends LitElement {
      render() {
        return html`<button>Late</button>`;
      }
    });
    await settle(el);
    expect(trigger(el).hasAttribute('tabindex')).toBe(false);
    expect(document.querySelector('tooltip-late-button').shadowRoot.querySelector('button').getAttribute('aria-description')).toBe('Help');
  });

  it('adds the tab stop while the button is disabled', async () => {
    const el = await renderTooltip('<dile-tooltip tooltip="Not allowed"><button id="save" disabled>Save</button></dile-tooltip>');
    const button = document.getElementById('save');
    expect(trigger(el).getAttribute('tabindex')).toBe('0');

    button.disabled = false;
    await settle(el);
    expect(trigger(el).hasAttribute('tabindex')).toBe(false);
    expect(button.getAttribute('aria-description')).toBe('Not allowed');

    button.disabled = true;
    await settle(el);
    expect(trigger(el).getAttribute('tabindex')).toBe('0');
    expect(button.hasAttribute('aria-description')).toBe(false);
  });

  it('checks the content when it is shown after being hidden', async () => {
    const el = await renderTooltip('<div id="box" style="display: none"><dile-tooltip tooltip="Help"><button id="save">Save</button></dile-tooltip></div>');
    document.getElementById('box').style.display = '';
    await settle(el);
    expect(trigger(el).hasAttribute('tabindex')).toBe(false);
    expect(document.getElementById('save').getAttribute('aria-description')).toBe('Help');
  });

  it('updates the description with the tooltip and removes it from the elements taken out', async () => {
    const el = await renderTooltip('<dile-tooltip tooltip="One"><button id="save">Save</button></dile-tooltip>');
    const button = document.getElementById('save');
    el.tooltip = 'Two';
    await settle(el);
    expect(button.getAttribute('aria-description')).toBe('Two');

    document.body.append(button);
    await settle(el);
    expect(button.hasAttribute('aria-description')).toBe(false);

    el.append(button);
    await settle(el);
    expect(button.getAttribute('aria-description')).toBe('Two');
    el.remove();
    expect(button.hasAttribute('aria-description')).toBe(false);
    document.body.append(el);
    await settle(el);
    expect(button.getAttribute('aria-description')).toBe('Two');
  });

  it('respects the description of the element and does not repeat its name', async () => {
    const el = await renderTooltip(`<dile-tooltip tooltip="Delete">
      <button id="described" aria-description="Mine">x</button>
      <button id="named" aria-label="Delete">x</button>
    </dile-tooltip>`);
    expect(document.getElementById('described').getAttribute('aria-description')).toBe('Mine');
    expect(document.getElementById('named').hasAttribute('aria-description')).toBe(false);

    el.tooltip = 'Delete the item';
    await settle(el);
    expect(document.getElementById('described').getAttribute('aria-description')).toBe('Mine');
    expect(document.getElementById('named').getAttribute('aria-description')).toBe('Delete the item');
  });
});

describe('dile-tooltip focus outline', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function focusedOutline(style) {
    document.body.innerHTML = `<dile-tooltip style="${style}" label="Info" message="Help" tooltip="Help">Text</dile-tooltip>`;
    await new Promise((resolve) => setTimeout(resolve, 50));
    await userEvent.keyboard('{Tab}');
    const target = document.body.firstElementChild.shadowRoot.querySelector('.tooltip');
    expect(target.matches(':focus-visible')).toBe(true);
    const { outlineStyle, outlineWidth, outlineColor, outlineOffset } = getComputedStyle(target);
    return [outlineStyle, outlineWidth, outlineColor, outlineOffset];
  }

  it('has a default and follows the theme color', async () => {
    expect(await focusedOutline('')).toEqual(['solid', '2px', 'rgb(48, 48, 48)', '2px']);
    expect((await focusedOutline('--dile-on-background-color: rgb(250, 250, 250)'))[2]).toBe('rgb(250, 250, 250)');
  });

  it('uses the custom properties', async () => {
    expect(await focusedOutline('--dile-tooltip-focus-outline-width: 4px; --dile-tooltip-focus-outline-color: rgb(1, 2, 3); --dile-tooltip-focus-outline-offset: 5px'))
      .toEqual(['solid', '4px', 'rgb(1, 2, 3)', '5px']);
  });
});
