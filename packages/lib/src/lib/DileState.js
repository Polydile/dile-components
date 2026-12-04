/**
 * Mixin factory that subscribes a component to a Redux store: `DileState(store)(LitElement)`.
 * While connected, it calls `stateChanged(state)` with the initial state and on every store change
 * (override it to take what the component needs), and `getState()` returns the current state.
 * It unsubscribes when disconnected.
 *
 * @param {object} store - The Redux store of the application.
 * @returns {function} The mixin, to apply to a class.
 */
export const DileState = (store) => (superclass) => class extends superclass {

  connectedCallback() {
    super.connectedCallback();
    this._unsuscribe = store.subscribe(() => {
      const state = this.getState();
      this.stateChanged(state);
    });
    this.stateChanged(this.getState());
  }

  disconnectedCallback() {
    this._unsuscribe();
    super.disconnectedCallback();
  }

  /**
   * Called with the store state when connected and on every store change. Override it.
   * @param {object} state - The Redux state.
   */
  stateChanged(state) {
    // Override this method to get the state needed by the component
  }

  /**
   * Returns the current store state.
   * @returns {object}
   */
  getState() {
    return store.getState();
  }
}