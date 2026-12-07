import { html } from 'lit';

/** Id of the element rendered by `messageTemplate`, to link it with aria-describedby */
export const FIELD_MESSAGE_ID = 'field-message';

/**
 * Mixin to display a feedback / validation message in form components.
 * Provides the `message` and `errored` properties, the `messageTemplate`
 * getter and the `clearError()` method. `DileForm` sets `message` and `errored`
 * when it shows validation or server errors.
 *
 * Components using this mixin should include `messageStyles`
 * (from `@dile/ui/components/input/index.js`) in their styles.
 */
export const DileFieldMessage = (superclass) => class extends superclass {

  static get properties() {
    return {
      /** Message displayed below the field (feedback or error). */
      message: { type: String },

      /** Marks the field as errored: the message gets the error style. */
      errored: { type: Boolean },
    };
  }

  /**
   * Lit template with the message (`<div id="field-message" class="message">`, plus the
   * `errored-msg` class when `errored`). Renders nothing when there is no `message`.
   */
  get messageTemplate() {
    return html`
      ${this.message
        ? html`<div id="${FIELD_MESSAGE_ID}" class="message ${this.errored ? 'errored-msg' : ''}"><span>${this.message}</span></div>`
        : ''
      }
    `
  }

  /** Clears the message and the error state. */
  clearError() {
    this.errored = false;
    this.message = '';
  }

}
