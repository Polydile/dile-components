import { LitElement, html, css, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import { loadCropper } from './load-cropper.js';
import { resolveOutputType, buildFileName } from './output-type.js';

const RESIZE_ACTIONS = ['n', 'e', 's', 'w', 'ne', 'nw', 'se', 'sw'];
// Tolerance (px) for floating point errors when comparing the selection with the image bounds.
const BOUNDS_TOLERANCE = 1;

/**
 * Crops images in the browser with Cropper.js v2, lazy loaded the first time there is an image to show.
 * The image stays fixed and the user moves and resizes the selection, always kept inside the image.
 * Export the result with `getCanvas()`, `getBlob()` or `getFile()`.
 *
 * @fires dile-image-cropper-ready - When the image is loaded and the initial selection is set. `detail`: `{ x, y, width, height }`: the selection, in pixels relative to the crop area. Bubbles and is composed.
 * @fires dile-image-cropper-change - Every time the user changes the selection. `detail`: `{ x, y, width, height }`: the new selection, in pixels relative to the crop area. Bubbles and is composed.
 * @fires dile-image-cropper-error - When the image cannot be loaded. `detail`: `{ error }`: the loading error. Bubbles and is composed.
 * @cssprop [--dile-image-cropper-height=300px] - Height of the crop area.
 * @cssprop [--dile-image-cropper-shade-color=rgba(0, 0, 0, 0.55)] - Color outside the circle when `round` is set.
 */
export class DileImageCropper extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
      cropper-canvas {
        height: var(--dile-image-cropper-height, 300px);
        min-width: 0;
      }
      :host([round]) cropper-selection {
        border-radius: 50%;
        box-shadow: 0 0 0 9999px var(--dile-image-cropper-shade-color, rgba(0, 0, 0, 0.55));
      }
    `
  ];

  static get properties() {
    return {
      /** URL of the image to crop. */
      src: { type: String },
      /**
       * Image `File` to crop, an alternative to `src` (takes precedence over it). The component creates an object URL
       * and revokes it when the file changes or the element is removed. Property only, no attribute.
       */
      file: { attribute: false },
      /** Alternative text for the image. */
      alt: { type: String },
      /** Fixed aspect ratio of the selection (e.g. `1` for a square, `1.7778` for 16:9). When not set, the selection is free. */
      aspectRatio: { type: Number },
      /** Initial size of the selection relative to the image, between `0` and `1`. */
      initialCoverage: { type: Number },
      /** Width in pixels of the exported image. */
      outputWidth: { type: Number },
      /**
       * Height in pixels of the exported image. When neither `outputWidth` nor `outputHeight` are set,
       * the crop is exported at the natural resolution of the source image.
       */
      outputHeight: { type: Number },
      /**
       * MIME type of the exported image: `image/png`, `image/jpeg` or `image/webp`. When empty, the type of `file`
       * if it is one of these, otherwise `image/png`. JPEG exports get a white background.
       */
      outputType: { type: String },
      /** Quality for lossy output types (`image/jpeg`, `image/webp`), between `0` and `1`. */
      outputQuality: { type: Number },
      /** Shows a circular mask, useful for avatars. Only visual: the exported image is still rectangular. */
      round: { type: Boolean, reflect: true },
      _cropperLoaded: { state: true },
      _objectUrl: { state: true },
    };
  }

  constructor() {
    super();
    this.src = '';
    this.file = null;
    this.alt = '';
    this.initialCoverage = 0.8;
    this.outputType = '';
    this.outputQuality = 0.92;
    this.round = false;
    this._cropperLoaded = false;
    this._objectUrl = '';
    this._imageLocked = false;
    this._loadToken = 0;
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.file && !this._objectUrl) {
      this._objectUrl = URL.createObjectURL(this.file);
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._revokeObjectUrl();
  }

  willUpdate(changedProperties) {
    if (changedProperties.has('file')) {
      this._revokeObjectUrl();
      if (this.file && this.isConnected) {
        this._objectUrl = URL.createObjectURL(this.file);
      }
    }
  }

  updated(changedProperties) {
    if (this.imageSrc && !this._cropperLoaded) {
      loadCropper().then(() => {
        this._cropperLoaded = true;
      });
      return;
    }
    if (this._cropperLoaded && (changedProperties.has('_cropperLoaded') || changedProperties.has('_objectUrl') || changedProperties.has('src'))) {
      this._waitImageReady();
    }
  }

  /** URL of the image being cropped: the object URL of `file`, or `src`. Read only. */
  get imageSrc() {
    return this._objectUrl || this.src;
  }

  /** The internal `cropper-canvas` element, or `null` when there is no image. Read only. */
  get canvasEl() {
    return this.renderRoot.querySelector('cropper-canvas');
  }

  /** The internal `cropper-image` element, or `null` when there is no image. Read only. */
  get imageEl() {
    return this.renderRoot.querySelector('cropper-image');
  }

  /** The internal `cropper-selection` element, or `null` when there is no image. Read only. */
  get selectionEl() {
    return this.renderRoot.querySelector('cropper-selection');
  }

  render() {
    if (!this.imageSrc || !this._cropperLoaded) {
      return nothing;
    }
    // Keyed by the image source, so a new image always starts with fresh cropper elements
    return keyed(this.imageSrc, html`
      <cropper-canvas background>
        <cropper-image
          src="${this.imageSrc}"
          alt="${this.alt}"
          translatable
          scalable
          initial-fit="contain"
          @transform=${this._handleImageTransform}
        ></cropper-image>
        ${this.round ? nothing : html`<cropper-shade theme-color="rgba(0, 0, 0, 0.55)"></cropper-shade>`}
        <cropper-selection
          initial-coverage="${this.initialCoverage}"
          aspect-ratio="${ifDefined(this.aspectRatio || undefined)}"
          movable
          resizable
          @change=${this._handleSelectionChange}
        >
          ${this.round ? nothing : html`<cropper-grid role="grid" bordered covered></cropper-grid>`}
          <cropper-crosshair centered></cropper-crosshair>
          <cropper-handle action="move" theme-color="rgba(255, 255, 255, 0.35)"></cropper-handle>
          ${RESIZE_ACTIONS.map(action => html`<cropper-handle action="${action}-resize"></cropper-handle>`)}
        </cropper-selection>
      </cropper-canvas>
    `);
  }

  async _waitImageReady() {
    const token = ++this._loadToken;
    this._imageLocked = false;
    const image = this.imageEl;
    if (!image) return;
    try {
      await image.$ready();
    } catch (error) {
      if (token !== this._loadToken) return;
      this._dispatch('dile-image-cropper-error', { error });
      return;
    }
    // Let the selection compute its initial position within the image bounds
    await new Promise(resolve => requestAnimationFrame(resolve));
    if (token !== this._loadToken) return;
    // The image is centered at this point. From now on it stays fixed, only the selection moves.
    this._imageLocked = true;
    this._dispatch('dile-image-cropper-ready', this._selectionDetail());
  }

  _handleImageTransform(e) {
    if (this._imageLocked) {
      e.preventDefault();
    }
  }

  _handleSelectionChange(e) {
    // Native "change" events from inner elements are not related to the selection
    if (e.target !== this.selectionEl || !e.detail) return;
    if (this._imageLocked && !this._isInsideImage(e.detail)) {
      e.preventDefault();
      return;
    }
    this._dispatch('dile-image-cropper-change', { ...e.detail });
  }

  _imageBounds() {
    const canvasRect = this.canvasEl.getBoundingClientRect();
    const imageRect = this.imageEl.getBoundingClientRect();
    return {
      x: imageRect.left - canvasRect.left,
      y: imageRect.top - canvasRect.top,
      width: imageRect.width,
      height: imageRect.height,
    };
  }

  _isInsideImage({ x, y, width, height }) {
    const bounds = this._imageBounds();
    return x >= bounds.x - BOUNDS_TOLERANCE
      && y >= bounds.y - BOUNDS_TOLERANCE
      && x + width <= bounds.x + bounds.width + BOUNDS_TOLERANCE
      && y + height <= bounds.y + bounds.height + BOUNDS_TOLERANCE;
  }

  _selectionDetail() {
    const selection = this.selectionEl;
    return {
      x: selection.x,
      y: selection.y,
      width: selection.width,
      height: selection.height,
    };
  }

  /** MIME type that the export methods use, resolved from `outputType` and `file`. Read only. */
  get resolvedOutputType() {
    return resolveOutputType(this.outputType, this.file);
  }

  async _readySelection() {
    await this.updateComplete;
    const selection = this.selectionEl;
    const image = this.imageEl;
    if (!selection || !image) {
      throw new Error('dile-image-cropper: there is no image to crop');
    }
    await image.$ready();
    return { selection, image };
  }

  /**
   * Exports the selected area as a canvas, sized with `outputWidth` / `outputHeight` or, when not set,
   * at the natural resolution of the image. Rejects if there is no image loaded.
   * @returns {Promise<HTMLCanvasElement>} The cropped area.
   */
  async getCanvas() {
    const { selection, image } = await this._readySelection();
    let width = this.outputWidth;
    let height = this.outputHeight;
    if (!width && !height) {
      // Export the crop at the natural resolution of the image, not at the displayed size
      const [scale] = image.$getTransform();
      width = Math.round(selection.width / scale);
    }
    const fillBackground = this.resolvedOutputType === 'image/jpeg';
    return selection.$toCanvas({
      width: width || undefined,
      height: height || undefined,
      beforeDraw: fillBackground
        ? (context, canvas) => {
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, canvas.width, canvas.height);
        }
        : undefined,
    });
  }

  /**
   * Exports the cropped image as a `Blob`, using `outputType` and `outputQuality`. Rejects if there is no image loaded.
   * @returns {Promise<Blob>} The cropped image.
   */
  async getBlob() {
    const canvas = await this.getCanvas();
    const type = this.resolvedOutputType;
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('dile-image-cropper: the image could not be exported'));
        }
      }, type, this.outputQuality);
    });
  }

  /**
   * Exports the cropped image as a `File`. The extension of the name matches the output type
   * (e.g. `photo.png` exported as JPEG becomes `photo.jpg`). Rejects if there is no image loaded.
   * @param {string} [fileName] - Name of the file. Defaults to the name of `file`, then `image`.
   * @returns {Promise<File>} The cropped image.
   */
  async getFile(fileName) {
    const blob = await this.getBlob();
    const name = buildFileName(fileName || this.file?.name, blob.type);
    return new File([blob], name, { type: blob.type });
  }

  /** Restores the initial selection. */
  reset() {
    this.selectionEl?.$reset();
  }

  _revokeObjectUrl() {
    if (this._objectUrl) {
      URL.revokeObjectURL(this._objectUrl);
      this._objectUrl = '';
    }
  }

  _dispatch(name, detail) {
    this.dispatchEvent(new CustomEvent(name, {
      bubbles: true,
      composed: true,
      detail,
    }));
  }
}
