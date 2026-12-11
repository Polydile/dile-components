import { html, css, LitElement } from "lit";
import '@dile/iconlib/material-icons/warning.js';
import '@dile/iconlib/material-icons/highlight-off.js';
import '@dile/ui/components/toast/toast-persistent.js';
import '@dile/ui/components/icon/icon.js';
import { dileText } from '@dile/ui/lib/language/texts.js';

/**
 * Detects the network status (online / offline) and dispatches an event when it changes.
 * Optionally it shows a persistent toast while the network is offline.
 *
 * @fires dile-network-status - When the network status changes. `detail`: `{ onLine }`: `true` when the network is online. Bubbles and is composed.
 * @cssprop [--dile-network-toast-padding=0.65rem] - Padding of the offline message.
 * @cssprop [--dile-network-toast-background-color=#e33] - Background color of the offline message.
 * @cssprop [--dile-network-label-text-color=#fff] - Text color of the offline message.
 * @cssprop [--dile-network-warning-icon-color=#fff] - Color of the warning icon of the offline message.
 * @cssprop [--dile-network-close-icon-color=#fff] - Color of the close icon.
 */
export class DileNetwork extends LitElement {
  static get styles() {
    return css`
      :host {
        display: inline;
        --dile-toast-persistent-padding: var(--dile-network-toast-padding, 0.65rem);
        --dile-toast-persistent-background-color: var(--dile-network-toast-background-color, #e33);
      }
      .msg {
        display: flex;
        align-items: center;
      }
      .label {
        display: flex;
        align-items: center;
        flex-grow: 1;
        color: var(--dile-network-label-text-color, #fff);
      }
      .label dile-icon {
        margin-right: 0.5rem;
        --dile-icon-color: var(--dile-network-warning-icon-color, #fff);
      }
      .closeicon {
        padding: 0;
        border: none;
        background: none;
        font: inherit;
        color: inherit;
        cursor: pointer;
        display: flex;
        align-items: center;
        --dile-icon-color: var(--dile-network-close-icon-color, #fff);
      }
    `;
  }
  static get properties() {
    return {
      /** Current network status: `true` when online. Property only (no attribute). */
      onLine: {
        attribute: false,
      },
      /** Shows a message while the network is offline. */
      showOffLineStatus: { type: Boolean },
      /** Text of the offline message (shown only with `showOffLineStatus`). */
      offLineLabel: { type: String },
      /** Shows a close icon in the offline message. */
      showCloseIcon: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.onLine = window.navigator.onLine;
    window.addEventListener("online", () => this.dispatchOnline());
    window.addEventListener("offline", () => this.dispatchOffline());
    this.showOffLineStatus = false;
    this.showCloseIcon = false;
    this.offLineLabel = "Network is offline";
  }

  /** @private Handles the `offline` window event. */
  dispatchOffline() {
    this.onLine = false;
    this.sendEvent();
  }

  /** @private Handles the `online` window event. */
  dispatchOnline() {
    this.onLine = true;
    this.sendEvent();
  }

  /** @private Dispatches `dile-network-status`. */
  sendEvent() {
    this.dispatchEvent(
      new CustomEvent("dile-network-status", {
        bubbles: true,
        composed: true,
        detail: { onLine: this.onLine },
      })
    );
  }

  render() {
    return html`${!this.onLine && this.showOffLineStatus ? this.offlineTemplate : ""}`;
  }

  /** @private Template of the offline message. */
  get offlineTemplate() {
    return html`<dile-toast-persistent id="eltoast" openOnInit>
          <div class="msg">
            <span class="label">
              <dile-icon icon="material.warning"></dile-icon>
              ${this.offLineLabel}
            </span>
            ${this.showCloseIcon
              ? html`<button type="button" class="closeicon" aria-label="${dileText(this, 'modal.close')}" @click=${this.closeToast}><dile-icon icon="material.highlight-off"></dile-icon></button>`
              : ''
            }
          </div>
      </dile-toast-persistent>`
  }

  /** Closes the offline message. */
  closeToast() {
    this.shadowRoot.querySelector('#eltoast').close();
  }
}
