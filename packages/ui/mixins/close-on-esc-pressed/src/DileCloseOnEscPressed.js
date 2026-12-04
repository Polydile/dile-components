/**
 * Mixin that closes the component when the user presses the Esc key while it is
 * `opened`. It listens to `keydown` on `window` while the element is connected.
 *
 * The component must have an `opened` property and implement a `close()` method.
 */
export const DileCloseOnEscPressed = (SuperClass) =>
  class extends SuperClass {
    constructor() {
      super();
      /**
       * Bound `keydown` listener added to `window`.
       * @private
       */
      this.closeOnEscHandler = this.escClose.bind(this);
    }

    connectedCallback() {
      super.connectedCallback();
      window.addEventListener("keydown", this.closeOnEscHandler);
    }
    disconnectedCallback() {
      super.disconnectedCallback();
      window.removeEventListener("keydown", this.closeOnEscHandler);
    }

    /**
     * Calls `close()` when the pressed key is Escape and the component is `opened`.
     * @param {KeyboardEvent} e - The `keydown` event.
     */
    escClose(e) {
      if (e.key === "Escape" && this.opened) {
        this.close();
      }
    }

    /**
     * Closes the component. The mixin's version only logs a warning: the component
     * must override it with its own closing behavior.
     */
    close() {
      console.log('You need to implement a close method. Read docs to find more information.');
    }
  };
