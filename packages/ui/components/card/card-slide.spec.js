import { describe, it, expect, afterEach } from 'vitest';
import './card-slide.js';

describe('dile-card-slide', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderCardSlide(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-card-slide');
    await el.updateComplete;
    return el;
  }

  it('renders the title as a toggle button', async () => {
    const el = await renderCardSlide('<dile-card-slide heading="My title">Content</dile-card-slide>');
    const button = el.shadowRoot.querySelector('.card-title button');
    expect(button).toBeTruthy();
    expect(el.opened).toBe(false);
  });

  it('toggles opened state when clicked', async () => {
    const el = await renderCardSlide('<dile-card-slide heading="My title">Content</dile-card-slide>');
    el.shadowRoot.querySelector('.card-title button').click();
    await el.updateComplete;

    expect(el.opened).toBe(true);
  });

  it('shows the heading without setting the native title attribute (no tooltip)', async () => {
    document.body.innerHTML = '<dile-card-slide heading="My heading"></dile-card-slide>';
    const el = document.body.querySelector('dile-card-slide');
    await el.updateComplete;
    expect(el.heading).toBe('My heading');
    expect(el.hasAttribute('title')).toBe(false);
    expect(el.title).toBe('');
    expect(el.shadowRoot.textContent).toContain('My heading');
    document.body.innerHTML = '';
  });
});

describe('dile-card-slide default icon', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('defaults to "material.arrow-drop-down", passes it to the inner dile-icon and its icon element is defined', async () => {
    document.body.innerHTML = '<dile-card-slide heading="Title"></dile-card-slide>';
    const el = document.body.querySelector('dile-card-slide');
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
    document.body.innerHTML = '<dile-card-slide heading="Title" icon="material.close"></dile-card-slide>';
    const el = document.body.querySelector('dile-card-slide');
    await el.updateComplete;
    const dileIcon = el.shadowRoot.querySelector('dile-icon');
    await dileIcon.updateComplete;
    expect(dileIcon.shadowRoot.querySelector('dile-iconlib').getAttribute('icon')).toBe('material.close');
  });
});
