import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import '@dile/iconlib/dile-iconlib.js';

const HOST_FOCUS_ROLES = ['option', 'menuitem'];
const INTERACTIVE_TAGS = ['button', 'input', 'select', 'textarea', 'a', 'label', 'summary', 'dile-list-item'];
const INTERACTIVE_ROLES = ['button', 'link', 'checkbox', 'switch', 'radio', 'menuitem', 'option', 'tab', 'textbox'];

/**
 * Row of a list, with prefix, body and suffix areas. It can be a static row, a clickable
 * button-like row or a link (`href`). Works alone or inside a `dile-list`, which propagates
 * properties to its items and manages selection and keyboard navigation.
 *
 * @fires dile-list-item-click - When an enabled interactive item (`clickable`, `href`, or an option / menuitem) is clicked or activated with Enter / Space. Not fired for clicks on interactive controls placed inside the item. `detail`: `{ item, value, href, selected }`: the item element, its `value`, its `href` and its `selected` state. Bubbles and is composed.
 * @slot - Main body content of the item.
 * @slot prefix - Leading content (avatar, icon, checkbox...). Replaces the `icon-prefix` icon.
 * @slot leading - Alias of the `prefix` slot.
 * @slot suffix - Trailing content (timestamp, badge, action button, chevron...). Replaces the `icon-suffix` icon.
 * @slot trailing - Alias of the `suffix` slot.
 * @cssprop [--dile-list-item-bg=transparent] - Background color of the item.
 * @cssprop --dile-list-item-bg-hover - Background color on hover of clickable items and links. Defaults to `--dile-surface-hover-color`, then `#f5f5f5`.
 * @cssprop --dile-list-item-bg-active - Background color while pressed. Defaults to `--dile-surface-active-color`, then `#ebebeb`.
 * @cssprop --dile-list-item-bg-selected - Background color when selected. Defaults to `--dile-primary-light-color`, then `#e0f2fe`.
 * @cssprop [--dile-list-item-color=inherit] - Text color.
 * @cssprop --dile-list-item-selected-text-color - Text color when selected. Defaults to `--dile-on-primary-light-color`, then `#0369a1`.
 * @cssprop [--dile-list-item-text-align=left] - Text alignment of the body when `body-align` is not set.
 * @cssprop --dile-list-item-padding-y - Vertical padding. Defaults to `0.75rem` (`0.375rem` compact, `1.25rem` spacious).
 * @cssprop --dile-list-item-padding-x - Horizontal padding. Defaults to `1rem` (`0.75rem` compact, `1.25rem` spacious).
 * @cssprop --dile-list-item-gap - Gap between prefix, body and suffix. Defaults to `0.75rem` (`0.5rem` compact, `1rem` spacious).
 * @cssprop [--dile-list-item-border-radius=4px] - Border radius of the item.
 * @cssprop [--dile-list-item-divider-color=#e5e7eb] - Color of the divider line.
 * @cssprop [--dile-list-item-divider-width=1px] - Width of the divider line.
 * @cssprop [--dile-list-item-divider-style=solid] - Style of the divider line.
 * @cssprop [--dile-list-item-icon-size=1.25rem] - Size of the `icon-prefix` / `icon-suffix` icons.
 * @cssprop [--dile-list-item-icon-color=currentColor] - Color of the `icon-prefix` / `icon-suffix` icons.
 * @cssprop --dile-list-item-selected-icon-color - Color of the icons when selected. Defaults to `--dile-list-item-selected-text-color`, then `currentColor`.
 * @cssprop --dile-list-item-prefix-align - Vertical alignment (`align-self`) of the prefix, overriding `align`.
 * @cssprop --dile-list-item-suffix-align - Vertical alignment (`align-self`) of the suffix, overriding `align`.
 * @cssprop [--dile-list-item-transition-duration=0.15s] - Duration of the background and color transitions.
 * @cssprop [--dile-list-item-disabled-opacity=0.5] - Opacity when disabled.
 * @cssprop [--dile-list-item-focus-ring-color=#0284c7] - Color of the focus ring.
 * @cssprop [--dile-list-item-focus-ring-width=2px] - Width of the focus ring.
 * @cssprop [--dile-list-item-focus-ring-offset=-2px] - Offset of the focus ring.
 * @csspart item - Root element of the item (an `<a>` when `href` is set, a `<div>` otherwise).
 * @csspart prefix - Container of the prefix.
 * @csspart content - Wrapper of the body and the suffix.
 * @csspart body - Container of the main content, where `lines` clamping applies.
 * @csspart suffix - Container of the suffix.
 */
export class DileListItem extends LitElement {
  static get styles() {
    return css`
      :host {
        display: block;
        box-sizing: border-box;
        outline: none;
        --_padding-y: var(--dile-list-item-padding-y, 0.75rem);
        --_padding-x: var(--dile-list-item-padding-x, 1rem);
        --_gap: var(--dile-list-item-gap, 0.75rem);
        --_align: center;
        --_divider-border: var(--dile-list-item-divider-width, 1px) var(--dile-list-item-divider-style, solid) var(--dile-list-item-divider-color, #e5e7eb);
      }

      * {
        box-sizing: border-box;
      }

      :host([density="compact"]) {
        --_padding-y: var(--dile-list-item-padding-y, 0.375rem);
        --_padding-x: var(--dile-list-item-padding-x, 0.75rem);
        --_gap: var(--dile-list-item-gap, 0.5rem);
      }

      :host([density="comfortable"]) {
        --_padding-y: var(--dile-list-item-padding-y, 0.75rem);
        --_padding-x: var(--dile-list-item-padding-x, 1rem);
        --_gap: var(--dile-list-item-gap, 0.75rem);
      }

      :host([density="spacious"]) {
        --_padding-y: var(--dile-list-item-padding-y, 1.25rem);
        --_padding-x: var(--dile-list-item-padding-x, 1.25rem);
        --_gap: var(--dile-list-item-gap, 1rem);
      }

      :host([align="start"]) {
        --_align: flex-start;
      }

      :host([align="center"]) {
        --_align: center;
      }

      :host([align="end"]) {
        --_align: flex-end;
      }

      :host([divider]:not([divider="inset"]):not([divider="none"])) {
        border-bottom: var(--_divider-border);
      }

      .item {
        display: flex;
        box-sizing: border-box;
        width: 100%;
        margin: 0;
        text-decoration: none;
        color: var(--dile-list-item-color, inherit);
        background-color: var(--dile-list-item-bg, transparent);
        border-radius: var(--dile-list-item-border-radius, 4px);
        padding-top: var(--_padding-y);
        padding-bottom: var(--_padding-y);
        padding-left: var(--_padding-x);
        padding-right: var(--_padding-x);
        gap: var(--_gap);
        align-items: stretch;
        transition-property: background-color, color, border-color, box-shadow;
        transition-duration: var(--dile-list-item-transition-duration, 0.15s);
        transition-timing-function: ease;
        outline: none;
      }

      .item:focus-visible,
      :host(:focus-visible) .item {
        outline: var(--dile-list-item-focus-ring-width, 2px) solid var(--dile-list-item-focus-ring-color, #0284c7);
        outline-offset: var(--dile-list-item-focus-ring-offset, -2px);
      }

      :host([clickable]:not([disabled])) .item,
      :host([href]:not([href=""]):not([disabled])) .item {
        cursor: pointer;
        user-select: none;
      }

      :host([clickable]:not([disabled])) .item:hover,
      :host([href]:not([href=""]):not([disabled])) .item:hover {
        background-color: var(--dile-list-item-bg-hover, var(--dile-surface-hover-color, #f5f5f5));
      }

      :host([clickable]:not([disabled])) .item:active,
      :host([href]:not([href=""]):not([disabled])) .item:active {
        background-color: var(--dile-list-item-bg-active, var(--dile-surface-active-color, #ebebeb));
      }

      :host([selected]) .item {
        background-color: var(--dile-list-item-bg-selected, var(--dile-primary-light-color, #e0f2fe));
        color: var(--dile-list-item-selected-text-color, var(--dile-on-primary-light-color, #0369a1));
      }

      :host([disabled]) {
        opacity: var(--dile-list-item-disabled-opacity, 0.5);
        cursor: not-allowed;
      }

      :host([disabled]) .item {
        pointer-events: none;
      }

      .prefix {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        align-self: var(--dile-list-item-prefix-align, var(--_align));
      }

      .prefix[hidden],
      .suffix[hidden] {
        display: none !important;
      }

      .prefix dile-iconlib,
      .suffix dile-iconlib {
        --dile-icon-size: var(--dile-list-item-icon-size, 1.25rem);
        --dile-icon-color: var(--dile-list-item-icon-color, currentColor);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      :host([selected]) .prefix dile-iconlib,
      :host([selected]) .suffix dile-iconlib {
        --dile-icon-color: var(--dile-list-item-selected-icon-color, var(--dile-list-item-selected-text-color, currentColor));
      }

      .content {
        display: flex;
        flex: 1 1 auto;
        min-width: 0;
        align-items: stretch;
        gap: var(--_gap);
      }

      :host([divider="inset"]) .content {
        border-bottom: var(--_divider-border);
      }

      .body {
        flex: 1 1 auto;
        min-width: 0;
        align-self: center;
        text-align: var(--dile-list-item-text-align, left);
      }

      :host([body-align="left"]) .body {
        text-align: left;
      }

      :host([body-align="center"]) .body {
        text-align: center;
      }

      :host([body-align="right"]) .body {
        text-align: right;
      }

      .body ::slotted(p),
      .body ::slotted(h1),
      .body ::slotted(h2),
      .body ::slotted(h3),
      .body ::slotted(h4),
      .body ::slotted(h5),
      .body ::slotted(h6) {
        margin-top: 0;
        margin-bottom: 0;
      }

      :host([lines="1"]) .body {
        display: -webkit-box;
        -webkit-line-clamp: 1;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      :host([lines="2"]) .body {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      :host([lines]:not([lines="1"]):not([lines="2"]):not([lines="auto"]):not([lines=""])) .body {
        display: -webkit-box;
        -webkit-line-clamp: var(--_lines, 1);
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .suffix {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        align-self: var(--dile-list-item-suffix-align, var(--_align));
      }
    `;
  }

  static get properties() {
    return {
      /** `@dile/iconlib` icon in `"family.name"` format shown in the prefix. An empty value removes an icon propagated by the list. */
      iconPrefix: { type: String, attribute: 'icon-prefix' },
      /** `@dile/iconlib` icon in `"family.name"` format shown in the suffix. An empty value removes an icon propagated by the list. */
      iconSuffix: { type: String, attribute: 'icon-suffix' },
      /** Layout density: "compact", "comfortable", or "spacious". Unset behaves as "comfortable" */
      density: { type: String, reflect: true },
      /** Clamps the body text with an ellipsis after N lines: `"1"`, `"2"`, any number or `"auto"`. Unset behaves as `"auto"` (no clamping). */
      lines: { type: String, reflect: true },
      /** Vertical alignment of prefix and suffix: "center", "start", or "end". Unset behaves as "center" */
      align: { type: String, reflect: true },
      /** Text alignment of the body content: `"left"`, `"center"` or `"right"`. Unset uses `--dile-list-item-text-align`. */
      bodyAlign: { type: String, attribute: 'body-align', reflect: true },
      /** Bottom separator: boolean attribute (full), "full", "inset" or "none". Unset means no divider */
      divider: { type: String, reflect: true },
      /** Makes the item interactive like a button: pointer cursor, hover/active states, `role="button"` and Enter / Space activation. */
      clickable: { type: Boolean, reflect: true },
      /** Destination URL. When set, the item renders a native link (without `href` while disabled). */
      href: { type: String, reflect: true },
      /** Target of the link, e.g. `"_blank"`. */
      target: { type: String, reflect: true },
      /** Disables the interaction, sets `aria-disabled="true"` and removes the item from the tab order. */
      disabled: { type: Boolean, reflect: true },
      /** Shows the item as selected. Exposed as `aria-selected` for options, or `aria-current="true"` otherwise. Managed by `dile-list` in selection mode. */
      selected: { type: Boolean, reflect: true },
      /** Expanded state, exposed as `aria-expanded` when the item acts as a disclosure trigger. */
      expanded: { type: Boolean, reflect: true },
      /** Value of the item, used by `dile-list` for selection. */
      value: { type: String, reflect: true },
      /** `tabindex` of the focusable element of the item. Managed by `dile-list` for roving tabindex. */
      itemTabindex: { type: Number, attribute: 'item-tabindex' },
      /** Mirrors the host role attribute so the template reacts to role changes */
      _hostRole: { attribute: 'role' },
      /** Internal slot states */
      _hasPrefixSlot: { state: true },
      _hasSuffixSlot: { state: true },
    };
  }

  constructor() {
    super();
    this.clickable = false;
    this.disabled = false;
    this.selected = false;
    this.itemTabindex = 0;
    this._hasPrefixSlot = false;
    this._hasSuffixSlot = false;
    this._managesHostAria = false;

    this._handleKeyDown = this._handleKeyDown.bind(this);
    this._handleKeyUp = this._handleKeyUp.bind(this);
    this.addEventListener('keydown', this._handleKeyDown);
    this.addEventListener('keyup', this._handleKeyUp);
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'listitem');
    }
    this._checkLightDomSlots();
  }

  updated(changedProperties) {
    super.updated(changedProperties);
    if (changedProperties.has('lines')) {
      if (this.lines && this.lines !== 'auto' && this.lines !== '1' && this.lines !== '2') {
        this.style.setProperty('--_lines', String(this.lines));
      } else {
        this.style.removeProperty('--_lines');
      }
    }
    this._syncHostAria();
  }

  /** When the host acts as an option / menuitem it is the focusable, ARIA-bearing element. */
  _isHostFocusMode() {
    return HOST_FOCUS_ROLES.includes(this._hostRole);
  }

  _isInteractive() {
    return Boolean(this.clickable || this.href || this._isHostFocusMode());
  }

  _computedTabindex() {
    if (this.disabled) return -1;
    return this.itemTabindex !== undefined && this.itemTabindex !== null ? this.itemTabindex : 0;
  }

  _expandedValue() {
    return this.expanded !== undefined ? String(Boolean(this.expanded)) : undefined;
  }

  _syncHostAria() {
    if (this._isHostFocusMode()) {
      this.setAttribute('tabindex', String(this._computedTabindex()));
      if (this._hostRole === 'option') {
        this.setAttribute('aria-selected', this.selected ? 'true' : 'false');
      } else {
        this.removeAttribute('aria-selected');
      }
      this._toggleHostAttribute('aria-disabled', this.disabled ? 'true' : undefined);
      this._toggleHostAttribute('aria-expanded', this._expandedValue());
      this._managesHostAria = true;
    } else if (this._managesHostAria) {
      ['tabindex', 'aria-selected', 'aria-disabled', 'aria-expanded'].forEach((attr) => this.removeAttribute(attr));
      this._managesHostAria = false;
    }
  }

  _toggleHostAttribute(name, value) {
    if (value === undefined) {
      this.removeAttribute(name);
    } else {
      this.setAttribute(name, value);
    }
  }

  _checkLightDomSlots() {
    this._hasPrefixSlot = Boolean(this.querySelector(':scope > [slot="prefix"], :scope > [slot="leading"]'));
    this._hasSuffixSlot = Boolean(this.querySelector(':scope > [slot="suffix"], :scope > [slot="trailing"]'));
  }

  _handleSlotChange() {
    this._checkLightDomSlots();
  }

  /**
   * Focuses the item: the host when it acts as an option / menuitem, otherwise its inner focusable element.
   * @param {FocusOptions} [options] - Native focus options.
   */
  focus(options) {
    if (this._isHostFocusMode()) {
      super.focus(options);
      return;
    }
    const target = this.shadowRoot?.querySelector('.item');
    if (target) {
      target.focus(options);
    } else {
      super.focus(options);
    }
  }

  render() {
    const hasPrefix = Boolean(this._hasPrefixSlot || this.iconPrefix);
    const hasSuffix = Boolean(this._hasSuffixSlot || this.iconSuffix);
    const hostFocus = this._isHostFocusMode();
    // The inner element carries focus and ARIA state unless the host is an option / menuitem.
    const innerFocusable = this._isInteractive() && !hostFocus;
    const tabindex = this._computedTabindex();
    const innerDisabled = ifDefined(innerFocusable && this.disabled ? 'true' : undefined);
    const innerCurrent = ifDefined(innerFocusable && this.selected ? 'true' : undefined);
    const innerExpanded = ifDefined(innerFocusable ? this._expandedValue() : undefined);

    const contentTemplate = html`
      <div class="prefix" part="prefix" ?hidden="${!hasPrefix}">
        <slot name="prefix" @slotchange="${this._handleSlotChange}"><slot name="leading" @slotchange="${this._handleSlotChange}">${this.iconPrefix ? html`<dile-iconlib icon="${this.iconPrefix}" aria-hidden="true"></dile-iconlib>` : ''}</slot></slot>
      </div>
      <div class="content" part="content">
        <div class="body" part="body">
          <slot></slot>
        </div>
        <div class="suffix" part="suffix" ?hidden="${!hasSuffix}">
          <slot name="suffix" @slotchange="${this._handleSlotChange}"><slot name="trailing" @slotchange="${this._handleSlotChange}">${this.iconSuffix ? html`<dile-iconlib icon="${this.iconSuffix}" aria-hidden="true"></dile-iconlib>` : ''}</slot></slot>
        </div>
      </div>
    `;

    if (this.href) {
      return html`
        <a
          class="item"
          part="item"
          href="${ifDefined(this.disabled ? undefined : this.href)}"
          target="${ifDefined(this.target || undefined)}"
          rel="${ifDefined(this.target === '_blank' ? 'noopener noreferrer' : undefined)}"
          tabindex="${hostFocus ? -1 : tabindex}"
          aria-disabled="${innerDisabled}"
          aria-current="${innerCurrent}"
          aria-expanded="${innerExpanded}"
          @click="${this._handleItemClick}"
        >${contentTemplate}</a>
      `;
    }

    return html`
      <div
        class="item"
        part="item"
        role="${ifDefined(innerFocusable ? 'button' : undefined)}"
        tabindex="${ifDefined(innerFocusable ? tabindex : undefined)}"
        aria-disabled="${innerDisabled}"
        aria-current="${innerCurrent}"
        aria-expanded="${innerExpanded}"
        @click="${this._handleItemClick}"
      >${contentTemplate}</div>
    `;
  }

  /**
   * Returns true when the event started on an interactive control placed inside the item
   * (slotted buttons, inputs, links, nested list items...). Those controls own their events.
   */
  _isFromNestedControl(e) {
    const stop = this.shadowRoot.querySelector('.item');
    for (const el of e.composedPath()) {
      if (el === stop || el === this) return false;
      if (!(el instanceof Element)) continue;
      const tag = el.localName;
      const role = el.getAttribute('role');
      if (
        INTERACTIVE_TAGS.includes(tag) ||
        INTERACTIVE_ROLES.includes(role) ||
        el.isContentEditable ||
        (el.hasAttribute('tabindex') && el.tabIndex >= 0)
      ) {
        return true;
      }
    }
    return false;
  }

  /** True when the event originated on the item's own focus target (host or inner .item). */
  _isOwnFocusTarget(e) {
    const origin = e.composedPath()[0];
    return origin === this || origin === this.shadowRoot?.querySelector('.item');
  }

  _handleItemClick(e) {
    if (!this._isInteractive()) return;
    if (this.disabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (this._isFromNestedControl(e)) return;
    this._dispatchItemClick();
  }

  _dispatchItemClick() {
    this.dispatchEvent(new CustomEvent('dile-list-item-click', {
      bubbles: true,
      composed: true,
      detail: {
        item: this,
        value: this.value,
        href: this.href,
        selected: this.selected,
      }
    }));
  }

  _handleKeyDown(e) {
    if (this.disabled || !this._isInteractive() || !this._isOwnFocusTarget(e)) return;
    if (e.key === 'Enter') {
      if (!this.href) {
        e.preventDefault();
        this._dispatchItemClick();
      } else if (e.composedPath()[0] === this) {
        // Host has focus (option / menuitem mode): the native anchor won't receive the Enter key.
        e.preventDefault();
        this.shadowRoot.querySelector('a')?.click();
      }
    } else if (e.key === ' ') {
      // Prevent the page from scrolling; activation happens on keyup (button behaviour).
      e.preventDefault();
    }
  }

  _handleKeyUp(e) {
    if (this.disabled || !this._isInteractive() || !this._isOwnFocusTarget(e)) return;
    if (e.key === ' ') {
      e.preventDefault();
      if (this.href) {
        this.shadowRoot.querySelector('a')?.click();
      } else {
        this._dispatchItemClick();
      }
    }
  }
}
