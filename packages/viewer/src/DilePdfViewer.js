import { html, css } from 'lit';
import * as pdfjsLib from 'pdfjs-dist';
import '@dile/iconlib/lucide-icons/chevron-left.js';
import '@dile/iconlib/lucide-icons/chevron-right.js';
import { DileViewerBase } from './DileViewerBase.js';
import { viewerStyles } from './viewerStyles.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).href;

/**
 * PDF viewer built on PDF.js, with a toolbar to change the page, zoom, switch to full screen and download the file
 * (the download and full screen buttons can be hidden with `hide-download` and `hide-fullscreen`),
 * keyboard navigation (active while the component has focus or the mouse is over it) and live
 * regions that announce the document load and zoom changes. The texts are available in English and Spanish.
 *
 * When the page does not fit in the canvas area (for example after zooming in), the visible part can be moved by
 * dragging it with the mouse, like a hand tool (disabled with `disable-pan`). Zooming keeps the point at the center
 * of the visible area in place.
 *
 * The PDF at `src` must be on the same origin or served with CORS enabled. It is loaded on the first render
 * and again every time `src` changes to a different URL (the page goes back to `1`, unless `page` changes at the same time).
 *
 * @fires dile-pdf-viewer-opened - When the PDF is loaded and its first page rendered. `detail`: `{ numPages }`: total number of pages. Bubbles and is composed.
 * @fires dile-pdf-viewer-error - When the PDF fails to load. `detail`: `{ error }`: the PDF.js error. Bubbles and is composed.
 * @fires dile-pdf-viewer-page-changed - When the page changes through the toolbar, the keyboard or the navigation methods (not when `page` is set directly). `detail`: `{ page, numPages }`: the new page and the total. Bubbles and is composed.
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
 * @cssprop --dile-pdf-viewer-canvas-max-height - Maximum height of the canvas area. With a value, a taller page scrolls (and can be dragged) vertically inside the viewer. Defaults to `--dile-viewer-canvas-max-height`, then `none`.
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
      /** Zoom level, from `0.5` to `3`. The zoom buttons change it in steps of `0.2`. */
      scale: { type: Number },
    };
  }

  constructor() {
    super();
    this.filename = 'document.pdf';
    this.page = 1;
    this.numPages = 0;
    this.scale = 1.2;
    /** The loaded PDF.js document, or `null` before it loads. */
    this.pdfDocument = null;
  }

  /** @protected */
  async _loadSource(src) {
    return pdfjsLib.getDocument({ url: src }).promise;
  }

  /** @protected */
  _applyLoaded(pdfDocument) {
    this.pdfDocument = pdfDocument;
    this.numPages = pdfDocument.numPages;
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
    return super._isZoomChange(changedProperties) && !changedProperties.has('page');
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
    return this.translations.keyboard_shortcuts;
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
    return false;
  }

  /**
   * Renders the current `page` at the current `scale` on the canvas.
   * @returns {Promise<void>}
   */
  async renderPage() {
    const canvas = this._contentElement;
    if (!canvas || !this.pdfDocument) {
      return;
    }
    const pdfPage = await this.pdfDocument.getPage(this.page);
    const viewport = pdfPage.getViewport({ scale: this.scale });
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    this._applyZoomAnchor();
    this._updatePannable();
    await pdfPage.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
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
  renderViewerContent() {
    return html`<canvas id="canvas" role="img" aria-label="${this.getPageInfoText()}" ?hidden=${this.loading || !!this.errorMessage}></canvas>`;
  }

  /** Goes to the previous page, if any, and dispatches `dile-pdf-viewer-page-changed`. */
  previousPage() {
    if (this.page > 1) {
      this.page -= 1;
      this.dispatchPageChanged();
    }
  }

  /** Goes to the next page, if any, and dispatches `dile-pdf-viewer-page-changed`. */
  nextPage() {
    if (this.page < this.numPages) {
      this.page += 1;
      this.dispatchPageChanged();
    }
  }

  /** Goes to the first page and dispatches `dile-pdf-viewer-page-changed`, unless it is already there. */
  firstPage() {
    if (this.page > 1) {
      this.page = 1;
      this.dispatchPageChanged();
    }
  }

  /** Goes to the last page and dispatches `dile-pdf-viewer-page-changed`, unless it is already there. */
  lastPage() {
    if (this.numPages && this.page < this.numPages) {
      this.page = this.numPages;
      this.dispatchPageChanged();
    }
  }

  /** Dispatches `dile-pdf-viewer-page-changed` with the current page. */
  dispatchPageChanged() {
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
