import { describe, it, expect, afterEach, vi } from 'vitest';
import { detectViewerType, viewerTypeFromMime, isHtmlFile, isHtmlMime } from './src/viewerType.js';
import './viewer.js';

describe('detectViewerType', () => {
  it('detects the type from the extension, ignoring query and hash', () => {
    expect(detectViewerType('/files/report.PDF?v=2#page=3')).toBe('pdf');
    expect(detectViewerType('https://example.com/a/photo.jpeg')).toBe('image');
    expect(detectViewerType('notes.md')).toBe('text');
    expect(detectViewerType('archive.zip')).toBe('');
    expect(detectViewerType('/download/123')).toBe('');
    expect(detectViewerType('')).toBe('');
  });

  it('detects the type of data URLs from their MIME type', () => {
    expect(detectViewerType('data:image/svg+xml,<svg></svg>')).toBe('image');
    expect(detectViewerType('data:application/pdf;base64,AAAA')).toBe('pdf');
    expect(detectViewerType('data:text/csv,a,b')).toBe('text');
  });

  it('maps MIME types to viewer types', () => {
    expect(viewerTypeFromMime('application/pdf')).toBe('pdf');
    expect(viewerTypeFromMime('image/webp')).toBe('image');
    expect(viewerTypeFromMime('text/plain; charset=utf-8')).toBe('text');
    expect(viewerTypeFromMime('application/ld+json')).toBe('text');
    expect(viewerTypeFromMime('application/zip')).toBe('');
    expect(viewerTypeFromMime(null)).toBe('');
  });

  it('detects HTML files from their extension or MIME type', () => {
    expect(isHtmlFile('/reports/may.HTML?v=1')).toBe(true);
    expect(isHtmlFile('page.htm')).toBe(true);
    expect(isHtmlFile('page.xhtml')).toBe(true);
    expect(isHtmlFile('notes.md')).toBe(false);
    expect(isHtmlFile('data:text/html,<p>hi</p>')).toBe(false);
    expect(isHtmlMime('text/html; charset=utf-8')).toBe(true);
    expect(isHtmlMime('application/xhtml+xml')).toBe(true);
    expect(isHtmlMime('text/plain')).toBe(false);
  });
});

describe('dile-viewer', () => {
  const PNG = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 20;
    canvas.height = 10;
    return canvas.toDataURL('image/png');
  })();

  function waitForEvent(el, eventName) {
    return new Promise((resolve) => {
      el.addEventListener(eventName, (e) => resolve(e), { once: true });
    });
  }

  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  async function renderViewer(attrs) {
    document.body.innerHTML = `<dile-viewer ${attrs}></dile-viewer>`;
    const el = document.body.querySelector('dile-viewer');
    const event = await waitForEvent(el, 'dile-viewer-type-detected');
    await el.updateComplete;
    return { el, event };
  }

  it('shows an image with dile-image-viewer, passing its properties', async () => {
    document.body.innerHTML = '<dile-viewer alt="Dot" hide-download language="es"></dile-viewer>';
    const el = document.body.querySelector('dile-viewer');
    const detected = waitForEvent(el, 'dile-viewer-type-detected');
    const opened = waitForEvent(el, 'dile-image-viewer-opened');
    el.src = PNG;

    expect((await detected).detail).toEqual({ type: 'image' });
    await opened;
    await el.updateComplete;

    expect(el.resolvedType).toBe('image');
    expect(el.viewer.localName).toBe('dile-image-viewer');
    expect(el.viewer.alt).toBe('Dot');
    expect(el.viewer.hideDownload).toBe(true);
    expect(el.viewer.language).toBe('es');
  });

  it('passes hide-copy and hide-share to the inner viewer', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('Hello'));
    document.body.innerHTML = '<dile-viewer src="readme.txt" hide-copy hide-share></dile-viewer>';
    const el = document.body.querySelector('dile-viewer');
    await waitForEvent(el, 'dile-text-viewer-opened');
    await el.updateComplete;

    expect(el.viewer.hideCopy).toBe(true);
    expect(el.viewer.hideShare).toBe(true);
    expect(el.viewer.shadowRoot.querySelector('.Copy-button')).toBeNull();
  });

  it('shows a text file with dile-text-viewer, and re-dispatches nothing: inner events bubble out', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('Hello'));
    document.body.innerHTML = '<dile-viewer src="readme.txt"></dile-viewer>';
    const el = document.body.querySelector('dile-viewer');

    const opened = await waitForEvent(el, 'dile-text-viewer-opened');

    expect(opened.detail).toEqual({ length: 5 });
    expect(el.viewer.localName).toBe('dile-text-viewer');
  });

  it('uses the type property over the extension', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('{"a": 1}'));
    const { el, event } = await renderViewer('src="data.bin" type="text"');

    expect(event.detail.type).toBe('text');
    expect(el.viewer.localName).toBe('dile-text-viewer');
  });

  it('passes syntax to dile-text-viewer, which highlights the code', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('SELECT 1'));
    const { el } = await renderViewer('src="query.txt" syntax="sql"');

    expect(el.viewer.syntax).toBe('sql');
    await vi.waitFor(() => expect(el.viewer.resolvedSyntax).toBe('sql'));
  });

  it('uses the extension of filename when src has none', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('x'));
    const { event } = await renderViewer('src="/download/42" filename="notes.md"');

    expect(event.detail.type).toBe('text');
  });

  it('asks the server for the Content-Type when the type is unknown', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, options) => (
      options?.method === 'HEAD'
        ? new Response(null, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
        : new Response('content')
    ));
    const { event } = await renderViewer('src="/download/42"');

    expect(event.detail.type).toBe('text');
    expect(fetchSpy.mock.calls[0]).toEqual(['/download/42', { method: 'HEAD' }]);
  });

  it('does not ask the server when the extension is known but not supported', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const { event } = await renderViewer('src="/files/archive.zip"');

    expect(event.detail.type).toBe('');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('shows a notice and keeps the download button for unsupported files', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(null, { headers: { 'content-type': 'application/zip' } }));
    const { el, event } = await renderViewer('src="/files/download?id=3"');
    await vi.waitFor(() => expect(el.translations.unsupported_file).toBeTruthy());
    await el.updateComplete;

    expect(event.detail.type).toBe('');
    expect(el.viewer).toBeNull();
    expect(el.shadowRoot.querySelector('.Notice--error').textContent).toContain('cannot be displayed');

    let clicked = null;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () { clicked = this; });
    el.shadowRoot.querySelector('button:has(dile-lucide-icon-download)').click();
    expect(clicked.href).toContain('/files/download?id=3');
  });

  it('switches the viewer when src changes to another type', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('Hello'));
    const { el } = await renderViewer('src="readme.txt"');
    expect(el.viewer.localName).toBe('dile-text-viewer');

    const detected = waitForEvent(el, 'dile-viewer-type-detected');
    el.src = PNG;
    await detected;
    await el.updateComplete;

    expect(el.viewer.localName).toBe('dile-image-viewer');
    expect(el.viewer.src).toBe(PNG);
  });

  describe('HTML files', () => {
    const blobUrls = [];

    function htmlBlobUrl() {
      const url = URL.createObjectURL(new Blob(['<p>Report</p>'], { type: 'text/html' }));
      blobUrls.push(url);
      return url;
    }

    afterEach(() => {
      blobUrls.splice(0).forEach((url) => URL.revokeObjectURL(url));
    });

    it('shows the source code of HTML files with dile-text-viewer by default', async () => {
      vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('<p>Report</p>'));
      const { el, event } = await renderViewer('src="/reports/may.html"');

      expect(event.detail.type).toBe('text');
      expect(el.viewer.localName).toBe('dile-text-viewer');
    });

    it('renders HTML files with dile-web-viewer with render-html, passing sandbox and the file name', async () => {
      const src = htmlBlobUrl();
      const { el, event } = await renderViewer(`src="${src}" filename="may.html" render-html sandbox="allow-scripts" language="es"`);

      expect(event.detail.type).toBe('web');
      expect(el.resolvedType).toBe('web');
      expect(el.viewer.localName).toBe('dile-web-viewer');
      expect(el.viewer.src).toBe(src);
      expect(el.viewer.sandbox).toBe('allow-scripts');
      expect(el.viewer.label).toBe('may.html');
      expect(el.viewer.filename).toBe('may.html');
      expect(el.viewer.language).toBe('es');
    });

    it('detects HTML from the Content-Type when the file has no extension', async () => {
      vi.spyOn(globalThis, 'fetch').mockImplementation(async () => (
        new Response(null, { headers: { 'content-type': 'text/html; charset=utf-8' } })
      ));
      const { event } = await renderViewer('src="/download/42" render-html');

      expect(event.detail.type).toBe('web');
    });

    it('keeps showing the source of data: HTML files, which dile-web-viewer does not load', async () => {
      const { event } = await renderViewer('src="data:text/html,<p>hi</p>" render-html');

      expect(event.detail.type).toBe('text');
    });

    it('renders any URL with dile-web-viewer with type="web"', async () => {
      const { el, event } = await renderViewer(`src="${htmlBlobUrl()}" type="web"`);

      expect(event.detail.type).toBe('web');
      expect(el.viewer.localName).toBe('dile-web-viewer');
    });

    it('detects the type again when render-html changes', async () => {
      vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('<p>Report</p>'));
      const { el } = await renderViewer('src="/reports/may.html"');
      expect(el.viewer.localName).toBe('dile-text-viewer');

      const detected = waitForEvent(el, 'dile-viewer-type-detected');
      el.renderHtml = true;
      expect((await detected).detail.type).toBe('web');
      await el.updateComplete;
      expect(el.viewer.localName).toBe('dile-web-viewer');
    });
  });
});
