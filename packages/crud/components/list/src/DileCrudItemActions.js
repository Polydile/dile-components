import { LitElement, html, css, nothing } from 'lit';
import '@dile/ui/components/button/button.js';
import '@dile/iconlib/material-icons/edit.js';
import '@dile/iconlib/material-icons/delete.js';
import '@dile/iconlib/material-icons/restore-from-trash.js';

/**
 * Edit, delete and restore buttons of a CRUD item, for list items and data grids. With the
 * resource `config` it resolves the permissions (`customization`, `isItemEditable`, `isItemDeletable`)
 * and the item id (`computeItemId`) by itself. A soft-deleted item (`isDeleted` or `item.deleted_at`)
 * shows the restore button instead of edit and delete.
 *
 * @fires crud-item-edit - When the user clicks the edit button. Bubbles and is composed. `detail`: `{ item, itemId }`: the record and its id.
 * @fires crud-item-delete - When the user clicks the delete button. Bubbles and is composed. `detail`: `{ item, itemId }`: the record and its id.
 * @fires crud-item-restore - When the user clicks the restore button. Bubbles and is composed. `detail`: `{ item, itemId }`: the record and its id.
 * @cssprop [--dile-crud-item-actions-gap=0.25rem] - Gap between the buttons.
 * @cssprop [--dile-crud-list-item-action-button-background-color=transparent] - Background color of the buttons.
 * @cssprop [--dile-crud-list-item-action-button-border-color=transparent] - Border color of the buttons.
 * @cssprop --dile-crud-list-item-action-button-hover-background-color - Background color of the buttons on hover. Defaults to `--dile-neutral-color`, then `#f1f5f9`.
 * @cssprop [--dile-crud-list-item-action-button-hover-border-color=transparent] - Border color of the buttons on hover.
 * @cssprop [--dile-crud-list-item-action-button-padding-y=0.25rem] - Vertical padding of the buttons.
 * @cssprop [--dile-crud-list-item-action-button-padding-x=0.25rem] - Horizontal padding of the buttons.
 * @cssprop [--dile-crud-list-item-action-button-icon-size=24px] - Icon size of the buttons.
 * @cssprop [--dile-crud-list-item-action-button-border-radius=2rem] - Border radius of the buttons.
 * @cssprop --edit-icon-color - Icon color of the edit button. Defaults to `--dile-alert-neutral-color`, then `#0c7595`.
 * @cssprop --dile-crud-list-item-edit-icon-hover-color - Icon color of the edit button on hover. Defaults to `--edit-icon-color`, then `--dile-alert-neutral-color`, then `#2889a7`.
 * @cssprop --delete-icon-color - Icon color of the delete button. Defaults to `--dile-danger-color`, then `#e33`.
 * @cssprop --dile-crud-list-item-delete-icon-hover-color - Icon color of the delete button on hover. Defaults to `--delete-icon-color`, then `--dile-danger-color`, then `#e33`.
 * @cssprop --restore-icon-color - Icon color of the restore button. Defaults to `--dile-alert-success-color`, then `#00900f`.
 * @cssprop --dile-crud-list-item-restore-icon-hover-color - Icon color of the restore button on hover. Defaults to `--restore-icon-color`, then `--dile-alert-success-color`, then `#00900f`.
 * @cssprop --dile-neutral-color - Theme color used as the hover background of the buttons.
 * @cssprop --dile-alert-neutral-color - Theme color used for the edit icon.
 * @cssprop --dile-danger-color - Theme color used for the delete icon.
 * @cssprop --dile-alert-success-color - Theme color used for the restore icon.
 */
export class DileCrudItemActions extends LitElement {
  static styles = [
    css`
      :host {
        display: inline-flex;
        align-items: center;
        gap: var(--dile-crud-item-actions-gap, 0.25rem);
      }
      dile-button.action-button {
        --dile-button-background-color: var(--dile-crud-list-item-action-button-background-color, transparent);
        --dile-button-border-color: var(--dile-crud-list-item-action-button-border-color, transparent);
        --dile-button-hover-background-color: var(--dile-crud-list-item-action-button-hover-background-color, var(--dile-neutral-color, #f1f5f9));
        --dile-button-hover-border-color: var(--dile-crud-list-item-action-button-hover-border-color, transparent);
        --dile-button-padding-y: var(--dile-crud-list-item-action-button-padding-y, 0.25rem);
        --dile-button-padding-x: var(--dile-crud-list-item-action-button-padding-x, 0.25rem);
        --dile-button-icon-size: var(--dile-crud-list-item-action-button-icon-size, 24px);
        --dile-button-border-radius: var(--dile-crud-list-item-action-button-border-radius, 2rem);
      }
      dile-button.action-button.edit {
        --dile-button-icon-color: var(--edit-icon-color, var(--dile-alert-neutral-color, #0c7595));
        --dile-button-icon-hover-color: var(--dile-crud-list-item-edit-icon-hover-color, var(--edit-icon-color, var(--dile-alert-neutral-color, #2889a7)));
      }
      dile-button.action-button.delete {
        --dile-button-icon-color: var(--delete-icon-color, var(--dile-danger-color, #e33));
        --dile-button-icon-hover-color: var(--dile-crud-list-item-delete-icon-hover-color, var(--delete-icon-color, var(--dile-danger-color, #e33)));
      }
      dile-button.action-button.restore {
        --dile-button-icon-color: var(--restore-icon-color, var(--dile-alert-success-color, #00900f));
        --dile-button-icon-hover-color: var(--dile-crud-list-item-restore-icon-hover-color, var(--restore-icon-color, var(--dile-alert-success-color, #00900f)));
      }
    `
  ];

  static get properties() {
    return {
      /** The record. Used to compute its id and permissions, and sent in the events. */
      item: { type: Object },
      /** Id of the record. When empty, it is computed with `config.computeItemId(item)`, then `item.id`. */
      itemId: { type: String },
      /** Resource configuration object. When set, it resolves the edit / delete / restore permissions and the item id. */
      config: { type: Object },
      /** Hides the edit button. */
      disableEdit: { type: Boolean },
      /** Hides the delete button. */
      disableDelete: { type: Boolean },
      /** Hides the restore button. */
      disableRestore: { type: Boolean },
      /** Shows the restore button instead of edit and delete. Also inferred from `item.deleted_at`. */
      isDeleted: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.config = null;
    this.disableEdit = false;
    this.disableDelete = false;
    this.disableRestore = false;
    this.isDeleted = false;
  }

  /**
   * Whether a resource config shows any item action: `false` when `customization.disableListActions`
   * is set or edit, delete and restore are all disabled. `true` without config.
   * @param {object} config - Resource configuration object.
   * @returns {boolean}
   */
  static hasActions(config) {
    if (!config) {
      return true;
    }
    if (config.customization?.disableListActions) {
      return false;
    }
    const editDisabled = Boolean(config.customization?.disableEdit);
    const deleteDisabled = Boolean(config.customization?.disableDelete);
    const restoreDisabled = Boolean(config.customization?.disableRestore);

    return !(editDisabled && deleteDisabled && restoreDisabled);
  }

  /** @private Whether the item is soft-deleted. */
  get computedIsDeleted() {
    if (this.isDeleted) {
      return true;
    }
    return Boolean(this.item?.deleted_at);
  }

  /** @private The id of the item. */
  get computedItemId() {
    if (this.itemId !== undefined && this.itemId !== null && this.itemId !== '') {
      return this.itemId;
    }
    if (this.config?.computeItemId && typeof this.config.computeItemId === 'function' && this.item) {
      return this.config.computeItemId(this.item);
    }
    return this.item?.id;
  }

  /** @private Whether the edit button is shown. */
  get isEditable() {
    if (this.disableEdit) {
      return false;
    }
    if (this.config) {
      if (this.config.customization?.disableListActions || this.config.customization?.disableEdit) {
        return false;
      }
      if (typeof this.config.isItemEditable === 'function' && this.item) {
        return this.config.isItemEditable(this.item);
      }
    }
    return true;
  }

  /** @private Whether the delete button is shown. */
  get isDeletable() {
    if (this.disableDelete) {
      return false;
    }
    if (this.config) {
      if (this.config.customization?.disableListActions || this.config.customization?.disableDelete) {
        return false;
      }
      if (typeof this.config.isItemDeletable === 'function' && this.item) {
        return this.config.isItemDeletable(this.item);
      }
    }
    return true;
  }

  /** @private Whether the restore button is shown. */
  get isRestorable() {
    if (this.disableRestore) {
      return false;
    }
    if (this.config?.customization?.disableListActions || this.config?.customization?.disableRestore) {
      return false;
    }
    return true;
  }

  render() {
    return this.computedIsDeleted ? this.restoreActionsTemplate : this.regularActionsTemplate;
  }

  /** @private Template of the edit and delete buttons. */
  get regularActionsTemplate() {
    const showEdit = this.isEditable;
    const showDelete = this.isDeletable;

    if (!showEdit && !showDelete) {
      return nothing;
    }

    return html`
      ${showEdit
        ? html`<dile-button class="action-button edit" icon="material.edit" label="Edit" @click=${this.editClick}></dile-button>`
        : nothing
      }
      ${showDelete
        ? html`<dile-button class="action-button delete" icon="material.delete" label="Delete" @click=${this.deleteClick}></dile-button>`
        : nothing
      }
    `;
  }

  /** @private Template of the restore button. */
  get restoreActionsTemplate() {
    if (!this.isRestorable) {
      return nothing;
    }

    return html`
      <dile-button class="action-button restore" icon="material.restore-from-trash" label="Restore" @click=${this.restoreClick}></dile-button>
    `;
  }

  _dispatchItemEvent(eventName) {
    this.dispatchEvent(new CustomEvent(eventName, {
      bubbles: true,
      composed: true,
      detail: {
        item: this.item,
        itemId: this.computedItemId,
      }
    }));
  }

  /** @private Dispatches `crud-item-edit`. */
  editClick(e) {
    e?.stopPropagation();
    this._dispatchItemEvent('crud-item-edit');
  }

  /** @private Dispatches `crud-item-delete`. */
  deleteClick(e) {
    e?.stopPropagation();
    this._dispatchItemEvent('crud-item-delete');
  }

  /** @private Dispatches `crud-item-restore`. */
  restoreClick(e) {
    e?.stopPropagation();
    this._dispatchItemEvent('crud-item-restore');
  }
}
