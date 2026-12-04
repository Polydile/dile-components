import { css } from "lit";
import { DileCrudItemDelete } from "../../item-delete/src/DileCrudItemDelete.js";

const OPERATION_ITEM_MISSING_ERROR = 'Please provide the element id to restore';

/**
 * Restores a soft-deleted record of a REST resource. Call `restore(itemId)`: the component asks for
 * confirmation and, when accepted, sends a `POST` request to `${endpoint}/${itemId}/${urlSufix}`.
 * It extends `dile-crud-item-delete`, so it has the same properties, but it dispatches
 * `restore-success` and `restore-error` instead of the delete events.
 *
 * @fires restore-success - When the record is restored. Bubbles and is composed. `detail`: `{ msg, previousDetail }`: the message of the API response and the `detail` of the `ajax-success` event of `dile-ajax`.
 * @fires restore-error - When the restore request fails. Bubbles and is composed. `detail`: `{ msg, previousDetail }`: the error message of the API response (`"Error"` when there is none) and the `detail` of the `ajax-error` event of `dile-ajax`.
 * @cssprop [--neutral-icon-color=#337aad] - Background color of the accept and cancel buttons of the confirmation dialog.
 * @omitinherited event delete-success
 * @omitinherited event delete-error
 */
export class DileCrudItemRestore extends DileCrudItemDelete {
  static styles = [
    super.styles,
    css`
      :host {
          --dile-confirm-accept-button-color: var(--neutral-icon-color, #337aad);
      }
    `
  ];

  static get properties() {
    return {
      /** Suffix added to the URL of the request: `${endpoint}/${relatedId}/${urlSufix}`. */
      urlSufix: { type: String }
    };
  }

  constructor() {
    super();
    this.successEventName = 'restore-success';
    this.errorEventName = 'restore-error';
    this.method = 'post';
    this.urlSufix = 'restore';
  }

  /**
   * Returns the URL of the restore request.
   * @protected
   */
  computeUrl(endpoint, relatedId) {
    return `${endpoint}/${relatedId}/${this.urlSufix}`
  }

  /**
   * Opens the confirmation dialog to restore a record. The request is sent when the user accepts.
   * @param {string|number} itemId - Id of the record to restore.
   */
  restore(itemId) {
    this.delete(itemId);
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
    return label ? label : translations?.accept_label ? translations.accept_label : 'Accept';
  }

  /**
   * Returns the message of the confirmation dialog.
   * @protected
   */
  confirmMessageComputed(message, translations) {
    return message ? message : translations?.restore_confirm_message ? translations.restore_confirm_message : 'Are you sure?';
  }
}
