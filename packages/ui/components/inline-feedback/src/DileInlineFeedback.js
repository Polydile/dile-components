import { LitElement, html, css } from "lit";
import { DileSlideDown } from '../../../mixins/slide-down/index.js';

/**
 * Inline message box that slides down to show positive, negative or neutral feedback
 * and slides up when cleared. Show messages with its methods (`positiveFeedback()`,
 * `negativeFeedback()`, `neutralFeedback()`...). It has no CSS custom properties.
 */
export class DileInlineFeedback extends DileSlideDown(LitElement) {
  static get properties() {
    return {
      /** Text of the message. Usually set through the feedback methods. */
      message: { type: String },
      /** Style of the message: `success`, `error`, `neutral` or empty. Usually set through the feedback methods. */
      status: { type: String },
      /** Whether the message is shown. Set by the component (read only). */
      opened: { type: Boolean },
    }
  }
  static get styles() {
    return css`
      :host {
        display: block;
      }
      section {
        box-sizing: border-box;
        font-size: 0.9em;
        border-radius: 5px;
        text-align: center;
        background-color: #ddd;
        height: 0px;
        overflow: hidden;
        transition: all 0.3s ease-in;
        -webkit-transition: all 0.3s ease-in;
      }
      section p {
        margin: 0;
        padding: 12px 5px;
        overflow: hidden;
      }
      .error {
        background-color: rgba(220, 60, 60, 0.3);
        box-shadow: inset 0 0 0 2px rgba(220, 60, 60, 0.5);
      }
      .success {
        background-color: rgba(30, 220, 99, 0.3);
        box-shadow: inset 0 0 0 2px rgba(30, 220, 99, 0.5);
      }
      .neutral {
        background-color: rgba(30, 100, 250, 0.2);
        box-shadow: inset 0 0 0 2px rgba(30, 100, 220, 0.5);
      }
      @media(min-width: 850px) {
        section {
          font-size: 0.8em;
        }
      }
    `;
  }

  render() {
    return html`
    <section id="msg" class="${this.status}">
      <p>
        ${this.message}
      </p>
    </section>
    `;
  }

  firstUpdated() {
    this.msgElement = this.shadowRoot.getElementById('msg');
  }

  /**
   * Shows a message with the given status. If a message is already shown, it is cleared first.
   * @param {string} message - Text of the message.
   * @param {string} status - `success`, `error` or `neutral`.
   */
  feedback(message, status) {
    if(this.delayedClear) {
      clearTimeout(this.delayedClear);
    }
    if(this.opened) {
      this.clear();
      setTimeout(() => this.feedback(message, status), 300);
      return;
    }
    this.message = message;
    this.status = status;
    setTimeout(() => {
      this.slideShow(this.msgElement);
      this.opened = true
    }, 100);
    
  }
  /**
   * Shows a positive message (`success` status).
   * @param {string} message - Text of the message.
   */
  positiveFeedback(message) {
    this.feedback(message, 'success');
  }
  /**
   * Shows a negative message (`error` status).
   * @param {string} message - Text of the message.
   */
  negativeFeedback(message) {
    this.feedback(message, 'error');
  }
  /**
   * Shows a neutral message (`neutral` status).
   * @param {string} message - Text of the message.
   */
  neutralFeedback(message) {
    this.feedback(message, 'neutral');    
  }
  /**
   * Shows a positive message and clears it after a delay.
   * @param {string} message - Text of the message.
   * @param {number} [milliseconds=5000] - Time before clearing the message.
   */
  positiveFeedbackWithDelay(message, milliseconds = 5000) {
    this.positiveFeedback(message);
    this.clearAfterDelay(milliseconds);
  }
  /**
   * Shows a negative message and clears it after a delay.
   * @param {string} message - Text of the message.
   * @param {number} [milliseconds=5000] - Time before clearing the message.
   */
  negativeFeedbackWithDelay(message, milliseconds = 5000) {
    this.negativeFeedback(message);
    this.clearAfterDelay(milliseconds);
  }
  /**
   * Shows a neutral message and clears it after a delay.
   * @param {string} message - Text of the message.
   * @param {number} [milliseconds=5000] - Time before clearing the message.
   */
  neutralFeedbackWithDelay(message, milliseconds = 5000) {
    this.neutralFeedback(message);
    this.clearAfterDelay(milliseconds);
  }
  /** Hides the message with a slide up animation and empties `message` and `status`. */
  clear() {
    this.slideHide(this.msgElement);
    this.message = '';
    this.status = '';
    this.opened = false;
  }
  /**
   * Clears the message after a delay.
   * @param {number} milliseconds - Time before clearing the message.
   */
  clearAfterDelay(milliseconds) {
    this.delayedClear = setTimeout( () => this.clear(), milliseconds);
  }
}