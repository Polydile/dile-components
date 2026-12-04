import { LitElement, html, css } from "lit";

/**
 * Toast that stays on the screen until it is closed. Its content is the slotted markup.
 * Fixed at the bottom of the viewport (left by default), or inline with the `inline` attribute.
 *
 * @fires overlay-opened - When the toast opens. No `detail`. Bubbles and is composed.
 * @fires overlay-closed - When the toast closes. No `detail`. Bubbles and is composed.
 * @slot - Default slot: the content of the toast.
 * @cssprop [--dile-toast-persistent-background-color=#0e6ff5] - Background color of the toast.
 * @cssprop [--dile-toast-persistent-color=#fff] - Text color of the toast.
 * @cssprop [--dile-toast-persistent-z-index=999] - z-index of the toast.
 * @cssprop [--dile-toast-persistent-width=300px] - Width of the toast.
 * @cssprop [--dile-toast-persistent-max-width=300px] - Maximum width of the toast.
 * @cssprop [--dile-toast-persistent-border-radius=0] - Border radius of the toast.
 * @cssprop [--dile-toast-persistent-box-shadow=0 0 2px rgba(200, 200, 200, 0.5)] - Box shadow of the toast.
 * @cssprop [--dile-toast-persistent-padding=1px] - Padding of the toast.
 * @cssprop [--dile-toast-persistent-overflow=visible] - Overflow of the toast.
 * @cssprop [--dile-toast-persistent-transition=0.5s ease] - Open / close transition.
 * @cssprop [--dile-toast-persistent-gap=1rem] - Space between the toast and the viewport edges.
 * @cssprop --dile-toast-persistent-bottom - Distance between the toast and the bottom of the viewport. Defaults to `--dile-toast-persistent-gap`, then `1rem`.
 */
export class DileToastPersistent extends LitElement {
  static get styles() {
    return css`
      :host {
        display: block;
        position: fixed;
        bottom: var(--dile-toast-persistent-bottom, var(--dile-toast-persistent-gap, 1rem));
        left: var(--dile-toast-persistent-gap, 1rem);
        z-index: var(--dile-toast-persistent-z-index, 999);
        width: var(--dile-toast-persistent-width, 300px);
        box-sizing: border-box;
        pointer-events: none;
      }
      :host([right]) {
        left: auto;
        right: var(--dile-toast-persistent-gap, 1rem);
      }
      :host([center]:not([right])) {
        left: 50%;
        transform: translateX(-50%);
      }
      #toast {
        pointer-events: all;
        display: none;
        opacity: 0;
        transform: translateY(12px);
        transition: opacity var(--dile-toast-persistent-transition, 0.5s ease),
                    transform var(--dile-toast-persistent-transition, 0.5s ease);
        box-sizing: border-box;
        color: var(--dile-toast-persistent-color, #fff);
        background-color: var(--dile-toast-persistent-background-color, #0e6ff5);
        border-radius: var(--dile-toast-persistent-border-radius, 0);
        max-width: var(--dile-toast-persistent-max-width, 300px);
        box-shadow: var(--dile-toast-persistent-box-shadow, 0 0 2px rgba(200, 200, 200, 0.5));
        padding: var(--dile-toast-persistent-padding, 1px);
        overflow: var(--dile-toast-persistent-overflow, visible);
      }
      #toast.visible {
        opacity: 1;
        transform: translateY(0);
      }
      :host([inline]) {
        position: relative;
        bottom: auto;
        left: auto;
        right: auto;
        transform: none;
      }
    `;
  }

  static get properties() {
    return {
      /** Whether the toast is visible. Reflected to the attribute. */
      opened: {
        type: Boolean,
        reflect: true,
      },
      /** Places the toast on the right side of the viewport. Takes precedence over `center`. */
      right: {
        type: Boolean,
        reflect: true,
      },
      /** Centers the toast at the bottom of the viewport. */
      center: {
        type: Boolean,
        reflect: true,
      },
      /** Opens the toast when the component is initialized. */
      openOnInit: {
        type: Boolean,
      },
      /** Uses relative positioning, so the toast flows in the document instead of being a fixed overlay. */
      inline: {
        type: Boolean,
        reflect: true,
      },
    };
  }

  constructor() {
    super();
    this.opened = false;
    this.right = false;
    this.center = false;
    this.openOnInit = false;
    this.inline = false;
  }

  firstUpdated() {
    this._toastEl = this.shadowRoot.getElementById('toast');
    if (this.openOnInit) {
      setTimeout(() => this.open(), 200);
    }
  }

  updated(changedProperties) {
    if (changedProperties.has('opened')) {
      if (this.opened) {
        this._show();
      } else if (changedProperties.get('opened') !== undefined) {
        this._hide();
      }
    }
  }

  /** Opens the toast. */
  open() {
    this.opened = true;
  }

  /** Closes the toast. */
  close() {
    this.opened = false;
  }

  /** Toggles the toast visibility. */
  toggle() {
    this.opened = !this.opened;
  }

  _show() {
    this._toastEl.style.display = 'block';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this._toastEl.classList.add('visible');
        this.dispatchEvent(new CustomEvent('overlay-opened', { bubbles: true, composed: true }));
      });
    });
  }

  _hide() {
    this._toastEl.classList.remove('visible');
    this.dispatchEvent(new CustomEvent('overlay-closed', { bubbles: true, composed: true }));
    setTimeout(() => {
      if (!this.opened) {
        this._toastEl.style.display = 'none';
      }
    }, 500);
  }

  render() {
    return html`
      <div id="toast">
        <slot></slot>
      </div>
    `;
  }
}
