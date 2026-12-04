import { LitElement, html, css } from 'lit';
import '@dile/ui/components/confirm/confirm.js';
import { ResponseApiAdapter } from '../../../lib/ResponseApiAdapter.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import '../../ajax/ajax.js';

const OPERATION_ITEM_MISSING_ERROR = 'Please provide the element id to delete';

/**
 * Deletes a record of a REST resource. Call `delete(itemId)`: the component asks for confirmation
 * in a `dile-confirm` dialog and, when accepted, sends the request to `${endpoint}/${itemId}`.
 *
 * @fires delete-success - When the record is deleted. Bubbles and is composed. `detail`: `{ msg, previousDetail }`: the message of the API response (read with `responseAdapter`) and the `detail` of the `ajax-success` event of `dile-ajax`.
 * @fires delete-error - When the delete request fails. Bubbles and is composed. `detail`: `{ msg, previousDetail }`: the error message of the API response (`"Error"` when there is none) and the `detail` of the `ajax-error` event of `dile-ajax`.
 * @cssprop [--delete-icon-color=#e33] - Background color of the accept button of the confirmation dialog.
 * @cssprop [--neutral-icon-color=#337aad] - Background color of the cancel button of the confirmation dialog.
 */
export class DileCrudItemDelete extends DileI18nMixin(LitElement) {
  static styles = [
    css`
      :host {
          display: block;
          --dile-modal-border-radius: 2px;
          --dile-modal-width: 300px;
          --dile-modal-height: auto;
          --dile-modal-content-padding: 1.5rem;
          --dile-modal-background-color: rgba(90, 20, 20, 0.7);
          --dile-modal-content-shadow-color: rgba(90, 20, 20, 0.5);
          --dile-confirm-buttons-text-align: center;
          --dile-confirm-accept-button-color: var(--delete-icon-color, #e33);
          --dile-confirm-accept-text-button-color: #fff;
          --dile-confirm-cancel-button-color: var(--neutral-icon-color, #337aad);
          --dile-confirm-cancel-text-button-color: #fff;
      }
      .message {
          text-align: center;
          color: #303030;
          margin: 1em 0;
      }
    `
  ];

  static get properties() {
    return {
      /** Endpoint of the resource, without the record id. */
      endpoint: { type: String },
      /** Id of the record to delete. `delete()` sets it. */
      relatedId: { type: String },
      /** Adapter that reads the message of the API responses. See the response adapter docs of `@dile/crud`. */
      responseAdapter: { type: Object },
      /** Message of the confirmation dialog. When empty, a translated text is used. */
      confirmMessage: { type: String },
      /** Label of the cancel button of the confirmation dialog. When empty, a translated text is used. */
      cancelLabel: { type: String },
      /** Label of the accept button of the confirmation dialog. When empty, a translated text is used. */
      acceptLabel: { type: String },
      /** HTTP method of the request (`delete`, `post`...). */
      method: { type: String },
      /**
       * Function `(item) => string | TemplateResult` that computes the confirmation message from the item
       * passed to `delete(itemId, item)`. Property only. It wins over `confirmMessage` when `delete()` receives an item.
       */
      confirmMessageTemplate: { attribute: false },
      itemToDelete: { state: true },
    };
  }

  constructor() {
    super();
    /**
     * Name of the event dispatched when the request succeeds.
     * @protected
     * @type {string}
     */
    this.successEventName = 'delete-success';
    /**
     * Name of the event dispatched when the request fails.
     * @protected
     * @type {string}
     */
    this.errorEventName = 'delete-error';
    this.responseAdapter = new ResponseApiAdapter();
    this.method = 'delete';
    this.confirmMessageTemplate = null;
    this.itemToDelete = null;
  }

  firstUpdated() {
    this.elconfirm = this.shadowRoot.getElementById('elconfirm');
    this.ajaxdelete = this.shadowRoot.getElementById('ajaxdelete');
  }

  render() {
    return html`
      <dile-ajax
          id="ajaxdelete"
          method="${this.method}"
          url="${this.computeUrl(this.endpoint, this.relatedId)}"
          @ajax-success="${this.doSuccessDelete}"
          @ajax-error="${this.doErrorDelete}"
      ></dile-ajax>
      <dile-confirm 
          cancelLabel="${this.cancelLabelComputed(this.cancelLabel, this.translations)}"
          acceptLabel="${this.acceptLabelComputed(this.acceptLabel, this.translations)}"
          id="elconfirm"
          @dile-confirm-accepted=${this.deleteAccepted}
          @dile-confirm-cancelled=${this.deleteCancelled}
      >
          <div class="message">${this.confirmMessageComputed(this.confirmMessage, this.translations, this.confirmMessageTemplate, this.itemToDelete)}</div>
      </dile-confirm>
  `;
  }

  /**
   * Returns the URL of the request for the record `relatedId`.
   * @protected
   * @param {string} endpoint
   * @param {string} relatedId
   * @returns {string}
   */
  computeUrl(endpoint, relatedId) {
    return `${endpoint}/${relatedId}`
  }

  /**
   * Opens the confirmation dialog to delete a record. The request is sent when the user accepts.
   * @param {string|number} itemId - Id of the record to delete.
   * @param {object} [item] - The record, passed to `confirmMessageTemplate` to compute the message.
   * @throws {Error} When `itemId` is empty.
   */
  delete(itemId, item = null) {
    if(itemId != "" && itemId != undefined) {
      this.relatedId = itemId;
      // Reactive: the confirm message is re-rendered with this item
      this.itemToDelete = item;
      this.elconfirm.open();
    } else {
      throw new Error(OPERATION_ITEM_MISSING_ERROR);
    }
  }

  /** @private Sends the request after the user accepts the dialog. */
  deleteAccepted() {
    this.ajaxdelete.generateRequest();
  }

  /** @private Clears the item when the user cancels the dialog. */
  deleteCancelled() {
    this.itemToDelete = null;
  }

  /** @private Dispatches the success event. */
  doSuccessDelete(e) {
    this.itemToDelete = null;
    let msg = this.computeResponseMessage(e.detail);
    this.dispatchEvent(new CustomEvent(this.successEventName, { 
      bubbles: true, 
      composed: true,
      detail: {
        msg,
        previousDetail: e.detail,
      } 
    }));
  }
  
  /** @private Dispatches the error event. */
  doErrorDelete(e) {
    this.itemToDelete = null;
    let msg = this.computeResponseMessage(e.detail);
    this.dispatchEvent(new CustomEvent(this.errorEventName, { 
      bubbles: true, 
      composed: true,
      detail: {
        msg,
        previousDetail: e.detail,
      }
    }));
  }

  /** @private Reads the message of the API response. */
  computeResponseMessage(detail) {
    this.responseAdapter.setResponse(detail);
    let msg = this.responseAdapter.getMessage();
    if(! msg) {
      msg = 'Error';
    }  
    return msg;
  }

  /**
   * Returns the label of the cancel button.
   * @protected
   */
  cancelLabelComputed(label, translations) {
    return label ? label : translations?.cancel_label ? translations.cancel_label : 'Cancel';
  }

  /**
   * Returns the label of the accept button.
   * @protected
   */
  acceptLabelComputed(label, translations) {
    return label ? label : translations?.delete_label ? translations.delete_label : 'Delete';
  }

  /**
   * Returns the message of the confirmation dialog.
   * @protected
   */
  confirmMessageComputed(message, translations, template = null, item = null) {
    if(typeof template === 'function' && item) {
      return template(item);
    }
    return message ? message : translations?.delete_confirm_message ? translations.delete_confirm_message : 'Are you sure?';
  }
}
