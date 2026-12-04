/**
 *
 * # DileConfirmedAjaxForm
 *
 * Ajax form component that requires confirmation before submission
 *
 */

import { LitElement, html } from 'lit';
import '@dile/ui/components/confirm/confirm.js';
import { DileAjaxForm } from './DileAjaxForm.js';

/**
 * `dile-ajax-form` that asks for confirmation in a `dile-confirm` dialog before sending the form.
 * The form is validated first; the dialog only opens when it is valid. Cancelling the dialog does nothing.
 * Style the dialog with the CSS custom properties of `dile-confirm` and `dile-modal`.
 */
export class DileConfirmedAjaxForm extends DileAjaxForm {

  static get properties() {
    return {
      ...super.properties,
      /** Text of the confirmation dialog. Defaults to a translated "Are you sure you want to submit this form?". */
      confirmText: { type: String },
      /** Text of the accept button of the dialog. Defaults to a translated "Accept". */
      acceptLabel: { type: String },
      /** Text of the cancel button of the dialog (and of the form cancel button). Defaults to a translated "Cancel". */
      cancelLabel: { type: String },
    };
  }

  constructor() {
    super();
    this.confirmText = null;
    this.acceptLabel = null;
    this.cancelLabel = null;
  }

  render() {
    return html`
      ${super.render()}
      <dile-confirm
        id="confirmDialog"
        @dile-confirm-accepted="${this.onConfirmAccepted}"
        @dile-confirm-cancelled="${this.onConfirmCancelled}"
        .acceptLabel="${this.computeAcceptLabel()}"
        .cancelLabel="${this.computeCancelLabel()}"
        blocking
      >
        <p>${this.computeConfirmText()}</p>
      </dile-confirm>
    `;
  }

  firstUpdated() {
    super.firstUpdated();
    this.confirmDialog = this.shadowRoot.getElementById('confirmDialog');
  }

  /** Validates the form and, when it is valid, opens the confirmation dialog. The form is sent when the dialog is accepted. */
  async doAction() {
    this.feedback.clear();
    // Validate before asking for confirmation, so the user doesn't confirm an invalid form
    if (await this.validateForm()) {
      this.confirmDialog.open();
    }
  }

  /** @private Sends the form when the dialog is accepted. */
  onConfirmAccepted() {
    this.sendData();
  }

  /** @private Handles the cancellation of the dialog (does nothing). */
  onConfirmCancelled() {
    // Silently cancel, just close the dialog
    // No action needed
  }

  /**
   * Text of the confirmation dialog: `confirmText` or the translated default.
   * @returns {string}
   */
  computeConfirmText() {
    if (this.confirmText) {
      return this.confirmText;
    }
    return this.translations?.confirm_submit_text || 'Are you sure you want to submit this form?';
  }

  /**
   * Text of the accept button: `acceptLabel` or the translated default.
   * @returns {string}
   */
  computeAcceptLabel() {
    if (this.acceptLabel) {
      return this.acceptLabel;
    }
    return this.translations?.accept_label || 'Accept';
  }

  /**
   * Text of the cancel button: `cancelLabel` or the translated default.
   * @returns {string}
   */
  computeCancelLabel() {
    if (this.cancelLabel) {
      return this.cancelLabel;
    }
    return this.translations?.cancel_label || 'Cancel';
  }
}
