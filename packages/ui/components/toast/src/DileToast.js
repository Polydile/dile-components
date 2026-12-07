import { LitElement, html, css } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { showInTopLayer, hideFromTopLayer } from "../../../lib/top-layer/top-layer.js";

/**
 * Stack of feedback messages (toasts) fixed at the bottom left of the viewport. Each message
 * hides itself after `duration`. Call `open(text, toastType)` to show a message.
 * While it has messages, the component is shown in the browser top layer (Popover API), so the
 * toasts are painted over the opened modals (`dile-modal`, `dile-spinner-modal`). While a modal is
 * opened the rest of the page is inert: the toasts are visible, but their close icon cannot be
 * clicked until the modal closes.
 *
 * @fires dile-toast-closed-by-user - When the user dismisses a toast with its close icon (only with `showCloseIcon`). `detail`: `{ message }`: the closed message object (`id`, `text`, `toastType`...). Bubbles and is composed.
 * @cssprop [--dile-toast-bottom=20px] - Distance between the toasts and the bottom of the viewport.
 * @cssprop [--dile-toast-z-index=1001] - z-index of the toasts. Only used in browsers without the Popover API: elsewhere the toasts are in the top layer, over everything.
 * @cssprop [--dile-toast-success-color=#27ae60] - Background color of `success` toasts.
 * @cssprop [--dile-toast-error-color=#e74c3c] - Background color of `error` toasts.
 * @cssprop [--dile-toast-neutral-color=#303030] - Background color of `neutral` toasts.
 * @cssprop [--dile-toast-text-color=#fff] - Text color.
 * @cssprop [--dile-toast-width=280px] - Width of each toast.
 * @cssprop [--dile-toast-padding=10px 15px] - Padding of each toast.
 * @cssprop [--dile-toast-font-size=1em] - Font size of the messages.
 * @cssprop [--dile-toast-font-weight=normal] - Font weight of the messages.
 * @cssprop [--dile-toast-border-radius=0] - Border radius of each toast.
 * @cssprop --dile-toast-close-icon-color - Color of the close icon. Defaults to `--dile-toast-text-color`, then `#fff`.
 * @cssprop [--dile-toast-close-icon-size=16px] - Size of the close icon.
 */
export class DileToast extends LitElement {
  static get properties() {
    return {
      /**
       * Messages being shown, as objects (`id`, `text`, `toastType`, `hidden`, `opening`).
       * Usually you do not set it directly: use the `open()` method.
       */
      messages: { type: Array },
      /** Milliseconds each message remains on the screen. */
      duration: { type: Number },
      /** Shows a close icon on each toast so the user can dismiss it before `duration` elapses. */
      showCloseIcon: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.messages = [];
    this.duration = 3000;
    /** @private Timeout id of the scheduled cleaning of hidden messages. */
    this.cleanTimeout = false;
    this.showCloseIcon = false;
    this._messageId = 0;
  }

  static get styles() {
    return css`
      :host {
        display: flex;
        flex-direction: column-reverse;
        position: fixed;
        bottom: var(--dile-toast-bottom, 20px);
        left: 15px;
        z-index: var(--dile-toast-z-index, 1001);
        /* Resets the browser styles of the popover. */
        top: auto;
        right: auto;
        width: auto;
        height: auto;
        margin: 0;
        padding: 0;
        border: none;
        overflow: visible;
        color: inherit;
        background: transparent;
      }
    `;
  }

  updated(changedProperties) {
    super.updated(changedProperties);
    if (changedProperties.has("messages")) {
      if (this.messages.length) {
        showInTopLayer(this);
      } else {
        hideFromTopLayer(this);
      }
    }
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated && this.messages.length) {
      showInTopLayer(this);
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    hideFromTopLayer(this);
  }

  render() {
    return html`
      ${repeat(
        this.messages,
        (msg) => msg.id,
        (msg) => html`
          <dile-toast-item
            .msg="${msg}"
            .showCloseIcon="${this.showCloseIcon}"
            duration="${this.duration}"
            @dile-toast-item-closed="${(e) => this._closeMessage(e.detail.id)}"
          ></dile-toast-item>
        `
      )}
    `;
  }

  /**
   * Shows a new message on the screen.
   * @param {string} text - The text of the message.
   * @param {string} [toastType="neutral"] - The status of the message: `"success"`, `"error"` or `"neutral"`.
   */
  open(text, toastType = "neutral") {
    this.messages = [
      ...this.messages,
      {
        id: ++this._messageId,
        text,
        toastType,
        hidden: false,
        opening: true,
      },
    ];
    this._programMessageClean();
    this._programMessageHide();
  }

  /**
   * Closes a specific message before its automatic duration elapses, triggered by the user
   */
  _closeMessage(id) {
    const message = this.messages.find((item) => item.id === id);
    if (!message || message.hidden) return;
    this.messages = this.messages.map((item) =>
      item.id === id ? { ...item, hidden: true } : item
    );
    setTimeout(() => {
      this.messages = this.messages.filter((item) => item.id !== id);
    }, 500);
    this.dispatchEvent(
      new CustomEvent("dile-toast-closed-by-user", {
        bubbles: true,
        composed: true,
        detail: { message },
      })
    );
  }

  /**
   * Programs the hiding of the last message, after it's duration time
   */
  _programMessageHide() {
    setTimeout(() => {
      let foundItemToHide = false;
      this.messages = this.messages.map((item) => {
        if (!foundItemToHide && !item.hidden) {
          foundItemToHide = true;
          return {
            ...item,
            hidden: true,
          };
        } else {
          return item;
        }
      });
    }, this.duration);
  }

  /**
   * Programs the cleaning of the array of messages, removing the hidden messages elements
   */
  _programMessageClean() {
    if (this.cleanTimeout) {
      clearTimeout(this.cleanTimeout);
    }
    this.cleanTimeout = setTimeout(() => {
      this.messages = this.messages.filter((item) => !item.hidden);
    }, this.duration + 1000);
  }
}
