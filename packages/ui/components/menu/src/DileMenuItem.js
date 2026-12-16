import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import '@dile/iconlib/material-icons/check.js';
import '@dile/iconlib/material-icons/fiber-manual-record.js';
import '../../icon/icon.js';

const ROLES = {
  checkbox: 'menuitemcheckbox',
  radio: 'menuitemradio',
};

/**
 * Item of a `dile-menu`: an action, an option that can be checked or one option of a radio group,
 * depending on its `type`. With `href` it is a link. In a navigation, mark the item of the current
 * page with the `aria-current="page"` attribute. The host is the element with the role and the focus, so it also
 * dispatches a native `click` when it is activated with the keyboard.
 *
 * @fires dile-menu-item-selected - When the user activates the item, with the mouse or with Enter / Space, unless it is `disabled`. Also for a radio item that was already checked. Bubbles and is composed. `detail`: `{ value, type, checked }`, with the new `checked` state (always `false` in action items).
 * @slot - Label of the item. It can have an icon before the text.
 * @cssprop [--dile-menu-item-color=inherit] - Text color.
 * @cssprop [--dile-menu-item-background-color=transparent] - Background color.
 * @cssprop --dile-menu-item-hover-color - Text color on hover and keyboard focus. Defaults to `--dile-menu-item-color`.
 * @cssprop [--dile-menu-item-hover-background-color=rgba(128, 128, 128, 0.15)] - Background color on hover and keyboard focus.
 * @cssprop --dile-menu-item-current-color - Text color of the item with `aria-current`. Defaults to `--dile-menu-item-color`.
 * @cssprop [--dile-menu-item-current-background-color=rgba(128, 128, 128, 0.25)] - Background color of the item with `aria-current`.
 * @cssprop [--dile-menu-item-current-font-weight=bold] - Font weight of the item with `aria-current`.
 * @cssprop [--dile-menu-item-border-radius=0] - Border radius of the item.
 * @cssprop [--dile-menu-item-disabled-opacity=0.5] - Opacity of a disabled item.
 * @cssprop [--dile-menu-item-padding=0.5rem 0.75rem] - Padding of the item.
 * @cssprop [--dile-menu-item-font-size=0.875rem] - Font size.
 * @cssprop [--dile-menu-item-gap=0.5rem] - Space between the check mark, the icon and the text.
 * @cssprop [--dile-menu-item-icon-size=1.25em] - Size of the check mark and of the `dile-icon` elements in the slot.
 * @cssprop [--dile-menu-item-focus-outline=2px solid currentColor] - Outline on keyboard focus.
 * @csspart indicator - Space of the check mark, before the label.
 */
export class DileMenuItem extends LitElement {
  static get styles() {
    return css`
      :host {
        display: flex;
        position: relative;
        align-items: center;
        gap: var(--dile-menu-item-gap, 0.5rem);
        box-sizing: border-box;
        border-radius: var(--dile-menu-item-border-radius, 0);
        padding: var(--dile-menu-item-padding, 0.5rem 0.75rem);
        font-size: var(--dile-menu-item-font-size, 0.875rem);
        color: var(--dile-menu-item-color, inherit);
        background-color: var(--dile-menu-item-background-color, transparent);
        cursor: pointer;
        user-select: none;
        --dile-icon-size: var(--dile-menu-item-icon-size, 1.25em);
        --dile-icon-color: currentColor;
      }
      :host([hidden]) {
        display: none;
      }
      :host(:hover:not([disabled])),
      :host(:focus-visible) {
        color: var(--dile-menu-item-hover-color, var(--dile-menu-item-color, inherit));
        background-color: var(--dile-menu-item-hover-background-color, rgba(128, 128, 128, 0.15));
      }
      :host([aria-current]:not([aria-current="false"])) {
        color: var(--dile-menu-item-current-color, var(--dile-menu-item-color, inherit));
        background-color: var(--dile-menu-item-current-background-color, rgba(128, 128, 128, 0.25));
        font-weight: var(--dile-menu-item-current-font-weight, bold);
      }
      :host(:focus) {
        outline: none;
      }
      :host(:focus-visible) {
        outline: var(--dile-menu-item-focus-outline, 2px solid currentColor);
        outline-offset: -2px;
      }
      :host([disabled]) {
        opacity: var(--dile-menu-item-disabled-opacity, 0.5);
        cursor: not-allowed;
      }
      /* Action items only keep this space when the menu has items with a check mark,
         to align all the labels. The menu sets the property. */
      .indicator {
        display: var(--_dile-menu-indicator-display, none);
        flex: none;
        width: var(--dile-icon-size);
        height: var(--dile-icon-size);
      }
      .checkable {
        display: flex;
      }
      .radio {
        --dile-icon-size: calc(var(--dile-menu-item-icon-size, 1.25em) * 0.6);
        width: var(--dile-menu-item-icon-size, 1.25em);
        height: var(--dile-menu-item-icon-size, 1.25em);
        align-items: center;
        justify-content: center;
      }
      .label {
        display: flex;
        flex: 1;
        align-items: center;
        gap: var(--dile-menu-item-gap, 0.5rem);
        min-width: 0;
      }
      /* Covers the item, so it is a real link for the mouse: open in a new tab, context menu... */
      a {
        position: absolute;
        inset: 0;
        cursor: inherit;
        outline: none;
      }
    `;
  }

  static get properties() {
    return {
      /**
       * Type of the item: `"action"` runs something, `"checkbox"` toggles its `checked` state and
       * `"radio"` is checked alone in its group. Reflected.
       * @type {'action'|'checkbox'|'radio'}
       */
      type: { type: String, reflect: true },
      /** URL of the item. When set, activating an `"action"` item follows the link. */
      href: { type: String },
      /** `target` of the link (e.g. `_blank`). Only used with `href`. */
      target: { type: String },
      /** Value that identifies the item in the `dile-menu-item-selected` event. */
      value: { type: String },
      /** Whether a `checkbox` or `radio` item is checked. Ignored in action items. Reflected. */
      checked: { type: Boolean, reflect: true },
      /** Disables the item: it can't be activated, but the arrow keys still reach it, so screen readers can announce it. Reflected. */
      disabled: { type: Boolean, reflect: true },
    };
  }

  constructor() {
    super();
    this.type = 'action';
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.addEventListener('click', this._onClick);
    this.addEventListener('keydown', this._onKeydown);
  }

  connectedCallback() {
    super.connectedCallback();
    // The menu puts one of its items in the tab sequence.
    if (!this.hasAttribute('tabindex')) {
      this.setAttribute('tabindex', '-1');
    }
    this._syncAria();
  }

  updated() {
    this._syncAria();
  }

  render() {
    return html`
      <span class="indicator ${this._checkable ? `checkable ${this.type}` : ''}" part="indicator" aria-hidden="true">
        ${this._checkable && this.checked
          ? html`<dile-icon icon="${this.type === 'radio' ? 'material.fiber-manual-record' : 'material.check'}"></dile-icon>`
          : ''}
      </span>
      <span class="label"><slot></slot></span>
      ${this.href && !this._checkable && !this.disabled
        ? html`<a
            href="${this.href}"
            target="${ifDefined(this.target || undefined)}"
            tabindex="-1"
            aria-hidden="true"
            @focus="${this._onLinkFocus}"
          ></a>`
        : ''}
    `;
  }

  /** Activates the item, like a click of the user. With `href`, it follows the link. */
  click() {
    const link = this.shadowRoot?.querySelector('a');
    if (link) {
      link.click();
    } else {
      super.click();
    }
  }

  /** The focus belongs to the host, which has the role: a mouse click would leave it in the link. */
  _onLinkFocus() {
    this.focus({ preventScroll: true });
  }

  get _checkable() {
    return this.type in ROLES;
  }

  _syncAria() {
    this.setAttribute('role', ROLES[this.type] || 'menuitem');
    if (this._checkable) {
      this.setAttribute('aria-checked', String(this.checked));
    } else {
      this.removeAttribute('aria-checked');
    }
    if (this.disabled) {
      this.setAttribute('aria-disabled', 'true');
    } else {
      this.removeAttribute('aria-disabled');
    }
  }

  _onKeydown(e) {
    if (e.target !== this || e.defaultPrevented || (e.key !== 'Enter' && e.key !== ' ')) {
      return;
    }
    // Also avoids the scroll of the page with Space.
    e.preventDefault();
    // A key held down, like the Enter that opened the menu, activates nothing.
    if (!e.repeat) {
      // A real click, so whatever listens to clicks (closeOnClickInside of dile-menu-overlay,
      // the @click of the app) works with the keyboard too.
      this.click();
    }
  }

  _onClick(e) {
    if (this.disabled) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (this.type === 'checkbox') {
      this.checked = !this.checked;
    } else if (this.type === 'radio') {
      this.checked = true;
    }
    this.dispatchEvent(new CustomEvent('dile-menu-item-selected', {
      bubbles: true,
      composed: true,
      detail: {
        value: this.value,
        type: this.type,
        checked: this._checkable && this.checked,
      },
    }));
  }
}
