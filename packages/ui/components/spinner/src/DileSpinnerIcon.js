import { LitElement, html, css } from "lit";
import { DileSpinnerMixin } from "./DileSpinnerMixin.js";
import "@dile/iconlib/lucide-icons/loader-circle.js";

/**
 * Small rotating icon spinner (the Lucide `loader-circle` icon), displayed only while `active`.
 * Fits inline, e.g. inside a button.
 *
 * @cssprop [--dile-spinner-icon-animation-time=1s] - Duration of one complete rotation.
 * @cssprop [--dile-icon-color=#888] - Color of the icon.
 * @cssprop [--dile-icon-size=24px] - Size of the icon.
 */
export class DileSpinnerIcon extends DileSpinnerMixin(LitElement) {
  static get styles() {
    return css`
      :host {
        display: none;
      }
      :host([active]) {
        display: inline-flex;
      }
      dile-lucide-icon-loader-circle {
        animation: spin var(--dile-spinner-icon-animation-time, 1s) linear infinite;
      }
      @keyframes spin {
        from {
          transform: rotate(0deg);
        }
        to {
          transform: rotate(360deg);
        }
      }
    `;
  }

  render() {
    return html`
      <dile-lucide-icon-loader-circle></dile-lucide-icon-loader-circle>
    `;
  }
}
