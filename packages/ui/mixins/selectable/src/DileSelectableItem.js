/**
 * Mixin for the items of a component that uses `DileSelectable`. The selector sets
 * the `selected` property; the item calls `select()` to ask for its selection.
 *
 * @fires dile-item-selected - When `select()` is called. Bubbles and is composed, so the parent selector hears it. `detail`: the item element itself.
 */
export const DileSelectableItem = (SuperClass) =>
  class extends SuperClass {
    static get properties() {
      return {
        /** Whether the item is the selected one. Set by the parent selector; reflected to the `selected` attribute. */
        selected: { 
          type: Boolean,
          reflect: true,
        },
        /** Position of the item. Not used by the mixin itself; components may use it. */
        index: { type: Number },
      };
    }
    constructor() {
      super();
      this.selected = false;
    }
    /** Asks the parent selector to select this item, dispatching `dile-item-selected`. */
    select() {
      this.dispatchEvent(new CustomEvent('dile-item-selected', {
        bubbles: true,
        composed: true,
        detail: this
      }));
    }
  }