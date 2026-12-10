import { LitElement, html, css } from "lit";
import { DileCloseOnEscPressed } from '../../../mixins/close-on-esc-pressed/index.js';

export const DILE_APP_DRAWER_EVENT_CLOSE_OUTSIDE = 'dile-app-drawer-click-outside';
export const DILE_APP_DRAWER_EVENT_CLOSED = 'dile-app-drawer-closed';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'details > summary:first-of-type',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',');

// The focused element, also when it is inside shadow roots.
function getDeepActiveElement() {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

// The element and its descendants in the order they are rendered (and tabbed): it goes into
// the elements assigned to the slots, even if they are forwarded, and into the shadow roots.
function getRenderedElements(element) {
  if (element.inert) {
    return [];
  }
  const children = element.localName === 'slot'
    ? element.assignedElements({ flatten: true })
    : (element.shadowRoot ?? element).children;
  return [element, ...Array.from(children).flatMap((child) => getRenderedElements(child))];
}

function isTabbable(element) {
  return element.matches(FOCUSABLE_SELECTOR)
    && !element.matches(':disabled')
    && !(element.hasAttribute('tabindex') && element.tabIndex < 0)
    // With delegatesFocus the focus goes to an element of the shadow root, not to the host.
    && !element.shadowRoot?.delegatesFocus
    && element.checkVisibility({ visibilityProperty: true });
}

/**
 * Application drawer (menu layer) that slides in from the top or from the left, with an optional
 * modal overlay. It traps the focus while opened, restores it to the trigger element when closed,
 * and closes on Escape or on a click on the overlay.
 *
 * @fires dile-app-drawer-closed - When the drawer is closed with `close()` (also on Escape and on a click outside). No `detail`. Bubbles and is composed.
 * @fires dile-app-drawer-click-outside - When the drawer is closed because the user clicked the modal overlay, after `dile-app-drawer-closed`. No `detail`. Bubbles and is composed.
 * @slot - Default slot: the content of the menu.
 * @cssprop --dile-app-drawer-content-height - Height of the menu. Defaults to `auto` (`100vh` with `direction="left"`).
 * @cssprop --dile-app-drawer-content-width - Width of the menu. Defaults to `100vw` (`auto` with `direction="left"`).
 * @cssprop --dile-app-drawer-background-color - Background color of the menu layer. Defaults to `--dile-primary-light-color`, then `#ddd`.
 * @cssprop [--dile-app-drawer-z-index=99] - z-index of the menu layer. The modal overlay falls back to it too.
 * @cssprop --dile-app-drawer-modal-z-index - z-index of the modal overlay. Defaults to `--dile-app-drawer-z-index`, then `98`.
 * @cssprop --dile-app-drawer-closed-top - Top position of the menu. Defaults to `-100vh` (closed state of `direction="top"`) or `0` with `direction="left"`.
 * @cssprop [--dile-app-drawer-closed-left=0] - Left position of the menu.
 * @cssprop --dile-app-drawer-box-shadow - Shadow of the opened menu. Defaults to `0 1px 8px #000` (`1px 0 8px #000` with `direction="left"`).
 * @cssprop --dile-app-drawer-modal-background-color - Background color of the modal overlay. Defaults to `rgba(20, 20, 20, 0.7)`.
 * @cssprop --dile-primary-light-color - Theme color used as the menu background fallback.
 */
export class DileAppDrawer extends DileCloseOnEscPressed(LitElement) {
  static get properties() {
    return {
      /** Direction of the opening animation: `"top"` or `"left"`. */
      direction: {
        type: String,
        reflect: true
      },
      /** Whether the drawer is opened. */
      opened: {
        type: Boolean,
        reflect: true
      },
      /** Disables the modal overlay, so there is no dimmed background and no click-outside closing. Attribute `no-modal`. */
      noModal: {
        type: Boolean,
        attribute: 'no-modal'
      }
    };
  }

  constructor() {
    super();
    this.direction = 'top';
    this.opened = false;
    this._documentClose = this._documentClose.bind(this);
    this._triggerElement = null;
    this._handleKeyDown = this._handleKeyDown.bind(this);
    this._focusTrapActive = false;
  }

  static get styles() {
    return css`
      :host {
        display: block;
        overflow-x: hidden;
      }

      .modal {
        display: none;
        position: fixed;
        width: 100%;
        height: 100vh;
        left: 0;
        top: 0;
        left: 0;
        z-index: var(--dile-app-drawer-modal-z-index, var(--dile-app-drawer-z-index, 98));
        opacity: 0;
        transition: opacity 0.3s ease;
        background-color: var(
          --dile-app-drawer-modal-background-color,
          rgba(20, 20, 20, 0.7)
        );
      }

      .menu {
        position: fixed;
        box-sizing: border-box;
        z-index: var(--dile-app-drawer-z-index, 99);
        background-color: var(--dile-app-drawer-background-color, var(--dile-primary-light-color, #ddd));
        transition: transform 0.3s ease;
        overflow: auto;
      }

      section {
        transform: none;
        transition: none;
      }

      :host([opened]) .modal {
        display: block;
        opacity: 1;
      }

      :host([opened]) .menu {
        display: block;
      }

      :host([opened]) section {
        transform: translateX(0);
      }

      :host([direction="top"]) .menu {
        top: var(--dile-app-drawer-closed-top, -100vh);
        left: var(--dile-app-drawer-closed-left, 0);
        height: var(--dile-app-drawer-content-height, auto);
        width: var(--dile-app-drawer-content-width, 100vw);
        box-shadow: none;
      }

      :host([direction="top"][opened]) .menu {
        transform: translateY(100vh);
        box-shadow: var(--dile-app-drawer-box-shadow, 0 1px 8px #000);
      }

      :host([direction="left"]) .menu {
        top: var(--dile-app-drawer-closed-top, 0);
        left: var(--dile-app-drawer-closed-left, 0);
        height: var(--dile-app-drawer-content-height, 100vh);
        width: var(--dile-app-drawer-content-width, auto);
        box-shadow: none;
        transform: translateX(-100%);
      }

      :host([direction="left"][opened]) .menu {
        transform: translateX(0);
        box-shadow: var(--dile-app-drawer-box-shadow, 1px 0 8px #000);
      }

      /* Respect prefers-reduced-motion */
      @media (prefers-reduced-motion: reduce) {
        .modal {
          transition: none;
        }

        .menu {
          transition: none;
        }
      }
    `;
  }

  render() {
    return html`
      ${this.modalTemplate}
      <div 
        class="menu" 
        role="dialog"
        aria-modal="${this.opened ? 'true' : 'false'}"
        aria-label="Application menu"
        aria-description="Press Escape to close. You can also click outside the menu."
        ?inert="${!this.opened}"
        tabindex="-1"
        @click="${this._contentClick}"
        @keydown="${this._handleKeyDown}">
        <nav aria-label="Main navigation">
          <slot></slot>
        </nav>
      </div>
    `;
  }

  /** @private Template of the modal overlay. */
  get modalTemplate() {
    return this.noModal ? '' : html`<div 
      class="modal" 
      aria-hidden="true"
      ?inert="${!this.opened}"
      @click=${this._documentClose}>
    </div>`;
  }

  updated(changedProperties) {
    if (changedProperties.has('opened')) {
      if (this.opened) {
        this._openDrawer();
      } else {
        this._closeDrawer();
      }
    }
  }

  _openDrawer() {
    this._triggerElement = getDeepActiveElement();
    this.shadowRoot.querySelector('.menu').focus();
    this._focusTrapActive = true;
    document.addEventListener('keydown', this._handleKeyDown);
  }

  _closeDrawer() {
    this._focusTrapActive = false;
    document.removeEventListener('keydown', this._handleKeyDown);
    
    if (this._triggerElement && typeof this._triggerElement.focus === 'function') {
      setTimeout(() => {
        this._triggerElement.focus();
      }, 0);
    }
  }

  // Focus trap: the browser moves the focus between the elements of the drawer, and this
  // method only acts when the next Tab would leave it.
  _handleKeyDown(e) {
    if (!this._focusTrapActive || e.key !== 'Tab' || e.defaultPrevented) return;

    const elements = getRenderedElements(this.shadowRoot.querySelector('.menu'));
    const activeIndex = elements.indexOf(getDeepActiveElement());
    const focusIsInsideDrawer = activeIndex !== -1;
    if (!focusIsInsideDrawer) return;

    const pending = e.shiftKey ? elements.slice(0, activeIndex) : elements.slice(activeIndex + 1);
    if (pending.some(isTabbable)) return;

    e.preventDefault();
    const tabbables = elements.filter(isTabbable);
    tabbables.at(e.shiftKey ? -1 : 0)?.focus();
  }

  _documentClose() {
    if (this.opened) {
      this.close();
      this.dispatchEvent(
        new CustomEvent(DILE_APP_DRAWER_EVENT_CLOSE_OUTSIDE, {
          bubbles: true,
          composed: true,
        })
      );
    }
  }

  /** Toggles the drawer between opened and closed. */
  toggle() {
    this.opened = !this.opened;
  }

  /** Opens the drawer. */
  open() {
    this.opened = true;
  }

  /** Closes the drawer and dispatches `dile-app-drawer-closed`. */
  close() {
    this.opened = false;
    this.dispatchEvent(new CustomEvent(DILE_APP_DRAWER_EVENT_CLOSED, {
      bubbles: true,
      composed: true,
    }));
  }

  _contentClick(e) {
    e.stopPropagation();
  }
}
