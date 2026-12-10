import { html, css, LitElement } from "lit";
import '../../app-drawer/app-drawer.js';
import '../../hamburger/hamburger.js';

/**
 * Responsive navigation menu: a hamburger button that opens the content of the `menu` slot
 * in a `dile-app-drawer`, from the top or from the left.
 *
 * Add the `dile-cloak` attribute to the slotted menu (with a global `[dile-cloak] { display: none !important; }` rule)
 * to hide it before the component is initialized; the component removes the attribute.
 * The look can also be customized with the custom properties of `dile-hamburger` and `dile-app-drawer`.
 *
 * @fires dile-menu-hamburger-opened - When `opened` changes to `true`. `detail`: `{ opened }`: the new state (`true`). Bubbles and is composed.
 * @fires dile-menu-hamburger-closed - When `opened` changes to `false`. Not dispatched on the first render with the default closed state. `detail`: `{ opened }`: the new state (`false`). Bubbles and is composed.
 * @slot menu - The menu content shown inside the drawer.
 * @cssprop [--dile-hamburger-always-visible-zindex=100] - `z-index` of the hamburger button when `hamburgerAlwaysVisible` is set.
 */
export class DileMenuHamburger extends LitElement {
  static get properties() {
    return {
      /** Side the menu opens from, with its animation: `"top"` or `"left"`. */
      direction: {
        type: String,
        reflect: true
      },
      /** Whether the menu is open. */
      opened: {
        type: Boolean,
        reflect: true
      },
      /**
       * Keeps the hamburger button visible over the open drawer by raising its `z-index`.
       * Attribute: `hamburgeralwaysvisible`.
       */
      hamburgerAlwaysVisible: {
        type: Boolean,
        reflect: true
      },
      /** Accessible name of the hamburger button. Default: "Navigation menu", translated to the language of the element (see `DILE_TEXTS`). Attribute `accessiblelabel`. */
      accessibleLabel: { type: String }
    };
  }

  static get styles() {
    return css`
      :host {
        display: flex;
        align-items: center;
      }
      :host([hamburgerAlwaysVisible]) dile-hamburger {
        position: relative;
        z-index: var(--dile-hamburger-always-visible-zindex, 100);
      }
    `;
  }

  constructor() {
    super();
    this.direction = 'top';
    this.opened = false;
    this.hamburgerAlwaysVisible = false;
  }

  firstUpdated() {
    this.drawer = this.shadowRoot.getElementById('drawer');
    let menu = this.querySelector('[dile-cloak]');
    if(menu) {
      menu.removeAttribute('dile-cloak');
    }
  }

  updated(changedProperties) {
    // Skip the first render when the menu starts closed: it was never opened, so it is not "closed".
    if(changedProperties.has('opened') && !(changedProperties.get('opened') === undefined && !this.opened)) {
      let theEvent = this.opened ? 'dile-menu-hamburger-opened' : 'dile-menu-hamburger-closed';
      this.dispatchEvent(new CustomEvent(theEvent, {
        bubbles: true,
        composed: true,
        detail: {
          opened: this.opened,
        }
      }));
    }
  }

  render() {
    return html`
      <dile-hamburger 
        @click="${this.toggle}" 
        ?active="${this.opened}"
        .accessibleLabel="${this.accessibleLabel}">
      </dile-hamburger>
      <dile-app-drawer 
        id="drawer" 
        ?opened="${this.opened}" 
        direction="${this.direction}"
        @dile-app-drawer-closed="${this.close}"
      >
        <slot name="menu"></slot>
      </dile-app-drawer>
    `;
  }

  /** Toggles the menu between opened and closed. */
  toggle() {
    this.opened = ! this.opened;
  }

  /** Opens the menu. */
  open() {
    this.opened = true;
  }

  /** Closes the menu. */
  close() {
    this.opened = false;
  }
}