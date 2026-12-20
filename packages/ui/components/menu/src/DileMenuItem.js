import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import '@dile/iconlib/material-icons/check.js';
import '@dile/iconlib/material-icons/chevron-right.js';
import '@dile/iconlib/material-icons/fiber-manual-record.js';
import '../../icon/icon.js';

const ROLES = {
  checkbox: 'menuitemcheckbox',
  radio: 'menuitemradio',
};

// Delays of the submenu with the mouse. The second one lets the pointer reach the submenu
// in diagonal, over other items.
const HOVER_OPEN_DELAY = 150;
const HOVER_CLOSE_DELAY = 300;

// Minimum distance between the submenu and the edges of the window.
const VIEWPORT_MARGIN = 8;

/**
 * Item of a `dile-menu`: an action, an option that can be checked or one option of a radio group,
 * depending on its `type`. With `href` it is a link, and with a `dile-menu` in the `submenu` slot it
 * opens that menu next to it, with the mouse, Enter, Space or the right arrow key. In a navigation, mark the item of the current
 * page with the `aria-current="page"` attribute. The host is the element with the role and the focus, so it also
 * dispatches a native `click` when it is activated with the keyboard. Inside a `dile-combobox` it is one of
 * its options: only `value`, `label`, `keywords`, `disabled` and the content are used.
 *
 * @fires dile-menu-item-selected - When the user activates the item, with the mouse or with Enter / Space, unless it is `disabled` or has a submenu. Also for a radio item that was already checked. Bubbles and is composed. `detail`: `{ value, type, checked }`, with the new `checked` state (always `false` in action items).
 * @slot - Label of the item. It can have an icon before the text.
 * @slot submenu - A `dile-menu` with more options. The item only opens it: its `type` and `href` are ignored.
 * @cssprop [--dile-menu-item-color=inherit] - Text color.
 * @cssprop [--dile-menu-item-background-color=transparent] - Background color.
 * @cssprop --dile-menu-item-hover-color - Text color on hover and keyboard focus. Defaults to `--dile-menu-item-color`.
 * @cssprop [--dile-menu-item-hover-background-color=rgba(128, 128, 128, 0.15)] - Background color on hover and keyboard focus.
 * @cssprop --dile-menu-item-current-color - Text color of the item with `aria-current`. Defaults to `--dile-menu-item-color`.
 * @cssprop [--dile-menu-item-current-background-color=rgba(128, 128, 128, 0.25)] - Background color of the item with `aria-current`.
 * @cssprop [--dile-menu-item-current-font-weight=bold] - Font weight of the item with `aria-current`.
 * @cssprop --dile-menu-item-selected-color - Text color of the chosen option of a `dile-combobox`. Defaults to `--dile-menu-item-color`.
 * @cssprop --dile-menu-item-selected-background-color - Background color of the chosen option of a `dile-combobox`, while it is not highlighted. Defaults to `--dile-menu-item-background-color`, then `transparent`.
 * @cssprop [--dile-menu-item-selected-font-weight=bold] - Font weight of the chosen option of a `dile-combobox`.
 * @cssprop [--dile-menu-item-border-radius=0] - Border radius of the item.
 * @cssprop [--dile-menu-item-disabled-opacity=0.5] - Opacity of a disabled item.
 * @cssprop [--dile-menu-item-padding=0.5rem 0.75rem] - Padding of the item.
 * @cssprop [--dile-menu-item-font-size=0.875rem] - Font size.
 * @cssprop [--dile-menu-item-gap=0.5rem] - Space between the check mark, the icon and the text.
 * @cssprop [--dile-menu-item-icon-size=1.25em] - Size of the check mark and of the `dile-icon` elements in the slot.
 * @cssprop [--dile-menu-item-focus-outline=2px solid currentColor] - Outline on keyboard focus.
 * @cssprop [--dile-menu-item-shortcut-color=inherit] - Color of the shortcut.
 * @cssprop [--dile-menu-item-shortcut-opacity=0.7] - Opacity of the shortcut.
 * @cssprop [--dile-menu-item-shortcut-font-size=0.9em] - Font size of the shortcut.
 * @cssprop --dile-menu-submenu-color - Text color of the submenu. Defaults to `--dile-menu-overlay-color`, then `#303030`.
 * @cssprop --dile-menu-submenu-background-color - Background color of the submenu. Defaults to `--dile-menu-overlay-background-color`, then `#fff`.
 * @cssprop --dile-menu-submenu-border-radius - Border radius of the submenu. Defaults to `--dile-menu-overlay-border-radius`, then `5px`.
 * @cssprop --dile-menu-submenu-box-shadow - Box shadow of the submenu. Defaults to `--dile-menu-overlay-box-shadow`, then `0 0 20px rgba(102, 102, 102, 0.5)`.
 * @cssprop [--dile-menu-submenu-min-width=180px] - Minimum width of the submenu.
 * @cssprop [--dile-menu-submenu-z-index=999] - `z-index` of the submenu.
 * @csspart indicator - Space of the check mark, before the label.
 * @csspart shortcut - The shortcut, after the label.
 * @csspart submenu-icon - The arrow of an item with a submenu.
 * @csspart submenu - The floating panel of the submenu.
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
      /* Indentation of the items of a group. The margin removes the gap after it. */
      :host::before {
        content: "";
        flex: none;
        width: var(--_dile-menu-item-indent, 0px);
        margin-inline-end: calc(-1 * var(--dile-menu-item-gap, 0.5rem));
      }
      :host([hidden]),
      :host([data-filtered-out]) {
        display: none;
      }
      /* Before the highlight, which has to be visible in the chosen option too. */
      :host([aria-selected="true"]) {
        color: var(--dile-menu-item-selected-color, var(--dile-menu-item-color, inherit));
        background-color: var(--dile-menu-item-selected-background-color, var(--dile-menu-item-background-color, transparent));
        font-weight: var(--dile-menu-item-selected-font-weight, bold);
      }
      /* The highlighted option of a combobox follows the pointer, so the hover has no style of its own. */
      :host(:hover:not([disabled], [role="option"])),
      :host([data-highlighted]),
      :host([aria-expanded="true"]),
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
      @media (forced-colors: active) {
        :host([data-highlighted]) {
          outline: 2px solid Highlight;
          outline-offset: -2px;
        }
      }
      :host([disabled]),
      :host([aria-disabled="true"]) {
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
      .shortcut {
        flex: none;
        padding-inline-start: 1rem;
        font-family: inherit;
        font-size: var(--dile-menu-item-shortcut-font-size, 0.9em);
        color: var(--dile-menu-item-shortcut-color, inherit);
        opacity: var(--dile-menu-item-shortcut-opacity, 0.7);
      }
      .submenu-icon {
        flex: none;
      }
      :host(:dir(rtl)) .submenu-icon {
        transform: scaleX(-1);
      }
      /* The submenu is inside of the item, so it resets the styles of its hover and current states.
         Fixed, to not be clipped by a container with scroll. Positioned by _positionSubmenu(). */
      .submenu {
        --_dile-menu-item-indent: 0px;
        display: none;
        position: fixed;
        box-sizing: border-box;
        z-index: var(--dile-menu-submenu-z-index, 999);
        width: max-content;
        min-width: var(--dile-menu-submenu-min-width, 180px);
        max-width: calc(100vw - 16px);
        max-height: calc(100vh - 16px);
        overflow-y: auto;
        color: var(--dile-menu-submenu-color, var(--dile-menu-overlay-color, #303030));
        background-color: var(--dile-menu-submenu-background-color, var(--dile-menu-overlay-background-color, #fff));
        border-radius: var(--dile-menu-submenu-border-radius, var(--dile-menu-overlay-border-radius, 5px));
        box-shadow: var(--dile-menu-submenu-box-shadow, var(--dile-menu-overlay-box-shadow, 0 0 20px rgba(102, 102, 102, 0.5)));
        font-weight: normal;
        cursor: default;
      }
      .submenu.opened {
        display: block;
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
      /**
       * Keyboard shortcut shown after the label, like `"⌘Z"`. It is only a text: your app handles the keys.
       * Set the standard `aria-keyshortcuts` attribute too, and screen readers announce it instead of the text.
       */
      shortcut: { type: String },
      /**
       * Text that a `dile-combobox` shows in its field when this option is chosen, for options with more
       * content, like a description. By default, the text of the item. Only used inside a `dile-combobox`.
       */
      label: { type: String },
      /**
       * Other words that find this option in a `dile-combobox`, separated by commas, like `"UK, England"`.
       * They are not shown. Only used inside a `dile-combobox`.
       */
      keywords: { type: String },
      _submenuOpened: { state: true },
      // The combobox that uses the item as an option, which also sets whether it is the selected one.
      _optionHost: { state: true },
      _selected: { state: true },
      // The combobox has reached its maximum, so the option can't be chosen for now.
      _locked: { state: true },
    };
  }

  constructor() {
    super();
    this.type = 'action';
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.shortcut = '';
    this.label = '';
    this.keywords = '';
    this._optionHost = null;
    this._selected = false;
    this._locked = false;
    this._submenuOpened = false;
    this._focusSubmenu = false;
    this._hoverTimer = null;
    this._repositionSubmenu = () => this._positionSubmenu();
    this.addEventListener('click', this._onClick);
    this.addEventListener('keydown', this._onKeydown);
    this.addEventListener('focusout', this._onFocusout);
    this.addEventListener('pointerenter', this._onPointerenter);
    this.addEventListener('pointerleave', this._onPointerleave);
    this.addEventListener('dile-menu-item-selected', this._onSubmenuItemSelected);
  }

  connectedCallback() {
    super.connectedCallback();
    // The menu puts one of its items in the tab sequence.
    if (!this.hasAttribute('tabindex')) {
      this.setAttribute('tabindex', '-1');
    }
    this._syncAria();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._closeSubmenu();
  }

  willUpdate(changedProperties) {
    if (changedProperties.has('disabled') && this.disabled) {
      this._closeSubmenu({ returnFocus: true });
    }
  }

  updated(changedProperties) {
    this._syncAria();
    if (['value', 'label', 'keywords', 'disabled'].some((prop) => changedProperties.has(prop))) {
      this._optionHost?._onOptionChanged();
    }
    if (changedProperties.has('_submenuOpened') && this._submenuOpened) {
      this._positionSubmenu();
      if (this._focusSubmenu) {
        this._submenu?.focus();
      }
    }
  }

  render() {
    return html`
      <span class="indicator ${this._checkable ? `checkable ${this.type}` : ''}" part="indicator" aria-hidden="true">
        ${this._selected ? html`<dile-icon icon="material.check"></dile-icon>` : ''}
        ${this._checkable && this.checked
          ? html`<dile-icon icon="${this.type === 'radio' ? 'material.fiber-manual-record' : 'material.check'}"></dile-icon>`
          : ''}
      </span>
      <span class="label"><slot></slot></span>
      ${this.shortcut
        ? html`<kbd
            class="shortcut"
            part="shortcut"
            dir="ltr"
            aria-hidden="${ifDefined(this.hasAttribute('aria-keyshortcuts') ? 'true' : undefined)}"
          >${this.shortcut}</kbd>`
        : ''}
      ${this._submenu
        ? html`<dile-icon class="submenu-icon" part="submenu-icon" icon="material.chevron-right" aria-hidden="true"></dile-icon>`
        : ''}
      <div class="submenu ${this._submenuOpened ? 'opened' : ''}" part="submenu" role="none">
        <slot name="submenu" @slotchange="${this._onSubmenuSlotchange}"></slot>
      </div>
      ${this.href && !this._optionHost && !this._checkable && !this._submenu && !this.disabled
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
    return this.type in ROLES && !this._submenu && !this._optionHost;
  }

  get _submenu() {
    if (this._optionHost) {
      return null;
    }
    return [...this.children].find((element) => element.slot === 'submenu') || null;
  }

  /** Text of the label, without the one of the submenu. */
  get _labelText() {
    const submenu = this._submenu;
    return [...this.childNodes]
      .filter((node) => node !== submenu && node.nodeType !== Node.COMMENT_NODE)
      .map((node) => node.textContent)
      .join('')
      .trim();
  }

  _syncAria() {
    if (this._optionHost) {
      // The focus stays in the field of the combobox.
      this.removeAttribute('tabindex');
      this.setAttribute('role', 'option');
      this.setAttribute('aria-selected', String(this._selected));
    } else {
      if (this.getAttribute('role') === 'option') {
        this.setAttribute('tabindex', '-1');
        this.removeAttribute('aria-selected');
      }
      this.setAttribute('role', this._checkable ? ROLES[this.type] : 'menuitem');
    }
    this._syncSubmenuAria();
    if (this._checkable) {
      this.setAttribute('aria-checked', String(this.checked));
    } else {
      this.removeAttribute('aria-checked');
    }
    if (this.disabled || (this._optionHost && this._locked)) {
      this.setAttribute('aria-disabled', 'true');
    } else {
      this.removeAttribute('aria-disabled');
    }
  }

  _syncSubmenuAria() {
    const submenu = this._submenu;
    if (submenu) {
      this.setAttribute('aria-haspopup', 'menu');
      this.setAttribute('aria-expanded', String(this._submenuOpened));
      if (this._namedSubmenu === submenu || !(submenu.hasAttribute('aria-label') || submenu.hasAttribute('aria-labelledby'))) {
        this._namedSubmenu = submenu;
        submenu.setAttribute('aria-label', this._labelText);
      }
    } else if (this._hadSubmenu) {
      this.removeAttribute('aria-haspopup');
      this.removeAttribute('aria-expanded');
    }
    this._hadSubmenu = Boolean(submenu);
    // An opened submenu is content of the item, and its options would be read as part of the name.
    if (submenu && this._submenuOpened) {
      if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) {
        this._ownLabel = true;
        this.setAttribute('aria-label', this._labelText);
      }
    } else if (this._ownLabel) {
      this._ownLabel = false;
      this.removeAttribute('aria-label');
    }
  }

  _onSubmenuSlotchange() {
    if (!this._submenu) {
      this._closeSubmenu();
    }
    this.requestUpdate();
  }

  _openSubmenu({ focus = false } = {}) {
    clearTimeout(this._hoverTimer);
    if (!this._submenu || this.disabled) {
      return;
    }
    if (this._submenuOpened) {
      if (focus) {
        this._submenu.focus();
      }
      return;
    }
    const siblings = this.parentElement?.closest('dile-menu')?._items || [];
    siblings.forEach((item) => {
      if (item !== this) {
        item._closeSubmenu({ returnFocus: true });
      }
    });
    this._focusSubmenu = focus;
    this._submenuOpened = true;
    window.addEventListener('scroll', this._repositionSubmenu, true);
    window.addEventListener('resize', this._repositionSubmenu);
  }

  /** With `returnFocus`, the item takes the focus if it was in the submenu. */
  _closeSubmenu({ returnFocus = false } = {}) {
    clearTimeout(this._hoverTimer);
    if (!this._submenuOpened) {
      return;
    }
    if (returnFocus && this._submenuHasFocus) {
      this.focus();
    }
    this._submenuOpened = false;
    window.removeEventListener('scroll', this._repositionSubmenu, true);
    window.removeEventListener('resize', this._repositionSubmenu);
  }

  get _submenuHasFocus() {
    return Boolean(this._submenu?.contains(this.getRootNode().activeElement));
  }

  /** Places the submenu after the item, or before it when there is no room, always inside the window. */
  _positionSubmenu() {
    const panel = this.shadowRoot.querySelector('.submenu');
    // The origin of a fixed element is not the window when an ancestor has a transform.
    panel.style.left = '0px';
    panel.style.top = '0px';
    const origin = panel.getBoundingClientRect();
    const item = this.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    const right = item.right;
    const left = item.left - origin.width;
    const fitsRight = right + origin.width <= clientWidth - VIEWPORT_MARGIN;
    const fitsLeft = left >= VIEWPORT_MARGIN;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const x = (rtl ? fitsLeft || !fitsRight : !fitsRight && fitsLeft) ? left : right;
    // The first option is in front of the item.
    const firstItem = this._submenu?.querySelector('dile-menu-item');
    const y = item.top - (firstItem ? firstItem.getBoundingClientRect().top - origin.top + panel.scrollTop : 0);
    const clamp = (value, max) => Math.max(VIEWPORT_MARGIN, Math.min(value, max - VIEWPORT_MARGIN));
    panel.style.left = `${clamp(x, clientWidth - origin.width) - origin.left}px`;
    panel.style.top = `${clamp(y, clientHeight - origin.height) - origin.top}px`;
  }

  _onPointerenter(e) {
    if (e.pointerType === 'touch' || !this._submenu) {
      return;
    }
    clearTimeout(this._hoverTimer);
    this._hoverTimer = setTimeout(() => this._openSubmenu(), HOVER_OPEN_DELAY);
  }

  _onPointerleave(e) {
    clearTimeout(this._hoverTimer);
    if (e.pointerType === 'touch' || !this._submenuOpened) {
      return;
    }
    this._hoverTimer = setTimeout(() => {
      // A pointer moved by accident doesn't interrupt who is using the submenu with the keyboard.
      if (!this._submenuHasFocus) {
        this._closeSubmenu();
      }
    }, HOVER_CLOSE_DELAY);
  }

  _onFocusout(e) {
    if (!this.contains(e.relatedTarget)) {
      this._closeSubmenu();
    }
  }

  /** An action ends the use of the submenu. The options keep it opened, to change several in a row. */
  _onSubmenuItemSelected(e) {
    if (e.target !== this && e.detail.type === 'action') {
      this._closeSubmenu({ returnFocus: true });
    }
  }

  _onKeydown(e) {
    if (e.defaultPrevented || this._optionHost) {
      return;
    }
    if (this._submenu && this._onSubmenuKeydown(e)) {
      e.preventDefault();
      // Escape only closes the submenu, not the overlay or the modal that contains the menu.
      e.stopPropagation();
      return;
    }
    if (e.target !== this || (e.key !== 'Enter' && e.key !== ' ')) {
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

  /** Handles the keys pressed in the item or in its submenu. Returns whether the key was used. */
  _onSubmenuKeydown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) {
      return false;
    }
    const inItem = e.target === this;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const openKey = rtl ? 'ArrowLeft' : 'ArrowRight';
    const closeKey = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (inItem && !this.disabled && (e.key === openKey || ((e.key === 'Enter' || e.key === ' ') && !e.repeat))) {
      this._openSubmenu({ focus: true });
      return true;
    }
    if (this._submenuOpened && (e.key === 'Escape' || e.key === closeKey)) {
      this._closeSubmenu({ returnFocus: true });
      return true;
    }
    if (inItem && e.key === 'Tab') {
      // A submenu opened with the mouse is not the next tab stop.
      this._closeSubmenu();
    }
    return false;
  }

  _onClick(e) {
    const submenu = this._submenu;
    if (submenu?.contains(e.target)) {
      return;
    }
    if (this.disabled) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (submenu) {
      // It is not an activation, so it doesn't close a dile-menu-overlay with closeOnClickInside.
      e.stopPropagation();
      // Without hover, a second tap is the way to close it.
      if (this._submenuOpened && e.pointerType === 'touch') {
        this._closeSubmenu({ returnFocus: true });
      } else {
        // Without detail it is not a click of the pointer: it comes from a screen reader or from code.
        this._openSubmenu({ focus: e.detail === 0 });
      }
      return;
    }
    if (this._optionHost) {
      this._optionHost._onOptionClick(this);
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
