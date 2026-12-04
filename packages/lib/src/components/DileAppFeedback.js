import { LitElement, html, css } from 'lit';
import { DileState } from '../lib/DileState.js';
import '@dile/ui/components/toast/toast.js';

/**
 * Factory of a toast component connected to the Redux store: it shows the feedback messages
 * dispatched with the `DileFeedback` mixin (`positiveFeedback()`, `negativeFeedback()`...).
 * Call it with your store and register the tag yourself:
 * `customElements.define('dile-app-toast', DileAppFeedback(store))`.
 *
 * @param {object} store - The Redux store of the application, with the `feedback` slice of `@dile/lib`.
 * @cssprop [--dile-app-feedback-big-toast-width=450px] - Width of the toasts on screens of 500px or wider.
 * @cssprop [--dile-app-feedback-big-toast-padding=15px 20px] - Padding of the toasts on screens of 500px or wider.
 */
export const DileAppFeedback = (store) => class extends DileState(store)(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
        position: fixed;
        z-index: 999999;
      }
      @media(min-width: 500px) {
        dile-toast {
          --dile-toast-width: var(--dile-app-feedback-big-toast-width, 450px);
          --dile-toast-padding: var(--dile-app-feedback-big-toast-padding, 15px 20px);
        }
      }
    `
  ];

  static get properties() {
    return {
      /** Time in milliseconds each toast stays visible. */
      time: { type: Number },
      /** Last message of the store (`state.feedback.message`): `{ msg, status }`. Set from the store. */
      incomingMsg: { type: Object },
    }
  }

  constructor() {
    super();
    this.time = 5000;
  }

  firstUpdated() {
    this.toast = this.shadowRoot.getElementById('toast');
  }

  /**
   * Receives the store state and takes the feedback message from it.
   * @param {object} state - The Redux state.
   */
  stateChanged(state) {
    this.incomingMsg = state.feedback.message; 
  }

  updated(changedProperties) {
    if (changedProperties.has('incomingMsg')) {
      this.changeIncomingMsg(this.incomingMsg);
    }
  }

  /**
   * Opens a toast with the message, when it has `msg` and `status`.
   * @param {{msg: string, status: string}} feedbackMsg - The feedback message.
   */
  changeIncomingMsg(feedbackMsg) {
    if (feedbackMsg && feedbackMsg.msg && feedbackMsg.status) {
      this.toast.open(feedbackMsg.msg, feedbackMsg.status);
    }
  }
  
  render() {
    return html`      
      <dile-toast id="toast" duration=${this.time}></dile-toast>
    `;
  }
}