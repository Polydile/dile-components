import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import '@dile/iconlib/lucide-icons/download.js';
import { DileI18nMixin } from './DileI18nMixin.js';
import { viewerStyles } from './viewerStyles.js';
import { detectViewerType, viewerTypeFromMime, fileExtension, isHtmlFile, isHtmlMime } from './viewerType.js';

/** Imports the viewer of each type the first time it is needed, so PDF.js is only downloaded to show a PDF. */
const VIEWER_LOADERS = {
  pdf: () => import('../pdf-viewer.js'),
  image: () => import('../image-viewer.js'),
  text: () => import('../text-viewer.js'),
  web: () => import('../web-viewer.js'),
};

/**
 * Viewer of files of several types: it detects the type of the file at `src` and shows it with
 * `dile-pdf-viewer` (PDF), `dile-image-viewer` (images) or `dile-text-viewer` (text files), which share the same
 * interface. The viewer of each type is imported the first time it is needed.
 *
 * The type is `type` when it is set; otherwise it is taken from the extension of `src` (or of `filename`),
 * from the MIME type of a `data:` URL or, when neither `src` nor `filename` have an extension, from the
 * `Content-Type` of the file (a `HEAD` request, or a `GET` for `blob:` URLs). When the type is not supported, the viewer shows a notice and keeps the download button.
 *
 * HTML files are text files: `dile-text-viewer` shows their source code. With `render-html`, HTML files (`.html`,
 * `.htm`, `.xhtml`, or `text/html` content) of `http:`, `https:` and `blob:` URLs are rendered with `dile-web-viewer`
 * instead (type `"web"`), in an iframe with the `sandbox` tokens of the `sandbox` property: none by default, so their
 * scripts do not run. `type="web"` renders any URL with `dile-web-viewer`.
 *
 * The events of the inner viewer (`dile-pdf-viewer-opened`, `dile-image-viewer-error`...) bubble out of this
 * component. Its public methods (`zoomIn()`, `download()`...) are available in the element in `viewer`.
 *
 * @fires dile-viewer-type-detected - When the type of `src` is known, before the viewer is rendered. `detail`: `{ type }`: `"pdf"`, `"image"`, `"text"`, `"web"` (HTML files with `render-html`) or `""` when it is not supported. Bubbles and is composed.
 * @cssprop [--dile-viewer-toolbar-background=--dile-gray-very-light-color] - Toolbar background of every inner viewer. Falls back to `#f4f4f4`.
 * @cssprop [--dile-viewer-toolbar-padding=0] - Toolbar padding of every inner viewer.
 * @cssprop [--dile-viewer-toolbar-border-radius=0] - Border radius of every inner viewer.
 * @cssprop [--dile-viewer-border-color=#ddd] - Border color of the toolbar and the canvas area of every inner viewer.
 * @cssprop [--dile-viewer-color=--dile-on-gray-very-light-color] - Toolbar text color of every inner viewer. Falls back to `#303030`.
 * @cssprop [--dile-viewer-icon-color=--dile-on-gray-very-light-color] - Color of the toolbar icons of every inner viewer. Falls back to `#303030`.
 * @cssprop [--dile-viewer-canvas-background=#525659] - Background of the canvas area of every inner viewer.
 * @cssprop [--dile-viewer-canvas-max-height=none] - Maximum height of the canvas area of every inner viewer.
 * @cssprop [--dile-viewer-error-color=#fff] - Text color of the error notice of every inner viewer, and of the unsupported file notice.
 * @cssprop [--dile-viewer-error-border-color=#ff8a80] - Border color of the error notice box.
 * @cssprop [--dile-viewer-error-background=rgba(0,0,0,0.25)] - Background of the error notice box.
 */
export class DileViewer extends DileI18nMixin(LitElement) {

  static get styles() {
    return [
      ...viewerStyles('dile-viewer'),
      css`
        .Toolbar {
          min-height: 44px;
        }
      `,
    ];
  }

  static get properties() {
    return {
      /** URL of the file. Same origin or served with CORS. Changing it detects the type again and loads the new file. */
      src: { type: String },
      /** Type of the file: `"pdf"`, `"image"`, `"text"` or `"web"` (rendered with `dile-web-viewer`, whatever `render-html`). Empty (the default) to detect it from `src`. */
      type: { type: String },
      /** File name used when the user downloads the file. Its extension is also used to detect the type when `src` has none. */
      filename: { type: String },
      /** Page of a PDF. Passed to `dile-pdf-viewer`. */
      page: { type: Number },
      /** Zoom level, passed to the inner viewer. When not set, each viewer uses its own default. */
      scale: { type: Number },
      /** Fit of a PDF page to the viewer: `"width"`, `"page"` or empty (default, the page is drawn at `scale`). Passed to `dile-pdf-viewer`. */
      fit: { type: String },
      /** Alternative text of an image. Passed to `dile-image-viewer`. */
      alt: { type: String },
      /** Language to highlight a text file (`"javascript"`, `"none"`...). Passed to `dile-text-viewer`, which detects it from the extension when it is empty. */
      syntax: { type: String },
      /**
       * Renders HTML files with `dile-web-viewer` (type `"web"`) instead of showing their source code with
       * `dile-text-viewer`. Only for `http:`, `https:` and `blob:` URLs (a `data:` HTML file still shows its source).
       * Attribute `render-html`.
       */
      renderHtml: { type: Boolean, attribute: 'render-html' },
      /**
       * Tokens of the `sandbox` attribute of the iframe of `dile-web-viewer`, for HTML files rendered with `render-html`.
       * Empty (the default) is the most restrictive sandbox: the scripts of the file do not run. Never combine
       * `allow-scripts` and `allow-same-origin` with files of your own origin.
       */
      sandbox: { type: String },
      /** Interface language: `"en"` or `"es"`. Passed to the inner viewer. */
      language: { type: String },
      /** Does not render the download button. Attribute `hide-download`. */
      hideDownload: { type: Boolean, attribute: 'hide-download' },
      /** Does not render the full screen button. Attribute `hide-fullscreen`. */
      hideFullscreen: { type: Boolean, attribute: 'hide-fullscreen' },
      /** Does not render the copy button (and disables the `C` key). Passed to the inner viewer. Attribute `hide-copy`. */
      hideCopy: { type: Boolean, attribute: 'hide-copy' },
      /** Does not render the share button. Passed to the inner viewer. Attribute `hide-share`. */
      hideShare: { type: Boolean, attribute: 'hide-share' },
      /** Disables moving the content by dragging it with the mouse. Attribute `disable-pan`. */
      disablePan: { type: Boolean, attribute: 'disable-pan' },
      /** Type of the file being shown: `"pdf"`, `"image"`, `"text"`, `"web"`, `""` when it is not supported, or `null` before the first detection ends. While the type of a new `src` is detected, the previous file stays visible. Set by the component (read only in practice). */
      resolvedType: { type: String },
      /** `src` of the file shown, updated with `resolvedType`, so a viewer never receives a file of another type. */
      _shownSrc: { state: true },
    };
  }

  constructor() {
    super();
    this.src = '';
    this.type = '';
    this.filename = '';
    this.page = undefined;
    this.scale = undefined;
    this.fit = undefined;
    this.alt = '';
    this.syntax = '';
    this.renderHtml = false;
    this.sandbox = '';
    this.hideDownload = false;
    this.hideFullscreen = false;
    this.hideCopy = false;
    this.hideShare = false;
    this.disablePan = false;
    this.resolvedType = null;
    this._shownSrc = '';
    /**
     * Counter of type detections, to drop the results of old ones.
     * @private
     */
    this._detection = 0;
  }

  /** The inner viewer element (`dile-pdf-viewer`, `dile-image-viewer`, `dile-text-viewer` or `dile-web-viewer`), or `null`. */
  get viewer() {
    return this.shadowRoot?.querySelector('dile-pdf-viewer, dile-image-viewer, dile-text-viewer, dile-web-viewer') || null;
  }

  updated(changedProperties) {
    if (['src', 'type', 'filename', 'renderHtml'].some((name) => changedProperties.has(name))) {
      const previous = this._detectedFor;
      const key = `${this.type}|${this.src}|${this.filename}|${this.renderHtml}`;
      if (key !== previous) {
        /** @private */
        this._detectedFor = key;
        this.detectType();
      }
    }
  }

  /**
   * Detects the type of `src`, imports its viewer and renders it. Called when `src`, `type`, `filename` or `renderHtml` change.
   * @returns {Promise<string>} The detected type (`""` when it is not supported).
   */
  async detectType() {
    const detection = ++this._detection;
    if (!this.src) {
      this.resolvedType = null;
      this._shownSrc = '';
      return '';
    }
    const src = this.src;
    let type = this.type || detectViewerType(this.src) || detectViewerType(this.filename);
    // The extension of `src` decides; `filename` only when `src` has none.
    let html = fileExtension(this.src) ? isHtmlFile(this.src) : isHtmlFile(this.filename);
    // Only a file without a known extension needs to ask the server.
    if (!type && this._needsContentType()) {
      const mime = await this._fetchContentType(src);
      type = viewerTypeFromMime(mime);
      html = isHtmlMime(mime);
    }
    if (!this.type && type === 'text' && html && this.renderHtml && !src.startsWith('data:')) {
      type = 'web';
    }
    if (type && !VIEWER_LOADERS[type]) {
      type = '';
    }
    if (type) {
      await VIEWER_LOADERS[type]();
    }
    if (detection !== this._detection) {
      return type;
    }
    this.dispatchEvent(new CustomEvent('dile-viewer-type-detected', {
      bubbles: true,
      composed: true,
      detail: { type },
    }));
    this.resolvedType = type;
    this._shownSrc = src;
    return type;
  }

  /** @private */
  _needsContentType() {
    if (this.src.startsWith('data:')) {
      return false;
    }
    return !fileExtension(this.src) && !fileExtension(this.filename);
  }

  /**
   * `Content-Type` of the file, or `""` when it cannot be known.
   * @private
   */
  async _fetchContentType(src) {
    try {
      const isBlob = src.startsWith('blob:');
      const response = await fetch(src, { method: isBlob ? 'GET' : 'HEAD' });
      if (!response.ok) {
        return '';
      }
      return response.headers.get('content-type') || '';
    } catch (_) {
      return '';
    }
  }

  /** @private */
  _download() {
    const link = document.createElement('a');
    link.href = this._shownSrc;
    link.download = this.filename || '';
    link.click();
  }

  render() {
    switch (this.resolvedType) {
      case 'pdf':
        return html`
          <dile-pdf-viewer
            src="${this._shownSrc}"
            filename="${this.filename || 'document.pdf'}"
            page="${ifDefined(this.page)}"
            scale="${ifDefined(this.scale)}"
            fit="${ifDefined(this.fit)}"
            language="${ifDefined(this.language)}"
            ?hide-download=${this.hideDownload}
            ?hide-fullscreen=${this.hideFullscreen}
            ?hide-copy=${this.hideCopy}
            ?hide-share=${this.hideShare}
            ?disable-pan=${this.disablePan}
          ></dile-pdf-viewer>
        `;
      case 'image':
        return html`
          <dile-image-viewer
            src="${this._shownSrc}"
            filename="${this.filename}"
            alt="${this.alt}"
            scale="${ifDefined(this.scale)}"
            language="${ifDefined(this.language)}"
            ?hide-download=${this.hideDownload}
            ?hide-fullscreen=${this.hideFullscreen}
            ?hide-copy=${this.hideCopy}
            ?hide-share=${this.hideShare}
            ?disable-pan=${this.disablePan}
          ></dile-image-viewer>
        `;
      case 'text':
        return html`
          <dile-text-viewer
            src="${this._shownSrc}"
            filename="${this.filename}"
            syntax="${this.syntax}"
            scale="${ifDefined(this.scale)}"
            language="${ifDefined(this.language)}"
            ?hide-download=${this.hideDownload}
            ?hide-fullscreen=${this.hideFullscreen}
            ?hide-copy=${this.hideCopy}
            ?hide-share=${this.hideShare}
            ?disable-pan=${this.disablePan}
          ></dile-text-viewer>
        `;
      case 'web':
        return html`
          <dile-web-viewer
            src="${this._shownSrc}"
            filename="${this.filename}"
            label="${this.filename}"
            sandbox="${this.sandbox}"
            scale="${ifDefined(this.scale)}"
            language="${ifDefined(this.language)}"
            ?hide-download=${this.hideDownload}
            ?hide-fullscreen=${this.hideFullscreen}
            ?hide-copy=${this.hideCopy}
            ?hide-share=${this.hideShare}
          ></dile-web-viewer>
        `;
    }
    return this._renderFrame();
  }

  /**
   * Frame with the same look as the viewers, while the type is detected or when it is not supported.
   * @private
   */
  _renderFrame() {
    const t = this.translations;
    const unsupported = this.resolvedType === '';
    return html`
      <div role="region" aria-label="${t.viewer_label || ''}" class="Toolbar">
        <div class="Toolbar-spacer"></div>
        ${unsupported && !this.hideDownload ? html`
          <button @click="${this._download}" aria-label="${t.download}">
            <dile-lucide-icon-download></dile-lucide-icon-download>
          </button>
        ` : ''}
      </div>
      <div class="Canvas-wrapper ${this.src ? 'has-notice' : ''}">
        ${this.src ? html`
          <p class="Notice ${unsupported ? 'Notice--error' : ''}" role="status" aria-live="polite" aria-atomic="true">${unsupported ? t.unsupported_file : t.loading_file}</p>
        ` : ''}
      </div>
    `;
  }
}
