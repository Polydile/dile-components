import { LitElement, css } from 'lit';
import { html, unsafeStatic } from 'lit/static-html.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import '@dile/iconlib/material-icons/add.js';
import '@dile/iconlib/material-icons/clear.js';
import '../../ajax/ajax.js';
import '../../ajax-select-crud/ajax-select-crud.js';
import '@dile/ui/components/icon/icon.js';
import '@dile/ui/components/spinner/spinner.js';
import '@dile/ui/components/input/input-message.js';
import { labelStyles } from '@dile/ui/components/input/src/label-styles.js';

/**
 * Manages a many-to-many relation of a record through an API: a searchable select
 * (`dile-ajax-select-crud`) to add related items, and the list of related items with a remove button
 * for each one. Adding sends a `POST` to `endpointAdd` and removing a `DELETE` to `${endpointRemove}/${id}`;
 * after both, the list is reloaded from `endpointList`.
 *
 * @fires many-relation-add-success - When a relation is added. Bubbles and is composed. `detail`: the `detail` of the `ajax-success` event of `dile-ajax` (the data of the API response).
 * @fires many-relation-add-error - When the request to add a relation fails. Bubbles and is composed. `detail`: the `detail` of the `ajax-error` event of `dile-ajax`: `{ message, data, errors, status }`.
 * @fires many-relation-add-no-selection - When the user tries to add a relation without a selected item. Bubbles and is composed. `detail`: `null`.
 * @fires many-relation-remove-success - When a relation is removed. Bubbles and is composed. `detail`: `null`.
 * @fires many-relation-remove-error - When the request to remove a relation fails. Bubbles and is composed. `detail`: `null`.
 * @fires many-relation-list-error - When the request of the related items fails. Bubbles and is composed. `detail`: `null`.
 * @fires element-changed - From the internal select, when the user picks an item. Bubbles and is composed. `detail`: `{ name, value }`: the `name` of the select and the selected id.
 * @cssprop [--many-relation-item-gap=0.5rem] - Gap between the elements of each related item.
 * @cssprop [--many-relation-item-content-padding-left=0.4rem] - Left padding of the label of each related item.
 * @cssprop [--many-relation-item-font-size=0.9rem] - Font size of the label of each related item.
 * @cssprop [--many-relation-item-font-weight=normal] - Font weight of the label of each related item.
 * @cssprop [--many-relation-item-color=inherit] - Text color of the label of each related item.
 * @cssprop [--many-relation-list-icon-color=#666] - Color of the optional icon before each related item.
 * @cssprop [--many-relation-list-icon-size=24px] - Size of the optional icon before each related item.
 * @cssprop [--many-relation-add-size=38px] - Size of the add icon. Also the width of the add and remove buttons.
 * @cssprop [--many-relation-add-color=#2962ff] - Color of the add icon.
 * @cssprop [--many-relation-add-disabled-color=#ccc] - Color of the add icon when no item is selected.
 * @cssprop [--many-relation-remove-color=#c00] - Color of the remove icon.
 * @cssprop [--many-relation-remove-size=24px] - Size of the remove icon.
 * @cssprop [--many-relation-empty-color=#888] - Text color of the empty list message.
 * @cssprop [--many-relation-empty-font-style=italic] - Font style of the empty list message.
 * @cssprop [--many-relation-empty-font-size=0.9rem] - Font size of the empty list message.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Bottom margin of the label.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop --dile-on-background-color - Theme color used for the label.
 */
export class DileManyRelation extends DileI18nMixin(LitElement) {
  static selectTag = 'dile-ajax-select-crud';

  static styles = [
    labelStyles,
    css`
      :host {
        display: block;
      }
      #theselect {
          margin-bottom: 0;
      }
      .relation-item {
        display: flex;
        align-items: center;
        gap: var(--many-relation-item-gap, 0.5rem);
        padding: 0.25rem 0;
      }
      .relation-item-content {
        flex: 1;
        padding-left: var(--many-relation-item-content-padding-left, 0.4rem);
        font-size: var(--many-relation-item-font-size, 0.9rem);
        font-weight: var(--many-relation-item-font-weight, normal);
        color: var(--many-relation-item-color, inherit);
      }
      .relation-item > dile-icon {
        --dile-icon-color: var(--many-relation-list-icon-color, #666);
        --dile-icon-size: var(--many-relation-list-icon-size, 24px);
      }
      button.remove-btn,
      button.add-btn {
        background: none;
        border: none;
        padding: 0;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        width: var(--many-relation-add-size, 38px);
        flex-shrink: 0;
      }
      button.remove-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      button.remove-btn dile-icon {
        --dile-icon-color: var(--many-relation-remove-color, #c00);
        --dile-icon-size: var(--many-relation-remove-size, 24px);
      }
      .add-row {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 0.5rem;
      }
      .add-row #theselect {
        flex: 1;
      }
      button.add-btn dile-icon {
        --dile-icon-color: var(--many-relation-add-color, #2962ff);
        --dile-icon-size: var(--many-relation-add-size, 38px);
        margin-bottom: 8px;
      }
      button.add-btn:disabled dile-icon {
        --dile-icon-color: var(--many-relation-add-disabled-color, #ccc);
      }
      button.add-btn:disabled {
        cursor: default;
      }
      .empty-msg {
        color: var(--many-relation-empty-color, #888);
        font-style: var(--many-relation-empty-font-style, italic);
        font-size: var(--many-relation-empty-font-size, 0.9rem);
      }
    `
  ];

  static get properties() {
    return {
      /** Label shown above the select. Nothing is rendered when empty. */
      label: { type: String },

      // Endpoints
      /** Endpoint where the select searches the available items. */
      endpointGet: { type: String },
      /** Endpoint that returns the related items. Used on the first load with `loadFromEndpoint` and after each add or remove. */
      endpointList: { type: String },
      /** Endpoint of the `POST` request that adds a relation. */
      endpointAdd: { type: String },
      /** Base endpoint of the `DELETE` request that removes a relation. The id of the item is appended: `${endpointRemove}/${id}`. */
      endpointRemove: { type: String },

      // Initial data behaviour
      /** Related items set from outside. Used when `loadFromEndpoint` is not set. */
      relatedItems: { type: Array },
      /** Loads the related items from `endpointList` on the first render, ignoring `relatedItems`. */
      loadFromEndpoint: { type: Boolean },

      // Select (dile-ajax-select-crud) passthrough
      /** Property of each item shown as its label, in the select and in the default `itemTemplate`. */
      displayProperty: { type: String },
      /** Property of each item used as its id. */
      idProperty: { type: String },
      /** Query string parameter with the search text, sent to `endpointGet`. */
      queryStringVariable: { type: String },
      /** Placeholder of the search input of the select. */
      placeholder: { type: String },
      /** Text of the select when no item is selected. When empty, a translated text is used. */
      selectDefaultPlaceholder: { type: String },
      /** Property of the `endpointGet` response that holds the array of items. */
      resultDataProperty: { type: String },
      /** Maximum number of results per search. Only works together with `pageParamName`. */
      maxResults: { type: Number },
      /** Query string parameter with the page size (`maxResults`), sent to `endpointGet`. Only works together with `maxResults`. */
      pageParamName: { type: String },
      /** Function `(response) => array` that extracts the items of the select from the `endpointGet` response. */
      getSelectResultList: { type: Object },
      /**
       * Property of each result item with a dile-iconlib `"family.name"` icon, shown next to that option.
       * Only works in `dile-many-relation-overlay`: the native select of `dile-ajax-select-crud` can't show icons.
       */
      iconProperty: { type: String },
      /**
       * Default dile-iconlib `"family.name"` icon of the options without their own `iconProperty`.
       * Only works in `dile-many-relation-overlay`.
       */
      icon: { type: String },

      // Related list customisation
      /** Function `(item) => TemplateResult` that renders each related item. By default, `item[displayProperty]`. */
      itemTemplate: { type: Object },
      /** Function `(response) => array` that extracts the related items from the `endpointList` response. By default, `response.data`. */
      getListItems: { type: Object },
      /**
       * Icon shown before each related item: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template, like the icons of `@dile/icons`. No icon when empty.
       * @type {string|import('lit').TemplateResult}
       */
      listIcon: { type: String },
      /** Tooltip of the add button. When empty, a translated text is used. */
      addRelationLabel: { type: String },
      /** Message shown when there are no related items. When empty, a translated text is used. */
      emptyListMessage: { type: String },
      /** Key of the id in the body of the `POST` request that adds a relation (e.g. `tag_id`). Defaults to `idProperty` when empty. */
      bodyIdProperty: { type: String },
      /** Feedback message shown below the component. */
      message: { type: String },
      /** Shows `message` as an error. */
      errored: { type: Boolean },
      /** Clears `message` and `errored` after a relation is added. */
      hideErrorOnInput: { type: Boolean },
      /** Adds the relation as soon as an item is picked in the select, without the add button (which is not rendered). */
      addOnSelect: { type: Boolean },

      // Internal state
      _items: { type: Array, state: true },
      _selectedId: { type: String, state: true },
      _removingItemId: { type: String, state: true },
      _loadingList: { type: Boolean, state: true },
    };
  }

  constructor() {
    super();
    this.relatedItems = [];
    this._items = [];
    this.loadFromEndpoint = false;
    this.displayProperty = 'name';
    this.idProperty = 'id';
    this.getListItems = (response) => response.data;
    this.itemTemplate = (item) => html`${item[this.displayProperty]}`;
    this.bodyIdProperty = null;
    this._loadingList = false;
    this.addOnSelect = false;
  }

  updated(changedProperties) {
    if (changedProperties.has('relatedItems') && !this.loadFromEndpoint) {
      this._items = [...this.relatedItems];
    }
  }

  firstUpdated() {
    this._ajaxlist = this.shadowRoot.getElementById('ajaxlist');
    this._ajaxadd = this.shadowRoot.getElementById('ajaxadd');
    this._ajaxrem = this.shadowRoot.getElementById('ajaxrem');

    if (this.loadFromEndpoint) {
      this.refreshList();
    }
  }

  render() {
    const selectTag = unsafeStatic(this.constructor.selectTag);
    return html`
      <dile-ajax
        id="ajaxlist"
        method="get"
        url="${this.endpointList}"
        @ajax-success="${this._onListSuccess}"
        @ajax-error="${this._onListError}"
      ></dile-ajax>
      <dile-ajax
        id="ajaxadd"
        method="post"
        url="${this.endpointAdd}"
        @ajax-success="${this._onAddSuccess}"
        @ajax-error="${this._onAddError}"
      ></dile-ajax>
      <dile-ajax
        id="ajaxrem"
        method="delete"
        @ajax-success="${this._onRemoveSuccess}"
        @ajax-error="${this._onRemoveError}"
      ></dile-ajax>

      ${this.label
          ? html`<label for="textField">${this.label}</label>`
          : ""
      }
      <div class="add-row">
        <${selectTag}
          id="theselect"
          endpoint="${this.endpointGet}"
          displayProperty="${this.displayProperty}"
          idProperty="${this.idProperty}"
          queryStringVariable="${this.queryStringVariable}"
          placeholder="${this.placeholder}"
          selectDefaultPlaceholder="${this.selectDefaultPlaceholderComputed(this.selectDefaultPlaceholder, this.translations)}"
          resultDataProperty="${this.resultDataProperty}"
          maxResults="${this.maxResults}"
          pageParamName="${this.pageParamName}"
          .getSelectResultList="${this.getSelectResultList}"
          iconProperty="${this.iconProperty}"
          icon="${this.icon}"
          language="${this.language}"
          @element-changed="${this._onSelectChanged}"
        ></${selectTag}>
        ${!this.addOnSelect ? html`
          <button
            class="add-btn"
            ?disabled="${!this._selectedId}"
            title="${this.addRelationLabelComputed(this.addRelationLabel, this.translations)}"
            @click="${this._addSelectedItem}"
          ><dile-icon icon="material.add"></dile-icon></button>
        ` : ''}
      </div>

      ${this._loadingList
        ? html`<dile-spinner active></dile-spinner>`
        : this._items.length === 0
          ? html`<p class="empty-msg">${this.emptyListMessageComputed(this.emptyListMessage, this.translations)}</p>`
          : this._items.map(item => html`
              <div class="relation-item">
                ${this.listIcon ? html`<dile-icon .icon="${this.listIcon}"></dile-icon>` : ''}
                <span class="relation-item-content">${this.itemTemplate(item)}</span>
                <button
                  class="remove-btn"
                  ?disabled="${this._removingItemId === item[this.idProperty]}"
                  @click="${() => this._removeItem(item)}"
                  title="${this.translations?.delete_label ?? 'Delete'}"
                ><dile-icon icon="material.clear"></dile-icon></button>
              </div>
            `)
      }
      ${this.message
        ? html`<dile-input-message message="${this.message}" ?errored=${this.errored}></dile-input-message>`
        : ''
      }
    `;
  }

  _onSelectChanged(e) {
    this._selectedId = e.detail.value || null;
    if (this.addOnSelect && this._selectedId) {
      this._addSelectedItem();
    }
  }

  _addSelectedItem() {
    if (!this._selectedId) {
      this._dispatch('many-relation-add-no-selection');
      return;
    }
    const bodyKey = this.bodyIdProperty || this.idProperty;
    this._ajaxadd.data = { [bodyKey]: this._selectedId };
    this._ajaxadd.generateRequest();
  }

  _onAddSuccess(e) {
    this._selectedId = null;
    this.clearSelect();
    this.refreshList();
    if (this.hideErrorOnInput && this.errored) {
      this.message = '';
      this.errored = false;
    }
    this._dispatch('many-relation-add-success', e.detail);
  }

  _onAddError(e) {
    this._dispatch('many-relation-add-error', e.detail);
  }

  _removeItem(item) {
    const id = item[this.idProperty];
    this._removingItemId = id;
    this._ajaxrem.url = `${this.endpointRemove}/${id}`;
    this._ajaxrem.generateRequest();
  }

  _onRemoveSuccess() {
    this._removingItemId = undefined;
    this.refreshList();
    this._dispatch('many-relation-remove-success');
  }

  _onRemoveError() {
    this._removingItemId = undefined;
    this._dispatch('many-relation-remove-error');
  }

  /** Reloads the related items from `endpointList`. */
  refreshList() {
    this._loadingList = true;
    this.updateComplete.then(() => this._ajaxlist.generateRequest());
  }

  _onListSuccess(e) {
    this._items = this.getListItems(e.detail);
    this._loadingList = false;
  }

  _onListError() {
    this._loadingList = false;
    this._dispatch('many-relation-list-error');
  }

  /** Clears the selected item of the select. */
  clearSelect() {
    const select = this.shadowRoot.getElementById('theselect');
    if (select) {
      select.clear();
    }
  }

  _dispatch(eventName, detail = null) {
    this.dispatchEvent(new CustomEvent(eventName, { 
      bubbles: true, 
      composed: true,
      detail
     }));
  }

  /** @private Returns the tooltip of the add button. */
  addRelationLabelComputed(label, translations) {
    return label ? label : translations?.add_relation_label ?? 'Add';
  }

  /** @private Returns the text of the select without selection. */
  selectDefaultPlaceholderComputed(value, translations) {
    return value ? value : translations?.select_relation_placeholder ?? 'Select...';
  }

  /** @private Returns the empty list message. */
  emptyListMessageComputed(message, translations) {
    return message ? message : translations?.empty_list ?? 'There are no items yet';
  }
}
