/**
 * Mixin for forms that notifies every change of their fields with one event. It
 * listens to the `element-changed` events of the fields (see `DileEmmitChange`) and
 * dispatches `dile-form-changed` with the whole form data. Requires `DileForm`
 * (it calls `getData()`).
 *
 * @fires dile-form-changed - When any field of the form dispatches `element-changed`. Bubbles and is composed. `detail`: `{ data }`: the form data returned by `getData()`.
 */
export const DileFormChangeDetect = (superclass) => class extends superclass {

  constructor() {
    super();
    /**
     * Bound `element-changed` listener.
     * @private
     */
    this.changeHandler = this.detectChange.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('element-changed', this.changeHandler);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('element-changed', this.changeHandler);
  }

  /**
   * Dispatches `dile-form-changed` with the current form data.
   * @param {CustomEvent} e - The `element-changed` event of a field.
   * @private
   */
  detectChange(e) {
    this.dispatchEvent(new CustomEvent('dile-form-changed', {
        bubbles: true,
        composed: true,
        detail: {
          data: this.getData()
        }
    }));
  }
}