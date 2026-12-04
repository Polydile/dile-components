/**
 * Mixin for form components that notify their changes. It adds `emmitChange()`,
 * which dispatches the `element-changed` event that `DileForm` and the CRUD
 * components listen to.
 *
 * @fires element-changed - When the value of the field changes. Bubbles and is composed. `detail`: `{ name, value }`, the `name` and the new `value` of the field.
 */

 export const DileEmmitChange = (superclass) => class extends superclass {

    /** Dispatches the `element-changed` event with the current `name` and `value`. */
    emmitChange() {
        this.dispatchEvent(new CustomEvent('element-changed', {
          bubbles: true,
          composed: true,
          detail: {
            name: this.name,
            value: this.value
          }
        }));
      }
      
  }