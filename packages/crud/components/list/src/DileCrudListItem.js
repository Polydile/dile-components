import { LitElement, html, css, nothing } from 'lit';
import '@dile/ui/components/checkbox/checkbox.js';
import '../crud-item-actions.js';

/**
 * Row of a `dile-crud-list`: a selection checkbox, the item content (the default slot) and the
 * item actions (`dile-crud-item-actions`). The action buttons can be styled with the custom
 * properties of `dile-crud-item-actions`.
 *
 * @fires item-checkbox-changed - When the user checks or unchecks the item. Bubbles and is composed. `detail`: `{ checked, itemId }`: the new state and the `itemId` of the item.
 * @fires crud-item-edit - From the item actions, when the user clicks the edit button. Bubbles and is composed. `detail`: `{ item, itemId }`.
 * @fires crud-item-delete - From the item actions, when the user clicks the delete button. Bubbles and is composed. `detail`: `{ item, itemId }`.
 * @fires crud-item-restore - From the item actions, when the user clicks the restore button of a deleted item. Bubbles and is composed. `detail`: `{ item, itemId }`.
 * @slot - The content of the item, usually the item template of the resource config.
 * @cssprop [--dile-crud-list-item-display=block] - `display` of the host.
 * @cssprop [--dile-crud-list-item-max-width=100%] - Maximum width of the host.
 * @cssprop [--dile-crud-list-item-width=100%] - Width of the host.
 * @cssprop --dile-crud-list-item-padding - Padding of the item. Defaults to `0.5rem 0.5rem`, and `0.5rem 1rem` from 550px.
 * @cssprop [--dile-crud-list-item-line-separator=1px solid #ddd] - Bottom border between items.
 * @cssprop --dile-crud-list-item-last-line-separator - Bottom border of the last item. Defaults to `--dile-crud-list-item-line-separator`, then `1px solid #ddd`.
 */
export class DileCrudListItem extends LitElement {
  static styles = [
    css`
      :host {
        display: var(--dile-crud-list-item-display, block);
        max-width: var(--dile-crud-list-item-max-width, 100%);
        width: var(--dile-crud-list-item-width, 100%);
      }
      section {
        max-width: 100%;
        overflow: hidden;
        display: flex;
        align-items: center;
        padding: var(--dile-crud-list-item-padding, 0.5rem 0.5rem);
        border-bottom: var(--dile-crud-list-item-line-separator, 1px solid #ddd);
      }
      :host(:last-child) section {
        border-bottom: var(--dile-crud-list-item-last-line-separator, var(--dile-crud-list-item-line-separator, 1px solid #ddd));
      }
      dile-checkbox {
        margin-right: 0.5rem;
        --dile-checkbox-unchecked-color: #888;
      }
      main {
        flex-grow: 1;
        overflow: hidden;
      }
      .actions {
        margin-left: 0.5rem;
        display: flex;
        align-items: center;
        text-align: right;
      }
      @media (min-width: 550px) {
        section {
          padding: var(--dile-crud-list-item-padding, 0.5rem 1rem);
        }
      }
    `
  ];

  static get properties() {
    return {
      /** The record shown by the item. It is passed to the item actions. */
      item: { type: Object },
      /** Resource configuration object. It is passed to the item actions, which take from it their permissions, texts and icons. */
      config: { type: Object },
      /** Language of the texts of the item actions. */
      language: { type: String },
      /** Id of the record. */
      itemId: { type: String },
      /** Ids of the selected items. The checkbox is checked when it includes `itemId`. */
      actionIds: { type: Array },
      /** Hides the edit action. */
      disableEdit: { type: Boolean },
      /** Hides the delete action. */
      disableDelete: { type: Boolean },
      /** Hides the restore action. */
      disableRestore: { type: Boolean },
      /** Hides the selection checkbox. */
      hideCheckboxSelection: { type: Boolean },
      /** The record is soft-deleted: shows the restore action instead of edit and delete. */
      isDeleted: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.config = null;
    this.actionIds = [];
    this.disableEdit = false;
    this.disableDelete = false;
    this.disableRestore = false;
    this.hideCheckboxSelection = false;
    this.isDeleted = false;
  }

  /**
   * Whether the item shows any action button.
   * @type {boolean}
   */
  get hasActions() {
    if (this.isDeleted) {
      return !this.disableRestore;
    }
    return !this.disableEdit || !this.disableDelete;
  }

  render() {
    return html`
      <section>
        ${this.hideCheckboxSelection
          ? ''
          : html`
              <dile-checkbox
                ?checked="${this.includes(this.actionIds, this.itemId)}"
                @dile-checkbox-changed=${this.checkboxChanged}
              ></dile-checkbox>
            `}
        <main>
          <slot></slot>
        </main>
        ${this.hasActions
          ? html`
              <div class="actions">
                <dile-crud-item-actions
                  .item=${this.item}
                  .config=${this.config}
                  .language=${this.language}
                  itemId="${this.itemId}"
                  ?disableEdit=${this.disableEdit}
                  ?disableDelete=${this.disableDelete}
                  ?disableRestore=${this.disableRestore}
                  ?isDeleted=${this.isDeleted}
                ></dile-crud-item-actions>
              </div>
            `
          : nothing
        }
      </section>
    `;
  }

  /** @private Whether `actionIds` includes `itemId`, compared as strings. */
  includes(actionIds, itemId) {
    const stringIds = actionIds.map(String);
    return stringIds.includes(String(itemId));
  }

  /** @private Dispatches `item-checkbox-changed`. */
  checkboxChanged(e) {
    this.dispatchEvent(
      new CustomEvent('item-checkbox-changed', {
        bubbles: true,
        composed: true,
        detail: {
          checked: e.detail.checked,
          itemId: this.itemId,
        },
      })
    );
  }
}
