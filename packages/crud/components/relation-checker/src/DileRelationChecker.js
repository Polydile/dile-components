import { LitElement, html, css } from 'lit';
import {ifDefined} from 'lit/directives/if-defined.js';
import '@dile/ui/components/input/input-search.js';
import '../relation-checker-item.js';
import '../../ajax/ajax.js';

/**
 * List of checkboxes to manage a many-to-many relation: loads the items from `endpointGet` (each one
 * `{ label, id, checked }`), filters them with a search box and saves every check / uncheck with a
 * `POST` of `{ id, checked }` to `endpointCheck`, reloading the list afterwards. The changes are saved
 * one by one, in order. When saving fails, the checkbox goes back to its previous state.
 *
 * @fires relation-data-recived - When the items are loaded from `endpointGet`. `detail`: `{ items }`: the items returned by `getRelationItems`. Bubbles and is composed.
 * @fires relation-error-get - When loading the items fails. No `detail`. Bubbles and is composed.
 * @fires relation-success-save - When the checked status of an item is saved. No `detail`. Bubbles and is composed.
 * @fires relation-error-save - When saving the checked status of an item fails and its checkbox is reverted. `detail`: the `detail` of the `ajax-error` event of `dile-ajax`: `{ message, data, errors, status }`. Bubbles and is composed.
 * @cssprop [--dile-relation-checker-title-font-size=1.25rem] - Font size of the title (`label`).
 * @cssprop --relation-checker-title-font-size - Old name of `--dile-relation-checker-title-font-size`, still read as its fallback.
 * @cssprop [--dile-relation-checker-title-font-weight=bold] - Font weight of the title (`label`).
 * @cssprop --relation-checker-title-font-weight - Old name of `--dile-relation-checker-title-font-weight`, still read as its fallback.
 * @cssprop --dile-relation-checker-title-color - Color of the title (`label`). Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop --relation-checker-title-color - Old name of `--dile-relation-checker-title-color`, still read as its fallback.
 * @cssprop [--dile-relation-checker-checkbox-size=24px] - Size of the checkboxes.
 * @cssprop --relation-checker-checkbox-size - Old name of `--dile-relation-checker-checkbox-size`, still read as its fallback.
 * @cssprop [--dile-relation-checker-tooltip-icon-size=18px] - Size of the tooltip icon of each item.
 * @cssprop --relation-checker-tooltip-icon-size - Old name of `--dile-relation-checker-tooltip-icon-size`, still read as its fallback.
 */
export class DileRelationChecker extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
      dile-input-search {
        margin-bottom: 1rem;
      }
      h2 {
        font-size: var(--dile-relation-checker-title-font-size, var(--relation-checker-title-font-size, 1.25rem));
        font-weight: var(--dile-relation-checker-title-font-weight, var(--relation-checker-title-font-weight, bold));
        color: var(--dile-relation-checker-title-color, var(--relation-checker-title-color, var(--dile-on-background-color, #303030)));
      }
    `
  ];

  static get properties() {
    return {
      /**
       * Endpoint that returns the list of items that can be checked, with their status:
       * every item, as `{ label, id, checked }`.
       */
      endpointGet: { type: String },
      
      /**
       * Endpoint to toggle the checked / unchecked status of an item.
       * It receives a `POST` with `{ id, checked }`.
       */
      endpointCheck: { type: String},

      /**
       * Items that can be related, `{ label, id, checked }`, as returned by `getRelationItems`.
       */
      items: { type: Array },

      /**
       * Title shown above the list.
       */
      label: { type: String },

      /**
       * Keyword that filters the items by `label` (set by the search box).
       */
      keyword: { type: String },

      /**
       * Function `(response) => items` that extracts the items from the `endpointGet` response. Default: `(response) => response.data`.
       */
      getRelationItems: { type: Object },

      /**
       * Function `(item) => string` that returns the tooltip text of an item, or `null` for no tooltip.
       */
      computeTooltip: { type: Object },
    };
  }

  constructor() {
    super();
    this.items = [];
    this.getRelationItems = (response) => response.data;
    this.computeTooltip = (item) => null;
    // Saves not finished yet, `{ id, checked, previous, url }`. The first one is the one being sent.
    this._pendingSaves = [];
    this._saving = false;
  }

  render() {
    return html`
      ${this.ajaxTemplate}
      ${this.label
        ? html`<h2>${this.label}</h2>`
        : ''
      }
      <dile-input-search
        @dile-input-search=${this.searchHandler}
        @dile-input-search-cleared=${this.clearKeywordHandler}
      ></dile-input-search>
      ${this.computedItems(this.items, this.keyword).map( item => html`
        <dile-relation-checker-item 
          .item=${item} 
          @relation-item-changed="${this.relationItemChanged}"
          tooltip=${ifDefined(this.computeTooltip(item))}
        ></dile-relation-checker-item>
      `)}
    `;
  }

  firstUpdated() {
    this.ajaxsave = this.shadowRoot.getElementById('ajaxsave');
    this.ajaxget = this.shadowRoot.getElementById('ajaxget');
    this.refresh();
  }

  /** @private Template of the internal `dile-ajax` elements. */
  get ajaxTemplate() {
    return html`
      <dile-ajax
          id="ajaxget"
          method="get"
          url="${this.endpointGet}"
          @ajax-success="${this.doSuccessGet}"
          @ajax-error="${this.doErrorGet}"
      ></dile-ajax>
      <dile-ajax
          id="ajaxsave"
          method="post"
          @ajax-success="${this.doSuccessSave}"
          @ajax-error="${this.doErrorSave}"
          @dile-ajax-request-end="${this.doEndSave}"
      ></dile-ajax>
    `
  }

  /** @private Saves the status of an item when its checkbox changes. */
  relationItemChanged(e) {
    this.save(e.detail.item.id, e.detail.checked);
  }

  /**
   * Changes the checked status of an item in the list and saves it in `endpointCheck`, after the saves
   * still in progress. If it fails, the item goes back to its previous status.
   * @param {string|number} name - Id of the item.
   * @param {boolean} checked - New status.
   */
  save(name, checked) {
    this._pendingSaves.push({
      id: name,
      checked,
      previous: this.items.find(item => item.id == name)?.checked,
      // The endpoint can change (another entity) before this save is sent.
      url: this.endpointCheck,
    });
    this.items = this._withChecked(this.items, name, checked);
    this._sendNextSave();
  }

  _sendNextSave() {
    if (this._saving || !this._pendingSaves.length) {
      return;
    }
    const { id, checked, url } = this._pendingSaves[0];
    this.ajaxsave.url = url;
    this.ajaxsave.data = { id, checked };
    this.ajaxsave.generateRequest();
    this._saving = true;
  }

  /** @private Sends the next pending save when the current request ends. */
  doEndSave() {
    this._saving = false;
    this._sendNextSave();
  }

  _withChecked(items, id, checked) {
    return items.map(item => item.id == id ? { ...item, checked } : item);
  }

  /** @private Handles the loaded items. */
  doSuccessGet(e) {
    // The server doesn't know yet the changes still being saved.
    this.items = this._pendingSaves
      .filter(save => save.url === this.endpointCheck)
      .reduce((items, save) => this._withChecked(items, save.id, save.checked), this.getRelationItems(e.detail));
    this.dispatchEvent(new CustomEvent('relation-data-recived', {
      bubbles: true,
      composed: true,
      detail: {
        items: this.items
      }
    }));
  }

  /** @private Handles the error loading the items. */
  doErrorGet() {
    this.customDispatch('relation-error-get');
  }

  /** @private Handles the success saving an item and reloads the list. */
  doSuccessSave() {
    this._pendingSaves.shift();
    this.customDispatch('relation-success-save');
    this.refresh();
  }

  /** Loads the items again from `endpointGet`. */
  refresh() {
    this.updateComplete.then(() => this.ajaxget.generateRequest());
  }

  /** @private Handles the error saving an item: reverts it and dispatches `relation-error-save`. */
  doErrorSave(e) {
    const failed = this._pendingSaves.shift();
    const next = this._pendingSaves.find(save => save.id == failed.id && save.url === failed.url);
    if (next) {
      // The user changed it again meanwhile: that change decides, and reverts to the last saved status.
      next.previous = failed.previous;
    } else if (failed.url === this.endpointCheck) {
      this.items = this._withChecked(this.items, failed.id, failed.previous);
    }
    this.customDispatch('relation-error-save', e.detail);
  }

  /** @private Dispatches a bubbling, composed event. */
  customDispatch(eventName, detail) {
    this.dispatchEvent(new CustomEvent(eventName, {
      bubbles: true,
      composed: true,
      detail,
    }));
  }

  /**
   * Checks an item in the list and saves it.
   * @param {Object} ele - The item; only its `id` is used.
   */
  doCheckItem(ele) {
    this.save(ele.id, true);
  }

  /** @private Sets `keyword` from the search box. */
  searchHandler(e) {
    this.keyword = e.detail.keyword;
  }

  /** @private Clears `keyword` when the search box is cleared. */
  clearKeywordHandler() {
    this.keyword = undefined;
  }

  /**
   * Filters the items whose `label` contains the keyword (case insensitive).
   * @param {Array} items - The items.
   * @param {string} keyword - The keyword.
   * @returns {Array}
   */
  computedItems(items, keyword) {
    if(!keyword) {
      return items;
    }
    return items.filter( item => item.label.toLowerCase().indexOf(keyword.toLowerCase()) != -1);
  }
}