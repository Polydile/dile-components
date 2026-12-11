import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './slide-show.js';

describe('dile-slide-show', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderSlideShow(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-slide-show');
    await el.updateComplete;
    return el;
  }

  it('renders closed by default with the showLabel text', async () => {
    const el = await renderSlideShow('<dile-slide-show>Content</dile-slide-show>');
    const button = el.shadowRoot.querySelector('button');

    expect(button).toBeTruthy();
    expect(button.textContent.trim()).toBe('Open');
    expect(button.classList.contains('showmoreclose')).toBe(true);
  });

  it('opens and shows the hideLabel text', async () => {
    const el = await renderSlideShow('<dile-slide-show hideLabel="Close it">Content</dile-slide-show>');
    el.toggle();
    await el.updateComplete;

    const button = el.shadowRoot.querySelector('button');
    expect(button.textContent.trim()).toBe('Close it');
    expect(button.classList.contains('showmoreopen')).toBe(true);
  });
});

describe('dile-slide-show control', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is a button that toggles the content with Enter and Space', async () => {
    document.body.innerHTML = '<dile-slide-show>Content</dile-slide-show>';
    const el = document.body.querySelector('dile-slide-show');
    await el.updateComplete;
    const button = el.shadowRoot.querySelector('button');

    button.focus();
    await userEvent.keyboard('{Enter}');
    await el.updateComplete;
    expect(button.textContent.trim()).toBe('Close');
    await userEvent.keyboard(' ');
    await el.updateComplete;
    expect(button.textContent.trim()).toBe('Open');
  });
});
