import { describe, it, expect, afterEach } from 'vitest';
import './card.js';

describe('dile-card', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderCard(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-card');
    await el.updateComplete;
    return el;
  }

  it('renders the title and slotted content', async () => {
    const el = await renderCard('<dile-card heading="My title">Content</dile-card>');
    expect(el.shadowRoot.querySelector('.card-title').textContent.trim()).toBe('My title');
    expect(el.textContent.trim()).toBe('Content');
  });

  it('does not render a title element when title is not set', async () => {
    const el = await renderCard('<dile-card>Content</dile-card>');
    expect(el.shadowRoot.querySelector('.card-title')).toBeNull();
  });

  it('shows the heading without setting the native title attribute (no tooltip)', async () => {
    document.body.innerHTML = '<dile-card heading="My heading"></dile-card>';
    const el = document.body.querySelector('dile-card');
    await el.updateComplete;
    expect(el.heading).toBe('My heading');
    expect(el.hasAttribute('title')).toBe(false);
    expect(el.title).toBe('');
    expect(el.shadowRoot.textContent).toContain('My heading');
    document.body.innerHTML = '';
  });
});
