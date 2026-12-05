import { html, css } from 'lit';

/** Shared styles of the link and image dialogs of the toolbar. */
export const editorDialogStyles = css`
  :host {
    display: block;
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
`;

/**
 * Behaviour shared by the link and image dialogs of the toolbar: an accessible `dile-menu-overlay`
 * (`role="dialog"`, focus on the first field when it opens), Enter accepts, Escape cancels, the
 * focus returns to the editor when the dialog closes, and Accept is disabled while the first field
 * (the URL) is empty. The class needs `accept()`, `close()` and a first field with `@input=${this.onUrlInput}`.
 * @private
 */
export const EditorDialogMixin = (superclass) => class extends superclass {
  static get properties() {
    return {
      /** Whether the URL field is empty (Accept is disabled) */
      _urlEmpty: { state: true },
    };
  }

  constructor() {
    super();
    this._urlEmpty = true;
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
        @overlay-closed=${this.onOverlayClosed}
      >
        <span id="trigger" slot="trigger"></span>
        <div slot="content" @keydown=${this.onDialogKeydown}>
          <section class="grid">
            ${fields}
          </section>
          <dile-button ?disabled=${this._urlEmpty} @click=${this.accept}>${this.translations.accept}</dile-button>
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
    this._urlEmpty = !this.firstInput?.value.trim();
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
   * Closed with Accept, Cancel or Escape while the focus was in the dialog: the focus goes back
   * to the editor. Closed by a click outside: the focus stays where the user clicked.
   * @private
   */
  onOverlayClosed() {
    if (this._view && this.shadowRoot.activeElement) {
      this._view.focus();
    }
  }
};
