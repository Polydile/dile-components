import { LitElement, html, css } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import '../../icon/icon.js';
import '@dile/iconlib/material-icons/clear.js';
import { raiseTopLayerPopovers } from '../../../lib/top-layer/top-layer.js';
import { dileText } from '../../../lib/language/texts.js';

// Opened modals, in opening order. Used to lock the page scroll while any modal is opened.
const openedModals = [];
// Inline styles of the document before locking the page scroll.
let scrollLockBackup = null;

// Locks the page scroll while any modal is opened.
function updateScrollLock() {
  const root = document.documentElement;
  if (openedModals.length && !scrollLockBackup) {
    const scrollbarWidth = window.innerWidth - root.clientWidth;
    scrollLockBackup = {
      overflow: root.style.overflow,
      paddingRight: root.style.paddingRight,
    };
    root.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      // Avoids the layout shift caused by the scrollbar disappearing.
      const paddingRight = parseFloat(getComputedStyle(root).paddingRight) || 0;
      root.style.paddingRight = `${paddingRight + scrollbarWidth}px`;
    }
  } else if (!openedModals.length && scrollLockBackup) {
    root.style.overflow = scrollLockBackup.overflow;
    root.style.paddingRight = scrollLockBackup.paddingRight;
    scrollLockBackup = null;
  }
}

/**
 * Modal dialog box that shows its content over a dark background layer, with a fade animation.
 * It is a native `<dialog>` opened with `showModal()`: it is painted in the browser top layer
 * (over the rest of the page, whatever its `z-index`), and the rest of the page is inert while
 * it is opened, so the focus cannot leave it. It moves the focus inside when it opens and returns
 * it when it closes, locks the page scroll while any modal is opened, and closes with Escape
 * (only the topmost modal), a click on the background (unless `blocking`) or the optional close icon.
 *
 * With `placement="end"` or `placement="start"` the content is shown as a side sheet (also known as
 * drawer, off-canvas or slide-over): a full-height panel that slides in from that edge of the viewport,
 * with the same behaviour, events and methods as the centred box.
 *
 * @fires dile-modal-opened - When the modal becomes opened, by `open()` or by setting `opened`. `detail`: the `dile-modal` element itself. Bubbles and is composed.
 * @fires dile-modal-close-request - When the user asks to close the modal: Escape, the Android back button, a click on the background or the close icon. It is cancelable: with `preventDefault()` the modal stays opened. Not dispatched by `close()` nor by setting `opened`. `detail`: the `dile-modal` element itself. It does not bubble.
 * @fires dile-modal-closed - When the modal becomes closed for any reason: `close()`, setting `opened`, a click on the background, Escape or the close icon. `detail`: the `dile-modal` element itself. Bubbles and is composed.
 * @fires dile-modal-background-closed - When the modal closes because the user clicked the background layer (after `dile-modal-closed`). `detail`: the `dile-modal` element itself. Bubbles and is composed.
 * @slot - Content of the modal box. It scrolls when it does not fit.
 * @slot title - Header of the modal box, fixed over the scrollable content. When it has content and `label` is not set, it is the accessible name of the modal box.
 * @slot footer - Action bar of the modal box (e.g. Cancel / Save buttons), fixed under the scrollable content. Its elements are placed at the end, in a row.
 * @csspart dialog - The native `<dialog>` element: the full-screen background layer.
 * @csspart content - The content box.
 * @csspart header - The header, which contains the `title` slot. Only rendered when the slot has content.
 * @csspart body - The scrollable area, which contains the default slot.
 * @csspart footer - The action bar, which contains the `footer` slot. Only rendered when the slot has content.
 * @csspart close-button - The close icon button (with `showCloseIcon`).
 * @cssprop [--dile-modal-width=280px] - Width of the content layer.
 * @cssprop [--dile-modal-min-width=250px] - Minimum width of the content layer.
 * @cssprop [--dile-modal-max-width=calc(100vw - 2rem)] - Maximum width of the content layer. The default leaves a margin on small screens.
 * @cssprop [--dile-modal-height=auto] - Height of the content area.
 * @cssprop [--dile-modal-min-height=auto] - Minimum height of the content layer.
 * @cssprop [--dile-modal-max-height=90vh] - Maximum height of the content area, which scrolls beyond it.
 * @cssprop [--dile-modal-border-radius=14px] - Border radius of the content layer.
 * @cssprop [--dile-modal-content-background-color=#fff] - Background color of the content layer.
 * @cssprop [--dile-modal-content-text-color=#303030] - Text color of the content.
 * @cssprop [--dile-modal-content-padding=1em] - Padding of the content layer.
 * @cssprop [--dile-modal-content-shadow-displacement=10px] - Vertical offset of the content shadow.
 * @cssprop [--dile-modal-content-shadow-blur=30px] - Blur of the content shadow.
 * @cssprop [--dile-modal-content-shadow-color=rgba(0, 0, 0, 0.35)] - Color of the content shadow.
 * @cssprop --dile-modal-content-box-shadow - Whole `box-shadow` of the content layer. Takes precedence over the three shadow properties above.
 * @cssprop [--dile-modal-background-color=rgba(30, 30, 30, 0.8)] - Color of the background layer.
 * @cssprop [--dile-modal-backdrop-filter=none] - `backdrop-filter` of the background layer, applied to the page behind the modal, e.g. `blur(4px)`.
 * @cssprop [--dile-modal-animation-duration=0.3s] - Duration of the fade animation and the scale of the content. With `0s` the modal opens and closes immediately.
 * @cssprop [--dile-modal-content-start-scale=0.96] - Scale of the content when the opening animation starts and the closing one ends. `1` removes the scale effect. Not applied with `prefers-reduced-motion`.
 * @cssprop [--dile-modal-close-icon-color=#888] - Color of the close icon.
 * @cssprop [--dile-modal-close-icon-size=20px] - Size of the close icon.
 * @cssprop --dile-modal-close-icon-hover-color - Color of the close icon on hover. Defaults to `--dile-modal-close-icon-color` if it is set, then `#303030`.
 * @cssprop [--dile-modal-close-button-size=32px] - Width and height of the round close button.
 * @cssprop [--dile-modal-close-button-hover-background-color=rgba(0, 0, 0, 0.07)] - Background of the close button on hover.
 * @cssprop --dile-modal-close-button-focus-color - Color of the focus ring of the close button. Defaults to `--dile-primary-color`, then `#2962FF`.
 * @cssprop [--dile-modal-close-icon-top=8px] - Top position of the close button.
 * @cssprop [--dile-modal-close-icon-right=8px] - Distance of the close button to the right edge of the content (to the left edge in right-to-left pages).
 * @cssprop [--dile-modal-close-icon-cursor=pointer] - Cursor of the close icon.
 * @cssprop [--dile-modal-extra-top-separation-when-icon=10px] - Extra top padding of the content when the close icon is shown.
 * @cssprop [--dile-modal-header-separation=0.75em] - Space between the header and the content.
 * @cssprop [--dile-modal-header-border=none] - Border under the header, e.g. `1px solid #ddd`.
 * @cssprop [--dile-modal-footer-separation=0.75em] - Space between the content and the footer.
 * @cssprop [--dile-modal-footer-border=none] - Border over the footer, e.g. `1px solid #ddd`.
 * @cssprop [--dile-modal-footer-justify-content=flex-end] - `justify-content` of the elements of the footer.
 * @cssprop [--dile-modal-footer-gap=0.5em] - Space between the elements of the footer.
 * @cssprop [--dile-modal-sheet-width=min(480px, 100vw)] - Width of the side sheet (`placement` `start` or `end`).
 * @cssprop [--dile-modal-sheet-max-width=100vw] - Maximum width of the side sheet.
 * @cssprop [--dile-modal-sheet-border-radius=0] - Border radius of the side sheet.
 */
export class DileModal extends LitElement {
  static get properties() {
    return {
      /**
       * Whether the modal box is opened. Setting it (or the attribute) opens or closes the modal
       * exactly like `open()` and `close()`, with the animation and the events.
       */
      opened: { type: Boolean, reflect: true, noAccessor: true },
      /**
       * Displays a close icon button. Attribute: `showcloseicon`.
       */
      showCloseIcon: { type: Boolean },
      /**
       * Blocks the screen: a click on the background layer does not close the modal box. Escape still closes it.
       */
      blocking: { type: Boolean },
      /**
       * Accessible name of the modal box, announced by screen readers when it opens.
       */
      label: { type: String },
      /**
       * Accessible label of the close icon button. Attribute: `closelabel`. Default: "Close", translated to the language of the element (see `DILE_TEXTS`). */
      closeLabel: { type: String },
      /**
       * Where the content is shown: `center` (a centred box), `end` (a side sheet on the inline-end edge:
       * right in left-to-right pages, left in right-to-left ones) or `start` (a side sheet on the inline-start edge).
       * Other values work like `center`.
       */
      placement: { type: String, reflect: true },
      _hasTitle: { state: true },
      _hasFooter: { state: true },
    };
  }

  constructor() {
    super();
    this._opened = false;
    this.showCloseIcon = false;
    this.blocking = false;
    this.placement = 'center';
    this._hasTitle = false;
    this._hasFooter = false;
  }

  static get styles() {
    return [
      css`
        * {
          box-sizing: border-box;
        }
        :host {
          display: block;
          --dile-close-icon-template-color: var(
            --dile-modal-close-icon-color,
            #888
          );
        }
        .closeicon {
          --dile-icon-color: var(--dile-modal-close-icon-color, #888);
          --dile-icon-size: var(--dile-modal-close-icon-size, 20px);
          transition: color 0.15s;
        }
        dialog {
          position: fixed;
          inset: 0;
          width: 100vw;
          height: 100vh;
          height: 100dvh;
          max-width: none;
          max-height: none;
          margin: 0;
          padding: 0;
          border: none;
          overflow: visible;
          align-items: center;
          justify-content: center;
          color: inherit;
          z-index: 100;
          background-color: var(
            --dile-modal-background-color,
            rgba(30, 30, 30, 0.8)
          );
          -webkit-backdrop-filter: var(--dile-modal-backdrop-filter, none);
          backdrop-filter: var(--dile-modal-backdrop-filter, none);
          opacity: 0;
          /* overlay and display keep the dialog painted in the top layer during the fade-out. */
          transition-property: opacity, overlay, display;
          transition-duration: var(--dile-modal-animation-duration, 0.3s);
          transition-timing-function: ease-in;
          transition-behavior: allow-discrete;
        }
        dialog[open] {
          display: flex;
          opacity: 1;
        }
        @starting-style {
          dialog[open] {
            opacity: 0;
          }
          dialog[open] .content {
            transform: scale(var(--dile-modal-content-start-scale, 0.96));
          }
        }
        dialog:not([open]) {
          pointer-events: none;
        }
        dialog::backdrop {
          background: transparent;
        }
        dialog:focus {
          outline: none;
        }
        .content {
          display: flex;
          flex-direction: column;
          /* The header and the footer stay visible: the article shrinks and scrolls. */
          max-height: calc(100% - 2rem);
          position: relative;
          width: var(--dile-modal-width, 280px);
          min-width: var(--dile-modal-min-width, 250px);
          max-width: var(--dile-modal-max-width, calc(100vw - 2rem));
          transform: scale(var(--dile-modal-content-start-scale, 0.96));
          transition: transform var(--dile-modal-animation-duration, 0.3s) ease-out;
          height: auto;
          min-height: var(--dile-modal-min-height, auto);
          color: var(--dile-modal-content-text-color, #303030);
          background-color: var(--dile-modal-content-background-color, #fff);
          box-shadow: var(
            --dile-modal-content-box-shadow,
            0 var(--dile-modal-content-shadow-displacement, 10px)
              var(--dile-modal-content-shadow-blur, 30px)
              var(--dile-modal-content-shadow-color, rgba(0, 0, 0, 0.35))
          );
          border-radius: var(--dile-modal-border-radius, 14px);
          /* The end padding is in the article, so its scrollbar is next to the edge. */
          padding-block: var(--dile-modal-content-padding, 1em);
          padding-inline: var(--dile-modal-content-padding, 1em) 0;
        }
        /* none, not scale(1): a transform would be the containing block of the fixed
           overlays inside the content (selects, menus...), misplacing them. */
        dialog[open] .content {
          transform: none;
        }
        /* Side sheet: a full-height panel on one edge, sliding in from it. */
        :host([placement="start"]) dialog,
        :host([placement="end"]) dialog {
          align-items: stretch;
          justify-content: flex-start;
        }
        :host([placement="end"]) dialog {
          justify-content: flex-end;
        }
        :host([placement="start"]) .content,
        :host([placement="end"]) .content {
          max-height: none;
          width: var(--dile-modal-sheet-width, min(480px, 100vw));
          min-width: 0;
          max-width: var(--dile-modal-sheet-max-width, 100vw);
          border-radius: var(--dile-modal-sheet-border-radius, 0);
          --_dile-modal-sheet-offset: 100%;
        }
        :host([placement="start"]) .content,
        :host([placement="end"]:dir(rtl)) .content {
          --_dile-modal-sheet-offset: -100%;
        }
        :host([placement="start"]:dir(rtl)) .content {
          --_dile-modal-sheet-offset: 100%;
        }
        :host([placement="start"]) .content,
        :host([placement="end"]) .content {
          transform: translateX(var(--_dile-modal-sheet-offset));
        }
        :host([placement="start"]) dialog[open] .content,
        :host([placement="end"]) dialog[open] .content {
          transform: none;
        }
        @starting-style {
          :host([placement="start"]) dialog[open] .content,
          :host([placement="end"]) dialog[open] .content {
            transform: translateX(var(--_dile-modal-sheet-offset));
          }
        }
        :host([placement="start"]) article,
        :host([placement="end"]) article {
          flex: 1 1 auto;
          min-height: 0;
          height: auto;
          max-height: none;
        }
        @media (prefers-reduced-motion: reduce) {
          .content,
          :host([placement="start"]) .content,
          :host([placement="end"]) .content {
            transform: none;
            transition: none;
          }
        }
        article {
          flex: 0 1 auto;
          min-height: 0;
          overflow: auto;
          /* Room for the focus rings of the content, which the overflow would cut. The negative
             margins compensate it, so the content does not move. It never exceeds the space
             around the article, to not go over the edges, the header or the footer. */
          --_dile-modal-ring-room: min(6px, var(--dile-modal-content-padding, 1em));
          --_dile-modal-ring-room-top: var(--_dile-modal-ring-room);
          --_dile-modal-ring-room-bottom: var(--_dile-modal-ring-room);
          padding-inline: var(--_dile-modal-ring-room) var(--dile-modal-content-padding, 1em);
          margin-inline-start: calc(-1 * var(--_dile-modal-ring-room));
          padding-block: var(--_dile-modal-ring-room-top) var(--_dile-modal-ring-room-bottom);
          margin-block: calc(-1 * var(--_dile-modal-ring-room-top)) calc(-1 * var(--_dile-modal-ring-room-bottom));
          /* The height properties do not include the room. */
          box-sizing: content-box;
          height: var(--dile-modal-height, auto);
          max-height: var(--dile-modal-max-height, 90vh);
        }
        header:not([hidden]) + article {
          --_dile-modal-ring-room-top: min(6px, var(--dile-modal-header-separation, 0.75em));
        }
        article:has(+ footer:not([hidden])) {
          --_dile-modal-ring-room-bottom: min(6px, var(--dile-modal-footer-separation, 0.75em));
        }
        .content:focus {
          outline: none;
        }
        .closebutton {
          position: absolute;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          top: var(--dile-modal-close-icon-top, 8px);
          inset-inline-end: var(--dile-modal-close-icon-right, 8px);
          z-index: 1002;
          width: var(--dile-modal-close-button-size, 32px);
          height: var(--dile-modal-close-button-size, 32px);
          padding: 0;
          margin: 0;
          border: none;
          border-radius: 50%;
          background: transparent;
          color: inherit;
          cursor: var(--dile-modal-close-icon-cursor, pointer);
          transition: background-color 0.15s;
        }
        .closebutton:hover {
          background-color: var(--dile-modal-close-button-hover-background-color, rgba(0, 0, 0, 0.07));
        }
        .closebutton:hover .closeicon {
          --dile-icon-color: var(--dile-modal-close-icon-hover-color, var(--dile-modal-close-icon-color, #303030));
        }
        .closebutton:focus-visible {
          outline: 2px solid var(--dile-modal-close-button-focus-color, var(--dile-primary-color, #2962FF));
          outline-offset: 2px;
        }
        header,
        footer {
          flex: none;
          padding-inline-end: var(--dile-modal-content-padding, 1em);
        }
        header {
          padding-block-end: var(--dile-modal-header-separation, 0.75em);
          margin-block-end: var(--dile-modal-header-separation, 0.75em);
          border-bottom: var(--dile-modal-header-border, none);
        }
        /* Room for the close button, so the title does not go under it. */
        .closeIconRoom {
          padding-inline-end: calc(var(--dile-modal-close-button-size, 32px) + var(--dile-modal-close-icon-right, 8px));
        }
        footer {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: var(--dile-modal-footer-justify-content, flex-end);
          gap: var(--dile-modal-footer-gap, 0.5em);
          padding-block-start: var(--dile-modal-footer-separation, 0.75em);
          margin-block-start: var(--dile-modal-footer-separation, 0.75em);
          border-top: var(--dile-modal-footer-border, none);
        }
        header[hidden],
        footer[hidden] {
          display: none;
        }
        ::slotted([slot="title"]),
        ::slotted([slot="footer"]) {
          margin: 0;
        }
        header.contentIconSeparation {
          padding-top: var(--dile-modal-extra-top-separation-when-icon, 10px);
        }
        /* Not a padding: the article already uses it for the focus rings. */
        article.contentIconSeparation::before {
          content: "";
          display: block;
          height: var(--dile-modal-extra-top-separation-when-icon, 10px);
        }
      `,
    ];
  }

  render() {
    return html`
      <dialog
        id="backgroundmodal"
        part="dialog"
        tabindex="-1"
        aria-label="${ifDefined(this.label || undefined)}"
        aria-labelledby="${ifDefined(!this.label && this._hasTitle ? 'header' : undefined)}"
        @click="${this._backgroundModalClick}"
        @keydown="${this._onKeydown}"
        @cancel="${this._onCancel}"
        @close="${this._onDialogClose}"
      >
        <div class="content" part="content" tabindex="-1">
          ${this.showCloseIcon
            ? html`<button type="button" class="closebutton" part="close-button" aria-label="${(this.closeLabel ?? dileText(this, 'modal.close'))}" @click="${this._requestClose}">
                <dile-icon icon="material.clear" class="closeicon"></dile-icon>
              </button>`
            : ""}
          <header
            id="header"
            part="header"
            class="${this.showCloseIcon ? "contentIconSeparation closeIconRoom" : ""}"
            ?hidden="${!this._hasTitle}"
          >
            <slot name="title" @slotchange="${this._onTitleSlotChange}"></slot>
          </header>
          <article part="body" class="${this.showCloseIcon && !this._hasTitle ? "contentIconSeparation" : ""}">
            <slot></slot>
          </article>
          <footer part="footer" ?hidden="${!this._hasFooter}">
            <slot name="footer" @slotchange="${this._onFooterSlotChange}"></slot>
          </footer>
        </div>
      </dialog>
    `;
  }

  get opened() {
    return this._opened;
  }

  _onTitleSlotChange(e) {
    this._hasTitle = this._slotHasContent(e.target);
  }

  _onFooterSlotChange(e) {
    this._hasFooter = this._slotHasContent(e.target);
  }

  _slotHasContent(slot) {
    return slot.assignedNodes({ flatten: true }).some(
      (node) => node.nodeType === Node.ELEMENT_NODE || node.textContent.trim() !== ''
    );
  }

  // The opened property can be changed by open() / close(), or directly
  // by the property or the attribute. All ways run the same transitions.
  set opened(value) {
    const oldValue = this._opened;
    value = Boolean(value);
    if (value === oldValue) {
      return;
    }
    this._opened = value;
    this.requestUpdate('opened', oldValue);
    if (value) {
      this._startOpening();
    } else {
      this._startClosing();
    }
  }

  /** Opens the modal box. */
  open() {
    this.opened = true;
  }

  /** Closes the modal box with the fade-out animation. */
  close() {
    this.opened = false;
  }

  get _dialog() {
    return this.shadowRoot?.getElementById('backgroundmodal') ?? null;
  }

  // The user asks to close the modal: the app can keep it opened by canceling the event.
  // Returns whether the modal was closed.
  _requestClose() {
    // It does not bubble: a modal that contains this one must not cancel its closing.
    const accepted = this.dispatchEvent(
      new CustomEvent("dile-modal-close-request", {
        cancelable: true,
        detail: this,
      })
    );
    if (accepted) {
      this.close();
    }
    return accepted;
  }

  _backgroundModalClick(e) {
    // The content box covers the dialog except for the background layer around it.
    if (!this.blocking && e.target === e.currentTarget && this._requestClose()) {
      this.dispatchEvent(
        new CustomEvent("dile-modal-background-closed", {
          bubbles: true,
          composed: true,
          detail: this,
        })
      );
    }
  }

  // Escape pressed inside the modal. Handled on keydown, and not only by the native close
  // request (cancel event), which some embedded browsers (like the VS Code one) do not send.
  // preventDefault() cancels the close request, and tells a dile-modal that contains this one
  // that the key is already handled. Content that handles Escape itself (a menu, a select...)
  // calls preventDefault() and the modal stays opened.
  _onKeydown(e) {
    if (e.key !== 'Escape' || e.defaultPrevented || !this.opened) {
      return;
    }
    e.preventDefault();
    this._requestClose();
  }

  // Other close requests (like the Android back button), or Escape when the focus is not
  // inside the dialog.
  _onCancel(e) {
    // Closing the file picker of a file input of the content also dispatches a cancel
    // event, which bubbles up to here: it is not a request to close the modal.
    if (e.target !== e.currentTarget) {
      return;
    }
    e.preventDefault();
    this._requestClose();
  }

  // The dialog was closed by the browser (a close request that cannot be canceled,
  // a form with method="dialog"...): syncs the opened property.
  _onDialogClose() {
    if (this._silentClose) {
      this._silentClose = false;
      return;
    }
    if (this.opened && this.isConnected && !this._dialog?.open) {
      this.opened = false;
    }
  }

  _startOpening() {
    this._previousFocus = this._getDeepActiveElement();
    if (this.isConnected) {
      this._addToOpenedModals();
    }
    this._showDialog();
    this.dispatchEvent(
      new CustomEvent("dile-modal-opened", {
        bubbles: true,
        composed: true,
        detail: this,
      })
    );
  }

  // Opens the native dialog as modal. Before the first render (or while disconnected)
  // it is opened later, by updated().
  _showDialog() {
    const dialog = this._dialog;
    if (!this.opened) {
      this._pendingShow = false;
      return;
    }
    if (!dialog || !this.isConnected) {
      this._pendingShow = true;
      return;
    }
    this._pendingShow = false;
    if (dialog.open) {
      if (dialog.matches(':modal')) {
        return;
      }
      this._silentClose = true;
      dialog.close();
    }
    dialog.showModal();
    // Toasts and messages opened before this modal go back over it.
    raiseTopLayerPopovers();
    this._focusContent();
  }

  updated(changedProperties) {
    super.updated(changedProperties);
    if (this._pendingShow) {
      this._showDialog();
    }
  }

  // Moves the focus inside the modal, unless the slotted content already took it
  // (for example an element with the autofocus attribute).
  _focusContent() {
    if (!this.opened) {
      return;
    }
    const active = document.activeElement;
    if (active && active !== this && this.contains(active)) {
      return;
    }
    this._dialog?.querySelector('.content')?.focus({ preventScroll: true });
  }

  // Returns the focus to the element that had it before opening the modal.
  _restoreFocus(focusWasInside) {
    const previousFocus = this._previousFocus;
    this._previousFocus = null;
    if (!previousFocus?.isConnected || !focusWasInside) {
      return;
    }
    previousFocus.focus({ preventScroll: true });
  }

  _getDeepActiveElement() {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement) {
      active = active.shadowRoot.activeElement;
    }
    return active;
  }

  _startClosing() {
    this._removeFromOpenedModals();
    const active = this._getDeepActiveElement();
    const focusWasInside = !active || active === document.body || this.matches(':focus-within');
    const dialog = this._dialog;
    if (dialog?.open) {
      // The fade-out runs after close(): the CSS transition keeps the dialog painted.
      this._silentClose = true;
      dialog.close();
    }
    this._restoreFocus(focusWasInside);
    this.dispatchEvent(
      new CustomEvent("dile-modal-closed", {
        bubbles: true,
        composed: true,
        detail: this,
      })
    );
  }

  _removeFromOpenedModals() {
    const index = openedModals.indexOf(this);
    if (index !== -1) {
      openedModals.splice(index, 1);
      updateScrollLock();
    }
  }

  _addToOpenedModals() {
    if (!openedModals.includes(this)) {
      openedModals.push(this);
      updateScrollLock();
    }
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.opened) {
      this._addToOpenedModals();
      // updated() opens the dialog again.
      this._pendingShow = true;
      this.requestUpdate();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._removeFromOpenedModals();
    const dialog = this._dialog;
    if (dialog?.open) {
      this._silentClose = true;
      dialog.close();
    }
  }
}
