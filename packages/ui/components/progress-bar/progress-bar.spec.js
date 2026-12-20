import { describe, it, expect, afterEach } from 'vitest';
import './progress-bar.js';

describe('dile-progress-bar', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderProgressBar(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-progress-bar');
    await el.updateComplete;
    return el;
  }

  it('renders the progress bar width and percentage from the value property', async () => {
    const el = await renderProgressBar('<dile-progress-bar value="42"></dile-progress-bar>');
    const bar = el.shadowRoot.querySelector('.progress-bar');

    expect(bar.getAttribute('style')).toContain('width: 42%');
    expect(bar.querySelector('span').textContent.trim()).toBe('42%');
  });

  it('shows a dark percentage over the default bar, customizable with --dile-progress-bar-percentage-color', async () => {
    const el = await renderProgressBar('<dile-progress-bar value="42"></dile-progress-bar>');
    const percentage = el.shadowRoot.querySelector('.progress-bar span');
    expect(getComputedStyle(percentage).color).toBe('rgb(48, 48, 48)');
    el.style.setProperty('--dile-progress-bar-percentage-color', 'rgb(255, 255, 255)');
    expect(getComputedStyle(percentage).color).toBe('rgb(255, 255, 255)');
  });

  it('renders the title when set', async () => {
    const el = await renderProgressBar('<dile-progress-bar heading="Loading"></dile-progress-bar>');
    expect(el.shadowRoot.querySelector('.progress-bar-title').textContent.trim()).toBe('Loading');
  });

  it('shows the heading without setting the native title attribute (no tooltip)', async () => {
    document.body.innerHTML = '<dile-progress-bar heading="My heading"></dile-progress-bar>';
    const el = document.body.querySelector('dile-progress-bar');
    await el.updateComplete;
    expect(el.heading).toBe('My heading');
    expect(el.hasAttribute('title')).toBe(false);
    expect(el.title).toBe('');
    expect(el.shadowRoot.textContent).toContain('My heading');
    document.body.innerHTML = '';
  });
});
