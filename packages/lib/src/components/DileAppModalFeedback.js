import { LitElement, html, css } from 'lit';
import { DileState } from '../lib/DileState.js';
import '@dile/ui/components/modal/modal.js';
import '@dile/ui/components/icon/icon.js';
import '@dile/ui/components/button/button.js';
import { dileText } from '@dile/ui/lib/language/texts.js';
import { modalClose } from '../redux/feedback-slice.js';
import { resolveFeedbackIcon } from '../lib/feedbackIcons.js';

/**
 * Factory of a modal component connected to the Redux store: it shows the messages dispatched with
 * `modalFeedback()` of the `DileFeedback` mixin (message, optional icon and list of items, close button)
 * and closes with `closeModalFeedback()`. Without a `label`, the close button shows "Close" in the
 * language of the page (the `modal.close` text of `DILE_TEXTS`, `@dile/ui/lib/language/texts.js`).
 * Call it with your store and register the tag yourself:
 * `customElements.define('dile-app-modal', DileAppModalFeedback(store))`.
 *
 * It only opens for the messages dispatched while it is connected: a modal that the store still
 * keeps as opened when it connects (e.g. one opened in another layout) is not opened again.
 *
 * @param {object} store - The Redux store of the application, with the `feedback` slice of `@dile/lib`.
 * @cssprop [--dile-alert-warning-color=#d7b740] - Color of the `warning` icon.
 * @cssprop [--dile-alert-success-color=#00900f] - Color of the `success` icon.
 * @cssprop [--dile-alert-error-color=#cf3535] - Color of the `error` icon.
 * @cssprop [--dile-alert-neutral-color=#2889a7] - Color of the `info` icon.
 * @cssprop [--dile-action-text-align=left] - Alignment of the close button.
 */
export const DileAppModalFeedback = (store) => class extends DileState(store)(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
      .content {
        display: flex;
        margin-bottom: 0.75rem;
        gap: 0.5rem;
        align-items: center;
      }
      .message {
        flex-grow: 1;
      }
      .icon {
        display: flex;
        --dile-icon-size: 32px;
      }
      .warning {
        --dile-icon-color: var(--dile-alert-warning-color, #d7b740);
      }
      .success {
        --dile-icon-color: var(--dile-alert-success-color, #00900f);
      }
      .error {
        --dile-icon-color: var(--dile-alert-error-color, #cf3535);
      }
      .neutral {
        --dile-icon-color: var(--dile-alert-neutral-color, #2889a7);
      }
      .actions {
        text-align: var(--dile-action-text-align, left);
      }
    `
  ];

  static get properties() {
    return {
      /** Message of the store (`state.feedback.modalMessage`): `{ message, label, icon, iconClass, items }`, where `icon` is a name (`info`, `warning`, `success`, `error` or a `"family.name"` string of `@dile/iconlib`). Set from the store. */
      incomingMsg: { type: Object },
      /** Whether the modal is open (`state.feedback.modalOpened`). Set from the store. */
      modalOpened: { type: Boolean },
    }
  }

  constructor() {
    super();
  }

  /**
   * The inner `dile-modal`.
   * @private
   */
  get elmodal() {
    return this.shadowRoot.getElementById('modal');
  }

  /**
   * Receives the store state and takes the modal message and the open flag from it.
   * @param {object} state - The Redux state.
   */
  stateChanged(state) {
    this.incomingMsg = state.feedback.modalMessage; 
    this.modalOpened = state.feedback.modalOpened;
  }

  connectedCallback() {
    // A modal message already in the store when connecting is old news: only newer ones open the modal.
    this._shownMsg = this.getState().feedback.modalMessage;
    super.connectedCallback();
  }

  updated(changedProperties) {
    if (changedProperties.has('modalOpened') || changedProperties.has('incomingMsg')) {
      if (this.modalOpened && this.incomingMsg !== this._shownMsg) {
        this._shownMsg = this.incomingMsg;
        this.elmodal.open();
      } else if (!this.modalOpened && this.elmodal.opened) {
        this.elmodal.close();
      }
    }
  }
  
  render() {
    return html`
      ${this.modalElement}
    `;
  }

  /**
   * Template of the modal. Override it to change the modal markup.
   * @protected
   */
  get modalElement() {
      const icon = resolveFeedbackIcon(this.incomingMsg?.icon, this.incomingMsg?.iconClass);
      return html`
        <dile-modal id="modal" blocking @dile-modal-closed=${this.close}>
          <div class="content">
            ${icon
              ? html`<div class="icon"><dile-icon class="${icon.iconClass}" .icon="${icon.icon}"></dile-icon></div>`
              : ''
            }
            
            <div class="message">
              ${this.incomingMsg?.message}
              ${this.incomingMsg?.items?.length
                ? html`<ul class="items">
                    ${this.incomingMsg.items.map(item => html`<li>${item}</li>`)}
                  </ul>`
                : ''}
            </div>
          </div>
          <div class="actions">
            <dile-button class="cancel" @click="${this.close}">${this.incomingMsg?.label ?? dileText(this, 'modal.close')}</dile-button>
          </div>
        </dile-modal>
      `
  }

  /** Closes the modal, dispatching the `modalClose` action to the store. */
  close() {
    store.dispatch(modalClose());
  }
}