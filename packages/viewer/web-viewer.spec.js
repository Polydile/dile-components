import { describe, it, expect, afterEach, vi } from 'vitest';
import './web-viewer.js';
import { resolveWebViewerUrl } from './src/DileWebViewer.js';

describe('dile-web-viewer', () => {
  const blobUrls = [];

  function htmlBlobUrl(markup = '<p>Hello</p>') {
    const url = URL.createObjectURL(new Blob([markup], { type: 'text/html' }));
    blobUrls.push(url);
    return url;
  }

  function waitForEvent(el, eventName) {
    return new Promise((resolve) => {
      el.addEventListener(eventName, (e) => resolve(e), { once: true });
    });
  }

  function iframe(el) { return el.shadowRoot.querySelector('iframe'); }

  /** Renders a viewer and waits until the page loads (blob: URLs load for real). */
  async function renderLoaded(attrs) {
    document.body.innerHTML = `<dile-web-viewer ${attrs}></dile-web-viewer>`;
    const el = document.body.querySelector('dile-web-viewer');
    const event = await waitForEvent(el, 'dile-web-viewer-opened');
    await vi.waitFor(() => expect(el.translations.web_viewer_label).toBeTruthy());
    await el.updateComplete;
    return { el, event };
  }

  /** Renders a viewer of a remote page and simulates its load, so the test does not depend on the network. */
  async function renderRemote(attrs) {
    document.body.innerHTML = `<dile-web-viewer ${attrs}></dile-web-viewer>`;
    const el = document.body.querySelector('dile-web-viewer');
    // The real iframe may load (or fail) before the simulated load: either one opens the viewer.
    const opened = waitForEvent(el, 'dile-web-viewer-opened');
    await vi.waitFor(() => expect(iframe(el)).toBeTruthy());
    iframe(el).dispatchEvent(new Event('load'));
    await opened;
    await vi.waitFor(() => expect(el.translations.web_viewer_label).toBeTruthy());
    await el.updateComplete;
    return el;
  }

  afterEach(() => {
    document.body.innerHTML = '';
    blobUrls.splice(0).forEach((url) => URL.revokeObjectURL(url));
    vi.restoreAllMocks();
  });

  it('shows the page in an iframe that is isolated by default', async () => {
    const src = htmlBlobUrl();
    const { el, event } = await renderLoaded(`src="${src}"`);
    const frame = iframe(el);

    expect(event.detail).toEqual({ url: src });
    expect(frame.getAttribute('src')).toBe(src);
    expect(frame.hasAttribute('sandbox')).toBe(true);
    expect(frame.getAttribute('sandbox')).toBe('');
    expect(frame.getAttribute('allow')).toBe('');
    expect(frame.getAttribute('referrerpolicy')).toBe('no-referrer');
    expect(el.loading).toBe(false);
    expect(el.shadowRoot.querySelector('.Notice')).toBeNull();
  });

  it('runs the scripts of the page only with allow-scripts, and with a unique origin', async () => {
    const markup = '<script>parent.postMessage({ from: "web-viewer-page", origin: self.origin }, "*")<' + '/script>';
    const messages = [];
    const listener = (e) => { if (e.data?.from === 'web-viewer-page') messages.push(e.data); };
    window.addEventListener('message', listener);
    try {
      await renderLoaded(`src="${htmlBlobUrl(markup)}"`);
      await new Promise((resolve) => setTimeout(resolve, 200));
      expect(messages).toHaveLength(0);

      await renderLoaded(`src="${htmlBlobUrl(markup)}" sandbox="allow-scripts"`);
      await vi.waitFor(() => expect(messages).toHaveLength(1));
      expect(messages[0].origin).toBe('null');
    } finally {
      window.removeEventListener('message', listener);
    }
  });

  it('passes the sandbox tokens, allow and referrer policy to the iframe', async () => {
    const { el } = await renderLoaded(`src="${htmlBlobUrl()}" sandbox="allow-scripts allow-forms" allow="fullscreen" referrer-policy="origin"`);
    const frame = iframe(el);

    expect(frame.getAttribute('sandbox')).toBe('allow-scripts allow-forms');
    expect(frame.getAttribute('allow')).toBe('fullscreen');
    expect(frame.getAttribute('referrerpolicy')).toBe('origin');
  });

  it('rejects javascript: and data: URLs with an error notice', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const src of ['javascript:alert(1)', 'data:text/html,<p>hi</p>']) {
      document.body.innerHTML = '<dile-web-viewer></dile-web-viewer>';
      const el = document.body.querySelector('dile-web-viewer');
      const errorEvent = waitForEvent(el, 'dile-web-viewer-error');
      el.setAttribute('src', src);
      const event = await errorEvent;
      await vi.waitFor(() => expect(el.translations.web_url_not_allowed).toBeTruthy());
      await el.updateComplete;

      expect(event.detail.error.code).toBe('url-not-allowed');
      expect(iframe(el)).toBeNull();
      expect(el.shadowRoot.querySelector('.Notice--error').textContent).toContain('Only http, https and blob URLs');
    }
  });

  it('resolves relative URLs against the page and only accepts http, https and blob', () => {
    expect(resolveWebViewerUrl('/docs/page.html', 'https://app.test/admin/').href).toBe('https://app.test/docs/page.html');
    expect(resolveWebViewerUrl('https://example.com').href).toBe('https://example.com/');
    expect(() => resolveWebViewerUrl('javascript:alert(1)')).toThrow();
    expect(() => resolveWebViewerUrl('file:///etc/passwd')).toThrow();
  });

  it('reloads the page when the sandbox changes, so the new tokens apply', async () => {
    const { el } = await renderLoaded(`src="${htmlBlobUrl()}"`);
    const first = iframe(el);

    const reloaded = waitForEvent(el, 'dile-web-viewer-opened');
    el.sandbox = 'allow-scripts';
    await reloaded;
    await el.updateComplete;

    expect(iframe(el)).not.toBe(first);
    expect(iframe(el).getAttribute('sandbox')).toBe('allow-scripts');
  });

  it('warns when allow-scripts and allow-same-origin are used with a page of the same origin', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await renderLoaded(`src="${htmlBlobUrl()}" sandbox="allow-scripts allow-same-origin"`);

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('disables the sandbox'));
  });

  it('shows the host in the toolbar and opens pages of another origin in a new tab', async () => {
    const el = await renderRemote('src="https://example.com/some/page"');
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const opened = waitForEvent(el, 'dile-web-viewer-new-tab-opened');

    expect(el.shadowRoot.querySelector('.Toolbar-host').textContent).toBe('example.com');
    el.shadowRoot.querySelector('.Open-button').click();

    expect(open).toHaveBeenCalledWith('https://example.com/some/page', '_blank', 'noopener,noreferrer');
    expect((await opened).detail).toEqual({ url: 'https://example.com/some/page' });
  });

  it('does not open pages of the same origin or blob: URLs in a new tab', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const { el } = await renderLoaded(`src="${htmlBlobUrl()}" label="Report"`);

    expect(el.shadowRoot.querySelector('.Open-button')).toBeNull();
    expect(el.openInNewTab()).toBe(false);
    expect(open).not.toHaveBeenCalled();
    expect(el.shadowRoot.querySelector('.Toolbar-host').textContent).toBe('Report');
    expect(iframe(el).getAttribute('title')).toBe('Report');
  });

  it('hides the open in a new tab button with hide-open', async () => {
    const el = await renderRemote('src="https://example.com/" hide-open');

    expect(el.shadowRoot.querySelector('.Open-button')).toBeNull();
  });

  it('zooms the page scaling the iframe', async () => {
    const { el } = await renderLoaded(`src="${htmlBlobUrl()}"`);
    el.shadowRoot.querySelector('button:has(dile-lucide-icon-zoom-out)').click();
    el.shadowRoot.querySelector('button:has(dile-lucide-icon-zoom-out)').click();
    await el.updateComplete;

    expect(el.scale).toBe(0.8);
    expect(iframe(el).style.transform).toBe('scale(0.8)');
    expect(iframe(el).style.width).toBe('125%');
  });

  it('downloads HTML files of blob: URLs and of the same origin', async () => {
    const src = htmlBlobUrl();
    const { el } = await renderLoaded(`src="${src}" filename="report.html"`);
    let clicked = null;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () { clicked = this; });
    const downloaded = waitForEvent(el, 'dile-web-viewer-downloaded');

    el.shadowRoot.querySelector('button:has(dile-lucide-icon-download)').click();
    await downloaded;

    expect(clicked.href).toBe(src);
    expect(clicked.download).toBe('report.html');
  });

  it('hides the download button with hide-download', async () => {
    const { el } = await renderLoaded(`src="${htmlBlobUrl()}" hide-download`);

    expect(el.shadowRoot.querySelector('button:has(dile-lucide-icon-download)')).toBeNull();
  });

  it('does not download pages of another origin, and copies the URL', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    vi.spyOn(navigator, 'clipboard', 'get').mockReturnValue({ writeText, write: vi.fn() });
    const el = await renderRemote('src="https://example.com/page"');
    await el.updateComplete;
    const copied = waitForEvent(el, 'dile-web-viewer-copied');

    expect(el.shadowRoot.querySelector('button:has(dile-lucide-icon-download)')).toBeNull();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click');
    await el.download();
    expect(click).not.toHaveBeenCalled();
    el.shadowRoot.querySelector('.Copy-button').click();

    await copied;
    expect(writeText).toHaveBeenCalledWith('https://example.com/page');
  });

  it('shares the URL of the page', async () => {
    const share = vi.fn(() => Promise.resolve());
    navigator.share = share;
    navigator.canShare = () => true;
    try {
      const el = await renderRemote('src="https://example.com/page" label="Example"');
      await vi.waitFor(() => expect(el.shadowRoot.querySelector('.Share-button')).toBeTruthy());
      const shared = waitForEvent(el, 'dile-web-viewer-shared');
      el.shadowRoot.querySelector('.Share-button').click();

      expect((await shared).detail).toEqual({ url: 'https://example.com/page' });
      expect(share).toHaveBeenCalledWith({ url: 'https://example.com/page', title: 'Example' });
    } finally {
      delete navigator.share;
      delete navigator.canShare;
    }
  });

  it('reloads the page with loadDocument() and loads a new src', async () => {
    const { el } = await renderLoaded(`src="${htmlBlobUrl()}"`);
    const first = iframe(el);

    const reloaded = waitForEvent(el, 'dile-web-viewer-opened');
    el.loadDocument();
    await reloaded;
    expect(iframe(el)).not.toBe(first);

    const other = htmlBlobUrl('<p>Other</p>');
    const opened = waitForEvent(el, 'dile-web-viewer-opened');
    el.src = other;
    expect((await opened).detail).toEqual({ url: other });
    await el.updateComplete;
    expect(iframe(el).getAttribute('src')).toBe(other);
  });
});
