import { LitElement, html, css, nothing } from 'lit';

/**
 * Wrapper that attaches a badge to a corner of its slotted content (an avatar, a button, an icon...),
 * with a counter, like the number of unread notifications, or a plain dot.
 *
 * The badge ignores the pointer, so it never blocks the clicks on the content below it.
 *
 * @slot - The content the badge is attached to.
 * @cssprop [--dile-notification-badge-background-color=#d32f2f] - Background color of the badge.
 * @cssprop [--dile-notification-badge-color=#fff] - Color of the counter.
 * @cssprop [--dile-notification-badge-size=18px] - Height and minimum width of the badge with a counter.
 * @cssprop [--dile-notification-badge-dot-size=10px] - Size of the badge with `dot`.
 * @cssprop [--dile-notification-badge-padding-x=5px] - Horizontal padding of the counter.
 * @cssprop [--dile-notification-badge-border-radius=999px] - Border radius of the badge.
 * @cssprop [--dile-notification-badge-border-width=0px] - Width of the border that separates the badge from the content. It is drawn outside the badge.
 * @cssprop [--dile-notification-badge-border-color=#fff] - Color of the border. Set it to the color of the page background.
 * @cssprop [--dile-notification-badge-offset-x=0px] - Horizontal distance the badge moves towards the center of the content. Negative values move it away. It needs a unit.
 * @cssprop [--dile-notification-badge-offset-y=0px] - Vertical distance the badge moves towards the center of the content. Negative values move it away. It needs a unit.
 * @cssprop [--dile-notification-badge-font-family=inherit] - Font family of the counter.
 * @cssprop [--dile-notification-badge-font-size=11px] - Font size of the counter.
 * @cssprop [--dile-notification-badge-font-weight=bold] - Font weight of the counter.
 * @csspart badge - The badge, with the counter or the dot.
 */
export class DileNotificationBadge extends LitElement {
  static get styles() {
    return css`
      :host {
        display: inline-flex;
        position: relative;
      }
      :host([hidden]) {
        display: none;
      }
      /* Point without size over the corner: the badge is centered on it, whatever its width and the text direction */
      .anchor {
        --_x: calc(var(--_inset, 0%) + var(--dile-notification-badge-offset-x, 0px));
        --_y: calc(var(--_inset, 0%) + var(--dile-notification-badge-offset-y, 0px));
        position: absolute;
        inset-block-start: var(--_y);
        inset-inline-end: var(--_x);
        width: 0;
        height: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
      }
      .anchor.bottom {
        inset-block: auto var(--_y);
      }
      .anchor.start {
        inset-inline: var(--_x) auto;
      }
      /* Distance from the corner of a square to its inscribed circle: (1 - cos 45deg) / 2 */
      .anchor.circular {
        --_inset: 14.6%;
      }
      .badge {
        box-sizing: border-box;
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        position: relative;
        min-width: var(--dile-notification-badge-size, 18px);
        height: var(--dile-notification-badge-size, 18px);
        padding: 0 var(--dile-notification-badge-padding-x, 5px);
        border-radius: var(--dile-notification-badge-border-radius, 999px);
        box-shadow: 0 0 0 var(--dile-notification-badge-border-width, 0px) var(--dile-notification-badge-border-color, #fff);
        background-color: var(--dile-notification-badge-background-color, #d32f2f);
        color: var(--dile-notification-badge-color, #fff);
        font-family: var(--dile-notification-badge-font-family, inherit);
        font-size: var(--dile-notification-badge-font-size, 11px);
        font-weight: var(--dile-notification-badge-font-weight, bold);
        line-height: 1;
        white-space: nowrap;
        user-select: none;
      }
      .badge.dot {
        min-width: 0;
        width: var(--dile-notification-badge-dot-size, 10px);
        height: var(--dile-notification-badge-dot-size, 10px);
        padding: 0;
      }
      .label {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      @media (forced-colors: active) {
        .badge {
          border: 1px solid CanvasText;
        }
        .badge.dot {
          forced-color-adjust: none;
          background-color: CanvasText;
        }
      }
    `;
  }

  static get properties() {
    return {
      /** Number shown in the badge. Without it, or with `0`, the badge is hidden (see `showZero` and `dot`). */
      count: { type: Number },
      /** Highest number shown: above it, the badge shows `max` followed by `+`, like `99+`. With `0` there is no limit. */
      max: { type: Number },
      /** Shows the badge also when `count` is `0`. Attribute `show-zero`. */
      showZero: { type: Boolean, attribute: 'show-zero' },
      /** Shows a dot instead of the number. It doesn't need a `count`, but with a `count` of `0` it is hidden, like the number. */
      dot: { type: Boolean },
      /**
       * Corner of the content where the badge is attached. `start` and `end` follow the text direction.
       * @type {'top-end'|'top-start'|'bottom-end'|'bottom-start'}
       */
      position: { type: String },
      /**
       * Shape of the content: with `rectangular` the badge is centered on the corner of its box, with `circular` on the edge of the circle inside it.
       * @type {'rectangular'|'circular'}
       */
      overlap: { type: String },
      /** Text that screen readers read instead of the number, like `"5 unread notifications"`. With `dot` it is the only text they get. */
      label: { type: String },
    };
  }

  constructor() {
    super();
    this.max = 99;
    this.showZero = false;
    this.dot = false;
    /** @type {'top-end'|'top-start'|'bottom-end'|'bottom-start'} */
    this.position = 'top-end';
    /** @type {'rectangular'|'circular'} */
    this.overlap = 'rectangular';
    this.label = '';
  }

  render() {
    return html`<slot></slot>${this._isVisible ? this._badgeTemplate : nothing}`;
  }

  get _badgeTemplate() {
    const [block, inline] = (this.position || '').split('-');
    return html`
      <div class="anchor ${block} ${inline} ${this.overlap}">
        <span class="badge ${this.dot ? 'dot' : ''}" part="badge">
          ${this.dot ? nothing : html`<span class="count" aria-hidden=${this.label ? 'true' : nothing}>${this._countText}</span>`}
          ${this.label ? html`<span class="label">${this.label}</span>` : nothing}
        </span>
      </div>
    `;
  }

  get _hasCount() {
    return this.count !== undefined && this.count !== null && !Number.isNaN(Number(this.count));
  }

  get _isVisible() {
    if (!this._hasCount) return this.dot;
    return Number(this.count) > 0 || (Number(this.count) === 0 && this.showZero);
  }

  get _countText() {
    return this.max > 0 && this.count > this.max ? `${this.max}+` : `${this.count}`;
  }
}
