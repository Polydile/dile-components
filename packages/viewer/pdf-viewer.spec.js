import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

const { mockGetDocument } = vi.hoisted(() => {
  return { mockGetDocument: vi.fn() };
});

vi.mock('pdfjs-dist', () => ({
  GlobalWorkerOptions: {},
  getDocument: (...args) => mockGetDocument(...args),
}));

import './pdf-viewer.js';

describe('dile-pdf-viewer', () => {
  function createFakePdfDocument({ numPages = 3 } = {}) {
    return {
      numPages,
      getPage: vi.fn(async () => ({
        getViewport: ({ scale }) => ({ width: 200 * scale, height: 300 * scale }),
        render: () => ({ promise: Promise.resolve() }),
      })),
      getData: vi.fn(async () => new Uint8Array([1, 2, 3, 4])),
      destroy: vi.fn(async () => {}),
    };
  }

  function mockSuccessfulLoad(options) {
    const fakeDoc = createFakePdfDocument(options);
    mockGetDocument.mockReturnValue({ promise: Promise.resolve(fakeDoc) });
    return fakeDoc;
  }

  function mockFailedLoad(error = new Error('network error')) {
    mockGetDocument.mockReturnValue({ promise: Promise.reject(error) });
  }

  function createDeferred() {
    let resolve;
    const promise = new Promise((res) => { resolve = res; });
    return { promise, resolve };
  }

  function waitForEvent(el, eventName) {
    return new Promise((resolve) => {
      el.addEventListener(eventName, (e) => resolve(e), { once: true });
    });
  }

  function waitForTranslations(el) {
    return new Promise((resolve) => {
      const check = () => {
        if (el.translations && el.translations.previous_page) {
          resolve();
        } else {
          setTimeout(check, 10);
        }
      };
      check();
    });
  }

  function prevButton(el) { return el.shadowRoot.querySelector('button:has(dile-lucide-icon-chevron-left)'); }
  function nextButton(el) { return el.shadowRoot.querySelector('button:has(dile-lucide-icon-chevron-right)'); }
  function zoomOutButton(el) { return el.shadowRoot.querySelector('button:has(dile-lucide-icon-zoom-out)'); }
  function zoomInButton(el) { return el.shadowRoot.querySelector('button:has(dile-lucide-icon-zoom-in)'); }
  function downloadButton(el) { return el.shadowRoot.querySelector('button:has(dile-lucide-icon-download)'); }

  async function renderViewer(attrs = 'src="fake.pdf"') {
    document.body.innerHTML = `<dile-pdf-viewer ${attrs}></dile-pdf-viewer>`;
    const el = document.body.querySelector('dile-pdf-viewer');
    await waitForEvent(el, 'dile-pdf-viewer-opened');
    await waitForTranslations(el);
    await el.updateComplete;
    return el;
  }

  async function renderViewerWithError(attrs = 'src="fake.pdf"') {
    document.body.innerHTML = `<dile-pdf-viewer ${attrs}></dile-pdf-viewer>`;
    const el = document.body.querySelector('dile-pdf-viewer');
    await waitForEvent(el, 'dile-pdf-viewer-error');
    await waitForTranslations(el);
    await el.updateComplete;
    return el;
  }

  beforeEach(() => {
    mockGetDocument.mockReset();
    mockSuccessfulLoad();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('wraps the toolbar when the buttons do not fit, instead of overflowing', async () => {
    const el = await renderViewer('src="fake.pdf" fit="width"');
    const toolbar = el.shadowRoot.querySelector('.Toolbar');
    const top = (button) => Math.round(button.getBoundingClientRect().top);

    el.style.width = '900px';
    expect(top(downloadButton(el))).toBe(top(prevButton(el)));

    el.style.width = '300px';
    expect(top(downloadButton(el))).toBeGreaterThan(top(prevButton(el)));
    expect(toolbar.scrollWidth).toBeLessThanOrEqual(toolbar.clientWidth);
  });

  it('shows a loading notice while the document is being fetched', async () => {
    const deferred = createDeferred();
    mockGetDocument.mockReturnValue({ promise: deferred.promise });

    document.body.innerHTML = '<dile-pdf-viewer src="fake.pdf"></dile-pdf-viewer>';
    const el = document.body.querySelector('dile-pdf-viewer');
    await waitForTranslations(el);
    await el.updateComplete;

    expect(el.loading).toBe(true);
    expect(el.shadowRoot.querySelector('canvas').hidden).toBe(true);
    expect(el.shadowRoot.querySelector('.Notice').textContent).toContain('Loading');

    deferred.resolve(createFakePdfDocument({ numPages: 2 }));
    await waitForEvent(el, 'dile-pdf-viewer-opened');
  });

  it('loads the document and renders the first page', async () => {
    mockSuccessfulLoad({ numPages: 5 });
    const el = await renderViewer();

    expect(el.loading).toBe(false);
    expect(el.numPages).toBe(5);
    expect(el.page).toBe(1);
    expect(el.shadowRoot.querySelector('canvas').hidden).toBe(false);
    expect(el.shadowRoot.querySelector('.Toolbar-pageInfo').textContent).toContain('Page 1 / 5');
  });

  it('dispatches dile-pdf-viewer-opened with the page count', async () => {
    mockSuccessfulLoad({ numPages: 4 });
    document.body.innerHTML = '<dile-pdf-viewer src="fake.pdf"></dile-pdf-viewer>';
    const el = document.body.querySelector('dile-pdf-viewer');

    const event = await waitForEvent(el, 'dile-pdf-viewer-opened');

    expect(event.detail.numPages).toBe(4);
  });

  it('shows an error notice and dispatches dile-pdf-viewer-error when loading fails', async () => {
    const error = new Error('boom');
    mockFailedLoad(error);
    document.body.innerHTML = '<dile-pdf-viewer src="fake.pdf"></dile-pdf-viewer>';
    const el = document.body.querySelector('dile-pdf-viewer');

    const event = await waitForEvent(el, 'dile-pdf-viewer-error');
    await el.updateComplete;

    expect(event.detail.error).toBe(error);
    expect(el.loading).toBe(false);
    expect(el.shadowRoot.querySelector('canvas').hidden).toBe(true);
    expect(el.shadowRoot.querySelector('.Notice').textContent.length).toBeGreaterThan(0);
  });

  it('disables the previous page button on the first page and enables it after navigating', async () => {
    mockSuccessfulLoad({ numPages: 3 });
    const el = await renderViewer();

    expect(prevButton(el).disabled).toBe(true);

    nextButton(el).click();
    await el.updateComplete;

    expect(prevButton(el).disabled).toBe(false);
  });

  it('navigates to the next page and dispatches dile-pdf-viewer-page-changed', async () => {
    mockSuccessfulLoad({ numPages: 3 });
    const el = await renderViewer();

    let detail = null;
    el.addEventListener('dile-pdf-viewer-page-changed', (e) => { detail = e.detail; });

    nextButton(el).click();
    await el.updateComplete;

    expect(el.page).toBe(2);
    expect(detail).toEqual({ page: 2, numPages: 3 });
    expect(el.shadowRoot.querySelector('.Toolbar-pageInfo').textContent).toContain('Page 2 / 3');
  });

  it('disables the next page button on the last page and does not advance further', async () => {
    mockSuccessfulLoad({ numPages: 2 });
    const el = await renderViewer();

    nextButton(el).click();
    await el.updateComplete;
    expect(el.page).toBe(2);
    expect(nextButton(el).disabled).toBe(true);

    let dispatched = false;
    el.addEventListener('dile-pdf-viewer-page-changed', () => { dispatched = true; });

    nextButton(el).click();
    await el.updateComplete;

    expect(el.page).toBe(2);
    expect(dispatched).toBe(false);
  });

  it('does not go below the first page when clicking previous', async () => {
    mockSuccessfulLoad({ numPages: 3 });
    const el = await renderViewer();

    let dispatched = false;
    el.addEventListener('dile-pdf-viewer-page-changed', () => { dispatched = true; });

    prevButton(el).click();
    await el.updateComplete;

    expect(el.page).toBe(1);
    expect(dispatched).toBe(false);
  });

  it('zooms in and out within the allowed scale range', async () => {
    const el = await renderViewer();
    el.scale = 1.2;
    await el.updateComplete;

    zoomInButton(el).click();
    expect(el.scale).toBe(1.4);

    zoomOutButton(el).click();
    zoomOutButton(el).click();
    expect(el.scale).toBe(1.0);
  });

  it('disables the zoom-in button at the maximum scale', async () => {
    const el = await renderViewer();
    el.scale = 3;
    await el.updateComplete;

    expect(zoomInButton(el).disabled).toBe(true);

    zoomInButton(el).click();
    expect(el.scale).toBe(3);
  });

  it('disables the zoom-out button at the minimum scale', async () => {
    const el = await renderViewer();
    el.scale = 0.5;
    await el.updateComplete;

    expect(zoomOutButton(el).disabled).toBe(true);

    zoomOutButton(el).click();
    expect(el.scale).toBe(0.5);
  });

  it('only handles keyboard shortcuts while the component has focus or is hovered', async () => {
    mockSuccessfulLoad({ numPages: 3 });
    const el = await renderViewer();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(el.page).toBe(1);

    el.dispatchEvent(new MouseEvent('mouseenter'));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(el.page).toBe(2);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(el.page).toBe(1);

    el.dispatchEvent(new MouseEvent('mouseleave'));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(el.page).toBe(1);
  });

  it('advances to the next page when pressing Space and goes back with Shift+Space', async () => {
    mockSuccessfulLoad({ numPages: 3 });
    const el = await renderViewer();
    el.dispatchEvent(new MouseEvent('mouseenter'));

    document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    expect(el.page).toBe(2);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', shiftKey: true }));
    expect(el.page).toBe(1);
  });

  it('navigates with ArrowUp and ArrowDown as previous/next page', async () => {
    mockSuccessfulLoad({ numPages: 3 });
    const el = await renderViewer();
    el.dispatchEvent(new MouseEvent('mouseenter'));

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    expect(el.page).toBe(2);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    expect(el.page).toBe(1);
  });

  it('jumps to the first and last page with Home and End', async () => {
    mockSuccessfulLoad({ numPages: 5 });
    const el = await renderViewer();
    el.dispatchEvent(new MouseEvent('mouseenter'));

    const detail = [];
    el.addEventListener('dile-pdf-viewer-page-changed', (e) => detail.push(e.detail));

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    expect(el.page).toBe(5);
    expect(detail.at(-1)).toEqual({ page: 5, numPages: 5 });

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    expect(el.page).toBe(1);
    expect(detail.at(-1)).toEqual({ page: 1, numPages: 5 });
  });

  it('respects page bounds for Home and End without emitting redundant events', async () => {
    mockSuccessfulLoad({ numPages: 3 });
    const el = await renderViewer();
    el.dispatchEvent(new MouseEvent('mouseenter'));

    let changes = 0;
    el.addEventListener('dile-pdf-viewer-page-changed', () => { changes += 1; });

    // Already on the first page -> Home is a no-op
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    expect(el.page).toBe(1);
    expect(changes).toBe(0);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    expect(el.page).toBe(3);
    expect(changes).toBe(1);

    // Already on the last page -> End is a no-op
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    expect(el.page).toBe(3);
    expect(changes).toBe(1);
  });

  it('calls preventDefault for handled keys and leaves unrelated keys untouched', async () => {
    mockSuccessfulLoad({ numPages: 3 });
    const el = await renderViewer();
    el.dispatchEvent(new MouseEvent('mouseenter'));

    const handled = new KeyboardEvent('keydown', { key: ' ', cancelable: true });
    document.dispatchEvent(handled);
    expect(handled.defaultPrevented).toBe(true);

    const ignored = new KeyboardEvent('keydown', { key: 'a', cancelable: true });
    document.dispatchEvent(ignored);
    expect(ignored.defaultPrevented).toBe(false);
  });

  it('does not act on keyboard shortcuts coming from a form field', async () => {
    mockSuccessfulLoad({ numPages: 3 });
    const el = await renderViewer();
    el.dispatchEvent(new MouseEvent('mouseenter'));

    const input = document.createElement('input');
    document.body.appendChild(input);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }));

    expect(el.page).toBe(1);
    input.remove();
  });

  it('does not trigger an extra page change when Space is pressed on a toolbar button', async () => {
    mockSuccessfulLoad({ numPages: 3 });
    const el = await renderViewer();
    el.dispatchEvent(new MouseEvent('mouseenter'));

    nextButton(el).dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, composed: true }));

    expect(el.page).toBe(1);
  });

  it('ignores Space and End shortcuts while the component is neither focused nor hovered', async () => {
    mockSuccessfulLoad({ numPages: 3 });
    const el = await renderViewer();

    expect(el._isComponentFocused).toBe(false);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    expect(el.page).toBe(1);
  });

  it('exposes the keyboard shortcut list through aria-description, translated per language', async () => {
    mockSuccessfulLoad({ numPages: 3 });
    const el = await renderViewer();

    const description = el.shadowRoot.querySelector('[role="region"]').getAttribute('aria-description');
    expect(description).toContain('Shift+Space');
    expect(description).toContain('Home');
    expect(description).toContain('End');

    mockSuccessfulLoad({ numPages: 3 });
    const elEs = await renderViewer('src="fake.pdf" language="es"');
    const descriptionEs = elEs.shadowRoot.querySelector('[role="region"]').getAttribute('aria-description');
    expect(descriptionEs).toContain('Mayús+Espacio');
    expect(descriptionEs).toContain('Inicio');
    expect(descriptionEs).toContain('Fin');
  });

  it('triggers a browser download with the configured filename and dispatches lifecycle events', async () => {
    const el = await renderViewer('src="fake.pdf" filename="report.pdf"');

    let clickedAnchor = null;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      clickedAnchor = this;
    });

    const requested = waitForEvent(el, 'dile-pdf-viewer-download-requested');
    const downloaded = waitForEvent(el, 'dile-pdf-viewer-downloaded');

    downloadButton(el).click();

    await requested;
    await downloaded;

    expect(clickedAnchor).toBeTruthy();
    expect(clickedAnchor.download).toBe('report.pdf');
    expect(clickedAnchor.href).toContain('blob:');
  });

  it('renders the page on the canvas of the component with the canvas parameter of PDF.js', async () => {
    const render = vi.fn(() => ({ promise: Promise.resolve() }));
    const doc = createFakePdfDocument();
    doc.getPage = vi.fn(async () => ({
      getViewport: ({ scale }) => ({ width: 200 * scale, height: 300 * scale }),
      render,
    }));
    mockGetDocument.mockReturnValue({ promise: Promise.resolve(doc) });
    const el = await renderViewer();

    const params = render.mock.calls.at(-1)[0];
    expect(params.canvas).toBe(el.shadowRoot.querySelector('canvas'));
    expect(params.canvasContext).toBeUndefined();
  });

  describe('download name', () => {
    async function downloadName(el) {
      let clickedAnchor = null;
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
        clickedAnchor = this;
      });
      await el.download();
      return clickedAnchor.download;
    }

    it('takes the name from src when filename is empty', async () => {
      const el = await renderViewer('src="/files/annual%20report.pdf?v=2"');
      expect(el.filename).toBe('');
      expect(await downloadName(el)).toBe('annual report.pdf');
    });

    it('uses "document.pdf" when src has no name', async () => {
      const el = await renderViewer('src="blob:http://localhost/1234"');
      expect(await downloadName(el)).toBe('document.pdf');
    });
  });

  describe('hide-download', () => {
    function toolbarButtons(el) {
      return [...el.shadowRoot.querySelectorAll('.Toolbar button')];
    }

    it('renders the download button by default', async () => {
      const el = await renderViewer();

      expect(el.hideDownload).toBe(false);
      expect(downloadButton(el)).toBeTruthy();
      expect(toolbarButtons(el)).toHaveLength(7);
    });

    it('does not render the download button with the hide-download attribute and keeps the rest of the toolbar', async () => {
      const el = await renderViewer('src="fake.pdf" hide-download');

      expect(el.hideDownload).toBe(true);
      expect(downloadButton(el)).toBeNull();
      expect(toolbarButtons(el).map((b) => b.getAttribute('aria-label'))).toEqual([
        'Previous page', 'Next page', 'Zoom out', 'Zoom in', 'Full screen', 'Copy page as image',
      ]);
      expect(el.shadowRoot.querySelector('.Toolbar-spacer')).toBeTruthy();
      expect(el.shadowRoot.querySelector('[role="region"]').getAttribute('aria-description')).toContain('Home');
    });

    it('re-renders when hideDownload changes at runtime', async () => {
      const el = await renderViewer();

      el.hideDownload = true;
      await el.updateComplete;
      expect(downloadButton(el)).toBeNull();

      el.removeAttribute('hide-download');
      el.hideDownload = false;
      await el.updateComplete;
      expect(downloadButton(el)).toBeTruthy();

      el.setAttribute('hide-download', '');
      await el.updateComplete;
      expect(downloadButton(el)).toBeNull();
    });

    it('keeps download() working when called programmatically', async () => {
      const el = await renderViewer('src="fake.pdf" filename="report.pdf" hide-download');

      let clickedAnchor = null;
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
        clickedAnchor = this;
      });
      const downloaded = waitForEvent(el, 'dile-pdf-viewer-downloaded');

      await el.download();
      await downloaded;

      expect(clickedAnchor).toBeTruthy();
      expect(clickedAnchor.download).toBe('report.pdf');
    });

    it('keeps the keyboard shortcuts working', async () => {
      mockSuccessfulLoad({ numPages: 3 });
      const el = await renderViewer('src="fake.pdf" hide-download');
      el.dispatchEvent(new MouseEvent('mouseenter'));

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
      expect(el.page).toBe(3);
    });
  });

  describe('full screen and zoom shortcuts', () => {
    function fullscreenButton(el) { return el.shadowRoot.querySelector('button:has(dile-lucide-icon-maximize), button:has(dile-lucide-icon-minimize)'); }

    it('renders the full screen button, unless hide-fullscreen is set', async () => {
      const el = await renderViewer();
      expect(fullscreenButton(el).getAttribute('aria-label')).toBe('Full screen');
      expect(fullscreenButton(el).getAttribute('aria-pressed')).toBe('false');

      const hidden = await renderViewer('src="fake.pdf" hide-fullscreen');
      expect(fullscreenButton(hidden)).toBeNull();
    });

    it('requests full screen for the component when clicking the button', async () => {
      const el = await renderViewer();
      const request = vi.spyOn(el, 'requestFullscreen').mockResolvedValue();

      fullscreenButton(el).click();

      expect(request).toHaveBeenCalled();
    });

    it('zooms with the plus and minus keys', async () => {
      const el = await renderViewer();
      el.dispatchEvent(new MouseEvent('mouseenter'));

      document.dispatchEvent(new KeyboardEvent('keydown', { key: '+' }));
      expect(el.scale).toBe(1.4);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '-' }));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '-' }));
      expect(el.scale).toBe(1);

      // Ctrl + key is left to the browser zoom
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '+', ctrlKey: true }));
      expect(el.scale).toBe(1);
    });
  });

  it('renders toolbar labels in English by default', async () => {
    const el = await renderViewer();

    expect(prevButton(el).getAttribute('aria-label')).toBe('Previous page');
    expect(downloadButton(el).getAttribute('aria-label')).toBe('Download');
  });

  it('renders toolbar labels in Spanish when language="es"', async () => {
    mockSuccessfulLoad({ numPages: 5 });
    const el = await renderViewer('src="fake.pdf" language="es"');

    expect(prevButton(el).getAttribute('aria-label')).toBe('Página anterior');
    expect(downloadButton(el).getAttribute('aria-label')).toBe('Descargar');
    expect(el.shadowRoot.querySelector('.Toolbar-pageInfo').textContent).toContain('Página 1 / 5');
    expect(el.shadowRoot.querySelector('canvas').getAttribute('aria-label')).toBe('Página 1 / 5');
  });

  it('removes the accessible announcer element from the document when disconnected', async () => {
    const el = await renderViewer();

    expect(document.body.querySelector('[aria-live="polite"]')).toBeTruthy();

    el.remove();

    expect(document.body.querySelector('[aria-live="polite"]')).toBeNull();
  });

  describe('pan and zoom', () => {
    const PAN_ATTRS = 'src="fake.pdf" style="width: 300px; --dile-pdf-viewer-canvas-max-height: 200px;"';

    function wrapper(el) { return el.shadowRoot.querySelector('.Canvas-wrapper'); }
    function canvas(el) { return el.shadowRoot.querySelector('canvas'); }

    function pointer(el, type, x, y, options = {}) {
      const event = new PointerEvent(type, {
        bubbles: true, composed: true, cancelable: true,
        pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, clientY: y,
        ...options,
      });
      wrapper(el).dispatchEvent(event);
      return event;
    }

    function wrapperCenter(el) {
      const w = wrapper(el);
      const rect = w.getBoundingClientRect();
      return { x: rect.left + w.clientLeft + w.clientWidth / 2, y: rect.top + w.clientTop + w.clientHeight / 2 };
    }

    async function setScale(el, scale) {
      el.scale = scale;
      await el.updateComplete;
      await vi.waitFor(() => expect(canvas(el).width).toBe(200 * scale));
      await el.updateComplete;
    }

    it('drags the visible part of the page when it overflows the canvas area', async () => {
      const el = await renderViewer(PAN_ATTRS);
      await setScale(el, 3);
      const w = wrapper(el);
      w.scrollLeft = 100;
      w.scrollTop = 100;
      await el.updateComplete;

      expect(w.classList.contains('is-pannable')).toBe(true);

      const down = pointer(el, 'pointerdown', 150, 100);
      await el.updateComplete;
      expect(down.defaultPrevented).toBe(true);
      expect(w.classList.contains('is-panning')).toBe(true);

      pointer(el, 'pointermove', 110, 70);
      expect(w.scrollLeft).toBe(140);
      expect(w.scrollTop).toBe(130);

      pointer(el, 'pointerup', 110, 70);
      await el.updateComplete;
      expect(w.classList.contains('is-panning')).toBe(false);

      pointer(el, 'pointermove', 0, 0);
      expect(w.scrollLeft).toBe(140);
    });

    it('does not pan when the page fits in the canvas area', async () => {
      const el = await renderViewer('src="fake.pdf" style="width: 600px;"');
      await setScale(el, 1);
      const w = wrapper(el);

      expect(w.classList.contains('is-pannable')).toBe(false);
      const down = pointer(el, 'pointerdown', 100, 100);
      expect(down.defaultPrevented).toBe(false);
    });

    it('does not pan with the disable-pan attribute', async () => {
      const el = await renderViewer(`${PAN_ATTRS} disable-pan`);
      await setScale(el, 3);
      const w = wrapper(el);
      w.scrollLeft = 100;

      expect(el.disablePan).toBe(true);
      expect(w.classList.contains('is-pannable')).toBe(false);
      pointer(el, 'pointerdown', 150, 100);
      pointer(el, 'pointermove', 50, 100);
      expect(w.scrollLeft).toBe(100);
    });

    it('leaves touch input to the native scroll', async () => {
      const el = await renderViewer(PAN_ATTRS);
      await setScale(el, 3);
      const w = wrapper(el);
      w.scrollLeft = 100;

      const down = pointer(el, 'pointerdown', 150, 100, { pointerType: 'touch' });
      pointer(el, 'pointermove', 50, 100, { pointerType: 'touch' });
      expect(down.defaultPrevented).toBe(false);
      expect(w.scrollLeft).toBe(100);
    });

    it('keeps the point at the center of the visible area in place when zooming', async () => {
      const el = await renderViewer(PAN_ATTRS);
      await setScale(el, 2);
      const w = wrapper(el);
      w.scrollLeft = 150;
      w.scrollTop = 250;

      const pointAtCenter = () => {
        const rect = canvas(el).getBoundingClientRect();
        const center = wrapperCenter(el);
        return { x: (center.x - rect.left) / rect.width, y: (center.y - rect.top) / rect.height };
      };
      const before = pointAtCenter();

      zoomInButton(el).click();
      await el.updateComplete;
      await vi.waitFor(() => expect(canvas(el).width).toBe(440));

      const after = pointAtCenter();
      expect(after.x).toBeCloseTo(before.x, 2);
      expect(after.y).toBeCloseTo(before.y, 2);
    });
  });

  describe('fit and HiDPI rendering', () => {
    function wrapper(el) { return el.shadowRoot.querySelector('.Canvas-wrapper'); }
    function canvas(el) { return el.shadowRoot.querySelector('canvas'); }
    function fitButton(el) { return el.shadowRoot.querySelector('button:has(dile-lucide-icon-shrink)'); }
    const MARGIN = 16;

    function cssWidth(el) { return canvas(el).getBoundingClientRect().width; }
    function cssHeight(el) { return canvas(el).getBoundingClientRect().height; }

    async function waitForFitWidth(el) {
      await vi.waitFor(() => expect(cssWidth(el)).toBeCloseTo(wrapper(el).clientWidth - 2 * MARGIN, 0));
      await el.updateComplete;
    }

    it('keeps the fixed scale and renders no fit button by default', async () => {
      const el = await renderViewer('src="fake.pdf" style="width: 400px;"');

      expect(el.fit).toBe('');
      expect(el.scale).toBe(1.2);
      expect(cssWidth(el)).toBe(240);
      expect(fitButton(el)).toBeNull();
    });

    it('fills the width of the canvas area with fit="width"', async () => {
      const el = await renderViewer('src="fake.pdf" fit="width" style="width: 400px;"');
      await waitForFitWidth(el);

      // 400px - 2px of borders - 2 * 16px of margin, for a page 200 points wide
      expect(el.scale).toBeCloseTo(366 / 200, 3);
      expect(wrapper(el).scrollWidth).toBe(wrapper(el).clientWidth);
      expect(fitButton(el).getAttribute('aria-label')).toBe('Fit to width');
      expect(fitButton(el).disabled).toBe(true);
    });

    it('fits the whole page in the max height of the canvas area with fit="page"', async () => {
      const el = await renderViewer('src="fake.pdf" fit="page" style="width: 600px; --dile-pdf-viewer-canvas-max-height: 300px;"');
      await vi.waitFor(() => expect(cssHeight(el)).toBeCloseTo(300 - 2 * MARGIN, 0));

      expect(el.scale).toBeCloseTo(268 / 300, 3);
      expect(wrapper(el).scrollHeight).toBe(wrapper(el).clientHeight);
      expect(wrapper(el).scrollWidth).toBe(wrapper(el).clientWidth);
      expect(fitButton(el).getAttribute('aria-label')).toBe('Fit the whole page');
    });

    it('fits the whole page to the screen in full screen, ignoring the max height and display set from outside', async () => {
      const style = document.createElement('style');
      style.textContent = 'dile-pdf-viewer { display: block; --dile-pdf-viewer-canvas-max-height: 300px; }';
      document.head.append(style);
      try {
        const el = await renderViewer('src="fake.pdf" fit="page"');
        await vi.waitFor(() => expect(cssHeight(el)).toBeCloseTo(300 - 2 * MARGIN, 0));

        const changed = waitForEvent(el, 'dile-pdf-viewer-fullscreen-changed');
        await userEvent.click(el.shadowRoot.querySelector('button[aria-pressed]'));
        await changed;

        expect(document.fullscreenElement).toBe(el);
        const toolbar = el.shadowRoot.querySelector('.Toolbar').getBoundingClientRect();
        expect(Math.round(toolbar.height + wrapper(el).getBoundingClientRect().height)).toBe(window.innerHeight);
        // The page (200 x 300 points) fits the width and the height of the screen, not the 300px max height.
        const fullscreenFit = () => Math.min(
          (wrapper(el).clientWidth - 2 * MARGIN) / 200,
          (wrapper(el).clientHeight - 2 * MARGIN) / 300,
        );
        await vi.waitFor(() => expect(cssHeight(el)).toBeCloseTo(300 * fullscreenFit(), 0));
        expect(cssHeight(el)).toBeGreaterThan(300);

        await document.exitFullscreen();
        await vi.waitFor(() => expect(cssHeight(el)).toBeCloseTo(300 - 2 * MARGIN, 0));
      } finally {
        style.remove();
      }
    });

    it('fits the width with fit="page" when the canvas area has no max height', async () => {
      const el = await renderViewer('src="fake.pdf" fit="page" style="width: 400px;"');
      await waitForFitWidth(el);
    });

    it('fits again when the viewer changes size', async () => {
      const el = await renderViewer('src="fake.pdf" fit="width" style="width: 400px;"');
      await waitForFitWidth(el);

      el.style.width = '300px';
      await vi.waitFor(() => expect(el.scale).toBeCloseTo(266 / 200, 3));
      await waitForFitWidth(el);
    });

    it('fits each page when the pages have different sizes', async () => {
      const fakeDoc = mockSuccessfulLoad({ numPages: 2 });
      fakeDoc.getPage.mockImplementation(async (number) => ({
        getViewport: ({ scale }) => ({ width: (number === 1 ? 200 : 400) * scale, height: 300 * scale }),
        render: () => ({ promise: Promise.resolve() }),
      }));
      const el = await renderViewer('src="fake.pdf" fit="width" style="width: 400px;"');
      await waitForFitWidth(el);
      expect(el.scale).toBeCloseTo(366 / 200, 3);

      el.nextPage();
      await vi.waitFor(() => expect(el.scale).toBeCloseTo(366 / 400, 3));
      await waitForFitWidth(el);
    });

    it('keeps the zoom of the user until the page is fitted again with the button', async () => {
      const el = await renderViewer('src="fake.pdf" fit="width" style="width: 400px;"');
      await waitForFitWidth(el);
      const fitted = el.scale;

      zoomInButton(el).click();
      await el.updateComplete;
      expect(el.scale).toBeCloseTo(fitted + 0.2, 2);
      expect(el.fit).toBe('width');
      expect(fitButton(el).disabled).toBe(false);

      el.style.width = '300px';
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      await el.updateComplete;
      expect(el.scale).toBeCloseTo(fitted + 0.2, 2);

      fitButton(el).click();
      await el.updateComplete;
      expect(el.scale).toBeCloseTo(266 / 200, 3);
      expect(fitButton(el).disabled).toBe(true);
      await waitForFitWidth(el);
    });

    it('stops fitting when scale is set from outside', async () => {
      const el = await renderViewer('src="fake.pdf" fit="width" style="width: 400px;"');
      await waitForFitWidth(el);

      el.scale = 1;
      await el.updateComplete;
      el.style.width = '300px';
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      expect(el.scale).toBe(1);
    });

    it('fits the page again with the 0 key, only when fit is set', async () => {
      const el = await renderViewer('src="fake.pdf" fit="width" style="width: 400px;"');
      await waitForFitWidth(el);
      el.dispatchEvent(new MouseEvent('mouseenter'));

      document.dispatchEvent(new KeyboardEvent('keydown', { key: '-' }));
      expect(el.scale).toBeCloseTo(366 / 200 - 0.2, 2);
      const event = new KeyboardEvent('keydown', { key: '0', cancelable: true });
      document.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
      expect(el.scale).toBeCloseTo(366 / 200, 3);

      const plain = await renderViewer('src="fake.pdf"');
      plain.dispatchEvent(new MouseEvent('mouseenter'));
      const ignored = new KeyboardEvent('keydown', { key: '0', cancelable: true });
      document.dispatchEvent(ignored);
      expect(ignored.defaultPrevented).toBe(false);
      expect(plain.scale).toBe(1.2);
    });

    it('starts fitting when fit is set after the load', async () => {
      const el = await renderViewer('src="fake.pdf" style="width: 400px;"');
      expect(el.scale).toBe(1.2);

      el.fit = 'width';
      await el.updateComplete;
      await waitForFitWidth(el);
      expect(el.scale).toBeCloseTo(366 / 200, 3);
    });

    it('mentions the 0 key in the keyboard shortcuts only with fit', async () => {
      const el = await renderViewer('src="fake.pdf" fit="page"');
      expect(el.shadowRoot.querySelector('.Toolbar').getAttribute('aria-description')).toContain('0 to fit the page');

      const plain = await renderViewer('src="fake.pdf"');
      expect(plain.shadowRoot.querySelector('.Toolbar').getAttribute('aria-description')).not.toContain('0 to fit');
    });

    it('translates the fit button', async () => {
      const el = await renderViewer('src="fake.pdf" fit="width" language="es"');
      expect(fitButton(el).getAttribute('aria-label')).toBe('Ajustar al ancho');
    });

    describe('with a devicePixelRatio of 2', () => {
      let descriptor;
      beforeEach(() => {
        descriptor = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
        Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => 2 });
      });
      afterEach(() => {
        if (descriptor) {
          Object.defineProperty(window, 'devicePixelRatio', descriptor);
        } else {
          delete window.devicePixelRatio;
        }
      });

      it('renders the canvas at the pixels of the screen and shows it at the CSS size of the page', async () => {
        const render = vi.fn(() => ({ promise: Promise.resolve() }));
        const fakeDoc = mockSuccessfulLoad();
        fakeDoc.getPage.mockImplementation(async () => ({
          getViewport: ({ scale }) => ({ width: 200 * scale, height: 300 * scale }),
          render,
        }));
        const el = await renderViewer('src="fake.pdf" style="width: 600px;"');

        expect(canvas(el).width).toBe(480);
        expect(canvas(el).height).toBe(720);
        expect(cssWidth(el)).toBe(240);
        expect(cssHeight(el)).toBe(360);
        expect(render.mock.calls.at(-1)[0].transform).toEqual([2, 0, 0, 2, 0, 0]);
      });

      it('keeps the backing size at the CSS size times the ratio when fitting', async () => {
        const el = await renderViewer('src="fake.pdf" fit="width" style="width: 400px;"');
        await waitForFitWidth(el);

        expect(canvas(el).width).toBe(Math.round(cssWidth(el) * 2));
        expect(canvas(el).height).toBe(Math.round(cssHeight(el) * 2));
      });
    });

    it('is passed by dile-viewer to dile-pdf-viewer', async () => {
      await import('./viewer.js');
      document.body.innerHTML = '<dile-viewer src="fake.pdf" fit="page"></dile-viewer>';
      const el = document.body.querySelector('dile-viewer');
      await vi.waitFor(() => expect(el.viewer).toBeTruthy());
      await el.viewer.updateComplete;
      expect(el.viewer.fit).toBe('page');
    });
  });

  describe('scroll position', () => {
    // Page of 200 x 300 points: at 400px wide, the fit to width makes it 549px high.
    const STYLE = 'style="width: 400px; --dile-pdf-viewer-canvas-max-height: 200px;"';

    function wrapper(el) { return el.shadowRoot.querySelector('.Canvas-wrapper'); }
    function canvas(el) { return el.shadowRoot.querySelector('canvas'); }
    function cssWidth(el) { return canvas(el).getBoundingClientRect().width; }

    /** Waits for the renders and the resize observers triggered by the last change. */
    async function settle(el) {
      for (let i = 0; i < 4; i++) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
        await el.updateComplete;
      }
    }

    /** Point of the page (fraction of its height) at the center of the visible area. */
    function centerY(el) {
      const w = wrapper(el).getBoundingClientRect();
      const rect = canvas(el).getBoundingClientRect();
      return (w.top + w.height / 2 - rect.top) / rect.height;
    }

    function mockPageSizes(...sizes) {
      const fakeDoc = mockSuccessfulLoad({ numPages: sizes.length });
      fakeDoc.getPage.mockImplementation(async (number) => ({
        getViewport: ({ scale }) => ({ width: sizes[number - 1][0] * scale, height: sizes[number - 1][1] * scale }),
        render: () => ({ promise: Promise.resolve() }),
      }));
    }

    ['fit="width"', 'fit="page"', 'scale="3"', 'fit="width" scale="3"', ''].forEach((attrs) => {
      it(`opens the document at the top with ${attrs || 'the default scale'}`, async () => {
        const el = await renderViewer(`src="fake.pdf" ${attrs} ${STYLE}`);
        expect(wrapper(el).scrollTop).toBe(0);
        await settle(el);
        expect(wrapper(el).scrollTop).toBe(0);
        if (attrs !== 'fit="page"') {
          expect(wrapper(el).scrollHeight).toBeGreaterThan(wrapper(el).clientHeight);
        }
      });
    });

    it('opens the document at the top when scale changes while loading', async () => {
      const deferred = createDeferred();
      mockGetDocument.mockReturnValue({ promise: deferred.promise });
      document.body.innerHTML = `<dile-pdf-viewer src="fake.pdf" ${STYLE}></dile-pdf-viewer>`;
      const el = document.body.querySelector('dile-pdf-viewer');
      await settle(el);
      el.scale = 2;
      await el.updateComplete;

      const opened = waitForEvent(el, 'dile-pdf-viewer-opened');
      deferred.resolve(createFakePdfDocument());
      await opened;
      await settle(el);
      expect(wrapper(el).scrollTop).toBe(0);
    });

    ['fit="width"', 'scale="2"'].forEach((attrs) => {
      it(`shows a new src from the top with ${attrs}, when the previous document was scrolled`, async () => {
        const el = await renderViewer(`src="fake.pdf" ${attrs} ${STYLE}`);
        await settle(el);
        wrapper(el).scrollTop = 150;
        await settle(el);

        mockPageSizes([400, 900]);
        const opened = waitForEvent(el, 'dile-pdf-viewer-opened');
        el.src = 'other.pdf';
        await opened;
        await settle(el);

        expect(wrapper(el).scrollHeight).toBeGreaterThan(wrapper(el).clientHeight);
        expect(wrapper(el).scrollTop).toBe(0);
      });
    });

    [0, 100].forEach((scrollTop) => {
      it(`does not move the view (scrollTop ${scrollTop}) when fitting a page of another size`, async () => {
        mockPageSizes([200, 300], [400, 900]);
        const el = await renderViewer(`src="fake.pdf" fit="width" ${STYLE}`);
        await settle(el);
        const scale = el.scale;
        wrapper(el).scrollTop = scrollTop;

        el.nextPage();
        await settle(el);

        expect(el.scale).toBeCloseTo(scale / 2, 2);
        expect(wrapper(el).scrollTop).toBe(scrollTop);
      });
    });

    it('stays at the top when the viewer changes width with fit', async () => {
      const el = await renderViewer(`src="fake.pdf" fit="width" ${STYLE}`);
      await settle(el);
      wrapper(el).scrollTop = 0;

      for (const width of [300, 500]) {
        const before = cssWidth(el);
        el.style.width = `${width}px`;
        await settle(el);
        expect(cssWidth(el)).not.toBe(before);
        expect(wrapper(el).scrollTop).toBe(0);
      }
    });

    it('keeps the center of the view when the viewer changes width with fit and it is scrolled', async () => {
      const el = await renderViewer(`src="fake.pdf" fit="width" ${STYLE}`);
      await settle(el);
      wrapper(el).scrollTop = 200;
      const before = centerY(el);

      el.style.width = '500px';
      await settle(el);

      expect(wrapper(el).scrollTop).toBeGreaterThan(200);
      expect(centerY(el)).toBeCloseTo(before, 1);
    });

    it('keeps the center of the view when the user zooms with fit, also from the top', async () => {
      const el = await renderViewer(`src="fake.pdf" fit="width" ${STYLE}`);
      await settle(el);

      for (const scrollTop of [0, 200]) {
        wrapper(el).scrollTop = scrollTop;
        const before = centerY(el);
        zoomInButton(el).click();
        await settle(el);
        expect(wrapper(el).scrollTop).toBeGreaterThan(scrollTop);
        expect(centerY(el)).toBeCloseTo(before, 2);
      }

      wrapper(el).scrollTop = 200;
      const before = centerY(el);
      el.scale = 2.8;
      await settle(el);
      expect(centerY(el)).toBeCloseTo(before, 2);
    });
  });

  describe('changes of src', () => {
    it('loads the new document when src changes, from the first page', async () => {
      mockSuccessfulLoad({ numPages: 5 });
      const el = await renderViewer();
      el.page = 3;
      await el.updateComplete;

      mockSuccessfulLoad({ numPages: 2 });
      const opened = waitForEvent(el, 'dile-pdf-viewer-opened');
      el.src = 'other.pdf';
      const e = await opened;

      expect(e.detail).toEqual({ numPages: 2 });
      expect(mockGetDocument).toHaveBeenCalledTimes(2);
      expect(mockGetDocument.mock.calls[1][0]).toEqual({ url: 'other.pdf' });
      expect(el.page).toBe(1);
      expect(el.numPages).toBe(2);
    });

    it('does not load the same src twice when loadDocument() is called after changing it', async () => {
      const el = await renderViewer();
      el.src = 'other.pdf';
      await el.loadDocument();
      await el.updateComplete;

      expect(mockGetDocument).toHaveBeenCalledTimes(2);
    });

    it('does not reload when src is set to the same value', async () => {
      const el = await renderViewer();
      el.setAttribute('src', 'fake.pdf');
      await el.updateComplete;

      expect(mockGetDocument).toHaveBeenCalledTimes(1);
    });

    it('keeps only the last document when src changes while loading', async () => {
      const el = await renderViewer();
      const slow = createDeferred();
      mockGetDocument.mockReturnValueOnce({ promise: slow.promise });
      el.src = 'slow.pdf';
      await el.updateComplete;

      mockSuccessfulLoad({ numPages: 7 });
      const opened = waitForEvent(el, 'dile-pdf-viewer-opened');
      el.src = 'fast.pdf';
      await opened;
      slow.resolve(createFakePdfDocument({ numPages: 9 }));
      await slow.promise;
      await el.updateComplete;

      expect(el.numPages).toBe(7);
    });

    it('destroys the previous document when src changes', async () => {
      const first = mockSuccessfulLoad();
      const el = await renderViewer();

      const second = mockSuccessfulLoad();
      const opened = waitForEvent(el, 'dile-pdf-viewer-opened');
      el.src = 'other.pdf';
      await opened;

      expect(first.destroy).toHaveBeenCalledTimes(1);
      expect(second.destroy).not.toHaveBeenCalled();
      expect(el.pdfDocument).toBe(second);
    });

    it('destroys a document whose load was dropped, and stops its loading task', async () => {
      const el = await renderViewer();
      const slow = createDeferred();
      const slowTask = { promise: slow.promise, destroy: vi.fn(async () => {}) };
      mockGetDocument.mockReturnValueOnce(slowTask);
      el.src = 'slow.pdf';
      await el.updateComplete;
      await vi.waitFor(() => expect(mockGetDocument).toHaveBeenCalledTimes(2));

      mockSuccessfulLoad();
      const opened = waitForEvent(el, 'dile-pdf-viewer-opened');
      el.src = 'fast.pdf';
      await opened;
      expect(slowTask.destroy).toHaveBeenCalled();

      const late = createFakePdfDocument({ numPages: 9 });
      slow.resolve(late);
      await vi.waitFor(() => expect(late.destroy).toHaveBeenCalled());
    });

    it('shows nothing when src is set to an empty string', async () => {
      const doc = mockSuccessfulLoad({ numPages: 4 });
      const el = await renderViewer();
      el.src = '';
      await el.updateComplete;
      await el.updateComplete;

      expect(doc.destroy).toHaveBeenCalled();
      expect(el.pdfDocument).toBeNull();
      expect(el.numPages).toBe(0);
      expect(el.loading).toBe(false);
      expect(el.errorMessage).toBe('');
      expect(el.shadowRoot.querySelector('canvas').hidden).toBe(true);
      expect(el.shadowRoot.querySelector('.Notice')).toBeNull();
    });

    it('does not show the loading notice without src', async () => {
      document.body.innerHTML = '<dile-pdf-viewer></dile-pdf-viewer>';
      const el = document.body.querySelector('dile-pdf-viewer');
      await waitForTranslations(el);
      await el.updateComplete;

      expect(el.loading).toBe(false);
      expect(el.shadowRoot.querySelector('.Notice')).toBeNull();
      expect(mockGetDocument).not.toHaveBeenCalled();
    });
  });

  describe('disconnection', () => {
    it('destroys the document when disconnected and loads it again when connected back', async () => {
      const doc = mockSuccessfulLoad();
      const el = await renderViewer();

      el.remove();
      expect(doc.destroy).toHaveBeenCalledTimes(1);
      expect(el.pdfDocument).toBeNull();

      const again = mockSuccessfulLoad();
      const opened = waitForEvent(el, 'dile-pdf-viewer-opened');
      document.body.appendChild(el);
      await opened;

      expect(mockGetDocument).toHaveBeenCalledTimes(2);
      expect(el.pdfDocument).toBe(again);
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

    it('copies the current page as a PNG at twice its size, whatever the zoom', async () => {
      const clipboard = mockClipboard();
      const fakeDoc = mockSuccessfulLoad();
      const el = await renderViewer('src="fake.pdf" page="2" scale="0.5"');
      const copied = waitForEvent(el, 'dile-pdf-viewer-copied');

      copyButton(el).click();

      expect((await copied).detail).toEqual({ type: 'image/png' });
      expect(fakeDoc.getPage).toHaveBeenLastCalledWith(2);
      expect(clipboard.items[0].type).toBe('image/png');
      const bitmap = await createImageBitmap(clipboard.items[0]);
      expect([bitmap.width, bitmap.height]).toEqual([400, 600]);
      expect(el._announcer.textContent).toBe('Copied to the clipboard.');
    });

    it('copies with the C key, labels the button and mentions the key in the shortcuts', async () => {
      const clipboard = mockClipboard();
      const el = await renderViewer();
      el.dispatchEvent(new MouseEvent('mouseenter'));
      const copied = waitForEvent(el, 'dile-pdf-viewer-copied');

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'C', shiftKey: true, bubbles: true }));
      await copied;

      expect(clipboard.write).toHaveBeenCalledTimes(1);
      expect(copyButton(el).getAttribute('aria-label')).toBe('Copy page as image');
      expect(el.shadowRoot.querySelector('[role="region"]').getAttribute('aria-description'))
        .toContain('C to copy the current page as an image.');
    });

    it('does not copy with Ctrl+C or Cmd+C', async () => {
      const clipboard = mockClipboard();
      const el = await renderViewer();
      el.dispatchEvent(new MouseEvent('mouseenter'));

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', ctrlKey: true, bubbles: true }));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', metaKey: true, bubbles: true }));

      expect(clipboard.write).not.toHaveBeenCalled();
    });

    it('dispatches dile-pdf-viewer-copy-error when the clipboard rejects', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      const clipboard = mockClipboard();
      clipboard.write.mockRejectedValue(new DOMException('Document is not focused', 'NotAllowedError'));
      const el = await renderViewer();
      const failed = waitForEvent(el, 'dile-pdf-viewer-copy-error');

      expect(await el.copy()).toBe(false);

      expect((await failed).detail.error.name).toBe('NotAllowedError');
      expect(el._announcer.textContent).toBe('Could not copy to the clipboard.');
    });

    it('hides the copy button with hide-copy and when the clipboard cannot be written', async () => {
      mockClipboard();
      let el = await renderViewer('src="fake.pdf" hide-copy');
      expect(copyButton(el)).toBeNull();

      stubNavigator('clipboard', {});
      el = await renderViewer();
      expect(copyButton(el)).toBeNull();
    });

    it('disables the copy button while there is no document', async () => {
      mockClipboard();
      vi.spyOn(console, 'error').mockImplementation(() => {});
      mockFailedLoad();
      const el = await renderViewerWithError();

      expect(copyButton(el).disabled).toBe(true);
    });

    it('shares the PDF file with its file name', async () => {
      const mocks = mockShare();
      const el = await renderViewer('src="fake.pdf" filename="report.pdf"');
      await vi.waitFor(() => expect(shareButton(el)).toBeTruthy());
      const shared = waitForEvent(el, 'dile-pdf-viewer-shared');

      shareButton(el).click();

      const { file } = (await shared).detail;
      expect(file.name).toBe('report.pdf');
      expect(file.type).toBe('application/pdf');
      expect(new Uint8Array(await file.arrayBuffer())).toEqual(new Uint8Array([1, 2, 3, 4]));
      expect(mocks.share).toHaveBeenCalledWith({ files: [file], title: 'report.pdf' });
      expect(shareButton(el).getAttribute('aria-label')).toBe('Share');
    });

    it('does not render the share button when the browser cannot share PDF files, or with hide-share', async () => {
      mockShare({ canShare: false });
      let el = await renderViewer();
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(shareButton(el)).toBeNull();

      stubs.splice(0).reverse().forEach((restore) => restore());
      mockShare();
      el = await renderViewer('src="fake.pdf" hide-share');
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(shareButton(el)).toBeNull();
    });

    it('does not report an error when the user cancels the share sheet', async () => {
      mockShare({ share: async () => { throw new DOMException('Share canceled', 'AbortError'); } });
      const el = await renderViewer();
      await vi.waitFor(() => expect(shareButton(el)).toBeTruthy());
      const onError = vi.fn();
      el.addEventListener('dile-pdf-viewer-share-error', onError);

      expect(await el.share()).toBe(false);
      expect(onError).not.toHaveBeenCalled();
    });

    it('shares the new file after src changes', async () => {
      mockShare();
      const el = await renderViewer('src="fake.pdf" filename="one.pdf"');
      await vi.waitFor(() => expect(shareButton(el)).toBeTruthy());

      const fakeDoc = createFakePdfDocument();
      fakeDoc.getData = vi.fn(async () => new Uint8Array([9]));
      mockGetDocument.mockReturnValue({ promise: Promise.resolve(fakeDoc) });
      const opened = waitForEvent(el, 'dile-pdf-viewer-opened');
      el.src = 'other.pdf';
      el.filename = 'two.pdf';
      await opened;
      const shared = waitForEvent(el, 'dile-pdf-viewer-shared');
      await el.share();

      const { file } = (await shared).detail;
      expect(file.name).toBe('two.pdf');
      expect(new Uint8Array(await file.arrayBuffer())).toEqual(new Uint8Array([9]));
    });
  });
});
