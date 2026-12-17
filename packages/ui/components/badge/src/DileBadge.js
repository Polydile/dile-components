import { LitElement, html, css, nothing } from 'lit';
import '../../icon/icon.js';

/**
 * Short status text in a pill, like "Completed" or "Pending", with an optional dot or icon. It is not interactive.
 *
 * The background and the text are mixed from the color of the `tone` and the page colors of the theme
 * (`--dile-background-color` and `--dile-on-background-color`), so they keep enough contrast in light and dark themes.
 *
 * @slot - Default slot: the text of the badge.
 * @cssprop --dile-badge-neutral-color - Base color of the `neutral` tone. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop --dile-badge-success-color - Base color of the `success` tone. Defaults to `--dile-alert-success-color`, then `#00900f`.
 * @cssprop --dile-badge-warning-color - Base color of the `warning` tone. Defaults to `--dile-alert-warning-color`, then `#d7b740`.
 * @cssprop --dile-badge-error-color - Base color of the `error` tone. Defaults to `--dile-alert-error-color`, then `#cf3535`.
 * @cssprop --dile-badge-info-color - Base color of the `info` tone. Defaults to `--dile-alert-neutral-color`, then `#2889a7`.
 * @cssprop --dile-badge-background-color - Background color. Defaults to a soft mix of the color of the tone and `--dile-background-color`.
 * @cssprop --dile-badge-text-color - Color of the text. Defaults to a mix of the color of the tone and `--dile-on-background-color`.
 * @cssprop --dile-badge-icon-color - Color of the dot or the icon. Defaults to the color of the text.
 * @cssprop [--dile-badge-icon-size=1.15em] - Size of the icon, relative to the font size of the badge by default.
 * @cssprop [--dile-badge-dot-size=0.5em] - Size of the dot, relative to the font size of the badge by default.
 * @cssprop [--dile-badge-gap=0.4em] - Space between the dot or the icon and the text.
 * @cssprop [--dile-badge-padding-x=0.7em] - Horizontal padding.
 * @cssprop [--dile-badge-padding-y=0.2em] - Vertical padding.
 * @cssprop [--dile-badge-border-width=0px] - Width of the border.
 * @cssprop [--dile-badge-border-color=currentColor] - Color of the border.
 * @cssprop [--dile-badge-border-radius=999px] - Border radius.
 * @cssprop [--dile-badge-font-size=0.8125rem] - Font size.
 * @cssprop [--dile-badge-font-weight=bold] - Font weight.
 * @cssprop [--dile-badge-text-transform=none] - Text transform.
 * @cssprop --dile-background-color - Theme color mixed in the background. Defaults to `#fff`.
 * @cssprop --dile-on-background-color - Theme color mixed in the text. Defaults to `#303030`.
 * @csspart badge - The pill.
 */
export class DileBadge extends LitElement {
  static get styles() {
    return css`
      :host {
        display: inline-flex;
        max-width: 100%;
        vertical-align: middle;
      }
      :host([hidden]) {
        display: none;
      }
      .badge {
        --_tone: var(--dile-badge-neutral-color, var(--dile-on-background-color, #303030));
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        gap: var(--dile-badge-gap, 0.4em);
        min-width: 0;
        padding: var(--dile-badge-padding-y, 0.2em) var(--dile-badge-padding-x, 0.7em);
        border: var(--dile-badge-border-width, 0px) solid var(--dile-badge-border-color, currentColor);
        border-radius: var(--dile-badge-border-radius, 999px);
        background-color: var(--dile-badge-background-color, color-mix(in srgb, var(--_tone) 14%, var(--dile-background-color, #fff)));
        color: var(--dile-badge-text-color, color-mix(in srgb, var(--_tone) 40%, var(--dile-on-background-color, #303030)));
        font-size: var(--dile-badge-font-size, 0.8125rem);
        font-weight: var(--dile-badge-font-weight, bold);
        line-height: 1.4;
        text-transform: var(--dile-badge-text-transform, none);
        --dile-icon-size: var(--dile-badge-icon-size, 1.15em);
        --dile-icon-color: var(--dile-badge-icon-color, currentColor);
      }
      .success {
        --_tone: var(--dile-badge-success-color, var(--dile-alert-success-color, #00900f));
      }
      .warning {
        --_tone: var(--dile-badge-warning-color, var(--dile-alert-warning-color, #d7b740));
      }
      .error {
        --_tone: var(--dile-badge-error-color, var(--dile-alert-error-color, #cf3535));
      }
      .info {
        --_tone: var(--dile-badge-info-color, var(--dile-alert-neutral-color, #2889a7));
      }
      .dot {
        flex: none;
        width: var(--dile-badge-dot-size, 0.5em);
        height: var(--dile-badge-dot-size, 0.5em);
        border-radius: 50%;
        background-color: var(--dile-badge-icon-color, currentColor);
      }
      dile-icon {
        flex: none;
      }
      .text {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      @media (forced-colors: active) {
        .badge {
          border: 1px solid CanvasText;
        }
        .dot {
          forced-color-adjust: none;
          background-color: CanvasText;
        }
      }
    `;
  }

  static get properties() {
    return {
      /**
       * Meaning of the status, which sets the colors.
       * @type {'neutral'|'success'|'warning'|'error'|'info'}
       */
      tone: { type: String },
      /** Shows a dot before the text. Ignored with an `icon`. */
      dot: { type: Boolean },
      /**
       * Icon shown before the text: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template.
       * @type {string|import('lit').TemplateResult}
       */
      icon: { type: String },
    };
  }

  constructor() {
    super();
    /** @type {'neutral'|'success'|'warning'|'error'|'info'} */
    this.tone = 'neutral';
    this.dot = false;
  }

  render() {
    return html`
      <span class="badge ${this.tone}" part="badge">
        ${this._markTemplate}
        <span class="text"><slot></slot></span>
      </span>
    `;
  }

  get _markTemplate() {
    if (this.icon) {
      return html`<dile-icon .icon=${this.icon} aria-hidden="true"></dile-icon>`;
    }
    return this.dot ? html`<span class="dot"></span>` : nothing;
  }
}
