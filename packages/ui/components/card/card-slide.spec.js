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
