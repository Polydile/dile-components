import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import '../tooltip.js';
import '../../icon/icon.js';
import '@dile/iconlib/material-icons/info.js';

/**
 * Chip with a label and an icon that shows a `dile-tooltip` with a message on hover or focus.
 * The chip is focusable, named by `label` and described by `message` (without `label`, named by `message`).
 * The tooltip can also be styled with the `--dile-tooltip-*` custom properties of `dile-tooltip`.
 *
 * @cssprop --dile-chip-tooltip-width - Width of the tooltip. Defaults to `165px`, `190px` from 350px of viewport width and `240px` from 490px.
 * @cssprop [--dile-chip-tooltip-font-size=0.9rem] - Font size of the chip text.
 * @cssprop [--dile-chip-tooltip-padding=0.2rem 0.7rem] - Padding of the chip.
 * @cssprop [--dile-chip-tooltip-icon-color=#fff] - Color of the icon.
 * @cssprop [--dile-chip-tooltip-icon-size=22px] - Size of the icon.
 * @cssprop --dile-chip-tooltip-hover-background-color - Background color of the chip on hover. Defaults to `--dile-primary-dark-color`, then `#14644f`.
 * @cssprop [--dile-tooltip-focus-outline-width=2px] - Width of the focus outline of the chip.
 * @cssprop --dile-tooltip-focus-outline-color - Color of the focus outline of the chip. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-tooltip-focus-outline-offset=2px] - Offset of the focus outline of the chip.
 * @cssprop [--dile-primary-color=#7BB93D] - Background color of the chip.
 * @cssprop [--dile-on-primary-color=#fff] - Text color of the chip.
 * @cssprop [--dile-primary-dark-color=#14644f] - Fallback background color of the chip on hover.
 */
export class DileChipTooltip  extends LitElement {

  static get styles() {
    return css`
      :host {
        display: inline-block;
        --dile-tooltip-width: var(--dile-chip-tooltip-width, 165px);
        --dile-tooltip-time-transition: 0.3s;
      }
      .box {
        display: flex;
        align-items: center;
      }
      .chip {
        font-size: var(--dile-chip-tooltip-font-size, 0.9rem);
        font-weight: bold;
        display: flex;
        padding: var(--dile-chip-tooltip-padding, 0.2rem 0.7rem);
        border-radius: 1rem;
        background-color: var(--dile-primary-color, #7BB93D);
        color: var(--dile-on-primary-color, #fff);
        --dile-icon-color: var(--dile-chip-tooltip-icon-color, #fff);
        --dile-icon-size: var(--dile-chip-tooltip-icon-size, 22px);
        transition: background-color 0.3s ease-in-out;
      }
      .chip:hover {
        background-color: var(--dile-chip-tooltip-hover-background-color, var(--dile-primary-dark-color, #14644f));
      }
      .chip:focus-visible {
        outline: var(--dile-tooltip-focus-outline-width, 2px) solid var(--dile-tooltip-focus-outline-color, var(--dile-on-background-color, #303030));
        outline-offset: var(--dile-tooltip-focus-outline-offset, 2px);
      }
      .label {
          display: inline-block;
          margin-right: 0.3rem;
      }
      @media(min-width: 350px) {
          :host {
            --dile-tooltip-width: var(--dile-chip-tooltip-width, 190px);
          }
      }
      @media(min-width: 490px) {
          :host {
            --dile-tooltip-width: var(--dile-chip-tooltip-width, 240px);
          }
      }
    `;
  }

  static get properties() {
    return {
        /** Text of the chip, shown before the icon. */
        label: { type: String },
        /** Message of the tooltip. */
        message: { type: String },
        /** Position of the tooltip: `"top"`, `"bottom"`, `"left"` or `"right"`. */
        position: { type: String },
        /**
         * Icon of the chip: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template. Default: `"material.info"`.
         * @type {string|import('lit').TemplateResult}
         */
        icon: { type: String },
        /** Adds an arrow to the tooltip. */
        arrow: { type: Boolean },
        /** Adds a fade in animation to the tooltip. */
        fadeIn: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.position = "bottom";
    /** @type {string|import('lit').TemplateResult} */
    this.icon = 'material.info';
    this.arrow = false;
    this.fadeIn = true;
  }

  render() {
    return html`
    <div class="box">
      <dile-tooltip 
          tooltip="${this.message}"
          position="${this.position}"
          ?arrow=${this.arrow}
          ?fadeIn=${this.fadeIn}
      >
        <span class="chip" role="button" tabindex="0" aria-label="${ifDefined(this.label ? undefined : this.message || undefined)}">
          ${this.label
            ? html`<span class="label">${this.label}</span>`
            : ''
          }
          <dile-icon .icon=${this.icon} class="info"></dile-icon>
        </span>
      </dile-tooltip>
    </div>
    `;
  }
}