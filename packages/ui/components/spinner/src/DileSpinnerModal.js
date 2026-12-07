import { LitElement, html, css } from "lit";
import { DileSpinnerMixin } from "./DileSpinnerMixin.js";
import { raiseTopLayerPopovers } from "../../../lib/top-layer/top-layer.js";

/**
 * Full-screen loading layer: while `active`, covers the page with a translucent background and
 * shows a `dile-spinner` inside a dark rounded box. The `dile-spinner` custom properties also apply.
 *
 * The layer is a native `<dialog>` opened with `showModal()`: it is painted in the browser top
 * layer, over the opened `dile-modal` boxes, and the rest of the page is inert while it is active
 * (no clicks, no focus, no Escape). The toasts and messages opened before it are raised over it.
 *
 * @cssprop [--dile-spinner-modal-background-color=rgba(255, 255, 255, 0.8)] - Background color of the layer.
 * @cssprop [--dile-spinner-modal-box-color=rgba(0, 0, 0, 0.9)] - Color of the round box around the spinner.
 */
export class DileSpinnerModal extends DileSpinnerMixin(LitElement) {
  static get styles() {
    return css`
      :host {
        display: block;
      }
      dialog {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        height: 100dvh;
        max-width: none;
        max-height: none;
        margin: 0;
        padding: 0;
        border: none;
        overflow: hidden;
        justify-content: center;
        align-items: center;
        color: inherit;
        background-color: var(
          --dile-spinner-modal-background-color,
          rgba(255, 255, 255, 0.8)
        );
        outline: none;
      }
      dialog[open] {
        display: flex;
      }
      dialog::backdrop {
        background: transparent;
      }
      blockquote {
        margin: 0;
        width: 120px;
        height: 120px;
        border-radius: 60px;
        background-color: var(
          --dile-spinner-modal-box-color,
          rgba(0, 0, 0, 0.9)
        );
        display: flex;
        align-items: center;
        justify-content: center;
      }
    `;
  }

  render() {
    return html`
      <dialog
        aria-busy="true"
        aria-label="Loading"
        @cancel=${this._onCancel}
        @close=${this._onClose}
      >
        ${this.active
          ? html`<blockquote class="box">
              <dile-spinner ?active="${this.active}"></dile-spinner>
            </blockquote>`
          : ""}
      </dialog>
    `;
  }

  get _dialog() {
    return this.shadowRoot?.querySelector('dialog') ?? null;
  }

  updated(changedProperties) {
    super.updated(changedProperties);
    this._syncDialog();
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) {
      this._syncDialog();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._dialog?.open) {
      this._dialog.close();
    }
  }

  _syncDialog() {
    const dialog = this._dialog;
    if (!dialog) {
      return;
    }
    if (this.active && this.isConnected) {
      if (!dialog.matches(':modal')) {
        if (dialog.open) {
          dialog.close();
        }
        dialog.showModal();
        raiseTopLayerPopovers();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }

  // Escape does not close the loading layer.
  _onCancel(e) {
    e.preventDefault();
  }

  // The browser may close the dialog even if the cancel event was canceled:
  // it opens again while the spinner is active.
  _onClose() {
    if (this.active && this.isConnected) {
      this._syncDialog();
    }
  }
}
