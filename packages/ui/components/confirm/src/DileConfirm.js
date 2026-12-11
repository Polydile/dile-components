import { LitElement, html, css } from "lit";
import "../../modal/modal.js";
import { dileText } from '../../../lib/language/texts.js';

/**
 * Confirmation dialog built on `dile-modal`: shows the slotted content with a cancel and an accept
 * button. Clicking outside the dialog cancels it, unless it is `blocking`. While an answer is being
 * processed the buttons are disabled; `open()`, `close()` and `resetProcessing()` enable them again.
 * The modal box can also be styled with the custom properties of `dile-modal`.
 *
 * @fires dile-confirm-accepted - When the dialog is accepted (accept button or `accept()`). No `detail`. Bubbles and is composed.
 * @fires dile-confirm-cancelled - When the dialog is cancelled (cancel button, click outside or `cancel()`). No `detail`. Bubbles and is composed.
 * @slot - Default slot: the content (question) of the dialog.
 * @cssprop [--dile-confirm-accept-button-color=#007bff] - Background color of the accept button.
 * @cssprop [--dile-confirm-cancel-button-color=#dc3545] - Background color of the cancel button.
 * @cssprop [--dile-confirm-accept-text-button-color=#fff] - Text color of the accept button.
 * @cssprop [--dile-confirm-cancel-text-button-color=#fff] - Text color of the cancel button.
 * @cssprop [--dile-confirm-border-radius-button=5px] - Border radius of the buttons.
 * @cssprop [--dile-confirm-padding-button=7px] - Padding of the buttons.
 * @cssprop [--dile-confirm-font-size-button=1em] - Font size of the buttons.
 * @cssprop [--dile-confirm-text-transform=uppercase] - Text transform of the buttons.
 * @cssprop [--dile-confirm-font-weight-button=normal] - Font weight of both buttons.
 * @cssprop --dile-confirm-font-weight-cancel-button - Font weight of the cancel button. Defaults to `--dile-confirm-font-weight-button`.
 * @cssprop --dile-confirm-font-weight-accept-button - Font weight of the accept button. Defaults to `--dile-confirm-font-weight-button`.
 * @cssprop [--dile-confirm-buttons-text-align=right] - Alignment of the buttons.
 * @cssprop [--dile-confirm-buttons-margin-top=10px] - Top margin of the buttons area.
 * @cssprop [--dile-confirm-buttons-margin-bottom=10px] - Bottom margin of the buttons area.
 * @cssprop [--dile-confirm-buttons-margin-left=0] - Left margin of the buttons area.
 * @cssprop [--dile-confirm-buttons-margin-right=0] - Right margin of the buttons area.
 */
export class DileConfirm extends LitElement {
  static get styles() {
    return css`
      :host {
        display: block;
      }
      .button {
        margin: 4px;
        border: none;
        font: inherit;
        letter-spacing: inherit;
        white-space: nowrap;
        cursor: pointer;
        border-radius: var(--dile-confirm-border-radius-button, 5px);
        padding: var(--dile-confirm-padding-button, 7px);
        font-size: var(--dile-confirm-font-size-button, 1em);
        text-transform: var(--dile-confirm-text-transform, uppercase);
      }
      .cancel {
        background-color: var(--dile-confirm-cancel-button-color, #dc3545);
        color: var(--dile-confirm-cancel-text-button-color, #fff);
        font-weight: var(--dile-confirm-font-weight-cancel-button, var(--dile-confirm-font-weight-button, normal));
      }
      .accept {
        background-color: var(--dile-confirm-accept-button-color, #007bff);
        color: var(--dile-confirm-accept-text-button-color, #fff);
        font-weight: var(--dile-confirm-font-weight-accept-button, var(--dile-confirm-font-weight-button, normal));

      }
      .actions {
        margin-top: var(--dile-confirm-buttons-margin-top, 10px);
        margin-bottom: var(--dile-confirm-buttons-margin-bottom, 10px);
        margin-right: var(--dile-confirm-buttons-margin-right, 0);
        margin-left: var(--dile-confirm-buttons-margin-left, 0);
        text-align: var(--dile-confirm-buttons-text-align, right);
      }
      .button.disabled {
        opacity: 0.6;
        cursor: not-allowed;
        pointer-events: none;
      }
    `;
  }

  static get properties() {
    return {
      /** Whether the dialog is opened. */
      opened: { type: Boolean },
      /** Text of the accept button. Attribute `acceptlabel`. Default: "Accept", translated to the language of the element (see `DILE_TEXTS`). */
      acceptLabel: { type: String },
      /** Text of the cancel button. Attribute `cancellabel`. Defaults to `"Cancel"`. Default: "Cancel", translated to the language of the element (see `DILE_TEXTS`). */
      cancelLabel: { type: String },
      /** Makes an answer mandatory: a click outside the dialog does not cancel it. */
      blocking: { type: Boolean },
      /**
       * Keeps the dialog opened after it is accepted; close it with `close()` (e.g. after an async
       * action). Attribute `dontcloseonaccept`.
       */
      dontCloseOnAccept: { type: Boolean },
      _isProcessing: { state: true },
    };
  }

  constructor() {
    super();
    this.opened = false;
    this.blocking = false;
    this.dontCloseOnAccept = false;
    this._isProcessing = false;
  }

  // While processing, the buttons use aria-disabled and not disabled, which would make them lose the focus.
  render() {
    return html`
      <dile-modal
        ?blocking="${this.blocking}"
        ?opened="${this.opened}"
        id="modal"
        @dile-modal-background-closed="${this.cancel}"
      >
        <slot></slot>
        <div class="actions">
          <button
            type="button"
            class="button cancel ${this._isProcessing ? 'disabled' : ''}"
            aria-disabled="${this._isProcessing ? 'true' : 'false'}"
            @click="${this._cancelHandler}"
            >${(this.cancelLabel ?? dileText(this, 'confirm.cancel'))}</button
          >
          <button
            type="button"
            class="button accept ${this._isProcessing ? 'disabled' : ''}"
            aria-disabled="${this._isProcessing ? 'true' : 'false'}"
            @click="${this._acceptHandler}"
            >${(this.acceptLabel ?? dileText(this, 'confirm.accept'))}</button
          >
        </div>
      </dile-modal>
    `;
  }

  _cancelHandler() {
    if (this._isProcessing) return;
    this._isProcessing = true;
    this.cancel();
  }
  _acceptHandler() {
    if (this._isProcessing) return;
    this._isProcessing = true;
    this.accept();
  }

  /** Opens the dialog and enables the buttons. */
  open() {
    this.modal.open();
    this._isProcessing = false;
  }

  /** Closes the dialog and enables the buttons. */
  close() {
    this.modal.close();
    this._isProcessing = false;
  }

  /** Enables the buttons again after an answer, e.g. when the dialog stays opened with `dontCloseOnAccept`. */
  resetProcessing() {
    this._isProcessing = false;
  }

  firstUpdated() {
    this.modal = this.shadowRoot.getElementById("modal");
  }

  /** Closes the dialog (unless `dontCloseOnAccept`) and dispatches `dile-confirm-accepted`. */
  accept() {
    if(!this.dontCloseOnAccept) {
      this.close();
    }
    this.dispatchEvent(
      new CustomEvent("dile-confirm-accepted", {
        bubbles: true,
        composed: true,
      })
    );
  }

  /** Closes the dialog and dispatches `dile-confirm-cancelled`. */
  cancel() {
    this.close();
    this.dispatchEvent(
      new CustomEvent("dile-confirm-cancelled", {
        bubbles: true,
        composed: true,
      })
    );
  }
}
