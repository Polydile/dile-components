import { html, css, LitElement } from 'lit';
import QrCreator from 'qr-creator';

/**
 * Draws a QR code in a canvas (with qr-creator), optionally with a logo in the center.
 * It can download the code as a PNG image or copy it to the clipboard.
 *
 * @fires dile-qr-code-logo-loaded - When the logo has been drawn over the QR code. No `detail`. Bubbles and is composed.
 * @fires dile-qr-code-logo-error - When the logo image fails to load. `detail`: `{ error }`: the error event of the image. Bubbles and is composed.
 * @fires dile-qr-code-downloaded - When `download()` has started the download. `detail`: `{ filename }`: the name of the downloaded file. Bubbles and is composed.
 * @fires dile-qr-code-copied - When `copy()` has copied the image to the clipboard. No `detail`. Bubbles and is composed.
 * @fires dile-qr-code-copy-error - When `copy()` fails. `detail`: `{ error }`: the error message. Bubbles and is composed.
 */
export class DileQrCode extends LitElement {
  static properties = {
    /** Text or URL encoded in the QR code. When empty, the canvas is cleared. */
    value: { type: String },
    /** Width and height of the canvas, in pixels. */
    size: { type: Number },
    /** Color of the QR code modules. */
    fill: { type: String },
    /** Background color of the canvas. `"transparent"` for no background. */
    background: { type: String },
    /** Corner roundness of the modules, from `0` (square) to `0.5`. */
    radius: { type: Number },
    /** Error correction level: `"L"`, `"M"`, `"Q"` or `"H"`. With a `logo`, it is raised to `"H"` (unless it is `"Q"`). */
    errorCorrection: { type: String, attribute: 'error-correction' },
    /** Accessible label of the canvas. Defaults to `value`. */
    label: { type: String },
    /** URL or data URI of a (square) logo drawn in the center of the QR code. */
    logo: { type: String },
    /** Size of the logo, in pixels (at most 28% of the QR size). With `0`, about 22% of the QR size. */
    logoSize: { type: Number, attribute: 'logo-size' },
    /** Corner radius, in pixels, of the badge drawn behind the logo. */
    logoRadius: { type: Number, attribute: 'logo-radius' },
    /** Background color of the badge behind the logo. Defaults to `background`, or `#ffffff`. */
    logoBackground: { type: String, attribute: 'logo-background' },
    /** Padding, in pixels, around the logo inside its badge. */
    logoPadding: { type: Number, attribute: 'logo-padding' },
  };

  #currentRenderId = 0;

  constructor() {
    super();
    this.value = '';
    this.size = 128;
    this.fill = '#000000';
    this.background = '#ffffff';
    this.radius = 0;
    this.errorCorrection = 'M';
    this.label = '';
    this.logo = '';
    this.logoSize = 0;
    this.logoRadius = 4;
    this.logoBackground = '';
    this.logoPadding = 4;
  }

  static styles = css`
    :host {
      display: inline-block;
    }
    canvas {
      display: block;
      max-width: 100%;
      height: auto;
    }
  `;

  firstUpdated() {
    this.#renderQrCode();
  }

  updated(changedProperties) {
    if (
      changedProperties.has('value') ||
      changedProperties.has('size') ||
      changedProperties.has('fill') ||
      changedProperties.has('background') ||
      changedProperties.has('radius') ||
      changedProperties.has('errorCorrection') ||
      changedProperties.has('logo') ||
      changedProperties.has('logoSize') ||
      changedProperties.has('logoRadius') ||
      changedProperties.has('logoBackground') ||
      changedProperties.has('logoPadding')
    ) {
      this.#renderQrCode();
    }
  }

  #getCanvas() {
    return this.shadowRoot ? this.shadowRoot.querySelector('canvas') : null;
  }

  #clearCanvas() {
    const canvas = this.#getCanvas();
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  }

  #renderQrCode() {
    const canvas = this.#getCanvas();
    if (!canvas) {
      return;
    }

    const renderId = ++this.#currentRenderId;
    this.#clearCanvas();

    if (!this.value || typeof this.value !== 'string' || this.value.trim() === '') {
      return;
    }

    const hasLogo = Boolean(this.logo && typeof this.logo === 'string' && this.logo.trim() !== '');

    let ecLevel;
    if (hasLogo) {
      ecLevel = this.errorCorrection === 'Q' ? 'Q' : 'H';
    } else {
      const validEcLevels = ['L', 'M', 'Q', 'H'];
      ecLevel = validEcLevels.includes(this.errorCorrection)
        ? this.errorCorrection
        : 'M';
    }

    const numRadius = Number(this.radius);
    const radius = Number.isNaN(numRadius)
      ? 0
      : Math.min(0.5, Math.max(0, numRadius));

    const numSize = Number(this.size);
    const size = Number.isNaN(numSize) || numSize <= 0 ? 128 : numSize;

    const background =
      this.background === 'transparent' || this.background === null
        ? null
        : this.background || '#ffffff';

    try {
      QrCreator.render(
        {
          text: this.value,
          radius,
          ecLevel,
          fill: this.fill || '#000000',
          background,
          size,
        },
        canvas
      );
    } catch (error) {
      console.warn('dile-qr-code: Error rendering QR code', error);
      return;
    }

    if (hasLogo) {
      this.#drawLogo(canvas, renderId);
    }
  }

  #drawLogo(canvas, renderId) {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      if (renderId !== this.#currentRenderId) {
        return;
      }
      const currentCanvas = this.#getCanvas();
      if (!currentCanvas || currentCanvas !== canvas) {
        return;
      }
      const ctx = currentCanvas.getContext('2d');
      if (!ctx) {
        return;
      }

      const qrSize = currentCanvas.width;
      const maxAllowedSize = Math.round(qrSize * 0.28);
      const userLogoSize = Number(this.logoSize);
      const targetSize =
        userLogoSize > 0
          ? Math.min(userLogoSize, maxAllowedSize)
          : Math.round(qrSize * 0.22);

      const numPadding = Number(this.logoPadding);
      const padding = Number.isNaN(numPadding) || numPadding < 0 ? 4 : numPadding;

      const badgeSize = targetSize + padding * 2;
      const x = (qrSize - targetSize) / 2;
      const y = (qrSize - targetSize) / 2;
      const badgeX = x - padding;
      const badgeY = y - padding;

      const badgeBg =
        this.logoBackground ||
        (this.background === 'transparent'
          ? '#ffffff'
          : this.background || '#ffffff');

      const numBadgeRadius = Number(this.logoRadius);
      const badgeRadius =
        Number.isNaN(numBadgeRadius) || numBadgeRadius < 0 ? 4 : numBadgeRadius;

      ctx.save();
      ctx.fillStyle = badgeBg;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(badgeX, badgeY, badgeSize, badgeSize, badgeRadius);
      } else {
        ctx.rect(badgeX, badgeY, badgeSize, badgeSize);
      }
      ctx.fill();

      ctx.drawImage(img, x, y, targetSize, targetSize);
      ctx.restore();

      this.dispatchEvent(
        new CustomEvent('dile-qr-code-logo-loaded', {
          bubbles: true,
          composed: true,
        })
      );
    };

    img.onerror = (err) => {
      console.warn('dile-qr-code: Error loading logo image', this.logo, err);
      this.dispatchEvent(
        new CustomEvent('dile-qr-code-logo-error', {
          bubbles: true,
          composed: true,
          detail: { error: err },
        })
      );
    };

    img.src = this.logo;
  }

  /**
   * Downloads the QR code as a PNG image.
   * @param {string} [filename="qr-code.png"] - Name of the downloaded file.
   */
  download(filename = 'qr-code.png') {
    const canvas = this.#getCanvas();
    if (!canvas) {
      console.warn('dile-qr-code: Canvas not found');
      return;
    }

    canvas.toBlob((blob) => {
      if (!blob) {
        console.warn('dile-qr-code: Failed to create blob from canvas');
        return;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      this.dispatchEvent(
        new CustomEvent('dile-qr-code-downloaded', {
          bubbles: true,
          composed: true,
          detail: { filename },
        })
      );
    });
  }

  /**
   * Copies the QR code as an image to the clipboard.
   * Allows pasting the QR code directly into any application that accepts images.
   * @returns {Promise<void>}
   */
  async copy() {
    const canvas = this.#getCanvas();
    if (!canvas) {
      console.warn('dile-qr-code: Canvas not found');
      this.dispatchEvent(
        new CustomEvent('dile-qr-code-copy-error', {
          bubbles: true,
          composed: true,
          detail: { error: 'Canvas not found' },
        })
      );
      return;
    }

    try {
      const blob = await new Promise((resolve) => {
        canvas.toBlob(resolve);
      });

      if (!blob) {
        throw new Error('Failed to create blob from canvas');
      }

      const item = new ClipboardItem({ 'image/png': blob });
      await navigator.clipboard.write([item]);

      this.dispatchEvent(
        new CustomEvent('dile-qr-code-copied', {
          bubbles: true,
          composed: true,
        })
      );
    } catch (error) {
      console.warn('dile-qr-code: Error copying to clipboard', error);
      this.dispatchEvent(
        new CustomEvent('dile-qr-code-copy-error', {
          bubbles: true,
          composed: true,
          detail: { error: error.message },
        })
      );
    }
  }

  render() {
    return html`
      <canvas
        role="img"
        aria-label="${this.label || this.value || 'QR Code'}"
        width="${this.size}"
        height="${this.size}"
      ></canvas>
    `;
  }
}
