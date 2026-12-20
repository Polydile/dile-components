import { html, css } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import '@dile/iconlib/lucide-icons/external-link.js';
import { DileViewerBase } from './DileViewerBase.js';
import { viewerStyles } from './viewerStyles.js';

/** Protocols of the URLs `dile-web-viewer` shows. Any other one (`javascript:`, `data:`, `file:`...) is rejected. */
export const WEB_VIEWER_PROTOCOLS = ['http:', 'https:', 'blob:'];

/**
 * Resolves `src` (absolute, or relative to the page) and checks that its protocol is one of
 * `WEB_VIEWER_PROTOCOLS`. Throws an error with `code` `"url-not-allowed"` otherwise.
 * @param {string} src
 * @param {string} [base] Base of relative URLs. Defaults to `document.baseURI`.
 * @returns {URL}
 */
export function resolveWebViewerUrl(src, base = document.baseURI) {
  let url = null;
  try {
    url = new URL(String(src || '').trim(), base);
  } catch (_) {
    url = null;
  }
  if (!url || !WEB_VIEWER_PROTOCOLS.includes(url.protocol)) {
    const error = new Error(`URL not allowed in dile-web-viewer: ${src}`);
    error.code = 'url-not-allowed';
    throw error;
  }
  return url;
}

/**
 * Viewer of web pages with the same interface as the other viewers of `@dile/viewer`: the page at `src` is shown in
 * an isolated iframe, with a toolbar that shows the host of the page and has buttons to zoom, switch to full screen,
 * copy the URL, share it and open the page in a new tab (they can be hidden with `hide-fullscreen`, `hide-copy`,
 * `hide-share` and `hide-open`). HTML files of the same origin and `blob:` URLs also have a download button
 * (hidden with `hide-download`). The texts are available in English and Spanish.
 *
 * It is secure by default:
 * - Only `http:`, `https:` and `blob:` URLs are loaded (relative URLs are resolved against the page). Any other one,
 *   like `javascript:` or `data:`, shows an error notice and dispatches `dile-web-viewer-error`.
 * - The iframe always has the `sandbox` attribute, with the tokens of the `sandbox` property: none by default, so the
 *   page cannot run scripts, submit forms, open popups or navigate your app. Add only the tokens you need.
 * - `allow` (features delegated to the page) is empty and `referrerpolicy` is `"no-referrer"` by default.
 * - The open in a new tab button is only rendered for pages of another origin: a page of the same origin (or a
 *   `blob:` URL) would run outside the sandbox, with the origin of your app.
 *
 * Many sites (Google, GitHub, banks...) do not allow being shown in an iframe (`X-Frame-Options` or
 * `Content-Security-Policy: frame-ancestors`). The browser then shows an empty or error page and the component cannot
 * know it: `dile-web-viewer-opened` is dispatched anyway. That is why the toolbar has the open in a new tab button.
 *
 * Zoom scales the page as the browser zoom does (the page is laid out in a smaller or bigger viewport). The keyboard
 * shortcuts do not work while the focus is inside the page.
 *
 * @fires dile-web-viewer-opened - When the iframe has loaded the page (also when the site refused to be embedded, which cannot be detected). `detail`: `{ url }`: the resolved URL. Bubbles and is composed.
 * @fires dile-web-viewer-error - When `src` is not a URL the viewer can show. `detail`: `{ error }`, with `error.code` `"url-not-allowed"`. Bubbles and is composed.
 * @fires dile-web-viewer-copied - When the URL has been copied to the clipboard. `detail`: `{ type }`: `"text/plain"`. Bubbles and is composed.
 * @fires dile-web-viewer-copy-error - When copying fails (no clipboard permission, nothing loaded...). `detail`: `{ error }`. Bubbles and is composed.
 * @fires dile-web-viewer-shared - When the URL has been shared through the Web Share API. `detail`: `{ url }`. Bubbles and is composed.
 * @fires dile-web-viewer-share-error - When sharing fails. Not dispatched when the user cancels the share sheet. `detail`: `{ error }`. Bubbles and is composed.
 * @fires dile-web-viewer-new-tab-opened - When the page has been opened in a new tab. `detail`: `{ url }`. Bubbles and is composed.
 * @fires dile-web-viewer-download-requested - When a download starts (only HTML files of the same origin and `blob:` URLs). No `detail`. Bubbles and is composed.
 * @fires dile-web-viewer-downloaded - After the download link has been clicked. No `detail`. Bubbles and is composed.
 * @fires dile-web-viewer-fullscreen-changed - When the component enters or leaves full screen. `detail`: `{ fullscreen }`. Bubbles and is composed.
 * @cssprop --dile-web-viewer-toolbar-background - Toolbar background. Defaults to `--dile-viewer-toolbar-background`, then `--dile-gray-very-light-color`, then `#f4f4f4`.
 * @cssprop --dile-web-viewer-toolbar-padding - Toolbar padding. Defaults to `--dile-viewer-toolbar-padding`, then `0`.
 * @cssprop --dile-web-viewer-toolbar-border-radius - Border radius of the viewer (top corners of the toolbar, bottom corners of the canvas area). Defaults to `--dile-viewer-toolbar-border-radius`, then `0`.
 * @cssprop --dile-web-viewer-border-color - Border color of the toolbar and the canvas area. Defaults to `--dile-viewer-border-color`, then `#ddd`.
 * @cssprop --dile-web-viewer-color - Toolbar text color (the host of the page). Defaults to `--dile-viewer-color`, then `--dile-on-gray-very-light-color`, then `#303030`.
 * @cssprop --dile-web-viewer-icon-color - Color of the toolbar icons. Defaults to `--dile-viewer-icon-color`, then `--dile-on-gray-very-light-color`, then `#303030`.
 * @cssprop --dile-web-viewer-canvas-background - Background of the canvas area, seen while the page loads. Defaults to `--dile-viewer-canvas-background`, then `#525659`.
 * @cssprop --dile-web-viewer-canvas-max-height - Maximum height of the canvas area. Defaults to `--dile-viewer-canvas-max-height`, then `none`.
 * @cssprop --dile-web-viewer-error-color - Text color of the error notice, centered in the canvas area. Defaults to `--dile-viewer-error-color`, then `#fff`.
 * @cssprop --dile-web-viewer-error-border-color - Border color of the error notice box. Defaults to `--dile-viewer-error-border-color`, then `#ff8a80`.
 * @cssprop --dile-web-viewer-error-background - Background of the error notice box. Defaults to `--dile-viewer-error-background`, then `rgba(0, 0, 0, 0.25)`.
 * @cssprop [--dile-web-viewer-height=32rem] - Height of the page area (in full screen it fills the screen).
 * @cssprop [--dile-web-viewer-page-background=#fff] - Background of the iframe, seen when the page has no background.
 * @cssprop [--dile-gray-very-light-color=#f4f4f4] - Theme color, fallback of the toolbar background.
 * @cssprop [--dile-on-gray-very-light-color=#303030] - Theme color, fallback of the toolbar text and icons.
 */
export class DileWebViewer extends DileViewerBase {

  static eventPrefix = 'dile-web-viewer';

  static get styles() {
    return [
      ...viewerStyles('dile-web-viewer'),
      css`
        /* A long host is cut while it has 8rem; with less room, the buttons go to another row. */
        .Toolbar-host {
          flex: 100 1 8rem;
          max-width: max-content;
          overflow: hidden;
          text-overflow: ellipsis;
          min-width: 0;
        }
        .Canvas-wrapper {
          position: relative;
        }
        .Frame {
          position: relative;
          overflow: hidden;
          height: var(--dile-web-viewer-height, 32rem);
        }
        /* While loading, the frame stays in the layout (a lazy iframe needs it to load) but is not visible. */
        .Frame.is-loading {
          position: absolute;
          inset: 0;
          height: auto;
          visibility: hidden;
        }
        :host(:fullscreen) .Frame {
          height: 100%;
        }
        iframe {
          position: absolute;
          top: 0;
          left: 0;
          display: block;
          border: none;
          background: var(--dile-web-viewer-page-background, #fff);
          transform-origin: 0 0;
        }
      `,
    ];
  }

  static get properties() {
    return {
      /** URL of the web page: `http:`, `https:` or `blob:`, absolute or relative to the page. Changing it loads the new page. */
      src: { type: String },
      /** Zoom level of the page, from `0.5` to `2`. The zoom buttons change it in steps of `0.1`. */
      scale: { type: Number },
      /** Accessible name of the iframe (its `title`). For `blob:` URLs it is also the text of the toolbar. */
      label: { type: String },
      /**
       * Tokens of the `sandbox` attribute of the iframe, separated by spaces: `"allow-scripts"`, `"allow-forms"`,
       * `"allow-popups"`, `"allow-same-origin"`... Empty (the default) is the most restrictive sandbox. The attribute is
       * always set. Never combine `allow-scripts` and `allow-same-origin` with pages of your own origin: the page could
       * remove its sandbox and access your app (the component warns in the console). Changing it reloads the page.
       */
      sandbox: { type: String },
      /** Permissions policy of the iframe (`allow` attribute), e.g. `"fullscreen; clipboard-write"`. Empty by default: no feature is delegated. */
      allow: { type: String },
      /** Referrer policy of the iframe. Attribute `referrer-policy`. Default `"no-referrer"`: the page does not know the URL of your app. */
      referrerPolicy: { type: String, attribute: 'referrer-policy' },
      /** Does not render the open in a new tab button. The `openInNewTab()` method still works. Attribute `hide-open`. */
      hideOpen: { type: Boolean, attribute: 'hide-open' },
      /** The resolved URL of the page, or `""` when none is loaded. Set by the component (read only in practice). */
      resolvedUrl: { type: String, attribute: false },
      /** Key of the iframe, changed on every load so `loadDocument()` reloads the page. */
      _frameKey: { state: true },
    };
  }

  constructor() {
    super();
    this.scale = 1;
    this.label = '';
    this.sandbox = '';
    this.allow = '';
    this.referrerPolicy = 'no-referrer';
    this.hideOpen = false;
    this.resolvedUrl = '';
    this._frameKey = 0;
    // The page fits the canvas area: there is nothing to drag.
    this.disablePan = true;
    /**
     * Resolves the promise of the current load when the iframe dispatches `load`.
     * @private
     */
    this._resolveFrameLoad = null;
    /**
     * Whether the last load failed because the URL is not allowed, to show its message.
     * @private
     */
    this._urlRejected = false;
  }

  get minScale() { return 0.5; }
  get maxScale() { return 2; }
  get scaleStep() { return 0.1; }

  /** Increases `scale` by `0.1`, up to `2`. */
  zoomIn() {
    super.zoomIn();
  }

  /** Decreases `scale` by `0.1`, down to `0.5`. */
  zoomOut() {
    super.zoomOut();
  }

  /**
   * Opens the page in a new tab (`noopener`, `noreferrer`). Only for pages of another origin: pages of the same
   * origin and `blob:` URLs are not opened, as they would run outside the sandbox with the origin of your app.
   * Dispatches `dile-web-viewer-new-tab-opened`.
   * @returns {boolean} Whether the page was opened.
   */
  openInNewTab() {
    if (!this._isCrossOriginPage()) {
      return false;
    }
    window.open(this.resolvedUrl, '_blank', 'noopener,noreferrer');
    this._dispatch('new-tab-opened', { url: this.resolvedUrl });
    return true;
  }

  /**
   * Downloads the HTML file with the name in `filename` (or the name in `src`). Only for files of the same origin and
   * `blob:` URLs: the browsers do not download files of another origin from a link, they navigate to them (use
   * `openInNewTab()`). Dispatches `dile-web-viewer-download-requested` before and `dile-web-viewer-downloaded` after.
   * @returns {Promise<void>}
   */
  async download() {
    if (!this._canDownload()) {
      console.warn(`${this.localName}: only HTML files of the same origin or blob: URLs can be downloaded, use openInNewTab()`);
      return;
    }
    return super.download();
  }

  /**
   * Whether the loaded page is a file of the same origin or a `blob:` URL, which a link can download.
   * @private
   */
  _canDownload() {
    if (!this._isLoaded()) {
      return false;
    }
    const url = new URL(this.resolvedUrl);
    return url.protocol === 'blob:' || url.origin === window.location.origin;
  }

  /** @protected */
  async _loadSource(src) {
    this._urlRejected = false;
    let url;
    try {
      url = resolveWebViewerUrl(src);
    } catch (error) {
      this._urlRejected = true;
      this.resolvedUrl = '';
      throw error;
    }
    this._warnIfUnsafe(url);
    return new Promise((resolve) => {
      this._resolveFrameLoad = () => resolve(url.href);
      this.resolvedUrl = url.href;
      this._frameKey += 1;
    });
  }

  updated(changedProperties) {
    super.updated(changedProperties);
    // The browsers apply the sandbox, the permissions and the referrer policy on navigation: reload the page.
    const frameChanged = ['sandbox', 'allow', 'referrerPolicy']
      .some((name) => changedProperties.has(name) && changedProperties.get(name) !== undefined);
    if (frameChanged && this.src && this.src === this._loadedSrc && this.resolvedUrl && !this._urlRejected) {
      this.loadDocument();
    }
  }

  /** @protected */
  _clearLoaded() {
    this._resolveFrameLoad = null;
    this._urlRejected = false;
    this.resolvedUrl = '';
  }

  /** @protected */
  _applyLoaded(url) {
    this.resolvedUrl = url;
  }

  /** @protected */
  _isLoaded() {
    return !!this.resolvedUrl && !this._urlRejected;
  }

  /** @private */
  _onFrameLoad() {
    const resolve = this._resolveFrameLoad;
    this._resolveFrameLoad = null;
    if (resolve) {
      resolve();
    }
  }

  /**
   * Warns when the sandbox lets a page of the same origin remove it.
   * @private
   */
  _warnIfUnsafe(url) {
    const tokens = String(this.sandbox || '').toLowerCase().split(/\s+/);
    if (tokens.includes('allow-scripts') && tokens.includes('allow-same-origin') && url.origin === window.location.origin) {
      console.warn(`${this.localName}: "allow-scripts allow-same-origin" with a page of the same origin (${url.href}) disables the sandbox: the page can access your app.`);
    }
  }

  /**
   * Whether the loaded page is an `http:`/`https:` page of another origin.
   * @private
   */
  _isCrossOriginPage() {
    if (!this._isLoaded()) {
      return false;
    }
    const url = new URL(this.resolvedUrl);
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== window.location.origin;
  }

  /** @protected */
  _showDownloadButton() {
    return !this.hideDownload && this._canDownload();
  }

  /** @protected */
  async _getShareData() {
    const url = new URL(this.resolvedUrl);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return null;
    }
    return { url: url.href, title: this.label || url.host };
  }

  /** @protected */
  _sharedDetail(data) {
    return { url: data.url };
  }

  /**
   * The URL of the page.
   * @protected
   */
  _getCopyContent() {
    return { text: this.resolvedUrl };
  }

  /** @protected */
  _copySupported() {
    return typeof navigator !== 'undefined' && !!navigator.clipboard?.writeText;
  }

  /** @protected */
  _copyLabel() {
    return this.translations.web_copy;
  }

  /** @protected */
  _copyShortcutText() {
    return this.translations.web_shortcuts_copy;
  }

  /** @protected */
  _openedDetail() {
    return { url: this.resolvedUrl };
  }

  /** @protected */
  _loadedAnnouncement() {
    return this.translations.web_loaded;
  }

  /** @protected */
  _loadingText() {
    return this.translations.web_loading || '';
  }

  /** @protected */
  _errorText() {
    return (this._urlRejected ? this.translations.web_url_not_allowed : this.translations.error_loading_file) || '';
  }

  /** @protected */
  _viewerLabel() {
    return this.translations.web_viewer_label;
  }

  /** @protected */
  _keyboardShortcutsText() {
    return this.translations.web_keyboard_shortcuts;
  }

  /** @protected */
  get _contentElement() {
    return this.shadowRoot?.querySelector('.Frame') || null;
  }

  /**
   * Text of the toolbar: the host of the page, or `label` for `blob:` URLs.
   * @private
   */
  _toolbarText() {
    if (!this.resolvedUrl) {
      return '';
    }
    const url = new URL(this.resolvedUrl);
    if (url.protocol === 'blob:') {
      return this.label || this.translations.web_local_content || '';
    }
    return url.host;
  }

  /** @protected */
  renderToolbarStart() {
    return html`<span class="Toolbar-info Toolbar-host" title="${this.resolvedUrl}">${this._toolbarText()}</span>`;
  }

  /** @protected */
  renderToolbarEnd() {
    if (this.hideOpen || !this._isCrossOriginPage()) {
      return '';
    }
    return html`
      <button class="Open-button" @click="${this.openInNewTab}" aria-label="${this.translations.web_open_new_tab}">
        <dile-lucide-icon-external-link></dile-lucide-icon-external-link>
      </button>
    `;
  }

  /** @protected */
  renderViewerContent() {
    if (!this.resolvedUrl || this._urlRejected) {
      return '';
    }
    const size = `${100 / this.scale}%`;
    return html`
      <div class="Frame ${this.loading ? 'is-loading' : ''}">
        ${keyed(this._frameKey, html`
          <iframe
            src="${this.resolvedUrl}"
            title="${this.label || this._toolbarText()}"
            sandbox="${this.sandbox || ''}"
            allow="${this.allow || ''}"
            referrerpolicy="${this.referrerPolicy || 'no-referrer'}"
            loading="lazy"
            style="width: ${size}; height: ${size}; transform: scale(${this.scale});"
            @load=${this._onFrameLoad}
          ></iframe>
        `)}
      </div>
    `;
  }
}
