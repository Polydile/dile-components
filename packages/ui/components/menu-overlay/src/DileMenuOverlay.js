import { LitElement, html, css } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { DileOverlay } from "../../../mixins/overlay/index.js"
import { DileCloseDocumentClick } from "../../../mixins/close-document-click/index.js";

// Values of aria-haspopup that match a panel role.
const HASPOPUP_ROLES = ['menu', 'listbox', 'tree', 'grid', 'dialog'];

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

// First focusable element in the flat tree of the given nodes: it enters open shadow roots
// and follows slots to their assigned elements.
function findFirstFocusable(nodes) {
  for (const node of nodes) {
    if (node.localName === 'slot') {
      const found = findFirstFocusable(node.assignedElements({ flatten: true }));
      if (found) return found;
      continue;
    }
    if (node.matches(FOCUSABLE_SELECTOR) && (!node.checkVisibility || node.checkVisibility())) {
      return node;
    }
    const found = findFirstFocusable(node.shadowRoot ? node.shadowRoot.children : node.children);
    if (found) return found;
  }
  return null;
}

/**
 * Dropdown panel: clicking the element in the `trigger` slot opens the `content` slot in a floating
 * overlay positioned near the trigger. It closes with Escape, a click outside, the trigger or `close()`,
 * returns the focus when it closes, and can manage the ARIA attributes of the trigger.
 *
 * @fires dile-overlay-ready - When the opening animation has finished and the content can receive the focus (after `dile-overlay-opened`). Use it to move the focus into the menu. No `detail`. Bubbles and is composed.
 * @fires overlay-ready - Deprecated: same as `dile-overlay-ready`, dispatched too during 4.x. Removed in the next major version.
 * @slot trigger - Element the user clicks to toggle the overlay. Use a focusable element, like a `<button>`, for keyboard access.
 * @slot content - Content of the overlay panel.
 * @cssprop [--dile-menu-overlay-color=#303030] - Text color of the panel.
 * @cssprop [--dile-menu-overlay-background-color=#fff] - Background color of the panel.
 * @cssprop [--dile-menu-overlay-z-index=999] - `z-index` of the panel.
 * @cssprop [--dile-menu-overlay-border-radius=5px] - Border radius of the panel.
 * @cssprop [--dile-menu-overlay-width=280px] - Width of the panel.
 * @cssprop [--dile-menu-overlay-max-width=300px] - Maximum width of the panel.
 * @cssprop [--dile-menu-overlay-max-height=calc(100vh - 20px)] - Maximum height of the panel; the content scrolls beyond it.
 * @cssprop [--dile-menu-overlay-box-shadow=0 0 20px rgba(102, 102, 102, 0.5)] - Box shadow of the panel.
 * @cssprop [--dile-menu-overlay-padding=1px] - Padding of the panel.
 * @cssprop [--dile-menu-overlay-transition=ease 0.5s] - Transition of the open / close animation.
 * @cssprop [--dile-menu-overlay-arrow-size=8px] - Height of the arrow shown with `arrow` (its base is twice as wide).
 * @cssprop --dile-menu-overlay-arrow-color - Color of the arrow. Defaults to `--dile-menu-overlay-background-color`, then `#fff`.
 * @cssprop --dile-menu-overlay-arrow-filter - CSS `filter` of the arrow. Defaults to a thin `drop-shadow()` cast away from the panel, like `drop-shadow(0 -1px 1px rgba(0, 0, 0, 0.15))` when the arrow points up, so it shows on backgrounds of its own color. `none` removes it.
 * @csspart arrow - The arrow shown with `arrow`, pointing to the trigger.
 */
export class DileMenuOverlay extends DileOverlay(DileCloseDocumentClick(LitElement)) {
  static get styles() {
    return css`
      :host {
        display: inline-block;
        position: relative;
        box-sizing: border-box;
      }
      #overlay {
        box-sizing: border-box;
        color: var(--dile-menu-overlay-color, #303030);
        z-index: var(--dile-menu-overlay-z-index, 999);
        background-color: var(--dile-menu-overlay-background-color, #fff);
        border-radius: var(--dile-menu-overlay-border-radius, 5px);
        width: var(--dile-menu-overlay-width, 280px);
        max-width: var(--dile-menu-overlay-max-width, 300px);
        max-height: var(--dile-menu-overlay-max-height, calc(100vh - 20px));
        overflow-y: auto;
        box-shadow: var(--dile-menu-overlay-box-shadow, 0 0 20px rgba(102, 102, 102, 0.5));
        padding: var(--dile-menu-overlay-padding, 1px);
        display: none;
        position: absolute;
        opacity: 0;
        transition: var(--dile-menu-overlay-transition, ease 0.5s);
        transition-property: transform, opacity;
        transform: translateY(-10px);
      }
      #overlay.opened {
        opacity: 1;
        /* none instead of translateY(0): a transform would be the containing block of the
           fixed overlays nested inside, which would be misplaced and clipped. */
        transform: none;
      }
      #trigger {
        display: flex;
      }
      /* The arrow is a sibling of the panel, not a child: a panel with overflow (like the
         popover's) would clip it. It is positioned in viewport pixels by _positionArrow(). */
      #arrow {
        --_arrow-size: var(--dile-menu-overlay-arrow-size, 8px);
        display: none;
        position: fixed;
        z-index: var(--dile-menu-overlay-z-index, 999);
        pointer-events: none;
        opacity: 0;
        transition: var(--dile-menu-overlay-transition, ease 0.5s);
        transition-property: transform, opacity;
        transform: translateY(-10px);
      }
      #arrow.opened {
        opacity: 1;
        transform: none;
      }
      /* The triangle is the inner element: a filter (like a drop-shadow) on the clipped element
         itself would be clipped away, so the filter goes on #arrow. */
      #arrow span {
        display: block;
        width: 100%;
        height: 100%;
        background-color: var(--dile-menu-overlay-arrow-color, var(--dile-menu-overlay-background-color, #fff));
      }
      /* left / top is the point of the panel edge in front of the trigger centre; the margins
         move the arrow out of the panel, overlapping its edge by 1px to avoid a seam. */
      #arrow[data-placement="bottom"],
      #arrow[data-placement="top"] {
        display: block;
        width: calc(var(--_arrow-size) * 2);
        height: var(--_arrow-size);
        margin-left: calc(var(--_arrow-size) * -1);
      }
      #arrow[data-placement="left"],
      #arrow[data-placement="right"] {
        display: block;
        width: var(--_arrow-size);
        height: calc(var(--_arrow-size) * 2);
        margin-top: calc(var(--_arrow-size) * -1);
      }
      #arrow[data-placement="bottom"] {
        margin-top: calc(1px - var(--_arrow-size));
        filter: var(--dile-menu-overlay-arrow-filter, drop-shadow(0 -1px 1px rgba(0, 0, 0, 0.15)));
      }
      #arrow[data-placement="bottom"] span {
        clip-path: polygon(50% 0, 100% 100%, 0 100%);
      }
      #arrow[data-placement="top"] {
        margin-top: -1px;
        filter: var(--dile-menu-overlay-arrow-filter, drop-shadow(0 1px 1px rgba(0, 0, 0, 0.15)));
      }
      #arrow[data-placement="top"] span {
        clip-path: polygon(0 0, 100% 0, 50% 100%);
      }
      #arrow[data-placement="right"] {
        margin-left: calc(1px - var(--_arrow-size));
        filter: var(--dile-menu-overlay-arrow-filter, drop-shadow(-1px 0 1px rgba(0, 0, 0, 0.15)));
      }
      #arrow[data-placement="right"] span {
        clip-path: polygon(0 50%, 100% 0, 100% 100%);
      }
      #arrow[data-placement="left"] {
        margin-left: -1px;
        filter: var(--dile-menu-overlay-arrow-filter, drop-shadow(1px 0 1px rgba(0, 0, 0, 0.15)));
      }
      #arrow[data-placement="left"] span {
        clip-path: polygon(0 0, 100% 50%, 0 100%);
      }
    `;
  }

  static get properties() {
    return {
      /** Closes the overlay when the user clicks inside the panel. Attribute: `closeonclickinside`. */
      closeOnClickInside: { type: Boolean },
      /** Whether the overlay is opened or opening. Setting it opens or closes the overlay. */
      opened: { type: Boolean, reflect: true },
      /** Keeps the overlay opened when the user clicks outside of it. */
      disableCloseOnClickOutside: { type: Boolean },
      /** Takes the overlay out of the exclusivity: opening it does not close other overlays and other overlays do not close it. */
      allowMultiple: { type: Boolean },
      /** Sets aria-expanded, aria-haspopup (from `panelRole` or the role of the content) and aria-controls on the slotted trigger element. */
      triggerAria: { type: Boolean },
      /** Role of the panel, like "dialog". Empty for no role. */
      panelRole: { type: String },
      /** Accessible name of the panel (aria-label). */
      panelLabel: { type: String },
      /** Where the focus goes when the overlay opens: "none", "first" (first focusable element of the content) or "panel". */
      focusOnOpen: { type: String },
      /** Closes the overlay when the focus moves to an element outside of it. */
      closeOnFocusOut: { type: Boolean },
      /**
       * Shows an arrow on the edge of the panel, pointing to the trigger. It follows the panel when it
       * flips to the other side of the trigger or is moved to fit in the viewport, and is hidden when
       * the panel is not next to the trigger. Adds 10px between the trigger and the panel with
       * `verticalAlign="top"` and `horizontalAlign` `left` / `right`, where they touch by default.
       */
      arrow: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.closeOnClickInside = false;
    this.opened = false;
    this.disableCloseOnClickOutside = false;
    this.allowMultiple = false;
    this.triggerAria = false;
    this.panelRole = '';
    this.panelLabel = '';
    this.focusOnOpen = 'none';
    this.closeOnFocusOut = false;
    this.arrow = false;
    this._escKeydownHandler = this._onEscKeydown.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    // In the capture phase, so an opened menu gets the key before the layers that contain it, like a modal.
    window.addEventListener('keydown', this._escKeydownHandler, true);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('keydown', this._escKeydownHandler, true);
  }

  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    // The app changed the opened property. Before the first render there is no panel yet:
    // firstUpdated() handles an opened attribute in the initial markup.
    if (changedProperties.has('opened') && this.overlay) {
      this._syncOpenedState();
    }
  }

  firstUpdated(changedProperties) {
    super.firstUpdated(changedProperties);
    this._syncOpenedState();
  }

  _syncOpenedState() {
    if (this.opened && !this._isOpen()) {
      this.open();
    } else if (!this.opened && this._isOpen()) {
      this.close();
    }
  }

  updated(changedProperties) {
    super.updated(changedProperties);
    if (changedProperties.has('_overlayClass') && this._overlayClass === 'opened') {
      for (const name of ['dile-overlay-ready', 'overlay-ready']) {
        // 'overlay-ready' is the deprecated name, dispatched too during 4.x.
        this.dispatchEvent(new CustomEvent(name, {
          bubbles: true,
          composed: true,
        }));
      }
      this._applyFocusOnOpen();
    }
    if (['opened', 'triggerAria', 'panelRole'].some((prop) => changedProperties.has(prop))) {
      this._syncTriggerAria();
    }
    if (changedProperties.has('arrow') && changedProperties.get('arrow') !== undefined && this._isOpen()) {
      // The arrow changes the gap with the trigger, and a new arrow element needs its position.
      this.updatePosition();
    }
  }

  render() {
    return html`
      <span @click="${this.toggle}" id="trigger">
        <slot name="trigger" @slotchange="${this._syncTriggerAria}"></slot>
      </span>
      <div
        id="overlay"
        class="${this._overlayClass}"
        ?inert="${!this._overlayClass && !this._opening}"
        role="${ifDefined(this.panelRole || undefined)}"
        aria-label="${ifDefined(this.panelLabel || undefined)}"
        tabindex="${ifDefined(this.focusOnOpen && this.focusOnOpen !== 'none' ? '-1' : undefined)}"
        @click="${this.clickHandler}"
        @keydown="${this._onOverlayKeydown}"
        @focusout="${this._onOverlayFocusout}"
      >
        <slot name="content" @slotchange="${this._syncTriggerAria}"></slot>
      </div>
      ${this.arrow
        ? html`<div id="arrow" part="arrow" class="${this._overlayClass}" aria-hidden="true"><span></span></div>`
        : ''}
    `;
  }

  /**
   * Opens the overlay and sets `opened` to `true`. The element that has the focus is remembered,
   * so the focus can return to it when the overlay closes.
   */
  open() {
    if (!this._isOpen()) {
      this._focusBeforeOpen = this._getActiveElement();
    }
    // Before super.open(), so listeners of dile-overlay-opened read the new state.
    this.opened = true;
    super.open();
  }

  /**
   * Closes the overlay. If the focus was inside the panel, it returns to the element
   * that had it before opening (or to the trigger), so it is never lost in a hidden panel.
   */
  close() {
    const wasOpen = this._isOpen();
    // Before super.close(), so listeners of dile-overlay-closed read the new state.
    this.opened = false;
    super.close();
    if (wasOpen) {
      this._returnFocus();
    }
  }

  /**
   * Computes the position of the overlay (see `DileOverlay`) and places the arrow, if any.
   */
  updatePosition() {
    super.updatePosition();
    this._positionArrow();
  }

  _triggerGap() {
    return this.arrow ? 10 : 0;
  }

  _positionArrow() {
    const arrow = this.shadowRoot?.getElementById('arrow');
    const position = this._overlayPosition;
    if (!arrow || !position) {
      return;
    }
    const { placement, top, left, width, height, triggerX, triggerY } = position;
    const vertical = placement === 'top' || placement === 'bottom';
    const edgeLength = vertical ? width : height;
    const triggerOffset = vertical ? triggerX : triggerY;
    // Without a side, or with the trigger centre beyond the panel edge (a panel placed diagonally,
    // like horizontalAlign="right" with verticalAlign="bottom"), the arrow would point to nothing.
    if (!placement || triggerOffset < 0 || triggerOffset > edgeLength) {
      arrow.removeAttribute('data-placement');
      return;
    }
    arrow.dataset.placement = placement;
    // Keep the base of the arrow inside the straight part of the edge, out of the rounded corners.
    const halfBase = (vertical ? arrow.offsetWidth : arrow.offsetHeight) / 2;
    const radius = parseFloat(getComputedStyle(this.overlay).borderTopLeftRadius) || 0;
    const min = halfBase + radius;
    const max = edgeLength - halfBase - radius;
    const offset = min > max ? edgeLength / 2 : Math.min(Math.max(triggerOffset, min), max);
    // In viewport pixels, minus the origin of the fixed elements (an ancestor with a transform).
    const origin = this._fixedOrigin;
    if (vertical) {
      arrow.style.left = `${left + offset - origin.left}px`;
      arrow.style.top = `${(placement === 'bottom' ? top : top + height) - origin.top}px`;
    } else {
      arrow.style.top = `${top + offset - origin.top}px`;
      arrow.style.left = `${(placement === 'right' ? left : left + width) - origin.left}px`;
    }
  }

  closeFromDocumentClick() {
    if (!this.disableCloseOnClickOutside) {
      super.closeFromDocumentClick();
    }
  }

  _isOpen() {
    return this._opening || this._overlayClass === 'opened';
  }

  get _triggerElement() {
    return this.shadowRoot?.querySelector('slot[name="trigger"]')?.assignedElements()[0] || null;
  }

  get _contentElement() {
    return this.shadowRoot?.querySelector('slot[name="content"]')?.assignedElements()[0] || null;
  }

  _getActiveElement() {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement) {
      active = active.shadowRoot.activeElement;
    }
    return active;
  }

  _returnFocus() {
    // Only when the focus is still inside: a consumer listening to dile-overlay-closed may
    // have moved it already, and a click outside has already put it somewhere else.
    if (!this.overlay?.matches(':focus-within')) {
      return;
    }
    const previous = this._focusBeforeOpen;
    const target = previous?.isConnected && previous !== document.body && !this.overlay.contains(previous) && !this._contentElement?.contains(previous)
      ? previous
      : this._triggerElement;
    target?.focus();
  }

  _applyFocusOnOpen() {
    if (this.focusOnOpen === 'first') {
      const content = this.shadowRoot.querySelector('slot[name="content"]').assignedElements({ flatten: true });
      (findFirstFocusable(content) || this.overlay).focus();
    } else if (this.focusOnOpen === 'panel') {
      this.overlay.focus();
    }
  }

  _syncTriggerAria() {
    const target = this.triggerAria ? this._triggerElement : null;
    if (this._ariaTrigger && this._ariaTrigger !== target) {
      ['aria-expanded', 'aria-haspopup', 'aria-controls'].forEach((attr) => this._ariaTrigger.removeAttribute(attr));
    }
    this._ariaTrigger = target;
    if (!target) {
      return;
    }
    target.setAttribute('aria-expanded', this.opened ? 'true' : 'false');
    // Without a panel role, the popup is the content itself when it has one of those roles, like dile-menu.
    const popupRole = this.panelRole || this._contentElement?.getAttribute('role');
    if (HASPOPUP_ROLES.includes(popupRole)) {
      target.setAttribute('aria-haspopup', popupRole);
    } else {
      target.removeAttribute('aria-haspopup');
    }
    const contentName = this._contentElement?.localName;
    if (contentName?.includes('-') && !customElements.get(contentName)) {
      // Its role is unknown until the element is defined.
      customElements.whenDefined(contentName).then(() => this._syncTriggerAria());
    }
    // An id reference only works inside the same tree: the slotted content is a sibling of
    // the trigger, the panel lives in the shadow root, so the content is referenced if it has an id.
    const contentId = this._contentElement?.id;
    if (contentId) {
      target.setAttribute('aria-controls', contentId);
    } else {
      target.removeAttribute('aria-controls');
    }
  }

  _onEscKeydown(e) {
    if (e.key !== 'Escape' || this._overlayClass !== 'opened') {
      return;
    }
    // A key pressed inside the menu is handled when it bubbles up to the overlay,
    // so the content can consume it first by calling preventDefault().
    if (e.composedPath().includes(this.overlay)) {
      return;
    }
    this._closeOnEsc(e);
  }

  _onOverlayKeydown(e) {
    if (e.key !== 'Escape' || this._overlayClass !== 'opened' || e.defaultPrevented) {
      return;
    }
    this._closeOnEsc(e);
  }

  _closeOnEsc(e) {
    // Only the menu closes: a modal or drawer that contains it stays opened until the next Escape.
    // preventDefault() also cancels the close request of a native <dialog> (dile-modal).
    e.preventDefault();
    e.stopPropagation();
    this.close();
  }

  _onOverlayFocusout(e) {
    if (!this.closeOnFocusOut || !this._isOpen()) {
      return;
    }
    // Without a related target the focus went nowhere (a click on a non focusable area),
    // which is the job of the click outside.
    const next = e.relatedTarget;
    if (!next || this.contains(next) || this.shadowRoot.contains(next)) {
      return;
    }
    this.close();
  }

  /** @private Handles clicks inside the panel: they don't close it unless `closeOnClickInside` is set. */
  clickHandler(e) {
    if(! this.closeOnClickInside) {
      e.stopPropagation();
    }
  }
}
