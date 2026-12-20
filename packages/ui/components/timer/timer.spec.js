import { describe, it, expect, afterEach } from 'vitest';
import './timer.js';

describe('dile-timer', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderTimer(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-timer');
    await el.updateComplete;
    return el;
  }

  it('defaults to a 60s duration shown as 01:00', async () => {
    const el = await renderTimer('<dile-timer></dile-timer>');
    expect(el.duration).toBe(60_000);
    expect(el.shadowRoot.querySelector('.display').textContent.trim()).toBe('01:00');
  });

  it('renders control buttons when controls is set', async () => {
    const el = await renderTimer('<dile-timer controls></dile-timer>');
    expect(el.shadowRoot.querySelectorAll('.controls dile-button').length).toBe(3);
  });

  it('renders the title when provided', async () => {
    const el = await renderTimer('<dile-timer heading="Countdown"></dile-timer>');
    expect(el.shadowRoot.querySelector('.title').textContent.trim()).toBe('Countdown');
  });

  it('shows the heading without setting the native title attribute (no tooltip)', async () => {
    document.body.innerHTML = '<dile-timer heading="My heading"></dile-timer>';
    const el = document.body.querySelector('dile-timer');
    await el.updateComplete;
    expect(el.heading).toBe('My heading');
    expect(el.hasAttribute('title')).toBe(false);
    expect(el.title).toBe('');
    expect(el.shadowRoot.textContent).toContain('My heading');
    document.body.innerHTML = '';
  });
});

describe('dile-timer colors of the theme', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('bases the subtitle on the text color of the theme', async () => {
    document.body.innerHTML = '<dile-timer heading="Title" subtitle="Subtitle" style="--dile-on-background-color: rgb(255, 255, 255)"></dile-timer>';
    const el = document.body.querySelector('dile-timer');
    await el.updateComplete;
    expect(getComputedStyle(el.shadowRoot.querySelector('.subtitle')).color).toBe('color(srgb 1 1 1 / 0.65)');
  });
});
