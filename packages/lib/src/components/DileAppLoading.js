import { LitElement, html, css } from 'lit';
import { DileState } from '../lib/DileState.js';
import '@dile/ui/components/spinner/spinner-modal.js';

/**
 * Factory of a modal loading spinner connected to the Redux store: it is shown while
 * `state.feedback.loading` is true (`startLoading()` / `stopLoading()` of the `DileFeedback` mixin).
 * Call it with your store and register the tag yourself:
 * `customElements.define('dile-app-loading', DileAppLoading(store))`.
 *
 * @param {object} store - The Redux store of the application, with the `feedback` slice of `@dile/lib`.
 */
export const DileAppLoading = (store) => class extends DileState(store)(LitElement) {
  static get styles() {
    return css`
      :host {
        display: block;
      }
    `;
  }

  static get properties() {
    return {
      /** Whether the spinner is shown. Set from the store. */
      loading: { type: Boolean }
    };
  }

  constructor() {
    super();
    this.loading = false;
  }

  render() {
    return html`
      <dile-spinner-modal ?active=${this.loading}></dile-spinner-modal>
    `;
  }

  /**
   * Receives the store state and takes the loading flag from it.
   * @param {object} state - The Redux state.
   */
  stateChanged(state) {
    this.loading = state.feedback.loading;
  }
}
