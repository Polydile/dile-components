import { html, css } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import '@dile/iconlib/lucide-icons/rotate-ccw.js';
import '@dile/iconlib/lucide-icons/rotate-cw.js';
import '@dile/iconlib/lucide-icons/shrink.js';
import { DileViewerBase } from './DileViewerBase.js';
import { viewerStyles } from './viewerStyles.js';

/** Margin around the image in the canvas area, in pixels (`1rem` on each side). */
const STAGE_MARGIN = 16;

/**
 * Image viewer with the same interface as `dile-pdf-viewer`: a toolbar to rotate, zoom, fit the image to the view,
 * switch to full screen, copy the image (as PNG, rotated as shown), share the file and download it (the download,
 * full screen, copy and share buttons can be hidden with `hide-download`, `hide-fullscreen`, `hide-copy` and
 * `hide-share`), keyboard shortcuts (active while the component has focus or the mouse is over it) and live
 * regions that announce the load and zoom changes. The texts are available in English and Spanish.
 *
 * `scale` is relative to the size that fits the image in the canvas area: at `1` the whole image is visible (never
 * bigger than its natural size). When the image does not fit (for example after zooming in), the visible part can be
 * moved by dragging it with the mouse, like a hand tool (disabled with `disable-pan`). Zooming and rotating keep the
 * point at the center of the visible area in place.
 *
 * Any image format the browser can show is supported. The image is loaded on the first render and again every time
 * `src` changes. To download, share or copy it, the image is fetched again: when that fails (a cross-origin image
 * without CORS), the download opens the image instead, the share button is not rendered and copying reports an error.
 *
 * @fires dile-image-viewer-opened - When the image is loaded. `detail`: `{ naturalWidth, naturalHeight }`: size of the image in pixels. Bubbles and is composed.
 * @fires dile-image-viewer-error - When the image fails to load. `detail`: `{ error }`. Bubbles and is composed.
 * @fires dile-image-viewer-rotated - When the image is rotated through the toolbar, the keyboard or the rotation methods. `detail`: `{ rotation }`: the new rotation in degrees. Bubbles and is composed.
 * @fires dile-image-viewer-copied - When the image has been copied to the clipboard as PNG, rotated as shown, at its natural size. `detail`: `{ type }`: `"image/png"`. Bubbles and is composed.
 * @fires dile-image-viewer-copy-error - When copying fails (a cross-origin image without CORS, no clipboard permission...). `detail`: `{ error }`. Bubbles and is composed.
 * @fires dile-image-viewer-shared - When the image file has been shared through the Web Share API. `detail`: `{ file }`: the shared `File`. Bubbles and is composed.
 * @fires dile-image-viewer-share-error - When sharing fails. Not dispatched when the user cancels the share sheet. `detail`: `{ error }`. Bubbles and is composed.
 * @fires dile-image-viewer-download-requested - When a download starts, before the file is fetched. No `detail`. Bubbles and is composed.
 * @fires dile-image-viewer-downloaded - After the download link has been clicked. No `detail`. Bubbles and is composed.
 * @fires dile-image-viewer-fullscreen-changed - When the component enters or leaves full screen. `detail`: `{ fullscreen }`. Bubbles and is composed.
 * @fires dile-image-viewer-scrolled - When the user scrolls the canvas area. No `detail`. Bubbles and is composed.
 * @cssprop --dile-image-viewer-toolbar-background - Toolbar background. Defaults to `--dile-viewer-toolbar-background`, then `--dile-gray-very-light-color`, then `#f4f4f4`.
 * @cssprop --dile-image-viewer-toolbar-padding - Toolbar padding. Defaults to `--dile-viewer-toolbar-padding`, then `0`.
 * @cssprop --dile-image-viewer-toolbar-border-radius - Border radius of the viewer (top corners of the toolbar, bottom corners of the canvas area). Defaults to `--dile-viewer-toolbar-border-radius`, then `0`.
 * @cssprop --dile-image-viewer-border-color - Border color of the toolbar and the canvas area. Defaults to `--dile-viewer-border-color`, then `#ddd`.
 * @cssprop --dile-image-viewer-color - Zoom info text color. Defaults to `--dile-viewer-color`, then `--dile-on-gray-very-light-color`, then `#303030`.
 * @cssprop --dile-image-viewer-icon-color - Color of the toolbar icons. Defaults to `--dile-viewer-icon-color`, then `--dile-on-gray-very-light-color`, then `#303030`.
 * @cssprop --dile-image-viewer-canvas-background - Background of the canvas area. Defaults to `--dile-viewer-canvas-background`, then `#525659`.
 * @cssprop --dile-image-viewer-canvas-max-height - Maximum height of the canvas area. With a value, the image is fitted to that height too, and a bigger image can be dragged vertically. Defaults to `--dile-viewer-canvas-max-height`, then `none`.
 * @cssprop --dile-image-viewer-error-color - Text color of the error notice, centered in the canvas area. Defaults to `--dile-viewer-error-color`, then `#fff`.
 * @cssprop --dile-image-viewer-error-border-color - Border color of the error notice box. Defaults to `--dile-viewer-error-border-color`, then `#ff8a80`.
 * @cssprop --dile-image-viewer-error-background - Background of the error notice box. Defaults to `--dile-viewer-error-background`, then `rgba(0, 0, 0, 0.25)`.
 * @cssprop [--dile-image-viewer-image-background=checkerboard] - Background behind the image, visible in transparent images. A light gray checkerboard by default.
 * @cssprop [--dile-gray-very-light-color=#f4f4f4] - Theme color, fallback of the toolbar background.
 * @cssprop [--dile-on-gray-very-light-color=#303030] - Theme color, fallback of the zoom info text and icons.
 */
export class DileImageViewer extends DileViewerBase {

  static eventPrefix = 'dile-image-viewer';

  static get styles() {
    return [
      ...viewerStyles('dile-image-viewer'),
      css`
        .Canvas-wrapper {
          display: flex;
        }
        .Stage {
          position: relative;
          flex: none;
          margin: auto;
          padding: ${STAGE_MARGIN}px;
        }
        .Stage-box {
          position: relative;
          width: 100%;
          height: 100%;
        }
        img {
          position: absolute;
          left: 50%;
          top: 50%;
          max-width: none;
          transform-origin: center;
          box-shadow: 0 0 8px rgba(0, 0, 0, 0.3);
          background: var(--dile-image-viewer-image-background, repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 50% / 16px 16px);
          -webkit-user-drag: none;
          user-select: none;
        }
      `,
    ];
  }

  static get properties() {
    return {
      /** Zoom level, relative to the size that fits the image in the canvas area, from `0.25` to `5`. The zoom buttons change it in steps of `0.25`. */
      scale: { type: Number },
      /** Rotation of the image in degrees, clockwise: `0`, `90`, `180` or `270`. */
      rotation: { type: Number },
      /** Alternative text of the image, for assistive technologies. */
      alt: { type: String },
      /** Natural width of the loaded image, in pixels. Set by the component (read only in practice). */
      naturalWidth: { type: Number },
      /** Natural height of the loaded image, in pixels. Set by the component (read only in practice). */
      naturalHeight: { type: Number },
      /** Scale of the natural size that fits the image in the canvas area. */
      _fitScale: { state: true },
    };
  }

  constructor() {
    super();
    this.scale = 1;
    this.rotation = 0;
    this.alt = '';
    this.naturalWidth = 0;
    this.naturalHeight = 0;
    this._fitScale = 1;
    /**
     * `src` of the loaded image.
     * @private
     */
    this._imageSrc = '';
  }

  get minScale() { return 0.25; }
  get maxScale() { return 5; }
  get scaleStep() { return 0.25; }

  willUpdate(changedProperties) {
    super.willUpdate(changedProperties);
    if (changedProperties.has('rotation')) {
      const previous = changedProperties.get('rotation');
      if (previous !== undefined && this._isLoaded()) {
        const center = this._zoomAnchor || this._getViewCenter();
        this._zoomAnchor = center ? rotatePoint(center, normalizeRotation(this.rotation) - normalizeRotation(previous)) : null;
      }
      this._measureFit();
    }
  }

  /** @protected */
  async _loadSource(src) {
    const image = new Image();
    image.src = src;
    await image.decode();
    return { src, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight };
  }

  /** @protected */
  _applyLoaded({ src, naturalWidth, naturalHeight }) {
    this._imageSrc = src;
    this.naturalWidth = naturalWidth;
    this.naturalHeight = naturalHeight;
    this._measureFit();
  }

  /** @protected */
  _clearLoaded() {
    this._imageSrc = '';
    this.naturalWidth = 0;
    this.naturalHeight = 0;
  }

  /** @protected */
  _isLoaded() {
    return !!this._imageSrc;
  }

  /** @protected */
  _needsRenderView(changedProperties) {
    return changedProperties.has('scale') || changedProperties.has('rotation') || changedProperties.has('_fitScale');
  }

  /** @protected */
  _onResize() {
    this._measureFit();
    super._onResize();
  }

  /**
   * Computes the scale that fits the (rotated) image in the canvas area, without enlarging it.
   * @private
   */
  _measureFit() {
    const wrapper = this._wrapper;
    if (!wrapper || !this.naturalWidth || !this.naturalHeight) {
      return;
    }
    const rotated = normalizeRotation(this.rotation) % 180 !== 0;
    const width = rotated ? this.naturalHeight : this.naturalWidth;
    const height = rotated ? this.naturalWidth : this.naturalHeight;
    const style = getComputedStyle(wrapper);
    const borders = (parseFloat(style.borderLeftWidth) || 0) + (parseFloat(style.borderRightWidth) || 0);
    const availableWidth = wrapper.getBoundingClientRect().width - borders - 2 * STAGE_MARGIN;
    let availableHeight = Infinity;
    if (this._fullscreen) {
      availableHeight = wrapper.clientHeight - 2 * STAGE_MARGIN;
    } else if (style.maxHeight && style.maxHeight !== 'none') {
      const verticalBorders = (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0);
      availableHeight = parseFloat(style.maxHeight) - verticalBorders - 2 * STAGE_MARGIN;
    }
    const fit = Math.min(1, availableWidth / width, availableHeight / height);
    if (fit > 0 && Math.abs(fit - this._fitScale) > 0.0001) {
      this._fitScale = fit;
    }
  }

  /** @protected */
  async _getDownloadBlob() {
    try {
      const response = await fetch(this.src);
      if (!response.ok) {
        return null;
      }
      return await response.blob();
    } catch (_) {
      return null;
    }
  }

  /**
   * The image as PNG, with the current rotation, at its natural size.
   * @protected
   */
  _getCopyContent() {
    return { type: 'image/png', blob: this.getPngBlob() };
  }

  /**
   * The loaded image as a PNG Blob, at its natural size and with the current `rotation` applied: what `copy()`
   * puts on the clipboard. Any format the browser shows (JPG, WebP, SVG...) is converted. Rejects when the image
   * cannot be read: a cross-origin image served without CORS.
   * @returns {Promise<Blob>}
   */
  async getPngBlob() {
    const rotation = normalizeRotation(this.rotation);
    const blob = await this._getDownloadBlob();
    if (!blob) {
      throw new Error('The image cannot be read: a cross-origin image needs CORS to be copied');
    }
    if (blob.type === 'image/png' && rotation === 0) {
      return blob;
    }
    const url = URL.createObjectURL(blob);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const width = image.naturalWidth || this.naturalWidth;
      const height = image.naturalHeight || this.naturalHeight;
      const rotated = rotation % 180 !== 0;
      const canvas = document.createElement('canvas');
      canvas.width = rotated ? height : width;
      canvas.height = rotated ? width : height;
      const ctx = canvas.getContext('2d');
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(image, -width / 2, -height / 2, width, height);
      return await canvasToPng(canvas);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /** @protected */
  _copyLabel() {
    return this.translations.image_copy;
  }

  /** @protected */
  _copyShortcutText() {
    return this.translations.image_shortcuts_copy;
  }

  /** @protected */
  _openedDetail() {
    return { naturalWidth: this.naturalWidth, naturalHeight: this.naturalHeight };
  }

  /** @protected */
  _loadedAnnouncement() {
    return this.translations.image_loaded;
  }

  /** @protected */
  _loadingText() {
    return this.translations.image_loading;
  }

  /** @protected */
  _errorText() {
    return this.translations.image_error_loading;
  }

  /** @protected */
  _viewerLabel() {
    return this.translations.image_viewer_label;
  }

  /** @protected */
  _keyboardShortcutsText() {
    return this.translations.image_keyboard_shortcuts;
  }

  /** @protected */
  get _contentElement() {
    return this.shadowRoot?.querySelector('.Stage-box') || null;
  }

  /** @protected */
  _handleKey(e) {
    if (e.key === 'r' || e.key === 'R') {
      e.shiftKey ? this.rotateLeft() : this.rotateRight();
      return true;
    }
    if (e.key === '0') {
      this.fitToView();
      return true;
    }
    const step = 40;
    switch (e.key) {
      case 'ArrowLeft': return this._scrollWrapper(-step, 0);
      case 'ArrowRight': return this._scrollWrapper(step, 0);
      case 'ArrowUp': return this._scrollWrapper(0, -step);
      case 'ArrowDown': return this._scrollWrapper(0, step);
    }
    return false;
  }

  /** Rotates the image 90 degrees counterclockwise and dispatches `dile-image-viewer-rotated`. */
  rotateLeft() {
    this._rotate(-90);
  }

  /** Rotates the image 90 degrees clockwise and dispatches `dile-image-viewer-rotated`. */
  rotateRight() {
    this._rotate(90);
  }

  /** @private */
  _rotate(degrees) {
    this.rotation = normalizeRotation(this.rotation + degrees);
    this._dispatch('rotated', { rotation: this.rotation });
  }

  /** Sets `scale` to `1`, so the whole image fits in the canvas area. */
  fitToView() {
    if (this.scale !== 1) {
      this._setScale(1);
    }
  }

  /** Increases `scale` by `0.25`, up to `5`. */
  zoomIn() {
    super.zoomIn();
  }

  /** Decreases `scale` by `0.25`, down to `0.25`. */
  zoomOut() {
    super.zoomOut();
  }

  /** @protected */
  renderToolbarStart() {
    return html`
      <button @click="${this.rotateLeft}" ?disabled=${!this._isLoaded()} aria-label="${this.translations.rotate_left}">
        <dile-lucide-icon-rotate-ccw></dile-lucide-icon-rotate-ccw>
      </button>
      <button @click="${this.rotateRight}" ?disabled=${!this._isLoaded()} aria-label="${this.translations.rotate_right}">
        <dile-lucide-icon-rotate-cw></dile-lucide-icon-rotate-cw>
      </button>
      <span class="Toolbar-info" aria-hidden="true">${this._isLoaded() ? `${Math.round(this.scale * 100)}%` : ''}</span>
    `;
  }

  /** @protected */
  renderToolbarEnd() {
    return html`
      <button @click="${this.fitToView}" ?disabled=${this.scale === 1} aria-label="${this.translations.fit_to_view}">
        <dile-lucide-icon-shrink></dile-lucide-icon-shrink>
      </button>
    `;
  }

  /** @protected */
  renderViewerContent() {
    const hidden = this.loading || !!this.errorMessage || !this._imageSrc;
    const size = this._fitScale * this.scale;
    const width = this.naturalWidth * size;
    const height = this.naturalHeight * size;
    const rotation = normalizeRotation(this.rotation);
    const rotated = rotation % 180 !== 0;
    return html`
      <div class="Stage" ?hidden=${hidden}>
        <div class="Stage-box" style=${styleMap({ width: `${rotated ? height : width}px`, height: `${rotated ? width : height}px` })}>
          <img
            src="${this._imageSrc}"
            alt="${this.alt}"
            draggable="false"
            style=${styleMap({
              width: `${width}px`,
              height: `${height}px`,
              transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
            })}
          >
        </div>
      </div>
    `;
  }
}

/** PNG Blob of the content of a canvas. */
function canvasToPng(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The image could not be converted to PNG'))), 'image/png');
  });
}

/** Rotation between `0` and `270`. */
function normalizeRotation(degrees) {
  const value = Math.round((Number(degrees) || 0) / 90) * 90;
  return ((value % 360) + 360) % 360;
}

/** Position of a point (fractions of the box) after rotating the box `degrees` clockwise. */
function rotatePoint(point, degrees) {
  const turns = ((Math.round(degrees / 90) % 4) + 4) % 4;
  let { x, y } = point;
  for (let i = 0; i < turns; i++) {
    [x, y] = [1 - y, x];
  }
  return { x, y };
}
