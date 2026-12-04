import { LitElement, html, css } from 'lit';
import { DileFieldMessage } from '../../../mixins/form/index.js';
import { messageStyles } from './message-styles.js';

/**
 * Shows a feedback or error message that is not attached to a field, e.g. the error of a
 * group of fields. `DileForm` finds it by `name` and sets its `message` and `errored`
 * like in any field.
 *
 * @cssprop [--dile-input-message-padding-top=4px] - Space above the message.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 */
export class DileInputMessage extends DileFieldMessage(LitElement) {

  static get properties() {
    return {
      /** Name used by DileForm to locate this element and show errors on it */
      name: { type: String, reflect: true },
    };
  }

  static get styles() {
    return [
      messageStyles,
      css`
        :host {
          display: block;
        }
      `
    ];
  }

  render() {
    return html`
      ${this.messageTemplate}
    `
  }

}
