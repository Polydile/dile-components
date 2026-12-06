import { html, css } from 'lit';
import { DileViewerBase } from './DileViewerBase.js';
import { viewerStyles } from './viewerStyles.js';

/**
 * Viewer of text files (plain text, Markdown, CSV, JSON, logs, source code...) with the same interface as
 * `dile-pdf-viewer`: the text is shown as is, on a page, with a toolbar to zoom (the font size), switch to full screen
 * and download the file (the download and full screen buttons can be hidden with `hide-download` and `hide-fullscreen`),
 * keyboard shortcuts (active while the component has focus or the mouse is over it) and live regions that announce
 * the load and zoom changes. The texts are available in English and Spanish.
 *
 * Long lines wrap. Set `--dile-text-viewer-canvas-max-height` to limit the height of the viewer: a longer text
 * scrolls inside it, and can be dragged with the mouse (disabled with `disable-pan`).
 *
 * The file at `src` must be on the same origin or served with CORS enabled. It is loaded on the first render
 * and again every time `src` changes.
 *
 * @fires dile-text-viewer-opened - When the file is loaded. `detail`: `{ length }`: number of characters of the text. Bubbles and is composed.
 * @fires dile-text-viewer-error - When the file fails to load. `detail`: `{ error }`. Bubbles and is composed.
 * @fires dile-text-viewer-download-requested - When a download starts, before the file is generated. No `detail`. Bubbles and is composed.
 * @fires dile-text-viewer-downloaded - After the download link has been clicked. No `detail`. Bubbles and is composed.
 * @fires dile-text-viewer-fullscreen-changed - When the component enters or leaves full screen. `detail`: `{ fullscreen }`. Bubbles and is composed.
 * @fires dile-text-viewer-scrolled - When the user scrolls the canvas area. No `detail`. Bubbles and is composed.
 * @cssprop --dile-text-viewer-toolbar-background - Toolbar background. Defaults to `--dile-viewer-toolbar-background`, then `--dile-gray-very-light-color`, then `#f4f4f4`.
 * @cssprop --dile-text-viewer-toolbar-padding - Toolbar padding. Defaults to `--dile-viewer-toolbar-padding`, then `0`.
 * @cssprop --dile-text-viewer-toolbar-border-radius - Border radius of the viewer (top corners of the toolbar, bottom corners of the canvas area). Defaults to `--dile-viewer-toolbar-border-radius`, then `0`.
 * @cssprop --dile-text-viewer-border-color - Border color of the toolbar and the canvas area. Defaults to `--dile-viewer-border-color`, then `#ddd`.
 * @cssprop --dile-text-viewer-color - Toolbar text color. Defaults to `--dile-viewer-color`, then `--dile-on-gray-very-light-color`, then `#303030`.
 * @cssprop --dile-text-viewer-icon-color - Color of the toolbar icons. Defaults to `--dile-viewer-icon-color`, then `--dile-on-gray-very-light-color`, then `#303030`.
 * @cssprop --dile-text-viewer-canvas-background - Background of the canvas area. Defaults to `--dile-viewer-canvas-background`, then `#525659`.
 * @cssprop --dile-text-viewer-canvas-max-height - Maximum height of the canvas area. With a value, a longer text scrolls (and can be dragged) inside the viewer. Defaults to `--dile-viewer-canvas-max-height`, then `none`.
 * @cssprop --dile-text-viewer-error-color - Text color of the error notice, centered in the canvas area. Defaults to `--dile-viewer-error-color`, then `#fff`.
 * @cssprop --dile-text-viewer-error-border-color - Border color of the error notice box. Defaults to `--dile-viewer-error-border-color`, then `#ff8a80`.
 * @cssprop --dile-text-viewer-error-background - Background of the error notice box. Defaults to `--dile-viewer-error-background`, then `rgba(0, 0, 0, 0.25)`.
 * @cssprop [--dile-text-viewer-page-background=#fff] - Background of the page with the text.
 * @cssprop [--dile-text-viewer-page-color=#222] - Color of the text.
 * @cssprop [--dile-text-viewer-page-max-width=60rem] - Maximum width of the page.
 * @cssprop [--dile-text-viewer-font-family=monospace] - Font of the text.
 * @cssprop [--dile-text-viewer-font-size=0.875rem] - Font size of the text at `scale` `1`.
 * @cssprop [--dile-gray-very-light-color=#f4f4f4] - Theme color, fallback of the toolbar background.
 * @cssprop [--dile-on-gray-very-light-color=#303030] - Theme color, fallback of the toolbar text and icons.
 */
export class DileTextViewer extends DileViewerBase {

  static eventPrefix = 'dile-text-viewer';

  static get styles() {
    return [
      ...viewerStyles('dile-text-viewer'),
      css`
        .Page {
          box-sizing: border-box;
          max-width: var(--dile-text-viewer-page-max-width, 60rem);
          margin: 1rem auto;
          padding: 1.5rem;
          text-align: left;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          background: var(--dile-text-viewer-page-background, #fff);
          color: var(--dile-text-viewer-page-color, #222);
          font-family: var(--dile-text-viewer-font-family, monospace);
          font-size: calc(var(--dile-text-viewer-font-size, 0.875rem) * var(--_text-viewer-scale, 1));
          line-height: 1.5;
          box-shadow: 0 0 8px rgba(0, 0, 0, 0.3);
        }
        .Canvas-wrapper {
          padding: 0 1rem;
        }
      `,
    ];
  }

  static get properties() {
    return {
      /** Zoom level of the font size, from `0.5` to `3`. The zoom buttons change it in steps of `0.1`. */
      scale: { type: Number },
      /** Text of the loaded file, or `null` before it loads. Set by the component (read only in practice). */
      text: { type: String },
    };
  }

  constructor() {
    super();
    this.scale = 1;
    this.text = null;
  }

  get minScale() { return 0.5; }
  get maxScale() { return 3; }
  get scaleStep() { return 0.1; }

  /** @protected */
  async _loadSource(src) {
    const response = await fetch(src);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} loading ${src}`);
    }
    return response.text();
  }

  /** @protected */
  _applyLoaded(text) {
    this.text = text;
  }

  /** @protected */
  _isLoaded() {
    return this.text !== null && this.text !== undefined;
  }

  /** @protected */
  async _getDownloadBlob() {
    return new Blob([this.text ?? ''], { type: 'text/plain' });
  }

  /** @protected */
  _openedDetail() {
    return { length: this.text.length };
  }

  /** @protected */
  _loadedAnnouncement() {
    return this.translations.text_loaded;
  }

  /** @protected */
  _viewerLabel() {
    return this.translations.text_viewer_label;
  }

  /** @protected */
  _keyboardShortcutsText() {
    return this.translations.text_keyboard_shortcuts;
  }

  /** @protected */
  get _contentElement() {
    return this.shadowRoot?.querySelector('.Page') || null;
  }

  /** @protected */
  _handleKey(e, isSpace) {
    const wrapper = this._wrapper;
    const page = wrapper ? wrapper.clientHeight * 0.9 : 0;
    if (e.key === 'ArrowUp') return this._scrollWrapper(0, -40);
    if (e.key === 'ArrowDown') return this._scrollWrapper(0, 40);
    if (e.key === 'ArrowLeft') return this._scrollWrapper(-40, 0);
    if (e.key === 'ArrowRight') return this._scrollWrapper(40, 0);
    if (e.key === 'PageUp' || (isSpace && e.shiftKey)) return this._scrollWrapper(0, -page);
    if (e.key === 'PageDown' || isSpace) return this._scrollWrapper(0, page);
    if (e.key === 'Home') return this._scrollWrapper(0, -(wrapper?.scrollHeight || 0));
    if (e.key === 'End') return this._scrollWrapper(0, wrapper?.scrollHeight || 0);
    return false;
  }

  /** Increases `scale` by `0.1`, up to `3`. */
  zoomIn() {
    super.zoomIn();
  }

  /** Decreases `scale` by `0.1`, down to `0.5`. */
  zoomOut() {
    super.zoomOut();
  }

  /** @protected */
  renderViewerContent() {
    const hidden = this.loading || !!this.errorMessage || !this._isLoaded();
    return html`<pre class="Page" style="--_text-viewer-scale: ${this.scale}" ?hidden=${hidden}>${this.text ?? ''}</pre>`;
  }
}
