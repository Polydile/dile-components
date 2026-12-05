import { LitElement, html, css } from 'lit';
import '@dile/ui/components/menu-overlay/menu-overlay.js';
import '@dile/ui/components/button/button.js';
import { DileI18nMixin } from './DileI18nMixin.js';
import { editorDialogStyles, EditorDialogMixin } from './editor-dialog.js';

/**
 * Dialog of the `dile-editor` toolbar to insert a link. Dispatches `accept-link-dialog` (`detail`: `{ url, title }`).
 * It moves the focus to the URL field when it opens, accepts with Enter (only with a URL), cancels
 * with Escape and gives the focus back to the editor when it closes.
 * @internal
 */
export class DileEditorLinkDialog extends EditorDialogMixin(DileI18nMixin(LitElement)) {
  static styles = [
    editorDialogStyles,
    css`
      :host {
        --dile-menu-overlay-padding: 0.5rem;
        --dile-button-padding-y: 0.15rem;
        --dile-button-font-size: 0.8rem;
        --dile-button-border-width: 2px;
      }
    `
  ];

  render() {
    return this.dialogTemplate(this.translations.link_dialog || 'Insert link', html`
      <label for="url">${this.translations.url}</label>
      <input type="text" id="url" @input=${this.onUrlInput}>
      <label for="title">${this.translations.title}</label>
      <input type="text" id="title">
    `);
  }

  get urlInput() {
    return this.shadowRoot.getElementById('url');
  }

  get titleInput() {
    return this.shadowRoot.getElementById('title');
  }

  /**
   * Opens the dialog.
   * @param {EditorView} [view] - The ProseMirror view of the editor: it gets the focus back when the dialog closes.
   */
  open(view) {
    this.openDialog(view);
  }

  /** Closes the dialog without inserting the link. */
  close() {
    this.closeDialog();
  }

  /** Dispatches `accept-link-dialog` with the values, closes the dialog and empties the fields. Does nothing without URL. */
  accept() {
    const url = this.urlInput.value.trim();
    if (!url) {
      return;
    }
    this.dispatchEvent(new CustomEvent('accept-link-dialog', {
      bubbles: true,
      composed: true,
      detail: {
        url,
        title: this.titleInput.value,
      }
    }));
    this.close();
    this.urlInput.value = '';
    this.titleInput.value = '';
    this.onUrlInput();
  }
}
if (!customElements.get('dile-editor-link-dialog')) {
  customElements.define('dile-editor-link-dialog', DileEditorLinkDialog);
}
