let emmitChangeWarned = false;

/**
 * Mixin for form components that notify their changes. It adds `emitChange()`,
 * which dispatches the `element-changed` event that `DileForm` and the CRUD
 * components listen to.
 *
 * @fires element-changed - When the value of the field changes. Bubbles and is composed. `detail`: `{ name, value }`, the `name` and the new `value` of the field.
 */
export const DileEmitChange = (superclass) => class extends superclass {

  /** Dispatches the `element-changed` event with the current `name` and `value`. */
  emitChange() {
    this.dispatchEvent(new CustomEvent('element-changed', {
      bubbles: true,
      composed: true,
      detail: {
        name: this.name,
        value: this.value
      }
    }));
  }

  /**
   * Deprecated: use `emitChange()`. Kept during 4.x and removed in the next major version.
   * @deprecated
   */
  emmitChange() {
    if (!emmitChangeWarned) {
      emmitChangeWarned = true;
      console.warn('emmitChange() is deprecated and will be removed in the next major version of @dile/ui. Use emitChange() instead.');
    }
    this.emitChange();
  }
}
