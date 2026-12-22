import { LitElement, html, css } from 'lit';
import { DileAxios } from '../../../lib/DileAxios.js';
import '../../list/crud-list-item.js';
import '@dile/iconlib/dile-iconlib.js';
import '@dile/ui/components/spinner/spinner-horizontal.js';

/**
 * Lightweight list of the records of an API endpoint, without pagination, filters or a resource
 * config. It renders each record as a `dile-crud-list-item` with an icon and a label (or link), or
 * with a custom `itemTemplate`, and can show optional edit / delete / restore buttons that only dispatch events.
 * With `checkboxSelection`, each item has a checkbox and the list keeps the selected ids in `selectedIds`,
 * also across reloads with other query string parameters.
 *
 * @fires crud-list-lite-selection-changed - When the user checks or unchecks an item (`checkboxSelection`). Bubbles and is composed. `detail`: `{ selectedIds, itemId, item, checked }`: the new selection, the id and the record of the item and its new state.
 * @fires crud-item-edit - From the item actions, when the user clicks the edit button of an item. Bubbles and is composed. `detail`: `{ item, itemId }`.
 * @fires crud-item-delete - From the item actions, when the user clicks the delete button of an item. Bubbles and is composed. `detail`: `{ item, itemId }`.
 * @fires crud-item-restore - From the item actions, when the user clicks the restore button of a deleted item. Bubbles and is composed. `detail`: `{ item, itemId }`.
 * @cssprop --dile-on-background-color - Text color of the empty message. Defaults to `#303030`.
 * @cssprop [--dile-crud-list-lite-error-color=#c00] - Color of the error message.
 * @cssprop [--dile-crud-list-lite-icon-color=#888] - Color of the item icon.
 * @cssprop [--dile-crud-list-lite-icon-size=20px] - Size of the item icon.
 * @cssprop [--dile-crud-list-lite-icon-margin-right=0.5rem] - Right margin of the item icon.
 * @cssprop [--dile-crud-list-lite-footer-link-margin-top=0.75rem] - Top margin of the footer link.
 * @cssprop --dile-crud-list-lite-footer-link-color - Color of the footer link. Defaults to `--dile-primary-color`, then `#7BB93D`.
 * @cssprop [--dile-crud-list-lite-footer-link-font-size=0.9rem] - Font size of the footer link.
 * @cssprop [--dile-crud-list-lite-footer-link-text-align=right] - Text alignment of the footer link.
 * @cssprop [--dile-crud-list-lite-show-more-link-margin-top=0.75rem] - Top margin of the "show more" link.
 * @cssprop --dile-crud-list-lite-show-more-link-color - Color of the "show more" link. Defaults to `--dile-primary-color`, then `#7BB93D`.
 * @cssprop [--dile-crud-list-lite-show-more-link-font-size=0.9rem] - Font size of the "show more" link.
 * @cssprop [--dile-crud-list-lite-show-more-link-text-align=right] - Text alignment of the "show more" link.
 * @cssprop --dile-primary-color - Theme color used for the footer and "show more" links.
 */
export class DileCrudListLite extends DileAxios(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
      .spinner-container {
        min-height: 2.5rem;
        display: flex;
        align-items: center;
      }
      p.empty {
        margin: 0;
        color: var(--dile-on-background-color, #303030);
      }
      p.error {
        margin: 0;
        color: var(--dile-crud-list-lite-error-color, #c00);
      }
      dile-iconlib.item-icon {
        --dile-icon-color: var(--dile-crud-list-lite-icon-color, #888);
        --dile-icon-size: var(--dile-crud-list-lite-icon-size, 20px);
        margin-right: var(--dile-crud-list-lite-icon-margin-right, 0.5rem);
      }
      a.footer-link {
        display: block;
        margin-top: var(--dile-crud-list-lite-footer-link-margin-top, 0.75rem);
        color: var(--dile-crud-list-lite-footer-link-color, var(--dile-primary-color, #7BB93D));
        font-size: var(--dile-crud-list-lite-footer-link-font-size, 0.9rem);
        text-align: var(--dile-crud-list-lite-footer-link-text-align, right);
      }
      button.show-more-link {
        display: block;
        width: 100%;
        margin-top: var(--dile-crud-list-lite-show-more-link-margin-top, 0.75rem);
        padding: 0;
        border: 0;
        background: none;
        font: inherit;
        cursor: pointer;
        color: var(--dile-crud-list-lite-show-more-link-color, var(--dile-primary-color, #7BB93D));
        font-size: var(--dile-crud-list-lite-show-more-link-font-size, 0.9rem);
        text-align: var(--dile-crud-list-lite-show-more-link-text-align, right);
        text-decoration: underline;
      }
    `
  ];

  static get properties() {
    return {
      /** URL of the API resource to fetch (a `GET` request). */
      endpoint: { type: String },
      /** Property of the JSON response that holds the array of items. When empty, the response itself must be the array. */
      resultDataProperty: { type: String },
      /** Function `(json) => array` that extracts the items from the response. It wins over `resultDataProperty`. */
      getResultList: { type: Object },
      /** Extra query string parameters of the request, as an object. */
      additionalQueryString: { type: Object },

      /** Property of each item used as its id, sent in the action events. */
      idProperty: { type: String },
      /** Property of each item used as its label. */
      labelProperty: { type: String },
      /** Property of each item with a URL. When set, the label is a link to it. */
      linkProperty: { type: String },
      /**
       * Default icon shown before each label, in the dile-iconlib `"family.name"` format (e.g. `"material.flag"`).
       * The icon module must be imported.
       */
      icon: { type: String },
      /** Property of each item with its own icon. It overrides `icon` for that item. */
      iconProperty: { type: String },
      /** Function `(item) => TemplateResult` that replaces the default icon / label / link of each item. */
      itemTemplate: { type: Object },

      /** Maximum number of items rendered. Also the batch size of the "show more" link. */
      maxItems: { type: Number },
      /**
       * Label of the "show more" link, shown with `maxItems` while there are fetched items not shown.
       * Each click reveals `maxItems` more items, without a new request.
       */
      moreLinkLabel: { type: String },
      /** Label of the footer link. */
      footerLinkLabel: { type: String },
      /** URL of the footer link. The link is only rendered when it is set. */
      footerLinkUrl: { type: String },

      /** Shows the edit button of each item. */
      showEditAction: { type: Boolean },
      /** Shows the delete button of each item. */
      showDeleteAction: { type: Boolean },
      /** Shows the restore button of the deleted items (see `deletedProperty`). */
      showRestoreAction: { type: Boolean },
      /** Property of each item whose truthy value marks it as deleted, so it shows the restore button instead of edit and delete. */
      deletedProperty: { type: String },

      /** Shows a checkbox in each item to select it. */
      checkboxSelection: { type: Boolean },
      /**
       * Ids (per `idProperty`) of the selected items. The checkboxes of the items with these ids are checked.
       * It can be set to preselect items, and it keeps the ids of items that are not in the current data.
       */
      selectedIds: { type: Array },

      /** Message shown when the resource has no items. */
      emptyMessage: { type: String },
      /** Message shown when the request fails. */
      ajaxErrorMessage: { type: String },
      /** Prevents the load when the component connects. Nothing is rendered until `start()` or `refresh()` is called. */
      disableLoadOnStart: { type: Boolean },

      loading: { type: Boolean, state: true },
      ajaxError: { type: Boolean, state: true },
      data: { type: Array, state: true },
      _visibleCount: { state: true },
    };
  }

  constructor() {
    super();
    this.resultDataProperty = 'data';
    this.idProperty = 'id';
    this.labelProperty = 'name';
    this.showEditAction = false;
    this.showDeleteAction = false;
    this.showRestoreAction = false;
    this.checkboxSelection = false;
    this.selectedIds = [];
    this.emptyMessage = 'No data available';
    this.ajaxErrorMessage = 'Error loading data';
    this.disableLoadOnStart = false;
    this.loading = false;
    this.ajaxError = false;
    this.data = [];
    this._started = false;
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.disableLoadOnStart) {
      this.start();
    }
  }

  /**
   * Triggers the first load. Only needed when `disableLoadOnStart` is set;
   * calling it again after the first load is a no-op (use refresh() instead).
   */
  start() {
    if (this._started) return;
    this._started = true;
    this.loadData();
  }

  /** Requests the data again and renders the list. Before the first load, it acts as `start()`. */
  refresh() {
    if (!this._started) {
      this.start();
    } else {
      this.loadData();
    }
  }

  /** @private Requests the data to the endpoint. */
  loadData() {
    this.loading = true;
    this.ajaxError = false;
    let params = { ...(this.additionalQueryString || {}) };
    this.axiosInstance.get(this.endpoint, { params })
      .then((response) => {
        if (response.status === 200) {
          this.data = this.getResultData(response.data);
          this._visibleCount = this.maxItems;
          this.updateComplete.then(() => this.loading = false);
        } else {
          this.registerError();
        }
      })
      .catch(() => this.registerError());
  }

  /** @private Extracts the items from the response. */
  getResultData(json) {
    if (this.getResultList) {
      return this.getResultList(json) ?? [];
    }
    if (this.resultDataProperty) {
      return json[this.resultDataProperty] ?? [];
    }
    return Array.isArray(json) ? json : [];
  }

  /** @private Shows the error message. */
  registerError() {
    this.ajaxError = true;
    this.loading = false;
  }

  /**
   * Returns the ids (per `idProperty`) of every fetched item, regardless of `maxItems`.
   */
  getAllIds() {
    return this.data.map(item => item[this.idProperty]);
  }

  /** Unchecks every item and empties `selectedIds`. It does not dispatch `crud-list-lite-selection-changed`. */
  clearSelection() {
    this.selectedIds = [];
  }

  /**
   * @private Updates `selectedIds` when an item is checked or unchecked, and dispatches
   * `crud-list-lite-selection-changed`. The event of the item does not go out of the list,
   * so it does not change the selection of a `dile-crud` that contains it.
   */
  onItemCheckboxChanged(e) {
    e.stopPropagation();
    const { checked, itemId } = e.detail;
    const item = this.data.find(element => String(element[this.idProperty]) === String(itemId));
    const id = item ? item[this.idProperty] : itemId;
    const otherIds = (this.selectedIds || []).filter(selectedId => String(selectedId) !== String(id));
    this.selectedIds = checked ? [...otherIds, id] : otherIds;
    this.dispatchEvent(new CustomEvent('crud-list-lite-selection-changed', {
      bubbles: true,
      composed: true,
      detail: {
        selectedIds: this.selectedIds,
        itemId: id,
        item,
        checked,
      },
    }));
  }

  /**
   * Reveals one extra batch (of `maxItems` size) of already-fetched items.
   */
  showMore() {
    this._visibleCount = Math.min(this.data.length, (this._visibleCount ?? this.maxItems) + this.maxItems);
  }

  render() {
    if (!this._started) {
      return html``;
    }
    return this.loading
      ? html`<div class="spinner-container"><dile-spinner-horizontal active></dile-spinner-horizontal></div>`
      : this.ajaxError
        ? html`<p class="error">${this.ajaxErrorMessage}</p>`
        : this.data.length === 0
          ? html`<p class="empty">${this.emptyMessage}</p>`
          : this.listTemplate;
  }

  /** @private Template of the list, the "show more" link and the footer link. */
  get listTemplate() {
    const items = this.maxItems ? this.data.slice(0, this._visibleCount ?? this.maxItems) : this.data;
    const showMoreLinkVisible = this.moreLinkLabel && this.maxItems && items.length < this.data.length;
    return html`
      <div class="elements-container">
        ${items.map(item => html`
          <dile-crud-list-item
            .item=${item}
            itemId="${item[this.idProperty]}"
            ?hideCheckboxSelection=${!this.checkboxSelection}
            .actionIds=${this.selectedIds || []}
            @item-checkbox-changed=${this.onItemCheckboxChanged}
            ?disableEdit=${!this.showEditAction}
            ?disableDelete=${!this.showDeleteAction}
            ?disableRestore=${!this.showRestoreAction}
            ?isDeleted=${this.deletedProperty && item[this.deletedProperty]}
          >
            ${this.itemTemplate ? this.itemTemplate(item) : this.defaultItemTemplate(item)}
          </dile-crud-list-item>
        `)}
      </div>
      ${showMoreLinkVisible ? html`<button type="button" class="show-more-link" @click=${this.showMore}>${this.moreLinkLabel}</button>` : ''}
      ${this.footerLinkUrl ? html`<a class="footer-link" href="${this.footerLinkUrl}">${this.footerLinkLabel}</a>` : ''}
    `;
  }

  /** @private Default template of an item: icon and label or link. */
  defaultItemTemplate(item) {
    const icon = (this.iconProperty && item[this.iconProperty]) || this.icon;
    const label = item[this.labelProperty];
    return html`
      ${icon ? html`<dile-iconlib class="item-icon" icon="${icon}" aria-hidden="true"></dile-iconlib>` : ''}
      ${this.linkProperty
        ? html`<a href="${item[this.linkProperty]}">${label}</a>`
        : html`<span>${label}</span>`
      }
    `;
  }
}
