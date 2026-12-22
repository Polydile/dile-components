import { html, css } from 'lit';
import '@dile/iconlib/lucide-icons/chevron-left.js';
import '@dile/iconlib/lucide-icons/chevron-right.js';
import '@dile/iconlib/lucide-icons/shrink.js';
import { DileViewerBase } from './DileViewerBase.js';
import { viewerStyles } from './viewerStyles.js';

/** Smallest `scale` that `fit` sets, for very narrow containers. */
const MIN_FIT_SCALE = 0.1;

/** Scale (over the size in PDF points) of the page image that `copy()` puts on the clipboard. */
const COPY_SCALE = 2;

/** Maximum width and height of the page image that `copy()` puts on the clipboard, in pixels. */
const COPY_MAX_SIZE = 4096;

/** Values of `fit` that fit the page. */
const FIT_MODES = ['width', 'page'];

/** Promise of PDF.js, imported the first time a PDF is loaded. */
let pdfjsPromise = null;

/**
 * Imports PDF.js and sets the URL of its worker, unless the app has set it before.
 * @returns {Promise<typeof import('pdfjs-dist')>}
 */
function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist').then((pdfjsLib) => {
      if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).href;
      }
      return pdfjsLib;
    });
    // A failed import (network error) can be retried with the next load.
    pdfjsPromise.catch(() => { pdfjsPromise = null; });
  }
  return pdfjsPromise;
}

/**
 * PDF viewer built on PDF.js, with a toolbar to change the page, zoom, switch to full screen, copy the current page
 * to the clipboard as an image, share the file and download it (the download, full screen, copy and share buttons
 * can be hidden with `hide-download`, `hide-fullscreen`, `hide-copy` and `hide-share`),
 * keyboard navigation (active while the component has focus or the mouse is over it) and live
 * regions that announce the document load and zoom changes. The texts are available in English and Spanish.
 *
 * When the page does not fit in the canvas area (for example after zooming in), the visible part can be moved by
 * dragging it with the mouse, like a hand tool (disabled with `disable-pan`). Zooming keeps the point at the center
 * of the visible area in place.
 *
 * By default each page is drawn at a fixed `scale`. With `fit="width"` the page fills the width of the canvas area,
 * and with `fit="page"` the whole page is visible (its height is limited by `--dile-pdf-viewer-canvas-max-height`,
 * or by the screen in full screen). The fit is computed again when the viewer changes size, enters or leaves
 * full screen and changes the page, until the user zooms: then the zoom is kept, and the fit button of the toolbar
 * (or the `0` key) fits the page again. The page is drawn at the resolution of the screen (`devicePixelRatio`),
 * so it looks sharp on HiDPI screens.
 *
 * The PDF at `src` must be on the same origin or served with CORS enabled. It is loaded on the first render
 * and again every time `src` changes to a different URL (the page goes back to `1`, unless `page` changes at the same time).
 * PDF.js is imported the first time a PDF is loaded, so importing the component (or `index.js`) does not download it.
 * The document loaded before is destroyed when `src` changes, and when the component is removed from the page
 * (it is loaded again if the component is added back), so PDF.js releases its memory.
 *
 * @fires dile-pdf-viewer-opened - When the PDF is loaded and its first page rendered. `detail`: `{ numPages }`: total number of pages. Bubbles and is composed.
 * @fires dile-pdf-viewer-error - When the PDF fails to load. `detail`: `{ error }`: the PDF.js error. Bubbles and is composed.
 * @fires dile-pdf-viewer-page-changed - When the page changes through the toolbar, the keyboard or the navigation methods (not when `page` is set directly). `detail`: `{ page, numPages }`: the new page and the total. Bubbles and is composed.
 * @fires dile-pdf-viewer-copied - When the current page has been copied to the clipboard as a PNG image. `detail`: `{ type }`: `"image/png"`. Bubbles and is composed.
 * @fires dile-pdf-viewer-copy-error - When copying fails (no clipboard permission...). `detail`: `{ error }`. Bubbles and is composed.
 * @fires dile-pdf-viewer-shared - When the PDF file has been shared through the Web Share API. `detail`: `{ file }`: the shared `File`. Bubbles and is composed.
 * @fires dile-pdf-viewer-share-error - When sharing fails. Not dispatched when the user cancels the share sheet. `detail`: `{ error }`. Bubbles and is composed.
 * @fires dile-pdf-viewer-download-requested - When a download starts, before the file is generated. No `detail`. Bubbles and is composed.
 * @fires dile-pdf-viewer-downloaded - After the download link has been clicked. No `detail`. Bubbles and is composed.
 * @fires dile-pdf-viewer-fullscreen-changed - When the component enters or leaves full screen. `detail`: `{ fullscreen }`. Bubbles and is composed.
 * @fires dile-pdf-viewer-scrolled - When the user scrolls the canvas area. No `detail`. Bubbles and is composed.
 * @cssprop --dile-pdf-viewer-toolbar-background - Toolbar background. Defaults to `--dile-viewer-toolbar-background`, then `--dile-gray-very-light-color`, then `#f4f4f4`.
 * @cssprop --dile-pdf-viewer-toolbar-padding - Toolbar padding. Defaults to `--dile-viewer-toolbar-padding`, then `0`.
 * @cssprop --dile-pdf-viewer-toolbar-border-radius - Border radius of the viewer (top corners of the toolbar, bottom corners of the canvas area). Defaults to `--dile-viewer-toolbar-border-radius`, then `0`.
 * @cssprop --dile-pdf-viewer-border-color - Border color of the toolbar and the canvas area. Defaults to `--dile-viewer-border-color`, then `#ddd`.
 * @cssprop --dile-pdf-viewer-color - Page info text color. Defaults to `--dile-viewer-color`, then `--dile-on-gray-very-light-color`, then `#303030`.
 * @cssprop --dile-pdf-viewer-icon-color - Color of the toolbar icons. Defaults to `--dile-viewer-icon-color`, then `--dile-on-gray-very-light-color`, then `#303030`.
 * @cssprop --dile-pdf-viewer-canvas-background - Background of the canvas area. Defaults to `--dile-viewer-canvas-background`, then `#525659`.
 * @cssprop --dile-pdf-viewer-canvas-max-height - Maximum height of the canvas area. With a value, a taller page scrolls (and can be dragged) vertically inside the viewer, and `fit="page"` fits the page to that height. Defaults to `--dile-viewer-canvas-max-height`, then `none`.
 * @cssprop --dile-pdf-viewer-error-color - Text color of the error notice, centered in the canvas area. Defaults to `--dile-viewer-error-color`, then `#fff`.
 * @cssprop --dile-pdf-viewer-error-border-color - Border color of the error notice box. Defaults to `--dile-viewer-error-border-color`, then `#ff8a80`.
 * @cssprop --dile-pdf-viewer-error-background - Background of the error notice box. Defaults to `--dile-viewer-error-background`, then `rgba(0, 0, 0, 0.25)`.
 * @cssprop [--dile-gray-very-light-color=#f4f4f4] - Theme color, fallback of the toolbar background.
 * @cssprop [--dile-on-gray-very-light-color=#303030] - Theme color, fallback of the page info text and icons.
 */
export class DilePdfViewer extends DileViewerBase {

  static eventPrefix = 'dile-pdf-viewer';

  static get styles() {
    return [
      ...viewerStyles('dile-pdf-viewer'),
      css`
        canvas {
          display: block;
          margin: 1rem auto;
          box-shadow: 0 0 8px rgba(0, 0, 0, 0.3);
        }
      `,
    ];
  }

  static get properties() {
    return {
      /** Current page, from `1` to `numPages`. */
      page: { type: Number },
      /** Total number of pages of the loaded document. Set by the component (read only in practice). */
      numPages: { type: Number },
      /**
       * Zoom level: `1` draws the page at its size in PDF points (1/72 inch) as CSS pixels. From `0.5` to `3`;
       * the zoom buttons change it in steps of `0.2`. With `fit`, the component sets it to the scale that fits
       * the page (which can be below `0.5` in a narrow viewer).
       */
      scale: { type: Number },
      /**
       * Fits the page to the canvas area: `"width"` (the page fills the width), `"page"` (the whole page is
       * visible, in width and height) or empty (default: the page is drawn at `scale`). The fit is kept when the
       * viewer changes size, enters or leaves full screen or changes the page, until the user zooms. The value
       * of `fit` does not change when the user zooms: it is the fit applied by `fitToView()`, the fit button and the `0` key.
       */
      fit: { type: String },
      /** Whether `scale` follows the fit (until the user zooms). */
      _fitting: { state: true },
    };
  }

  constructor() {
    super();
    this.page = 1;
    this.numPages = 0;
    this.scale = 1.2;
    this.fit = '';
    this._fitting = false;
    /**
     * The loaded PDF.js document (`PDFDocumentProxy`), or `null` when there is none. Read only: the component
     * destroys it when `src` changes or the component is disconnected.
     */
    this.pdfDocument = null;
    /**
     * PDF.js loading task of the load in progress, destroyed when the load is dropped.
     * @private
     */
    this._loadingTask = null;
    /**
     * Whether the document was released on disconnect, to load it again on reconnect.
     * @private
     */
    this._released = false;
    /**
     * Size of the current page at scale 1, in CSS pixels, to compute the fit.
     * @private
     */
    this._pageSize = null;
    /**
     * Last `scale` set by the fit, to tell it apart from a zoom of the user.
     * @private
     */
    this._fittedScale = null;
    /**
     * Whether the last `scale` set by the fit has to keep the center of the view in place, as a zoom of the user.
     * @private
     */
    this._fitKeepsCenter = true;
    /**
     * Number of the last call to `renderPage()`, to drop older calls.
     * @private
     */
    this._renderId = 0;
    /**
     * Promise of the last call to `renderPage()`.
     * @private
     */
    this._renderPromise = null;
    /**
     * PDF.js render task in progress, cancelled when a new render starts.
     * @private
     */
    this._renderTask = null;
    /**
     * `devicePixelRatio` of the last render, to render again when it changes.
     * @private
     */
    this._renderedRatio = 0;
  }

  willUpdate(changedProperties) {
    if (changedProperties.has('fit')) {
      this._fitting = isFitMode(this.fit);
      if (this._fitting) {
        this._applyFit();
      }
    } else if (this._fitting && changedProperties.has('scale') && changedProperties.get('scale') !== undefined
      && this.scale !== this._fittedScale) {
      // The user zoomed (buttons, keys or a new `scale`): keep that zoom.
      this._fitting = false;
    }
    super.willUpdate(changedProperties);
  }

  updated(changedProperties) {
    super.updated(changedProperties);
    if (changedProperties.has('_fullscreen') && this._fitting) {
      this._applyFit({ keepCenter: this._isScrolled() });
    }
  }

  connectedCallback() {
    super.connectedCallback();
    if (this._released) {
      this._released = false;
      this.loadDocument();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    // Release the memory of PDF.js (the document and its worker transport). Loaded again on reconnect.
    if (this.pdfDocument || this._loadingTask) {
      this._released = true;
      this._cancelLoad();
      this._destroyLoadingTask();
      this._destroyDocument();
    }
  }

  /** @protected */
  async _loadSource(src) {
    const pdfjsLib = await loadPdfjs();
    // A load still in progress is dropped: stop it.
    this._destroyLoadingTask();
    const loadingTask = pdfjsLib.getDocument({ url: src });
    this._loadingTask = loadingTask;
    try {
      return await loadingTask.promise;
    } finally {
      if (this._loadingTask === loadingTask) {
        this._loadingTask = null;
      }
    }
  }

  /** @protected */
  _applyLoaded(pdfDocument) {
    if (this.pdfDocument !== pdfDocument) {
      this._destroyDocument();
    }
    this.pdfDocument = pdfDocument;
    this.numPages = pdfDocument.numPages;
  }

  /** @protected */
  _clearLoaded() {
    this._destroyLoadingTask();
    this._destroyDocument();
    this.numPages = 0;
  }

  /** @protected */
  _discardLoaded(pdfDocument) {
    if (pdfDocument && pdfDocument !== this.pdfDocument) {
      pdfDocument.destroy?.();
    }
  }

  /**
   * Destroys the loaded document, if any.
   * @private
   */
  _destroyDocument() {
    const pdfDocument = this.pdfDocument;
    this.pdfDocument = null;
    this._pageSize = null;
    if (this._renderTask) {
      this._renderTask.cancel?.();
      this._renderTask = null;
    }
    if (pdfDocument) {
      Promise.resolve(pdfDocument.destroy?.()).catch(() => {});
    }
  }

  /**
   * Destroys the loading task in progress, if any.
   * @private
   */
  _destroyLoadingTask() {
    const loadingTask = this._loadingTask;
    this._loadingTask = null;
    if (loadingTask) {
      Promise.resolve(loadingTask.destroy?.()).catch(() => {});
    }
  }

  /** @protected */
  _defaultDownloadName() {
    return 'document.pdf';
  }

  /** @protected */
  _isLoaded() {
    return !!this.pdfDocument;
  }

  /** @protected */
  _onSrcChanged(changedProperties) {
    if (!changedProperties.has('page')) {
      this.page = 1;
    }
  }

  /** @protected */
  _isZoomChange(changedProperties) {
    const automaticFit = this._fitting && !this._fitKeepsCenter && this.scale === this._fittedScale;
    return super._isZoomChange(changedProperties) && !changedProperties.has('page') && !automaticFit;
  }

  /** @protected */
  _needsRenderView(changedProperties) {
    return changedProperties.has('page') || changedProperties.has('scale');
  }

  /** @protected */
  _renderView() {
    return this.renderPage();
  }

  /** @protected */
  async _getDownloadBlob() {
    const bytes = await this.pdfDocument.getData();
    return new Blob([bytes], { type: 'application/pdf' });
  }

  /**
   * The current page as a PNG image.
   * @protected
   */
  _getCopyContent() {
    return { type: 'image/png', blob: this.getPagePngBlob() };
  }

  /**
   * The current page rendered as a PNG Blob, at twice its size in PDF points (up to 4096 pixels on its longest
   * side), whatever the zoom: what `copy()` puts on the clipboard.
   * @param {number} [pageNumber] Page to render. The current `page` by default.
   * @returns {Promise<Blob>}
   */
  async getPagePngBlob(pageNumber = this.page) {
    if (!this.pdfDocument) {
      throw new Error('There is no document loaded');
    }
    const pdfPage = await this.pdfDocument.getPage(pageNumber);
    const size = pdfPage.getViewport({ scale: 1 });
    const scale = Math.min(COPY_SCALE, COPY_MAX_SIZE / Math.max(size.width, size.height));
    const viewport = pdfPage.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    // A white page, as on screen: PDF pages have no background of their own.
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await pdfPage.render({ canvas: null, canvasContext: ctx, viewport }).promise;
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The page could not be converted to PNG'))), 'image/png');
    });
  }

  /** @protected */
  _copyLabel() {
    return this.translations.pdf_copy;
  }

  /** @protected */
  _copyShortcutText() {
    return this.translations.pdf_shortcuts_copy;
  }

  /** @protected */
  _openedDetail() {
    return { numPages: this.numPages };
  }

  /** @protected */
  _loadedAnnouncement() {
    return (this.translations.pdf_loaded || '').replace('{total}', this.numPages);
  }

  /** @protected */
  _loadingText() {
    return this.translations.loading;
  }

  /** @protected */
  _errorText() {
    return this.translations.error_loading;
  }

  /** @protected */
  _viewerLabel() {
    return this.translations.pdf_viewer_label;
  }

  /** @protected */
  _keyboardShortcutsText() {
    const t = this.translations;
    return [t.keyboard_shortcuts, isFitMode(this.fit) ? t.pdf_shortcuts_fit : ''].filter(Boolean).join(' ');
  }

  /** @protected */
  _onResize() {
    const refitted = this._fitting && this._applyFit({ keepCenter: this._isScrolled() });
    if (!refitted && this._isLoaded() && this._renderedRatio && currentPixelRatio() !== this._renderedRatio) {
      // The page moved to a screen with another pixel density (or the browser zoom changed).
      this.renderPage();
    }
    super._onResize();
  }

  /** @protected */
  get _contentElement() {
    return this.shadowRoot?.getElementById('canvas') || null;
  }

  /** @protected */
  _handleKey(e, isSpace) {
    // Previous page: Left/Up Arrow, Page Up, Shift + Space
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp' || (isSpace && e.shiftKey)) {
      this.previousPage();
      return true;
    }
    // Next page: Right/Down Arrow, Page Down, Space (without Shift)
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown' || (isSpace && !e.shiftKey)) {
      this.nextPage();
      return true;
    }
    if (e.key === 'Home') {
      this.firstPage();
      return true;
    }
    if (e.key === 'End') {
      this.lastPage();
      return true;
    }
    if (e.key === '0' && isFitMode(this.fit)) {
      this.fitToView();
      return true;
    }
    return false;
  }

  /**
   * Renders the current `page` at the current `scale` on the canvas (at the resolution of the screen). With `fit`,
   * it first sets `scale` to fit the page. A new call cancels the render in progress.
   * @returns {Promise<void>}
   */
  renderPage() {
    this._renderPromise = this._renderPage();
    return this._renderPromise;
  }

  /** @private */
  async _renderPage() {
    const canvas = this._contentElement;
    if (!canvas || !this.pdfDocument) {
      return;
    }
    const renderId = ++this._renderId;
    const pdfDocument = this.pdfDocument;
    const pdfPage = await pdfDocument.getPage(this.page);
    if (renderId !== this._renderId || pdfDocument !== this.pdfDocument) {
      return;
    }
    const pageSize = pdfPage.getViewport({ scale: 1 });
    this._pageSize = { width: pageSize.width, height: pageSize.height };
    // Fitting a new page is not a zoom: the center of the view belongs to the page drawn before.
    if (this._fitting && this._applyFit({ keepCenter: false })) {
      // The new scale renders the page again (from `updated()`): wait for that render.
      await this.updateComplete;
      return this._renderPromise;
    }
    const viewport = pdfPage.getViewport({ scale: this.scale });
    const ratio = currentPixelRatio();
    if (this._renderTask) {
      this._renderTask.cancel?.();
      this._renderTask = null;
    }
    // The backing store has the pixels of the screen; the CSS size is the size of the viewport.
    canvas.width = Math.round(viewport.width * ratio);
    canvas.height = Math.round(viewport.height * ratio);
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
    this._renderedRatio = ratio;
    this._applyZoomAnchor();
    this._updatePannable();
    const renderTask = pdfPage.render({
      canvas,
      viewport,
      transform: ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : undefined,
    });
    this._renderTask = renderTask;
    try {
      await renderTask.promise;
    } catch (error) {
      if (error?.name !== 'RenderingCancelledException') {
        throw error;
      }
    } finally {
      if (this._renderTask === renderTask) {
        this._renderTask = null;
      }
    }
  }

  /**
   * Fits the page to the canvas area again with the mode in `fit`, and keeps fitting it when the viewer changes
   * size, until the next zoom. Does nothing when `fit` is empty.
   */
  fitToView() {
    if (!isFitMode(this.fit)) {
      return;
    }
    this._fitting = true;
    if (this._applyFit()) {
      this.announce(this.getZoomText());
    }
  }

  /**
   * Whether the canvas area is scrolled down. When it is not, an automatic fit keeps it at the top of the page.
   * @private
   * @returns {boolean}
   */
  _isScrolled() {
    return (this._wrapper?.scrollTop || 0) > 0;
  }

  /**
   * Sets `scale` to the fit of the current page. Returns `true` when `scale` changed.
   * @private
   * @param {{ keepCenter?: boolean }} [options] `keepCenter`: whether the center of the view stays in place, as in a zoom.
   * @returns {boolean}
   */
  _applyFit({ keepCenter = true } = {}) {
    const scale = this._computeFitScale();
    if (!scale || Math.abs(scale - this.scale) < 0.0001) {
      return false;
    }
    this._fittedScale = scale;
    this._fitKeepsCenter = keepCenter;
    this.scale = scale;
    return true;
  }

  /**
   * Scale that fits the current page in the canvas area with the mode in `fit`, or `null` when it cannot be measured.
   * @private
   * @returns {number|null}
   */
  _computeFitScale() {
    const wrapper = this._wrapper;
    const canvas = this._contentElement;
    if (!wrapper || !canvas || !this._pageSize) {
      return null;
    }
    const style = getComputedStyle(wrapper);
    const margin = parseFloat(getComputedStyle(canvas).marginTop) || 0;
    const borders = (parseFloat(style.borderLeftWidth) || 0) + (parseFloat(style.borderRightWidth) || 0);
    const innerWidth = Math.floor(wrapper.getBoundingClientRect().width - borders);
    let fit;
    if (this.fit === 'page') {
      fit = (innerWidth - 2 * margin) / this._pageSize.width;
      const height = this._availableHeight(wrapper, style);
      if (height !== Infinity) {
        fit = Math.min(fit, (height - 2 * margin) / this._pageSize.height);
      }
    } else {
      // The page can be taller than the canvas area: leave room for its vertical scrollbar.
      const scrollbar = Math.max(0, wrapper.offsetWidth - wrapper.clientWidth - Math.round(borders));
      fit = (innerWidth - scrollbar - 2 * margin) / this._pageSize.width;
    }
    if (!(fit > 0)) {
      return null;
    }
    return Math.min(this.maxScale, Math.max(MIN_FIT_SCALE, fit));
  }

  /**
   * Height available for the page in the canvas area: its max height, the screen in full screen, or `Infinity`.
   * @private
   */
  _availableHeight(wrapper, style) {
    const verticalBorders = (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0);
    if (style.maxHeight && style.maxHeight.endsWith('px')) {
      return parseFloat(style.maxHeight) - (style.boxSizing === 'border-box' ? verticalBorders : 0);
    }
    if (document.fullscreenElement === this) {
      return Math.floor(wrapper.getBoundingClientRect().height - verticalBorders);
    }
    return Infinity;
  }

  /**
   * Text of the page info ("Page 2 / 5"), in the current language.
   * @returns {string}
   */
  getPageInfoText() {
    return (this.translations.page_info || '')
      .replace('{page}', this.page)
      .replace('{total}', this.numPages);
  }

  /** @protected */
  renderToolbarStart() {
    return html`
      <button @click="${this.previousPage}" ?disabled=${this.page <= 1} aria-label="${this.translations.previous_page}">
        <dile-lucide-icon-chevron-left></dile-lucide-icon-chevron-left>
      </button>
      <span class="Toolbar-info Toolbar-pageInfo" role="status" aria-live="polite">${this.numPages ? this.getPageInfoText() : ''}</span>
      <button @click="${this.nextPage}" ?disabled=${this.page >= this.numPages} aria-label="${this.translations.next_page}">
        <dile-lucide-icon-chevron-right></dile-lucide-icon-chevron-right>
      </button>
    `;
  }

  /** @protected */
  renderToolbarEnd() {
    if (!isFitMode(this.fit)) {
      return '';
    }
    const label = this.fit === 'page' ? this.translations.fit_page : this.translations.fit_width;
    return html`
      <button @click="${this.fitToView}" ?disabled=${this._fitting} aria-label="${label}">
        <dile-lucide-icon-shrink></dile-lucide-icon-shrink>
      </button>
    `;
  }

  /** @protected */
  renderViewerContent() {
    return html`<canvas id="canvas" role="img" aria-label="${this.getPageInfoText()}" ?hidden=${this.loading || !!this.errorMessage || !this.pdfDocument}></canvas>`;
  }

  /** Goes to the previous page, if any, and dispatches `dile-pdf-viewer-page-changed`. */
  previousPage() {
    if (this.page > 1) {
      this.page -= 1;
      this._dispatchPageChanged();
    }
  }

  /** Goes to the next page, if any, and dispatches `dile-pdf-viewer-page-changed`. */
  nextPage() {
    if (this.page < this.numPages) {
      this.page += 1;
      this._dispatchPageChanged();
    }
  }

  /** Goes to the first page and dispatches `dile-pdf-viewer-page-changed`, unless it is already there. */
  firstPage() {
    if (this.page > 1) {
      this.page = 1;
      this._dispatchPageChanged();
    }
  }

  /** Goes to the last page and dispatches `dile-pdf-viewer-page-changed`, unless it is already there. */
  lastPage() {
    if (this.numPages && this.page < this.numPages) {
      this.page = this.numPages;
      this._dispatchPageChanged();
    }
  }

  /**
   * Dispatches `dile-pdf-viewer-page-changed` with the current page.
   * @private
   */
  _dispatchPageChanged() {
    this._dispatch('page-changed', { page: this.page, numPages: this.numPages });
  }

  /** Increases `scale` by `0.2`, up to `3`. */
  zoomIn() {
    super.zoomIn();
  }

  /** Decreases `scale` by `0.2`, down to `0.5`. */
  zoomOut() {
    super.zoomOut();
  }
}

/** Whether `value` is a value of `fit` that fits the page. */
function isFitMode(value) {
  return FIT_MODES.includes(value);
}

/** Pixels of the screen per CSS pixel. */
function currentPixelRatio() {
  return (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
}
