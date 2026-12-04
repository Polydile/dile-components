 import { html } from "lit";

/**
 * Mixin to select one item from a list of slotted items (usually elements that use
 * `DileSelectableItem`). Items report their selection with the `dile-item-selected`
 * event (`detail`: the item itself) and the mixin sets `selected` on every item.
 * Several selectors with the same `selectorId` stay in sync (e.g. `dile-tabs` and `dile-pages`).
 *
 * @fires dile-selected-changed - When the selection changes, also once 500ms after the first render when `selected` has a value. Bubbles and is composed. `detail`: `{ selected, selectorId, initializationEvent }`: the new `selected` value, the `selectorId` of the component and `true` when it is the initial event.
 * @slot - The selectable items.
 */
export const DileSelectable = (SuperClass) =>
  class extends SuperClass {

    static get properties() {
      return {
        /**
         * The selected item: its index (from 0) or, when `attrForSelected` is set, the
         * value of that attribute in the item.
         */
        selected: { type: String },
        /** Attribute of the items whose value is matched with `selected`. When empty, items are selected by index. Attribute `attrforselected`. */
        attrForSelected: { type: String },
        /**
         * Identifier that links this component with others with the same `selectorId`
         * (e.g. `dile-pages`): they follow its `dile-selected-changed` events. Attribute `selectorid`.
         */
        selectorId: { type: String },
        /** Syncs the selection with the URL hash: selecting an item sets the hash and a hash change selects the matching item. Attribute `hashselection`. */
        hashSelection: { type: Boolean },
      }
    }

    constructor() {
      super();
      this._items = [];
      this.hashSelection = false;
      /**
       * Bound `dile-item-selected` listener.
       * @private
       */
      this.itemSelectedChangedHandler = this._itemSelectedChanged.bind(this);
      /**
       * Bound `hashchange` listener.
       * @private
       */
      this.onHashChangeHandler = this._onHashChange.bind(this);
      /**
       * Bound `dile-selected-changed` listener added to `window`.
       * @private
       */
      this.someItemChangedHandler = this.someItemChanged.bind(this);
    }

    _onHashChange() {
      if(this.hashSelection) {
        let items = this.getItems();
        let hashValue = this.getCleanHash();
        let elementIndex;
        let elem = items.find( (item, index) => {
          let value = this.getItemValueComputed(item, index);
          elementIndex = index;
          return value == hashValue;
        });
        if(elem) {
          let valueItem = this.getItemValueComputed(elem, elementIndex);
          if(this.selected != valueItem) {
            this.selected = valueItem;
            this.setSelectedItem();
            this.dispatchSelectedChanged();
          }
        }
      }
    }

    /**
     * Returns the URL hash without the leading `#`.
     * @returns {string}
     * @protected
     */
    getCleanHash() {
      let hashValue = window.location.hash;
      if(hashValue.length > 1) {
        hashValue = hashValue.substring(1);
      }
      return hashValue;
    }

    /**
     * Returns the value that identifies an item: its `attrForSelected` attribute or its index.
     * @param {Element} item - The item.
     * @param {number} index - Position of the item.
     * @returns {string|number}
     * @protected
     */
    getItemValueComputed(item, index) {
      return this.attrForSelected ? item.getAttribute(this.attrForSelected) : index
    }

    connectedCallback() {
      super.connectedCallback();
      this.addEventListener('dile-item-selected', this.itemSelectedChangedHandler);
      window.addEventListener("hashchange", this.onHashChangeHandler);
      window.addEventListener("dile-selected-changed", this.someItemChangedHandler);
    }

    disconnectedCallback() {
      super.disconnectedCallback();
      this.removeEventListener('dile-item-selected', this.itemSelectedChangedHandler);
      window.removeEventListener("hashchange", this.onHashChangeHandler);
      window.removeEventListener("dile-selected-changed", this.someItemChangedHandler);
    }

    firstUpdated() {
      super.firstUpdated();
      this._items = this.getItems()
      let index = 0;
      this._items.forEach(el => {
        el._assignedIndex = index;
        index++;
      });
      this._onHashChange();
      this.setSelectedItem();
      if(this.selected !== undefined) {
        setTimeout( () => this.dispatchSelectedChanged(true), 500);
      }
    }

    render() {
      return html`
        <slot></slot>
      `;
    }

    /**
     * Sets the `selected` property of every item according to `selected`, and the
     * URL hash when `hashSelection` is on. Runs after every update.
     */
    setSelectedItem() {
      this._items = this.getItems();
      if(this.attrForSelected) {
        // Selected by attribute
        this._items.forEach(el => {
          if(el.getAttribute(this.attrForSelected) == this.selected) {
            el.selected = true;
          } else {
            el.selected = false;
          }
        });
      } else {
        // Selected by index
        let selectedIndex = parseInt(this.selected);
        if(! isNaN(selectedIndex) && this._items[selectedIndex]) {
          this._items.forEach((el, index) => {
            if(index == selectedIndex) {
              el.selected = true;
            } else {
              el.selected = false;
            }
          });
        }
      }
      if(this.hashSelection && this.selected != undefined) {
        window.location.hash = this.selected;
      }
    }

    _itemSelectedChanged(e) {
      if(! this.attrForSelected) {
        // selected by index
        this.selected = e.detail._assignedIndex;
      } else {
        // selected by attribute
        this.selected = e.detail.getAttribute(this.attrForSelected);
      }
      this.dispatchSelectedChanged();
    }
  
    /**
     * Dispatches `dile-selected-changed` with the current selection.
     * @param {boolean} [initializationEvent=false] - `true` for the event sent after the first render.
     */
    dispatchSelectedChanged(initializationEvent = false) {
      this.dispatchEvent(new CustomEvent('dile-selected-changed', {
        bubbles: true,
        composed: true,
        detail: {
          selected: this.selected,
          selectorId: this.selectorId,
          initializationEvent,
        }
      }));
    }
    
    updated(changedProperties) {
      this.setSelectedItem();
    }

    /**
     * Returns the selectable items: the elements assigned to the slot of the component.
     * @returns {Element[]}
     */
    getItems() {
      return this.shadowRoot.querySelector('slot').assignedElements({flatten: true});
    }

    /**
     * Follows the `dile-selected-changed` events of other components with the same `selectorId`.
     * @param {CustomEvent} e - The `dile-selected-changed` event.
     * @private
     */
    someItemChanged(e) {
      if(this.selectorId && e.detail.selectorId === this.selectorId) {
        if(this.selected != e.detail.selected) {
          this.selected = e.detail.selected;
        }
      }
    }

    /**
     * Changes the selection and dispatches `dile-selected-changed`.
     * @param {string|number} elem - The new `selected` value (index or `attrForSelected` value).
     */
    changeSelectedTo(elem) {
      this.selected = elem;
      this.dispatchSelectedChanged();
    }
  }