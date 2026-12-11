import { html, css, LitElement } from "lit";
import { DileSlideDown } from "../../../mixins/slide-down/index.js";
import '../../icon/icon.js';
import '@dile/iconlib/material-icons/highlight-off.js';
import { dileText } from '../../../lib/language/texts.js';
import { showInTopLayer, hideFromTopLayer } from '../../../lib/top-layer/top-layer.js';

/**
 * Feedback message box that slides down to show a text (the `message` property or the slotted
 * content) with a close icon. By default it is fixed to the viewport; use `position="relative"`
 * to show it inside its container.
 * While a fixed message is opened, it is shown in the browser top layer (Popover API), so it is
 * painted over the opened modals (`dile-modal`, `dile-spinner-modal`). While a modal is opened the
 * rest of the page is inert: the message is visible, but its close icon cannot be clicked until
 * the modal closes.
 *
 * @fires dile-message-closed-by-user - When the user closes the message with the close icon. `detail`: the `dile-message` element itself. Does not bubble.
 * @slot - Content of the message, shown when `message` is empty.
 * @cssprop [--dile-message-color=#fff] - Text color of the message.
 * @cssprop [--dile-message-background-color=#666] - Background color of the message.
 * @cssprop [--dile-message-padding=15px] - Padding of the message box.
 * @cssprop [--dile-message-icon-color=#fff] - Color of the close icon.
 * @cssprop [--dile-message-z-index=1] - `z-index` of the message layer. Only used with `position="relative"` or in browsers without the Popover API: elsewhere the message is in the top layer, over everything.
 * @cssprop [--dile-message-right-bottom-separation=1.5rem] - Bottom and right separation when `position` is `"right-bottom"`.
 * @cssprop [--dile-message-right-bottom-bottom=var(--dile-message-right-bottom-separation)] - Bottom separation when `position` is `"right-bottom"`. Overrides `--dile-message-right-bottom-separation` for the bottom side only.
 * @cssprop [--dile-message-right-bottom-right=var(--dile-message-right-bottom-separation)] - Right separation when `position` is `"right-bottom"`. Overrides `--dile-message-right-bottom-separation` for the right side only.
 * @cssprop [--dile-message-right-bottom-width=80vw] - Width when `position` is `"right-bottom"`.
 * @cssprop [--dile-message-right-bottom-max-width=400px] - Maximum width when `position` is `"right-bottom"`.
 */
export class DileMessage extends DileSlideDown(LitElement) {
  static get styles() {
    return [
      css`
        :host {
          display: block;
          --dile-close-icon-template-color: var(--dile-message-icon-color, #fff);
        }
        #message {
          height: 0;
          overflow: hidden;
          transition: height 0.3s ease-in;
          -webkit-transition: height 0.3s ease-in;
          position: fixed;
          width: 100%;
          z-index: var(--dile-message-z-index, 1);
          /* Resets the browser styles of the popover. */
          inset: auto;
          max-width: none;
          margin: 0;
          padding: 0;
          border: none;
          color: inherit;
          background: transparent;
        }
        section {
          display: flex;
          align-items: center;
          background-color: var(--dile-message-background-color, #666);
          color: var(--dile-message-color, #fff);
          padding: var(--dile-message-padding, 15px);
        }
        .content {
          flex-grow: 1;
          margin-right: 5px;
        }
        @media (min-width: 420px) {
          .content {
            margin-right: 15px;
          }
        }
        .icon {
          flex-shrink: 0;
          padding: 0;
          border: none;
          background: none;
          font: inherit;
          color: inherit;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        :host([hideCloseIcon]) .icon {
          display: none;
        }
        :host([position='top']) #message {
          top: 0;
          left: 0;
        }
        :host([position='bottom']) #message {
          bottom: 0;
          left: 0;
        }
        :host([position='relative']) #message {
          position: relative;
        }
        :host([position='right-bottom']) #message {
          bottom: var(--dile-message-right-bottom-bottom, var(--dile-message-right-bottom-separation, 1.5rem));
          right: var(--dile-message-right-bottom-right, var(--dile-message-right-bottom-separation, 1.5rem));
          width: var(--dile-message-right-bottom-width, 80vw);
          max-width: var(--dile-message-right-bottom-max-width, 400px);
        }
      `,
    ];
  }
  static get properties() {
    return {
      /**
       * Whether the message box is open. Setting it to `true` opens the box.
       */
      opened: { type: Boolean },

      /**
       * Message to display. When empty, the slotted content is displayed.
       */
      message: { type: String },
      
      /**
       * Position of the message: `"bottom"`, `"top"` or `"right-bottom"` (fixed to the viewport), or `"relative"` (inline, inside its container).
       */
      position: {
         type: String,
         reflect: true,
      },

      /**
       * Hides the close icon. Attribute: `hidecloseicon`.
       */
      hideCloseIcon: { 
        type: Boolean,
        reflect: true 
      },
    };
  }

  constructor() {
    super();
    this.opened = false;
    this.position = 'bottom';
    this.message = "";
  }

  firstUpdated() {
    this.display = this.shadowRoot.getElementById("message");
    if (this.opened) {
      this._showInTopLayer();
      this.slideShow(this.display);
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.display) {
      hideFromTopLayer(this.display);
    }
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated && this.opened) {
      this._showInTopLayer();
    }
  }

  get _isFixed() {
    return this.position !== 'relative';
  }

  _showInTopLayer() {
    if (this.display && this._isFixed) {
      showInTopLayer(this.display);
    }
  }

  // Removes the message from the top layer once the slide-up animation has ended.
  _scheduleTopLayerHide() {
    clearTimeout(this._topLayerHideTimer);
    this._topLayerHideTimer = setTimeout(() => {
      if (!this.opened && this.display) {
        hideFromTopLayer(this.display);
      }
    }, 700);
  }

  // Closed, the message has no height but it is still rendered: inert keeps the focus out of it.
  render() {
    return html`
      <div id="message" ?inert="${!this.opened}">
        <section>
          <div class="content">
            ${
              this.message != "" && this.message != undefined
                ? this.message
                : html`<slot></slot>`
            }
          </div>
          <button type="button" class="icon" aria-label="${dileText(this, 'message.close')}" @click="${this.closeByUser}">
            <dile-icon icon="material.highlight-off"></dile-icon>
          </button>
        </section>
      </div>
    `;
  }

  /** Closes the message box with a slide-up animation. */
  close() {
    if (this.opened) {
      this.slideHide(this.display);
      this.opened = false;
      this._scheduleTopLayerHide();
    }
  }

  /** Closes the message box as if the user clicked the close icon, dispatching `dile-message-closed-by-user`. */
  closeByUser() {
    this.dispatchEvent(
      new CustomEvent("dile-message-closed-by-user", {
        detail: this,
      })
    );
    this.close();
  }

  /** Opens the message box with a slide-down animation. */
  open() {
    if(! this.opened ) {
      this._showInTopLayer();
      this.slideShow(this.display);
      this.opened = true;
    }
  }

  /**
   * Sets the message and opens the message box.
   * @param {string} msg - Message to display.
   */
  openMessage(msg) {
    this.message = msg;
    this.open();
  }

  updated(changedProperties) {
    if (changedProperties.has("opened") && this.opened) {
      this.open();
      this._showInTopLayer();
    }
    if (changedProperties.has("position") && this.display) {
      if (!this._isFixed) {
        hideFromTopLayer(this.display);
      } else if (this.opened) {
        this._showInTopLayer();
      }
    }
  }

}
