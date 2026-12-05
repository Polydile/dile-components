import { describe, it, expect, afterEach } from 'vitest';
import './skeleton-loader.js';
import './skeleton.js';

describe('dile-skeleton-loader', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderLoader(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-skeleton-loader');
    await el.updateComplete;
    return el;
  }

  const markup = (attrs = '') => `
    <dile-skeleton-loader ${attrs}>
      <dile-skeleton slot="skeleton" lines="2"></dile-skeleton>
      <p>Real content</p>
    </dile-skeleton-loader>
  `;

  it('shows the content and no busy state when not loading', async () => {
    const el = await renderLoader(markup());
    expect(el.hasAttribute('aria-busy')).toBe(false);
    expect(el.shadowRoot.querySelector('[part="content"]').hidden).toBe(false);
    expect(el.shadowRoot.querySelector('[part="skeleton"]').hidden).toBe(true);
    expect(el.shadowRoot.querySelector('[role="status"]').textContent).toBe('');
  });

  it('shows the skeleton, hides the content and marks itself busy while loading', async () => {
    const el = await renderLoader(markup('loading'));
    expect(el.getAttribute('aria-busy')).toBe('true');
    expect(el.shadowRoot.querySelector('[part="skeleton"]').hidden).toBe(false);
    expect(el.shadowRoot.querySelector('[part="skeleton"]').getAttribute('aria-hidden')).toBe('true');
    expect(el.shadowRoot.querySelector('[part="content"]').hidden).toBe(true);
    expect(el.querySelector('p').getBoundingClientRect().height).toBe(0);
    expect(el.shadowRoot.querySelector('[role="status"]').textContent).toBe('Loading…');
  });

  it('swaps back to the content when loading turns false', async () => {
    const el = await renderLoader(markup('loading'));
    el.loading = false;
    await el.updateComplete;
    expect(el.hasAttribute('aria-busy')).toBe(false);
    expect(el.querySelector('p').getBoundingClientRect().height).toBeGreaterThan(0);
  });

  it('announces a custom label', async () => {
    const el = await renderLoader(markup('loading label="Loading users"'));
    expect(el.shadowRoot.querySelector('[role="status"]').textContent).toBe('Loading users');
  });

  it('uses the language of the closest lang attribute for the default message', async () => {
    document.body.innerHTML = `<div lang="es">${markup('loading')}</div>`;
    const el = document.body.querySelector('dile-skeleton-loader');
    await el.updateComplete;
    expect(el.loadingMessage).toBe('Cargando…');
  });

  it('makes the skeletons inside static', async () => {
    const el = await renderLoader(markup('loading static'));
    const skeleton = el.querySelector('dile-skeleton');
    await skeleton.updateComplete;
    const bone = skeleton.shadowRoot.querySelector('.bone');
    expect(getComputedStyle(bone, '::after').animationName).toBe('none');
  });
});
