import { LitElement, html, css } from 'lit';

/**
 * Placeholder block that reserves the approximate shape of content that is still loading.
 * Combine several of them, with your own layout, to sketch lists, cards or panels.
 *
 * It is decorative: the host is hidden from assistive technologies (`aria-hidden="true"`).
 * Use `dile-skeleton-loader` to mark the region as busy and announce a loading message.
 *
 * @csspart bone - Each placeholder block (one per line in the `text` shape).
 * @cssprop --dile-skeleton-color - Base color of the blocks. Defaults to `--dile-on-background-color` at 12% (gray at 12% without a theme).
 * @cssprop [--dile-skeleton-highlight-color=rgba(255, 255, 255, 0.35)] - Color of the moving shine.
 * @cssprop [--dile-skeleton-animation-duration=1.5s] - Duration of one shine cycle.
 * @cssprop --dile-skeleton-animation - Shine animation. Set it to `none` to make every skeleton below an element static. Defaults to `dile-skeleton-shine var(--dile-skeleton-animation-duration) ease-in-out infinite`.
 * @cssprop [--dile-skeleton-border-radius=4px] - Border radius of the `text` and `rect` shapes.
 * @cssprop [--dile-skeleton-rounded-border-radius=12px] - Border radius of the `rounded` shape.
 * @cssprop [--dile-skeleton-text-height=0.9em] - Height of each line of the `text` shape.
 * @cssprop [--dile-skeleton-line-gap=0.6em] - Space between the lines of the `text` shape.
 * @cssprop [--dile-skeleton-last-line-width=60%] - Width of the last line when there are several lines.
 * @cssprop [--dile-skeleton-circle-size=40px] - Default diameter of the `circle` shape.
 * @cssprop [--dile-skeleton-rect-height=120px] - Default height of the `rect` and `rounded` shapes.
 */
export class DileSkeleton extends LitElement {
  static get styles() {
    return css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      .lines {
        display: flex;
        flex-direction: column;
        gap: var(--dile-skeleton-line-gap, 0.6em);
      }
      .bone {
        position: relative;
        overflow: hidden;
        box-sizing: border-box;
        max-width: 100%;
        background-color: var(--dile-skeleton-color, color-mix(in srgb, var(--dile-on-background-color, rgb(128, 128, 128)) 12%, transparent));
        border-radius: var(--dile-skeleton-border-radius, 4px);
      }
      .bone::after {
        content: '';
        position: absolute;
        inset: 0;
        transform: translateX(-100%);
        background: linear-gradient(90deg, transparent, var(--dile-skeleton-highlight-color, rgba(255, 255, 255, 0.35)), transparent);
        animation: var(--dile-skeleton-animation, dile-skeleton-shine var(--dile-skeleton-animation-duration, 1.5s) ease-in-out infinite);
      }
      :host([static]) .bone::after {
        animation: none;
        display: none;
      }
      @media (prefers-reduced-motion: reduce) {
        .bone::after {
          animation: none;
          display: none;
        }
      }
      @keyframes dile-skeleton-shine {
        100% {
          transform: translateX(100%);
        }
      }
      .text {
        width: 100%;
        height: var(--dile-skeleton-text-height, 0.9em);
      }
      .text.last {
        width: var(--dile-skeleton-last-line-width, 60%);
      }
      .circle {
        width: var(--dile-skeleton-circle-size, 40px);
        height: var(--dile-skeleton-circle-size, 40px);
        border-radius: 50%;
        flex-shrink: 0;
      }
      .rect,
      .rounded {
        width: 100%;
        height: var(--dile-skeleton-rect-height, 120px);
      }
      .rounded {
        border-radius: var(--dile-skeleton-rounded-border-radius, 12px);
      }
    `;
  }

  static get properties() {
    return {
      /** Shape of the block: `text` (one or more lines), `circle` (avatars, icons), `rect` (images, media) or `rounded` (cards, panels, buttons). Unknown values fall back to `text`. */
      shape: { type: String, reflect: true },
      /** Number of lines of the `text` shape. When it is greater than 1, the last line is shorter. */
      lines: { type: Number },
      /** CSS width of the block (`200px`, `50%`...). For `circle`, it also sets the height when `height` is empty. */
      width: { type: String },
      /** CSS height of the block. For `text`, the height of each line. */
      height: { type: String },
      /** Disables the shine animation. */
      static: { type: Boolean, reflect: true },
    };
  }

  constructor() {
    super();
    this.shape = 'text';
    this.lines = 1;
    this.width = '';
    this.height = '';
    this.static = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('aria-hidden', 'true');
  }

  render() {
    const shape = this._normalizedShape;
    if (shape === 'text') {
      const lines = Math.max(1, Math.floor(Number(this.lines)) || 1);
      return html`
        <div class="lines" style=${this._sizeStyle(false)}>
          ${Array.from({ length: lines }, (_, index) => html`
            <div part="bone" class="bone text ${lines > 1 && index === lines - 1 ? 'last' : ''}" style=${this._lineStyle}></div>
          `)}
        </div>
      `;
    }
    return html`<div part="bone" class="bone ${shape}" style=${this._sizeStyle(shape === 'circle')}></div>`;
  }

  get _normalizedShape() {
    return ['text', 'circle', 'rect', 'rounded'].includes(this.shape) ? this.shape : 'text';
  }

  get _lineStyle() {
    return this.height ? `height: ${this.height};` : '';
  }

  _sizeStyle(isCircle) {
    let style = '';
    if (this.width) {
      style += `width: ${this.width};`;
    }
    if (isCircle) {
      const height = this.height || this.width;
      if (height) {
        style += `height: ${height};`;
      }
      if (this.width && !this.height) {
        style += `min-width: ${this.width};`;
      }
    } else if (this.height && this._normalizedShape !== 'text') {
      style += `height: ${this.height};`;
    }
    return style;
  }
}
