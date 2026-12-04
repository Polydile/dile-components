import { LitElement, html, css } from 'lit';
import * as pdfjsLib from 'pdfjs-dist';
import '@dile/iconlib/lucide-icons/chevron-left.js';
import '@dile/iconlib/lucide-icons/chevron-right.js';
import '@dile/iconlib/lucide-icons/zoom-in.js';
import '@dile/iconlib/lucide-icons/zoom-out.js';
import '@dile/iconlib/lucide-icons/download.js';
import { DileI18nMixin } from './DileI18nMixin.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).href;

const MIN_SCALE = 0.5;
const MAX_SCALE = 3;
const SCALE_STEP = 0.2;

/**
 * PDF viewer built on PDF.js, with a toolbar to change the page, zoom and download the file
 * (the download button can be hidden with `hide-download`),
 * keyboard navigation (active while the component has focus or the mouse is over it) and live
 * regions that announce the document load and zoom changes. The texts are available in English and Spanish.
 *
 * The PDF at `src` must be on the same origin or served with CORS enabled. It is loaded on the first render
 * and again every time `src` changes to a different URL (the page goes back to `1`, unless `page` changes at the same time).
 *
 * @fires dile-pdf-viewer-opened - When the PDF is loaded and its first page rendered. `detail`: `{ numPages }`: total number of pages. Bubbles and is composed.
 * @fires dile-pdf-viewer-error - When the PDF fails to load. `detail`: `{ error }`: the PDF.js error. Bubbles and is composed.
 * @fires dile-pdf-viewer-page-changed - When the page changes through the toolbar, the keyboard or the navigation methods (not when `page` is set directly). `detail`: `{ page, numPages }`: the new page and the total. Bubbles and is composed.
 * @fires dile-pdf-viewer-download-requested - When a download starts, before the file is generated. No `detail`. Bubbles and is composed.
 * @fires dile-pdf-viewer-downloaded - After the download link has been clicked. No `detail`. Bubbles and is composed.
 * @fires dile-pdf-viewer-scrolled - When the user scrolls the canvas area. No `detail`. Bubbles and is composed.
 * @cssprop --dile-pdf-viewer-toolbar-background - Toolbar background. Defaults to `--dile-gray-very-light-color`, then `#f4f4f4`.
 * @cssprop [--dile-pdf-viewer-toolbar-padding=0] - Toolbar padding.
 * @cssprop [--dile-pdf-viewer-toolbar-border-radius=0] - Border radius of the viewer (top corners of the toolbar, bottom corners of the canvas area).
 * @cssprop [--dile-pdf-viewer-border-color=#ddd] - Border color of the toolbar and the canvas area.
 * @cssprop --dile-pdf-viewer-color - Page info text color. Defaults to `--dile-on-gray-very-light-color`, then `#303030`.
 * @cssprop --dile-pdf-viewer-icon-color - Color of the toolbar icons. Defaults to `--dile-on-gray-very-light-color`, then `#303030`.
 * @cssprop [--dile-pdf-viewer-canvas-background=#525659] - Background of the canvas area.
 * @cssprop [--dile-gray-very-light-color=#f4f4f4] - Theme color, fallback of the toolbar background.
 * @cssprop [--dile-on-gray-very-light-color=#303030] - Theme color, fallback of the page info text and icons.
 */
export class DilePdfViewer extends DileI18nMixin(LitElement) {

  static get styles() {
    return css`
      :host {
        display: block;
      }
      .Toolbar {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        padding: var(--dile-pdf-viewer-toolbar-padding, 0);
        background: var(--dile-pdf-viewer-toolbar-background, var(--dile-gray-very-light-color, #f4f4f4));
        border: 1px solid var(--dile-pdf-viewer-border-color, #ddd);
        border-bottom: none;
        border-radius: var(--dile-pdf-viewer-toolbar-border-radius, 0) var(--dile-pdf-viewer-toolbar-border-radius, 0) 0 0;
      }
      .Toolbar-pageInfo {
        margin: 0 0.5rem;
        white-space: nowrap;
        color: var(--dile-pdf-viewer-color, var(--dile-on-gray-very-light-color, #303030));
      }
      .Toolbar-spacer {
        flex: 1;
      }
      button {
        display: flex;
        align-items: center;
        justify-content: center;
        background: none;
        border: none;
        cursor: pointer;
        --dile-icon-color: var(--dile-pdf-viewer-icon-color, var(--dile-on-gray-very-light-color, #303030));
        padding: 0.75rem;
        min-width: 44px;
        min-height: 44px;
      }
      button:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .Canvas-wrapper {
        overflow: auto;
        border: 1px solid var(--dile-pdf-viewer-border-color, #ddd);
        text-align: center;
        background: var(--dile-pdf-viewer-canvas-background, #525659);
        min-height: 200px;
        border-radius: 0 0 var(--dile-pdf-viewer-toolbar-border-radius, 0) var(--dile-pdf-viewer-toolbar-border-radius, 0);
      }
      canvas {
        margin: 1rem auto;
        box-shadow: 0 0 8px rgba(0, 0, 0, 0.3);
      }
      canvas[hidden] {
        display: none;
      }
      .Notice {
        padding: 2rem;
        text-align: center;
        color: #fff;
      }
    `;
  }

  static get properties() {
    return {
      /** URL of the PDF file. Same origin or served with CORS. Changing it loads the new document. */
      src: { type: String },
      /** File name used when the user downloads the PDF. */
      filename: { type: String },
      /** Current page, from `1` to `numPages`. */
      page: { type: Number },
      /** Total number of pages of the loaded document. Set by the component (read only in practice). */
      numPages: { type: Number },
      /** Zoom level, from `0.5` to `3`. The zoom buttons change it in steps of `0.2`. */
      scale: { type: Number },
      /** Whether the PDF is being loaded. Set by the component (read only in practice). */
      loading: { type: Boolean },
      /** Error message shown when the PDF fails to load, empty otherwise. Set by the component (read only in practice). */
      errorMessage: { type: String },
      /** Interface language: `"en"` or `"es"`. */
      language: { type: String },
      /** Does not render the download button of the toolbar, for apps that have their own. The `download()` method still works. Attribute `hide-download`. */
      hideDownload: { type: Boolean, attribute: 'hide-download' },
    };
  }

  constructor() {
    super();
    this.src = '';
    this.filename = 'document.pdf';
    this.page = 1;
    this.numPages = 0;
    this.scale = 1.2;
    this.loading = true;
    this.errorMessage = '';
    this.hideDownload = false;
    /** The loaded PDF.js document, or `null` before it loads. */
    this.pdfDocument = null;
    /** @private */
    this.scrollHandler = null;
    /** @private */
    this.keyHandler = null;
    /**
     * Whether the component has focus or the mouse is over it, so the keyboard shortcuts apply.
     * @private
     */
    this.isComponentFocused = false;
    /**
     * Visually hidden live region, appended to `document.body`, that announces load and zoom changes.
     * @private
     */
    this.announcer = null;
  }

  firstUpdated() {
    this.loadDocument();

    // Create announcer element for document load notifications
    this.announcer = document.createElement('div');
    this.announcer.setAttribute('role', 'status');
    this.announcer.setAttribute('aria-live', 'polite');
    this.announcer.setAttribute('aria-atomic', 'true');
    this.announcer.style.position = 'absolute';
    this.announcer.style.left = '-9999px';
    this.announcer.style.width = '1px';
    this.announcer.style.height = '1px';
    this.announcer.style.overflow = 'hidden';
    document.body.appendChild(this.announcer);

    this.scrollHandler = () => {
      this.dispatchEvent(new CustomEvent('dile-pdf-viewer-scrolled', {
        bubbles: true,
        composed: true,
      }));
    };

    this.keyHandler = (e) => this.handleKeyPress(e);

    const canvasWrapper = this.shadowRoot.querySelector('.Canvas-wrapper');
    canvasWrapper.addEventListener('scroll', this.scrollHandler, { passive: true });

    // Contextual keyboard listeners: only active when component has focus or mouse is over it
    this.addEventListener('mouseenter', () => { this.isComponentFocused = true; });
    this.addEventListener('mouseleave', () => { this.isComponentFocused = false; });
    this.addEventListener('focusin', () => { this.isComponentFocused = true; });
    this.addEventListener('focusout', () => { this.isComponentFocused = false; });

    document.addEventListener('keydown', this.keyHandler);
  }

  disconnectedCallback() {
    super.disconnectedCallback();

    const canvasWrapper = this.shadowRoot?.querySelector('.Canvas-wrapper');
    if (canvasWrapper && this.scrollHandler) {
      canvasWrapper.removeEventListener('scroll', this.scrollHandler);
    }

    if (this.keyHandler) {
      document.removeEventListener('keydown', this.keyHandler);
    }

    // Remove focus/blur listeners
    this.removeEventListener('mouseenter', () => { this.isComponentFocused = true; });
    this.removeEventListener('mouseleave', () => { this.isComponentFocused = false; });
    this.removeEventListener('focusin', () => { this.isComponentFocused = true; });
    this.removeEventListener('focusout', () => { this.isComponentFocused = false; });

    // Remove announcer element
    if (this.announcer && this.announcer.parentNode) {
      this.announcer.parentNode.removeChild(this.announcer);
    }
  }

  /**
   * Handles the keyboard shortcuts (listener on `document`).
   * @private
   */
  handleKeyPress(e) {
    // Only handle keys if component has focus or is hovered
    if (!this.isComponentFocused) {
      return;
    }

    const path = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
    const realTarget = path[0] || e.target;

    // Never intercept typing inside form fields (e.g. a future "go to page" input)
    const isFormField = path.some((node) => {
      const tag = node && node.tagName ? node.tagName.toLowerCase() : '';
      return tag === 'input' || tag === 'textarea' || tag === 'select';
    });
    if (isFormField) {
      return;
    }

    const isSpace = e.key === ' ' || e.key === 'Spacebar';

    // Space while a toolbar button of this component is focused: let the button's
    // own activation handle it and skip the page change to avoid a double action.
    if (
      isSpace &&
      realTarget &&
      realTarget.tagName === 'BUTTON' &&
      this.shadowRoot &&
      this.shadowRoot.contains(realTarget)
    ) {
      return;
    }

    // Previous page: Left/Up Arrow, Page Up, Shift + Space
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp' || (isSpace && e.shiftKey)) {
      e.preventDefault();
      this.previousPage();
      return;
    }
    // Next page: Right/Down Arrow, Page Down, Space (without Shift)
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown' || (isSpace && !e.shiftKey)) {
      e.preventDefault();
      this.nextPage();
      return;
    }
    // Home -> first page, End -> last page
    if (e.key === 'Home') {
      e.preventDefault();
      this.firstPage();
      return;
    }
    if (e.key === 'End') {
      e.preventDefault();
      this.lastPage();
    }
  }

  updated(changedProperties) {
    // The first load is done in `firstUpdated()`; later changes of `src` load the new document once.
    if (changedProperties.has('src') && this.src !== this._loadedSrc) {
      if (!changedProperties.has('page')) {
        this.page = 1;
      }
      this.loadDocument();
      return;
    }
    if ((changedProperties.has('page') || changedProperties.has('scale')) && this.pdfDocument) {
      this.renderPage();
    }
  }

  /**
   * Loads the PDF at `src` and renders the current page. Called on the first render and when
   * `src` changes; call it to reload the same `src`.
   * @returns {Promise<void>}
   */
  async loadDocument() {
    /**
     * The `src` of the last load started, so a change of `src` does not load it twice.
     * @private
     */
    this._loadedSrc = this.src;
    if (! this.src) {
      return;
    }
    const src = this.src;
    this.loading = true;
    this.errorMessage = '';
    try {
      const pdfDocument = await pdfjsLib.getDocument({ url: src }).promise;
      // A newer load started while this one was in progress: drop this result.
      if (src !== this._loadedSrc) {
        return;
      }
      this.pdfDocument = pdfDocument;
      this.numPages = this.pdfDocument.numPages;
      this.loading = false;
      await this.renderPage();

      // Announce successful load
      if (this.announcer) {
        this.announcer.textContent = `PDF loaded. Document has ${this.numPages} pages.`;
      }

      this.dispatchEvent(new CustomEvent('dile-pdf-viewer-opened', {
        bubbles: true,
        composed: true,
        detail: { numPages: this.numPages },
      }));
    } catch (error) {
      if (src !== this._loadedSrc) {
        return;
      }
      console.error('dile-pdf-viewer: fallo al cargar', this.src, error);
      this.loading = false;
      this.errorMessage = this.translations.error_loading;

      // Announce error
      if (this.announcer) {
        this.announcer.textContent = `Error loading PDF: ${this.errorMessage}`;
      }

      this.dispatchEvent(new CustomEvent('dile-pdf-viewer-error', {
        bubbles: true,
        composed: true,
        detail: { error },
      }));
    }
  }

  /**
   * Renders the current `page` at the current `scale` on the canvas.
   * @returns {Promise<void>}
   */
  async renderPage() {
    const canvas = this.shadowRoot.getElementById('canvas');
    if (! canvas) {
      return;
    }
    const pdfPage = await this.pdfDocument.getPage(this.page);
    const viewport = pdfPage.getViewport({ scale: this.scale });
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await pdfPage.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
  }

  /**
   * Text of the page info ("Page 2 of 5"), in the current language.
   * @returns {string}
   */
  getPageInfoText() {
    return (this.translations.page_info || '')
      .replace('{page}', this.page)
      .replace('{total}', this.numPages);
  }

  render() {
    const keyboardShortcuts = this.translations.keyboard_shortcuts || '';
    return html`
      <div role="region" aria-label="PDF Viewer" aria-description="${keyboardShortcuts}" class="Toolbar">
        <button @click="${this.previousPage}" ?disabled=${this.page <= 1} aria-label="${this.translations.previous_page}">
          <dile-lucide-icon-chevron-left></dile-lucide-icon-chevron-left>
        </button>
        <span class="Toolbar-pageInfo" role="status" aria-live="polite">${this.numPages ? this.getPageInfoText() : ''}</span>
        <button @click="${this.nextPage}" ?disabled=${this.page >= this.numPages} aria-label="${this.translations.next_page}">
          <dile-lucide-icon-chevron-right></dile-lucide-icon-chevron-right>
        </button>
        <div class="Toolbar-spacer"></div>
        <button @click="${this.zoomOut}" ?disabled=${this.scale <= MIN_SCALE} aria-label="${this.translations.zoom_out}">
          <dile-lucide-icon-zoom-out></dile-lucide-icon-zoom-out>
        </button>
        <button @click="${this.zoomIn}" ?disabled=${this.scale >= MAX_SCALE} aria-label="${this.translations.zoom_in}">
          <dile-lucide-icon-zoom-in></dile-lucide-icon-zoom-in>
        </button>
        ${this.hideDownload ? '' : html`
          <button @click="${this.download}" aria-label="${this.translations.download}">
            <dile-lucide-icon-download></dile-lucide-icon-download>
          </button>
        `}
      </div>
      <div class="Canvas-wrapper">
        ${this.loading ? html`<p class="Notice" role="status" aria-live="polite" aria-atomic="true">${this.translations.loading}</p>` : ''}
        ${this.errorMessage ? html`<p class="Notice" role="status" aria-live="polite" aria-atomic="true">${this.errorMessage}</p>` : ''}
        <canvas id="canvas" role="img" aria-label="${this.getPageInfoText()}" ?hidden=${this.loading || !!this.errorMessage}></canvas>
      </div>
    `;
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
    this.dispatchEvent(new CustomEvent('dile-pdf-viewer-page-changed', {
      bubbles: true,
      composed: true,
      detail: { page: this.page, numPages: this.numPages },
    }));
  }

  /** Increases `scale` by `0.2`, up to `3`. */
  zoomIn() {
    this.scale = Math.min(MAX_SCALE, +(this.scale + SCALE_STEP).toFixed(2));
    if (this.announcer) {
      this.announcer.textContent = `Zoom level: ${Math.round(this.scale * 100)}%`;
    }
  }

  /** Decreases `scale` by `0.2`, down to `0.5`. */
  zoomOut() {
    this.scale = Math.max(MIN_SCALE, +(this.scale - SCALE_STEP).toFixed(2));
    if (this.announcer) {
      this.announcer.textContent = `Zoom level: ${Math.round(this.scale * 100)}%`;
    }
  }

  /**
   * Downloads the loaded PDF with the name in `filename`. Dispatches `dile-pdf-viewer-download-requested`
   * before and `dile-pdf-viewer-downloaded` after.
   * @returns {Promise<void>}
   */
  async download() {
    this.dispatchEvent(new CustomEvent('dile-pdf-viewer-download-requested', {
      bubbles: true,
      composed: true,
    }));

    const bytes = await this.pdfDocument.getData();
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = this.filename;
    link.click();
    URL.revokeObjectURL(url);

    this.dispatchEvent(new CustomEvent('dile-pdf-viewer-downloaded', {
      bubbles: true,
      composed: true,
    }));
  }
}
