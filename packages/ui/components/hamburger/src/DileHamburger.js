import { html, css, LitElement } from "lit";
import { dileText } from "../../../lib/language/texts.js";

/**
 * Hamburger menu icon with an animated transition between the closed (three lines) and
 * open ("X") states, controlled by `active`. It renders a `<button>` but does not handle
 * the click itself: the parent toggles `active`, which also sets the `aria-expanded` of the button.
 *
 * @cssprop --dile-on-primary-color - Color of the lines. Takes precedence over `--dile-hamburger-color`.
 * @cssprop [--dile-hamburger-color=#000] - Color of the lines, used when `--dile-on-primary-color` is not set.
 * @cssprop [--dile-hamburger-active-color=#000] - Color of the lines when `active`.
 * @cssprop [--dile-hamburger-padding-x=5px] - Horizontal padding of the button.
 * @cssprop [--dile-hamburger-padding-y=5px] - Vertical padding of the button.
 * @cssprop [--dile-hamburger-width=24px] - Width of the icon box and of the lines.
 * @cssprop [--dile-hamburger-height=24px] - Height of the icon box.
 * @cssprop [--dile-hamburger-line-size=3px] - Thickness of the lines.
 * @cssprop [--dile-hamburger-line-separation=-6px] - Offset of the top and bottom lines from the middle one.
 * @cssprop [--dile-hamburger-position-top=0] - Vertical offset of the button.
 * @cssprop --dile-hamburger-focus-outline - Color of the `:focus-visible` outline. Defaults to `--dile-primary-dark-color`, then `#0a66ff`.
 * @cssprop --dile-hamburger-focus-color - Color of the lines on `:focus-visible`. Defaults to `--dile-primary-dark-color`, then `#0a66ff`.
 * @cssprop --dile-primary-dark-color - Theme color used as fallback for the focus colors. Defaults to `#0a66ff`.
 */
export class DileHamburger extends LitElement {
  static get properties() {
    return {
      /** Shows the open ("X") state when `true` and the hamburger lines when `false`. */
      active: { type: Boolean },
      /** Accessible name of the button. Default: "Navigation menu", translated to the language of the element (see `DILE_TEXTS`). Attribute `accessiblelabel`. */
      accessibleLabel: { type: String },
    };
  }

  static get styles() {
    return css`
      :host {
        display: inline-block;
      }
      .hamburger {
        padding: var(--dile-hamburger-padding-y, 5px) var(--dile-hamburger-padding-x, 5px);
        display: flex;
        align-items: center;
        cursor: pointer;
        transition-property: opacity, filter;
        transition-duration: 0.15s;
        transition-timing-function: linear;
        font: inherit;
        color: inherit;
        text-transform: none;
        background-color: transparent;
        border: 0;
        margin: 0;
        overflow: visible;
        position: relative;
        top: var(--dile-hamburger-position-top, 0);
      }
      .hamburger:hover {
        opacity: 0.7;
      }
      .hamburger.is-active:hover {
        opacity: 0.7;
      }
      .hamburger.is-active .hamburger-inner,
      .hamburger.is-active .hamburger-inner::before,
      .hamburger.is-active .hamburger-inner::after {
        background-color: var(--dile-hamburger-active-color, #000);
      }

      .hamburger-box {
        width: var(--dile-hamburger-width, 24px);
        height: var(--dile-hamburger-height, 24px);
        display: inline-block;
        position: relative;
      }

      .hamburger-inner {
        display: block;
        top: 50%;
        left: 0;
        transform: translateY(-50%);
        margin-top: 0px;
      }
      .hamburger-inner,
      .hamburger-inner::before,
      .hamburger-inner::after {
        width: var(--dile-hamburger-width, 24px);
        height: var(--dile-hamburger-line-size, 3px);
        background-color: var(--dile-on-primary-color, var(--dile-hamburger-color, #000));
        border-radius: var(--dile-hamburger-line-size, 3px);
        position: absolute;
        transition-property: transform;
        transition-duration: 0.15s;
        transition-timing-function: ease;
      }
      .hamburger-inner::before,
      .hamburger-inner::after {
        content: "";
        display: block;
      }
      .hamburger-inner::before {
        top: var(--dile-hamburger-line-separation, -6px);
      }
      .hamburger-inner::after {
        bottom: var(--dile-hamburger-line-separation, -6px);
      }

      /*
        * Squeeze
        */
      .hamburger--squeeze .hamburger-inner {
        transition-duration: 0.075s;
        transition-timing-function: cubic-bezier(0.55, 0.055, 0.675, 0.19);
      }
      .hamburger--squeeze .hamburger-inner::before {
        transition: top 0.075s 0.12s ease, opacity 0.075s ease;
      }
      .hamburger--squeeze .hamburger-inner::after {
        transition: bottom 0.075s 0.12s ease,
          transform 0.075s cubic-bezier(0.55, 0.055, 0.675, 0.19);
      }

      .hamburger--squeeze.is-active .hamburger-inner {
        transform: translateY(-50%) rotate(45deg);
        transition-delay: 0.12s;
        transition-timing-function: cubic-bezier(0.215, 0.61, 0.355, 1);
      }
      .hamburger--squeeze.is-active .hamburger-inner::before {
        top: 0;
        opacity: 0;
        transition: top 0.075s ease, opacity 0.075s 0.12s ease;
      }
      .hamburger--squeeze.is-active .hamburger-inner::after {
        bottom: 0;
        transform: rotate(-90deg);
        transition: bottom 0.075s ease,
          transform 0.075s 0.12s cubic-bezier(0.215, 0.61, 0.355, 1);
      }

      .hamburger:focus {
        background-color: transparent;
      }
      .hamburger:focus-visible {
        outline: 2px solid var(--dile-hamburger-focus-outline, var(--dile-primary-dark-color, #0a66ff));
        outline-offset: 3px;
        background-color: transparent;
      }
      .hamburger:focus-visible .hamburger-inner,
      .hamburger:focus-visible .hamburger-inner::before,
      .hamburger:focus-visible .hamburger-inner::after {
        background-color: var(--dile-hamburger-focus-color, var(--dile-primary-dark-color, #0a66ff));
      }

      /* Respect prefers-reduced-motion */
      @media (prefers-reduced-motion: reduce) {
        .hamburger {
          transition: none;
        }

        .hamburger-inner,
        .hamburger-inner::before,
        .hamburger-inner::after {
          transition: none;
        }
      }
    `;
  }

  render() {
    return html`
      <button
        class="hamburger hamburger--squeeze ${this.active ? "is-active" : ""}"
        type="button"
        aria-label="${this.accessibleLabel || dileText(this, "hamburger.label")}"
        aria-expanded="${this.active ? "true" : "false"}"
      >
        <span class="hamburger-box">
          <span class="hamburger-inner"></span>
        </span>
      </button>
    `;
  }
}