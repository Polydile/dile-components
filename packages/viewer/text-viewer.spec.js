import { describe, it, expect, afterEach, vi } from 'vitest';
import './text-viewer.js';
import { registerSyntax, detectSyntax, availableSyntaxes, highlightCode } from './syntax.js';
import { detectViewerType } from './src/viewerType.js';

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

  it('shows nothing when src is set to an empty string', async () => {
    mockFetch('Some text');
    const { el } = await renderViewer();
    el.src = '';
    await el.updateComplete;
    await el.updateComplete;

    expect(el.loading).toBe(false);
    expect(el.text).toBeNull();
    expect(page(el).hidden).toBe(true);
    expect(el.shadowRoot.querySelector('.Notice')).toBeNull();
  });

  it('does not show the loading notice without src', async () => {
    document.body.innerHTML = '<dile-text-viewer></dile-text-viewer>';
    const el = document.body.querySelector('dile-text-viewer');
    await el.updateComplete;
    await el.updateComplete;

    expect(el.loading).toBe(false);
    expect(el.shadowRoot.querySelector('.Notice')).toBeNull();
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

  describe('syntax highlighting', () => {
    function waitForHighlight(el) {
      return vi.waitFor(() => expect(el.resolvedSyntax).toBeTruthy(), { timeout: 5000 });
    }

    it('detects the language from the extension of filename or src', () => {
      expect(detectSyntax('/src/app.mjs?v=1')).toBe('javascript');
      expect(detectSyntax('main.py')).toBe('python');
      expect(detectSyntax('index.html')).toBe('xml');
      expect(detectSyntax('notes.txt')).toBe('');
      expect(availableSyntaxes()).toContain('typescript');
    });

    it('highlights code detected from the extension, escaping the HTML of the text', async () => {
      mockFetch('const greeting = "<b>hi</b>"; // say hi');
      const { el } = await renderViewer('src="app.js"');
      await waitForHighlight(el);
      await el.updateComplete;

      expect(el.resolvedSyntax).toBe('javascript');
      expect(page(el).querySelector('.hljs-keyword').textContent).toBe('const');
      expect(page(el).querySelector('.hljs-string').textContent).toBe('"<b>hi</b>"');
      expect(page(el).querySelector('b')).toBeNull();
      expect(page(el).textContent).toBe('const greeting = "<b>hi</b>"; // say hi');
    });

    it('colors the tokens with the syntax custom properties', async () => {
      mockFetch('# comment\nx = 1');
      const { el } = await renderViewer('src="script.py" style="--dile-text-viewer-syntax-comment: rgb(1, 2, 3);"');
      await waitForHighlight(el);
      await el.updateComplete;

      expect(getComputedStyle(page(el).querySelector('.hljs-comment')).color).toBe('rgb(1, 2, 3)');
    });

    it('uses the syntax property over the extension, and "none" shows plain text', async () => {
      mockFetch('SELECT name FROM users');
      const { el } = await renderViewer('src="query.txt" syntax="sql"');
      await waitForHighlight(el);
      expect(el.resolvedSyntax).toBe('sql');

      el.syntax = 'none';
      await el.updateComplete;
      await el.updateComplete;
      expect(el.resolvedSyntax).toBe('');
      expect(page(el).querySelector('[class^="hljs-"]')).toBeNull();
      expect(page(el).textContent).toBe('SELECT name FROM users');
    });

    it('shows plain text for unknown languages and texts over maxHighlightLength', async () => {
      mockFetch('let a = 1;');
      const { el } = await renderViewer('src="a.js" syntax="cobol"');
      await el.updateComplete;
      expect(el.resolvedSyntax).toBe('');
      expect(page(el).textContent).toBe('let a = 1;');

      const { DileTextViewer } = await import('./src/DileTextViewer.js');
      const limit = DileTextViewer.maxHighlightLength;
      DileTextViewer.maxHighlightLength = 5;
      try {
        el.syntax = 'javascript';
        await el.updateComplete;
        await el.updateComplete;
        expect(el.resolvedSyntax).toBe('');
      } finally {
        DileTextViewer.maxHighlightLength = limit;
      }
    });

    it('registers other languages, also as text files for dile-viewer', async () => {
      const loader = vi.fn(async () => (hljs) => ({
        name: 'Greeting',
        contains: [{ className: 'keyword', begin: /\bhello\b/ }],
      }));
      registerSyntax('greeting', loader, { extensions: ['.greet'] });

      expect(detectSyntax('file.greet')).toBe('greeting');
      expect(detectViewerType('file.greet')).toBe('text');
      expect(await highlightCode('hello world', 'greeting')).toBe('<span class="hljs-keyword">hello</span> world');
      await highlightCode('hello again', 'greeting');
      expect(loader).toHaveBeenCalledTimes(1);
    });
  });
  describe('copy and share', () => {
    const stubs = [];

    /** Defines a property of `navigator` for the test (restored in afterEach). */
    function stubNavigator(name, value) {
      const own = Object.getOwnPropertyDescriptor(navigator, name);
      stubs.push(() => (own ? Object.defineProperty(navigator, name, own) : delete navigator[name]));
      Object.defineProperty(navigator, name, { value, configurable: true, writable: true });
    }

    /** A clipboard whose `write()` reads every item, like the browser does. */
    function mockClipboard() {
      const clipboard = {
        items: [],
        write: vi.fn(async (items) => {
          for (const item of items) {
            for (const type of item.types) {
              clipboard.items.push(await item.getType(type));
            }
          }
        }),
        writeText: vi.fn(async () => {}),
      };
      stubNavigator('clipboard', clipboard);
      return clipboard;
    }

    function mockShare({ canShare = true, share = async () => {} } = {}) {
      const mocks = { share: vi.fn(share), canShare: vi.fn(() => canShare) };
      stubNavigator('share', mocks.share);
      stubNavigator('canShare', mocks.canShare);
      return mocks;
    }

    function copyButton(el) { return el.shadowRoot.querySelector('.Copy-button'); }
    function shareButton(el) { return el.shadowRoot.querySelector('.Share-button'); }

    afterEach(() => {
      stubs.splice(0).reverse().forEach((restore) => restore());
    });

    it('copies the loaded text as plain text, without the highlighting', async () => {
      const clipboard = mockClipboard();
      mockFetch('const a = "<b>";\n');
      const { el } = await renderViewer('src="code.js"');
      await vi.waitFor(() => expect(el.resolvedSyntax).toBe('javascript'));
      const copied = waitForEvent(el, 'dile-text-viewer-copied');

      copyButton(el).click();

      expect((await copied).detail).toEqual({ type: 'text/plain' });
      expect(clipboard.writeText).toHaveBeenCalledWith('const a = "<b>";\n');
      expect(clipboard.write).not.toHaveBeenCalled();
      expect(copyButton(el).getAttribute('aria-label')).toBe('Copy text');
    });

    it('copies with the C key', async () => {
      const clipboard = mockClipboard();
      mockFetch('Hello');
      const { el } = await renderViewer();
      el.dispatchEvent(new MouseEvent('mouseenter'));

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', bubbles: true }));

      expect(clipboard.writeText).toHaveBeenCalledWith('Hello');
    });

    it('hides the copy button when writeText is not available, or with hide-copy', async () => {
      stubNavigator('clipboard', undefined);
      mockFetch('Hello');
      let { el } = await renderViewer();
      expect(copyButton(el)).toBeNull();

      mockClipboard();
      ({ el } = await renderViewer('src="notes.txt" hide-copy'));
      expect(copyButton(el)).toBeNull();
    });

    it('shares the text file', async () => {
      const mocks = mockShare();
      mockFetch('Hello');
      const { el } = await renderViewer('src="files/notes.txt"');
      await vi.waitFor(() => expect(shareButton(el)).toBeTruthy());
      const shared = waitForEvent(el, 'dile-text-viewer-shared');

      shareButton(el).click();

      const { file } = (await shared).detail;
      expect(file.name).toBe('notes.txt');
      expect(file.type).toBe('text/plain');
      expect(await file.text()).toBe('Hello');
      expect(mocks.share).toHaveBeenCalledTimes(1);
    });
  });
});
