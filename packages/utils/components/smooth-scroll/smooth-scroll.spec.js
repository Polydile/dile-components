import { describe, it, expect, afterEach, vi } from 'vitest';
import './smooth-scroll.js';
import * as smoothScrollIndex from './index.js';

describe('dile-smooth-scroll', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  async function renderSmoothScroll(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-smooth-scroll');
    await el.updateComplete;
    return el;
  }

  function mockReducedMotion(reduce) {
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches: reduce && query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }));
  }

  it('renders without throwing', async () => {
    const el = await renderSmoothScroll('<dile-smooth-scroll></dile-smooth-scroll>');
    expect(el).toBeTruthy();
  });

  it('exposes smooth scroll methods without throwing when invoked', async () => {
    const el = await renderSmoothScroll('<dile-smooth-scroll></dile-smooth-scroll>');
    expect(typeof el.smoothScrollToTop).toBe('function');
    expect(() => el.smoothScrollToTop()).not.toThrow();
  });

  it('index.js exports the component class and the mixins', () => {
    expect(customElements.get('dile-smooth-scroll')).toBe(smoothScrollIndex.DileSmoothScroll);
    expect(typeof smoothScrollIndex.DileSmoothScrollMixin).toBe('function');
    expect(typeof smoothScrollIndex.DileSmoothScrollElementMixin).toBe('function');
    expect(smoothScrollIndex.DileSmoothScrollElement).toBe(smoothScrollIndex.DileSmoothScrollElementMixin);
  });

  it('scrolls smoothly when the user has no reduced motion preference', async () => {
    mockReducedMotion(false);
    const el = await renderSmoothScroll('<dile-smooth-scroll></dile-smooth-scroll>');
    const scroll = vi.spyOn(window, 'scroll').mockImplementation(() => {});
    el.smoothScroll(100, 0);
    expect(scroll).toHaveBeenCalledWith({ top: 100, left: 0, behavior: 'smooth' });
  });

  it('scrolls instantly when the user prefers reduced motion', async () => {
    mockReducedMotion(true);
    const el = await renderSmoothScroll('<dile-smooth-scroll></dile-smooth-scroll><div id="box"></div>');
    const box = document.getElementById('box');
    const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {});
    const intoView = vi.spyOn(box, 'scrollIntoView').mockImplementation(() => {});
    const elementScroll = vi.spyOn(box, 'scroll').mockImplementation(() => {});

    el.smoothScrollBy(50, 0);
    el.smoothScrollElementIntoView(box);
    el.smoothElementScroll(box, 10, 0);

    expect(scrollBy).toHaveBeenCalledWith({ top: 50, left: 0, behavior: 'auto' });
    expect(intoView).toHaveBeenCalledWith({ behavior: 'auto' });
    expect(elementScroll).toHaveBeenCalledWith({ top: 10, left: 0, behavior: 'auto' });
  });

  it('smoothScrollElementIntoView() accepts the alignment options of scrollIntoView()', async () => {
    mockReducedMotion(false);
    const el = await renderSmoothScroll('<dile-smooth-scroll></dile-smooth-scroll><div id="box"></div>');
    const box = document.getElementById('box');
    const intoView = vi.spyOn(box, 'scrollIntoView').mockImplementation(() => {});

    el.smoothScrollElementIntoView(box, { block: 'nearest', inline: 'start' });

    expect(intoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'start', behavior: 'smooth' });
  });
});
