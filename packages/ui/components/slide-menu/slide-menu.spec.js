import { describe, it, expect, afterEach } from 'vitest';
import './slide-menu.js';

describe('dile-slide-menu', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderSlideMenu(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-slide-menu');
    await el.updateComplete;
    return el;
  }

  it('renders closed by default with a nav control', async () => {
    const el = await renderSlideMenu('<dile-slide-menu>Content</dile-slide-menu>');
    expect(el.opened).toBe(false);

    const nav = el.shadowRoot.querySelector('nav');
    expect(nav).toBeTruthy();
    expect(nav.getAttribute('aria-expanded')).toBe('false');
  });

  it('opens when toggled', async () => {
    const el = await renderSlideMenu('<dile-slide-menu>Content</dile-slide-menu>');
    el.toggle();
    await el.updateComplete;

    expect(el.opened).toBe(true);
    expect(el.shadowRoot.querySelector('nav').getAttribute('aria-expanded')).toBe('true');
  });

  it('uses the label property in the nav control', async () => {
    const el = await renderSlideMenu('<dile-slide-menu label="Options">Content</dile-slide-menu>');
    expect(el.shadowRoot.querySelector('nav').getAttribute('aria-label')).toBe('Options');
  });

  function shownLabels(el) {
    const nav = el.shadowRoot.querySelector('nav');
    return [nav.querySelector('span').textContent.trim(), nav.getAttribute('aria-label')];
  }

  it('shows openedLabel only while the menu is opened', async () => {
    const el = await renderSlideMenu('<dile-slide-menu label="Open menu" opened-label="Hide menu">Content</dile-slide-menu>');
    expect(shownLabels(el)).toEqual(['Open menu', 'Open menu']);

    el.open();
    await el.updateComplete;
    expect(shownLabels(el)).toEqual(['Hide menu', 'Hide menu']);

    el.close();
    await el.updateComplete;
    expect(shownLabels(el)).toEqual(['Open menu', 'Open menu']);
  });

  it('shows openedLabel when it is initially opened', async () => {
    const el = await renderSlideMenu('<dile-slide-menu opened label="Open menu" opened-label="Hide menu">Content</dile-slide-menu>');
    expect(shownLabels(el)).toEqual(['Hide menu', 'Hide menu']);
  });

  it('keeps the label when opened without openedLabel', async () => {
    const el = await renderSlideMenu('<dile-slide-menu label="Options">Content</dile-slide-menu>');
    el.open();
    await el.updateComplete;
    expect(shownLabels(el)).toEqual(['Options', 'Options']);
  });
});

describe('dile-slide-menu default icon', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('defaults to "material.arrow-drop-down", passes it to the inner dile-icon and its icon element is defined', async () => {
    document.body.innerHTML = '<dile-slide-menu></dile-slide-menu>';
    const el = document.body.querySelector('dile-slide-menu');
    await el.updateComplete;
    expect(el.icon).toBe('material.arrow-drop-down');

    const dileIcon = el.shadowRoot.querySelector('dile-icon');
    await dileIcon.updateComplete;
    expect(dileIcon.icon).toBe('material.arrow-drop-down');
    const iconlib = dileIcon.shadowRoot.querySelector('dile-iconlib');
    expect(iconlib.getAttribute('icon')).toBe('material.arrow-drop-down');
    expect(iconlib.shadowRoot.querySelector('dile-material-icon-arrow-drop-down')).toBeTruthy();
    expect(customElements.get('dile-material-icon-arrow-drop-down')).toBeTruthy();
  });

  it('accepts another family.name string from the attribute', async () => {
    document.body.innerHTML = '<dile-slide-menu icon="material.close"></dile-slide-menu>';
    const el = document.body.querySelector('dile-slide-menu');
    await el.updateComplete;
    const dileIcon = el.shadowRoot.querySelector('dile-icon');
    await dileIcon.updateComplete;
    expect(dileIcon.shadowRoot.querySelector('dile-iconlib').getAttribute('icon')).toBe('material.close');
  });
});
