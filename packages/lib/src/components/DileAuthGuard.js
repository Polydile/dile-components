import { LitElement, html, css } from 'lit';
import { DileAppNavigate } from '../lib/DileAppNavigate.js';
import { DileState } from '../lib/DileState.js';
import '@dile/ui/components/spinner/spinner-block.js';

/**
 * Factory of a guard component connected to the Redux store: it shows its content only to logged-in
 * users. While the user state is not initialized it shows a spinner; once initialized, it renders the
 * slot if `state.user.isLoggedIn` and `validateAdditionalRules()` pass, otherwise it navigates to
 * `guestRedirectUrl` (once per connection; if the user logs out later, it hides the content and redirects
 * again). Call it with your store and register the tag yourself:
 * `customElements.define('dile-auth-guard', DileAuthGuard(store))`.
 *
 * @param {object} store - The Redux store of the application, with the `user` slice of `@dile/lib`.
 * @slot - The protected content, rendered once the user is allowed.
 */
export const DileAuthGuard = (store) => class extends DileAppNavigate(DileState(store)(LitElement)) {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      /** Whether the user is allowed and the content is rendered. Set by the component. */
      loaded: { type: Boolean },
      /** Document title used when redirecting a guest. */
      pageTitle: { type: String },
      /** URL where guests (or users that fail `validateAdditionalRules()`) are sent. */
      guestRedirectUrl: { type: String },
    };
  }

  constructor() {
    super();
    this.pageTitle = '';
    this.guestRedirectUrl = '/';
  }

  render() {
    return html`
      ${this.loaded
        ? html`<slot></slot>`
        : this.loadingTemplate
      }
      
    `;
  }

  connectedCallback() {
    this._redirected = false;
    super.connectedCallback();
  }

  /**
   * Receives the store state: renders the content or redirects, once the user state is initialized.
   * @param {object} state - The Redux state.
   */
  stateChanged(state) {
    if (!state?.user?.isInitialized) return;
    if (state.user.isLoggedIn && this.validateAdditionalRules(state)) {
      this.loaded = true;
      this._redirected = false;
    } else {
      this.loaded = false;
      if (!this._redirected) {
        this._redirected = true;
        this.goToUrl(this.guestRedirectUrl, this.pageTitle);
      }
    }
  }

  /**
   * Template shown while the user state is not initialized (a `dile-spinner-block`). Override it to customize it.
   * @protected
   */
  get loadingTemplate() {
    return  html`
      <dile-spinner-block></dile-spinner-block>
    `;
  }

  /**
   * Extra access rules for logged-in users. Override it (e.g. to check a role); it returns `true` by default.
   * @param {object} state - The Redux state.
   * @returns {boolean} Whether the user can see the content.
   */
  validateAdditionalRules(state) {
    return true;
  }
}
