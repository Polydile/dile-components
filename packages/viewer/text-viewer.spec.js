import { describe, it, expect, afterEach, vi } from 'vitest';
import './text-viewer.js';

describe('dile-text-viewer', () => {
  function waitForEvent(el, eventName) {
    return new Promise((resolve) => {
      el.addEventListener(eventName, (e) => resolve(e), { once: true });
    });
  }

  function mockFetch(text, { ok = true, status = 200 } = {}) {
    return vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(text, { status: ok ? status : 404 }));
  }

  function page(el) { return el.shadowRoot.querySelector('.Page'); }

  async function renderViewer(attrs = 'src="notes.txt"') {
    document.body.innerHTML = `<dile-text-viewer ${attrs}></dile-text-viewer>`;
    const el = document.body.querySelector('dile-text-viewer');
    const event = await waitForEvent(el, 'dile-text-viewer-opened');
    await vi.waitFor(() => expect(el.translations.text_viewer_label).toBeTruthy());
    await el.updateComplete;
    return { el, event };
  }

  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('loads the text file and shows it as is', async () => {
    mockFetch('# Title\n\n<b>not html</b>');
    const { el, event } = await renderViewer();

    expect(event.detail).toEqual({ length: 24 });
    expect(page(el).hidden).toBe(false);
    expect(page(el).textContent).toBe('# Title\n\n<b>not html</b>');
    expect(page(el).querySelector('b')).toBeNull();
  });

  it('shows an error notice when the file cannot be loaded', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockFetch('', { ok: false });
    document.body.innerHTML = '<dile-text-viewer src="missing.txt"></dile-text-viewer>';
    const el = document.body.querySelector('dile-text-viewer');

    await waitForEvent(el, 'dile-text-viewer-error');
    await vi.waitFor(() => expect(el.translations.error_loading_file).toBeTruthy());
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('.Notice').textContent).toContain('Could not load the file');
    expect(page(el).hidden).toBe(true);
  });

  it('zooms the font size in steps of 0.1', async () => {
    mockFetch('Some text');
    const { el } = await renderViewer();
    const initial = parseFloat(getComputedStyle(page(el)).fontSize);

    el.shadowRoot.querySelector('button:has(dile-lucide-icon-zoom-in)').click();
    el.shadowRoot.querySelector('button:has(dile-lucide-icon-zoom-in)').click();
    await el.updateComplete;

    expect(el.scale).toBe(1.2);
    expect(parseFloat(getComputedStyle(page(el)).fontSize)).toBeCloseTo(initial * 1.2, 1);
  });

  it('downloads the loaded text', async () => {
    mockFetch('Some text');
    const { el } = await renderViewer('src="/files/notes.txt"');
    let clicked = null;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () { clicked = this; });

    await el.download();

    expect(clicked.download).toBe('notes.txt');
    expect(clicked.href).toContain('blob:');
  });

  it('scrolls with the keyboard when the text does not fit', async () => {
    mockFetch(Array.from({ length: 200 }, (_, i) => `Line ${i}`).join('\n'));
    const { el } = await renderViewer('src="long.txt" style="--dile-text-viewer-canvas-max-height: 200px;"');
    const w = el.shadowRoot.querySelector('.Canvas-wrapper');
    el.dispatchEvent(new MouseEvent('mouseenter'));

    const down = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true });
    document.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    expect(w.scrollTop).toBe(40);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    expect(w.scrollTop).toBe(w.scrollHeight - w.clientHeight);
  });

  it('leaves the keys to the page when the text fits', async () => {
    mockFetch('Short');
    const { el } = await renderViewer();
    el.dispatchEvent(new MouseEvent('mouseenter'));

    const down = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true });
    document.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(false);
  });
});
