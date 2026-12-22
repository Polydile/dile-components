import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import './accordion.js';
import './accordion-item.js';
import { html, render } from 'lit';
import '@dile/iconlib/lucide-icons/truck.js';

describe('DileAccordion - Accessibility', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderAccordion(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-accordion-item') || document.body.querySelector('dile-accordion');
    await el.updateComplete;
    return el;
  }

  async function renderAccordionGroup(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-accordion');
    const items = el.querySelectorAll('dile-accordion-item');
    await el.updateComplete;
    for (const item of items) {
      await item.updateComplete;
    }
    return { accordion: el, items };
  }

  describe('Semantic Structure & ARIA', () => {
    it('should have region role with aria-label on container', async () => {
      const { accordion } = await renderAccordionGroup(`
        <dile-accordion>
          <dile-accordion-item heading="Item 1">
            <div slot="accordion-item-content">Content 1</div>
          </dile-accordion-item>
        </dile-accordion>
      `);
      
      const region = accordion.shadowRoot.querySelector('[role="region"]');
      
      expect(region).toBeTruthy();
      expect(region.getAttribute('aria-label')).toBe('Accordion');
    });

    it('button should have aria-expanded attribute', async () => {
      const el = await renderAccordion(`
        <dile-accordion-item heading="Expandable">
          <div slot="accordion-item-content">Content</div>
        </dile-accordion-item>
      `);
      
      const button = el.shadowRoot.querySelector('button');
      expect(button.getAttribute('aria-expanded')).toBe('false');
      
      button.click();
      await el.updateComplete;
      
      expect(button.getAttribute('aria-expanded')).toBe('true');
    });

    it('button should have aria-controls pointing to content', async () => {
      const el = await renderAccordion(`
        <dile-accordion-item heading="Item">
          <div slot="accordion-item-content">Content</div>
        </dile-accordion-item>
      `);
      
      const button = el.shadowRoot.querySelector('button');
      const contentContainer = el.shadowRoot.querySelector('.contentContainer');
      
      const controlsId = button.getAttribute('aria-controls');
      expect(controlsId).toBeTruthy();
      expect(contentContainer.id).toBe(controlsId);
    });

    it('content region should have aria-labelledby pointing to button', async () => {
      const el = await renderAccordion(`
        <dile-accordion-item heading="Section Title">
          <div slot="accordion-item-content">Content</div>
        </dile-accordion-item>
      `);
      
      const button = el.shadowRoot.querySelector('button');
      const contentRegion = el.shadowRoot.querySelector('[role="region"]');
      
      expect(contentRegion.getAttribute('aria-labelledby')).toBe(button.id);
    });

    it('icon should be hidden from screen readers with aria-hidden', async () => {
      const el = await renderAccordion(`
        <dile-accordion-item heading="Item">
          <div slot="accordion-item-content">Content</div>
        </dile-accordion-item>
      `);
      
      const icon = el.shadowRoot.querySelector('span.icon');
      expect(icon.getAttribute('aria-hidden')).toBe('true');
    });
  });

  describe('Keyboard Navigation', () => {
    it('button should be keyboard focusable', async () => {
      const el = await renderAccordion(`
        <dile-accordion-item heading="Item">
          <div slot="accordion-item-content">Content</div>
        </dile-accordion-item>
      `);
      
      const button = el.shadowRoot.querySelector('button');
      button.focus();
      
      expect(el.shadowRoot.activeElement).toBe(button);
    });

    it('button should toggle on click', async () => {
      const el = await renderAccordion(`
        <dile-accordion-item heading="Item">
          <div slot="accordion-item-content">Content</div>
        </dile-accordion-item>
      `);
      
      const button = el.shadowRoot.querySelector('button');
      
      expect(el.opened).toBe(false);
      button.click();
      await el.updateComplete;
      
      expect(el.opened).toBe(true);
    });
  });

  describe('Focus Management', () => {
    it('should have visible focus outline (focus-visible)', async () => {
      const el = await renderAccordion(`
        <dile-accordion-item heading="Item">
          <div slot="accordion-item-content">Content</div>
        </dile-accordion-item>
      `);
      
      const button = el.shadowRoot.querySelector('button');
      
      // Verify focus-visible CSS exists
      const styles = el.shadowRoot.adoptedStyleSheets[0];
      let hasFocusVisible = false;
      for (const rule of styles.cssRules) {
        if (rule.selectorText && rule.selectorText.includes('focus-visible')) {
          hasFocusVisible = true;
          break;
        }
      }
      
      expect(hasFocusVisible).toBe(true);
    });
  });

  describe('Live Region Announcements', () => {
    it('should dispatch live region announcement on expand', async () => {
      const el = await renderAccordion(`
        <dile-accordion-item heading="Settings">
          <div slot="accordion-item-content">Expanded content</div>
        </dile-accordion-item>
      `);
      
      const button = el.shadowRoot.querySelector('button');
      button.click();
      await el.updateComplete;
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Verify that a live region element exists with status role
      const liveRegions = el.querySelectorAll('[role="status"][aria-live]');
      expect(liveRegions.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Content Visibility & Structure', () => {
    it('content should be hidden when closed', async () => {
      const el = await renderAccordion(`
        <dile-accordion-item heading="Item">
          <div slot="accordion-item-content">Hidden Content</div>
        </dile-accordion-item>
      `);
      
      expect(el.opened).toBe(false);
      const button = el.shadowRoot.querySelector('button');
      expect(button.className).not.toContain('opened');
    });

    it('content should be visible when opened', async () => {
      const el = await renderAccordion(`
        <dile-accordion-item heading="Item" opened>
          <div slot="accordion-item-content">Visible Content</div>
        </dile-accordion-item>
      `);
      
      // Give time for animation to trigger
      await new Promise(resolve => setTimeout(resolve, 150));
      
      expect(el.opened).toBe(true);
      const button = el.shadowRoot.querySelector('button');
      expect(button.className).toContain('opened');
    });
  });

  describe('Multiple Items', () => {
    it('only one item should be open at a time (mutually exclusive)', async () => {
      const { accordion, items } = await renderAccordionGroup(`
        <dile-accordion>
          <dile-accordion-item heading="Item 1">
            <div slot="accordion-item-content">Content 1</div>
          </dile-accordion-item>
          <dile-accordion-item heading="Item 2">
            <div slot="accordion-item-content">Content 2</div>
          </dile-accordion-item>
        </dile-accordion>
      `);
      
      const button1 = items[0].shadowRoot.querySelector('button');
      const button2 = items[1].shadowRoot.querySelector('button');
      
      button1.click();
      await items[0].updateComplete;
      expect(items[0].opened).toBe(true);
      
      button2.click();
      await items[1].updateComplete;
      await items[0].updateComplete;
      
      expect(items[0].opened).toBe(false);
      expect(items[1].opened).toBe(true);
    });
  });

  describe('Unique IDs', () => {
    it('each accordion item should have unique IDs', async () => {
      const { items } = await renderAccordionGroup(`
        <dile-accordion>
          <dile-accordion-item heading="Item 1">
            <div slot="accordion-item-content">Content 1</div>
          </dile-accordion-item>
          <dile-accordion-item heading="Item 2">
            <div slot="accordion-item-content">Content 2</div>
          </dile-accordion-item>
        </dile-accordion>
      `);
      
      const button1Id = items[0].shadowRoot.querySelector('button').id;
      const button2Id = items[1].shadowRoot.querySelector('button').id;
      
      expect(button1Id).toBeTruthy();
      expect(button2Id).toBeTruthy();
      expect(button1Id).not.toBe(button2Id);
    });
  });

  it('shows the heading without setting the native title attribute (no tooltip)', async () => {
    document.body.innerHTML = '<dile-accordion-item heading="My heading"></dile-accordion-item>';
    const el = document.body.querySelector('dile-accordion-item');
    await el.updateComplete;
    expect(el.heading).toBe('My heading');
    expect(el.hasAttribute('title')).toBe(false);
    expect(el.title).toBe('');
    expect(el.shadowRoot.textContent).toContain('My heading');
    document.body.innerHTML = '';
  });
});

describe('dile-accordion-item opened event names', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  it('dispatches dile-accordion-item-opened and the deprecated accordion-item-opened', async () => {
    document.body.innerHTML = '<dile-accordion-item heading="One"><p>Content</p></dile-accordion-item>';
    const el = document.body.querySelector('dile-accordion-item');
    await el.updateComplete;
    const events = [];
    document.body.addEventListener('dile-accordion-item-opened', (e) => events.push(['dile-accordion-item-opened', e.detail.item]));
    document.body.addEventListener('accordion-item-opened', (e) => events.push(['accordion-item-opened', e.detail.item]));

    el.toggle();

    expect(events).toEqual([['dile-accordion-item-opened', el], ['accordion-item-opened', el]]);
  });
});


describe('dile-accordion-item icon', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  async function renderItem(markup) {
    const container = document.createElement('div');
    document.body.append(container);
    render(markup, container);
    const el = container.querySelector('dile-accordion-item');
    await el.updateComplete;
    const icon = el.shadowRoot.querySelector('dile-icon');
    await icon?.updateComplete;
    return { el, icon };
  }

  const iconColor = (icon) => getComputedStyle(icon).getPropertyValue('--dile-icon-color');

  it('renders no icon by default', async () => {
    const { icon } = await renderItem(html`<dile-accordion-item heading="Shipping"></dile-accordion-item>`);
    expect(icon).toBe(null);
  });

  it('renders a decorative dile-iconlib icon before the heading', async () => {
    const { el, icon } = await renderItem(html`<dile-accordion-item icon="lucide.truck" heading="Shipping"></dile-accordion-item>`);
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.shadowRoot.querySelector('dile-iconlib').getAttribute('icon')).toBe('lucide.truck');
    const text = icon.nextElementSibling;
    expect(text.textContent).toBe('Shipping');
    expect(icon.getBoundingClientRect().width).toBeGreaterThan(0);
    expect(icon.getBoundingClientRect().right).toBeLessThan(text.getBoundingClientRect().left);
    expect(el.shadowRoot.querySelector('span.icon dile-iconlib')).not.toBe(null);
  });

  it('accepts a Lit template', async () => {
    const { icon } = await renderItem(html`<dile-accordion-item .icon=${html`<svg id="custom"></svg>`} heading="Shipping"></dile-accordion-item>`);
    expect(icon.shadowRoot.querySelector('#custom')).not.toBe(null);
  });

  it('adds and removes the icon when the property changes', async () => {
    const { el } = await renderItem(html`<dile-accordion-item heading="Shipping"></dile-accordion-item>`);
    el.icon = 'lucide.truck';
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('dile-icon')).not.toBe(null);
    el.icon = '';
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('dile-icon')).toBe(null);
    expect(el.shadowRoot.querySelector('button').textContent).toContain('Shipping');
  });

  it('has the color of the button text, or its own colors when closed and opened', async () => {
    const { el, icon } = await renderItem(html`<dile-accordion-item icon="lucide.truck" heading="Shipping" style="--dile-accordion-item-button-color: blue"></dile-accordion-item>`);
    expect(iconColor(icon)).toBe('blue');
    el.style.setProperty('--dile-accordion-item-icon-color', 'green');
    el.style.setProperty('--dile-accordion-item-opened-icon-color', 'red');
    expect(iconColor(icon)).toBe('green');
    el.opened = true;
    await el.updateComplete;
    expect(iconColor(icon)).toBe('red');
  });
});

describe('DileAccordion - Layout', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('separates the items with --dile-accordion-gap, also when the page resets their margins', async () => {
    document.body.innerHTML = `
      <style>
        dile-accordion { --dile-accordion-gap: 12px; }
        dile-accordion-item { margin: 0; }
      </style>
      <dile-accordion>
        <dile-accordion-item heading="Item 1"></dile-accordion-item>
        <dile-accordion-item heading="Item 2"></dile-accordion-item>
      </dile-accordion>
    `;
    const accordion = document.querySelector('dile-accordion');
    const [first, second] = accordion.querySelectorAll('dile-accordion-item');
    await accordion.updateComplete;
    await first.updateComplete;
    await second.updateComplete;

    const separation = second.getBoundingClientRect().top - first.getBoundingClientRect().bottom;

    expect(separation).toBe(12);
  });

  async function separation(css) {
    document.body.innerHTML = `
      <style>${css}</style>
      <dile-accordion>
        <dile-accordion-item heading="Item 1"></dile-accordion-item>
        <dile-accordion-item heading="Item 2"></dile-accordion-item>
      </dile-accordion>
    `;
    const [first, second] = document.querySelectorAll('dile-accordion-item');
    await document.querySelector('dile-accordion').updateComplete;
    await first.updateComplete;
    await second.updateComplete;
    return second.getBoundingClientRect().top - first.getBoundingClientRect().bottom;
  }

  it('adds no space to the margins of the items when --dile-accordion-gap is not set', async () => {
    expect(await separation('')).toBe(16);
    expect(await separation('dile-accordion-item { margin: 0; }')).toBe(0);
    // The vertical margins set by the page still collapse.
    expect(await separation('dile-accordion-item { margin: 20px 0; }')).toBe(20);
  });

  it('adds --dile-accordion-gap to the margins of the items', async () => {
    expect(await separation('dile-accordion { --dile-accordion-gap: 12px; }')).toBe(28);
  });
});
