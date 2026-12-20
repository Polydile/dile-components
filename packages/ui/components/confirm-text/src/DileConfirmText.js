import { LitElement, html, css } from 'lit';
import { DileConfirm } from '../../confirm/src/DileConfirm.js';
import '../../modal/modal.js';
import '../../input/input.js';
import '../../inline-feedback/inline-feedback.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Confirmation dialog for dangerous actions: the user must type a confirmation text (`"CONFIRM"` by
 * default) in a text field before accepting. Accepting with an empty or wrong text shows an error
 * and does not dispatch `dile-confirm-accepted`. It extends `dile-confirm`, with danger colors by default.
 *
 * @slot - Default slot: the content of the dialog, shown above the text field.
 * @cssprop [--dile-confirm-cancel-button-color=#007bff] - Background color of the cancel button.
 * @cssprop [--dile-confirm-accept-button-color=#dc3545] - Background color of the accept button.
 * @cssprop [--dile-modal-background-color=rgba(90, 0, 0, 0.8)] - Color of the modal overlay (custom property of `dile-modal`).
 * @cssprop [--dile-modal-content-shadow-color=rgba(20, 0, 0, 0.5)] - Shadow color of the modal box (custom property of `dile-modal`).
 * @cssprop --dile-input-message-color - Color of the message under the text field (custom property of `dile-input`). Defaults to `--dile-input-message-error-color`, then `#991010`.
 */
export class DileConfirmText extends DileConfirm {

  static get styles() {
    return [super.styles, css`
      :host {
        display: block;
        --dile-modal-background-color: rgba(90, 0, 0, 0.8);
        --dile-modal-content-shadow-color: rgba(20, 0, 0, 0.5);
        --dile-confirm-cancel-button-color: #007bff;
        --dile-confirm-accept-button-color: #dc3545;
        --dile-input-message-color: var(--dile-input-message-error-color, #991010);
      }
      .content {
        padding: 1rem;
        text-align: left;
      }
      .title {
        padding: 0 1rem;
        padding-top: 1rem;
        font-size: 1.2em;
        font-weight: bold;
        margin-bottom: 0.5rem;
      }
    `];
  }

  static get properties() {
    return {
      ...super.properties,
      /** Title shown at the top of the dialog (it was `title` up to version 3). */
      heading: { type: String },
      /**
       * Text the user must type to confirm. The default `inputLabel` and `wrongTextMessage` are built
       * from it and follow its changes, unless you set them. Attribute `confirmationtext`.
       * Default: "CONFIRM", translated to the language of the element (see `DILE_TEXTS`).
       */
      confirmationText: { type: String },
      /** Label of the text field. Attribute `inputlabel`. Default: "Type <confirmationText> in the text field to confirm your action.", translated to the language of the element (see `DILE_TEXTS`). */
      inputLabel: { type: String },
      /** Help message shown under the text field. Attribute `inputmessage`. Default: "Your data will be deleted and cannot be recovered.", translated to the language of the element (see `DILE_TEXTS`). */
      inputMessage: { type: String },
      /** Error shown when the typed text is not `confirmationText`. Attribute `wrongtextmessage`. Default: "You must type "<confirmationText>" in uppercase letters", translated to the language of the element (see `DILE_TEXTS`). */
      wrongTextMessage: { type: String },
      /** Error shown when the text field is empty. Attribute `emptytextmessage`. Default: "You have not typed anything in the text field", translated to the language of the element (see `DILE_TEXTS`). */
      emptyTextMessage: { type: String },
    };
  }

  /** @private The text to type: `confirmationText`, or the translated default. */
  get _confirmationText() {
    return this.confirmationText ?? dileText(this, 'confirmText.confirmation');
  }

  /** @private `inputLabel`, or the translated default built from the text to type. */
  get _inputLabel() {
    return this.inputLabel ?? dileText(this, 'confirmText.inputLabel', { text: this._confirmationText });
  }

  /** @private `wrongTextMessage`, or the translated default built from the text to type. */
  get _wrongTextMessage() {
    return this.wrongTextMessage ?? dileText(this, 'confirmText.wrongText', { text: this._confirmationText });
  }

  render() {
    return html`
      <dile-modal 
        ?blocking="${this.blocking}" 
        ?opened="${this.opened}" 
        id="modal" 
        @dile-modal-background-closed="${this.cancel}">
        ${this.heading ? html`<div class="title">${this.heading}</div>` : ''}
        <div class="content">
          <slot></slot>
          <dile-input 
            id="eltext" 
            @focus="${this.cleanInline}" 
            label="${this._inputLabel}"
            message="${this.inputMessage ?? dileText(this, 'confirmText.inputMessage')}"></dile-input>
          <dile-inline-feedback id="feedback"></dile-inline-feedback>
          <div class="actions">
            <button type="button" class="button cancel" @click="${this._cancelHandler}">${(this.cancelLabel ?? dileText(this, 'confirm.cancel'))}</button>
            <button type="button" class="button accept" @click="${this._acceptHandler}">${(this.acceptLabel ?? dileText(this, 'confirm.accept'))}</button>
          </div>
        </div>
      </dile-modal>
    `;
  }

  _acceptHandler() {
    this.feedback.clear();
    let text = this.shadowRoot.getElementById('eltext').value;
    if(text === '') {
      this.feedback.negativeFeedback(this.emptyTextMessage ?? dileText(this, 'confirmText.emptyText'));
      return;
    }
    if(text !== this._confirmationText) {
      this.feedback.negativeFeedback(this._wrongTextMessage);
      return;
    }
    this.accept();
  }

  firstUpdated() {
    super.firstUpdated();
    this.feedback = this.shadowRoot.getElementById('feedback');
  }

  /** Clears the error feedback of the text field. */
  cleanInline() {
    this.feedback.clear();
  }

  /** Closes the dialog, clears the error feedback and dispatches `dile-confirm-cancelled`. */
  cancel() {
    super.cancel();
    this.cleanInline();
  }
}
