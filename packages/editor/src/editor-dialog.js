import { html, css } from 'lit';
import { isSafeUrl } from './url-utils.js';
import { setSelectionHighlight } from './prosemirror/selection-highlight-plugin.js';

/** Shared styles of the link and image dialogs of the toolbar. */
export const editorDialogStyles = css`
  :host {
    display: block;
    --dile-menu-overlay-padding: 0.5rem;
    --dile-button-padding-y: 0.15rem;
    --dile-button-font-size: 0.8rem;
    --dile-button-border-width: 2px;
  }
  #trigger {
    display: none;
  }
  .grid {
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: center;
    column-gap: 0.8rem;
    row-gap: 0.4rem;
    margin-bottom: 0.5rem;
  }
  input {
    min-width: 0;
  }
  input[type="file"] {
    width: 100%;
    font-size: 0.8rem;
  }
  .grid [hidden] {
    display: none;
  }
  .error {
    margin: 0 0 0.5rem;
    color: var(--dile-input-message-error-color, #c00);
    font-size: 0.8rem;
  }
  .status {
    grid-column: 1 / -1;
    margin: 0;
    font-size: 0.8rem;
  }
  .status:empty {
    display: none;
  }
`;

/**
 * Behaviour shared by the link and image dialogs of the toolbar: an accessible `dile-menu-overlay`
 * (`role="dialog"`, focus on the first field when it opens), Enter accepts, Escape cancels, the
 * focus returns to the editor when the dialog closes, the editor selection stays highlighted while the
 * dialog is open (the focus is in the dialog, so the browser does not paint it), and Accept is disabled while the first field
 * (the URL) is empty or has an unsafe URL (see `isUrlAllowed()`), or while `_busy`.
 * The events of the inner overlay (`dile-overlay-opened`, `dile-overlay-ready`, `dile-overlay-closed` and the
 * deprecated `overlay-*` names) are stopped, so they do not leave the dialog nor `dile-editor`.
 * The class needs `accept()`, `close()` and a first field with `@input=${this.onUrlInput}`.
 * @private
 */
export const EditorDialogMixin = (superclass) => class extends superclass {
  static get properties() {
    return {
      /** Whether the URL field is empty (Accept is disabled) */
      _urlEmpty: { state: true },
      /** Whether the URL field has an unsafe URL (Accept is disabled and an error is shown) */
      _urlInvalid: { state: true },
      /** Whether the dialog is working, like uploading a file (Accept is disabled) */
      _busy: { state: true },
    };
  }

  constructor() {
    super();
    this._urlEmpty = true;
    this._urlInvalid = false;
    this._busy = false;
  }

  /**
   * Whether the URL can be used. Links reject `javascript:` and other unsafe schemes (see `isSafeUrl()`).
   * @param {string} url
   * @protected
   */
  isUrlAllowed(url) {
    return isSafeUrl(url);
  }

  /**
   * Whether the URL field has a value that can be accepted.
   * @protected
   */
  get urlAcceptable() {
    const url = this.firstInput?.value.trim();
    return !!url && this.isUrlAllowed(url);
  }

  /**
   * Template of the dialog.
   * @param {string} title - Accessible name of the dialog.
   * @param {TemplateResult} fields - Labels and inputs of the dialog.
   * @protected
   */
  dialogTemplate(title, fields) {
    return html`
      <dile-menu-overlay
        panelRole="dialog"
        panelLabel="${title}"
        focusOnOpen="first"
        @dile-overlay-closed=${this.onOverlayClosed}
        @dile-overlay-opened=${this.stopOverlayEvent}
        @dile-overlay-ready=${this.stopOverlayEvent}
        @overlay-opened=${this.stopOverlayEvent}
        @overlay-ready=${this.stopOverlayEvent}
        @overlay-closed=${this.stopOverlayEvent}
      >
        <span id="trigger" slot="trigger"></span>
        <div slot="content" @keydown=${this.onDialogKeydown}>
          <section class="grid">
            ${fields}
          </section>
          ${this._urlInvalid
            ? html`<p id="urlError" class="error" role="alert">${this.translations.unsafe_url || 'This URL is not allowed'}</p>`
            : ''
          }
          <dile-button ?disabled=${this._urlEmpty || this._urlInvalid || this._busy} @click=${this.accept}>${this.translations.accept}</dile-button>
          <dile-button @click=${this.close}>${this.translations.cancel}</dile-button>
        </div>
      </dile-menu-overlay>
    `;
  }

  /**
   * The inner `dile-menu-overlay`.
   * @private
   */
  get menu() {
    return this.shadowRoot.querySelector('dile-menu-overlay');
  }

  /**
   * The first input of the dialog, the required URL.
   * @private
   */
  get firstInput() {
    return this.shadowRoot.querySelector('input');
  }

  /**
   * Opens the overlay and keeps the view to focus it on close.
   * @private
   */
  openDialog(view) {
    this._view = view;
    setSelectionHighlight(view, true);
    this.onUrlInput();
    this.menu.open();
  }

  /**
   * @private
   */
  closeDialog() {
    this.menu.close();
  }

  /**
   * Updates the disabled state of Accept.
   * @private
   */
  onUrlInput() {
    const url = this.firstInput?.value.trim();
    this._urlEmpty = !url;
    this._urlInvalid = !!url && !this.isUrlAllowed(url);
    const input = this.firstInput;
    if (input) {
      if (this._urlInvalid) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', 'urlError');
      } else {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
      }
    }
  }

  /**
   * Enter in a field accepts the dialog.
   * @private
   */
  onDialogKeydown(e) {
    if (e.key == 'Enter' && e.composedPath()[0]?.localName == 'input' && !e.isComposing) {
      e.preventDefault();
      this.accept();
    }
  }

  /**
   * The events of the inner overlay are internal to the dialog.
   * @private
   */
  stopOverlayEvent(e) {
    e.stopPropagation();
  }

  /**
   * Closed with Accept, Cancel or Escape while the focus was in the dialog: the focus goes back
   * to the editor. Closed by a click outside: the focus stays where the user clicked.
   * @private
   */
  onOverlayClosed(e) {
    e?.stopPropagation();
    setSelectionHighlight(this._view, false);
    if (this._view && this.shadowRoot.activeElement) {
      this._view.focus();
    }
  }
};
