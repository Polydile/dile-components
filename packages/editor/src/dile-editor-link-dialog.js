import { LitElement, html, css } from 'lit';
import '@dile/ui/components/menu-overlay/menu-overlay.js';
import '@dile/ui/components/button/button.js';
import { DileI18nMixin } from './DileI18nMixin.js';
import { editorDialogStyles, EditorDialogMixin } from './editor-dialog.js';
import { getLinkDialogContext } from './prosemirror/link-commands.js';

/**
 * Dialog of the `dile-editor` toolbar to insert or edit a link. Dispatches `accept-link-dialog`
 * (`detail`: `{ url, title, text }`). Inside a link it edits it (fields filled with its URL, text and
 * title); with selected text it links the selection (no text field); with no selection it inserts a link
 * with the given text (the URL when the text is empty).
 * It moves the focus to the URL field when it opens, accepts with Enter (only with a safe URL: no
 * `javascript:` and similar ones), cancels with Escape and gives the focus back to the editor when it closes.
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

  static get properties() {
    return {
      /** What the dialog does: `insert`, `selection` (links the selected text) or `edit` */
      _mode: { state: true },
    };
  }

  constructor() {
    super();
    this._mode = 'insert';
  }

  render() {
    const t = this.translations;
    const hideText = this._mode == 'selection';
    return this.dialogTemplate(this._mode == 'edit' ? (t.link_edit_dialog || 'Edit link') : (t.link_dialog || 'Insert link'), html`
      <label for="url">${t.url}</label>
      <input type="text" id="url" @input=${this.onUrlInput}>
      <label for="text" ?hidden=${hideText}>${t.text}</label>
      <input type="text" id="text" ?hidden=${hideText}>
      <label for="title">${t.title}</label>
      <input type="text" id="title">
    `);
  }

  get urlInput() {
    return this.shadowRoot.getElementById('url');
  }

  get titleInput() {
    return this.shadowRoot.getElementById('title');
  }

  get textInput() {
    return this.shadowRoot.getElementById('text');
  }

  /**
   * Opens the dialog. With a view, the dialog adapts to its selection: inside a link the fields are
   * filled with the link, otherwise they are emptied.
   * @param {EditorView} [view] - The ProseMirror view of the editor: it gets the focus back when the dialog closes.
   */
  open(view) {
    if (view?.state?.doc) {
      const context = getLinkDialogContext(view.state);
      this._mode = context.mode;
      this.urlInput.value = context.href;
      this.titleInput.value = context.title;
      this.textInput.value = context.mode == 'edit' ? context.text : '';
      // The text field is shown or hidden before the overlay moves the focus
      this.textInput.hidden = context.mode == 'selection';
      this.shadowRoot.querySelector('label[for="text"]').hidden = context.mode == 'selection';
    }
    this.openDialog(view);
  }

  /** Closes the dialog without inserting the link. */
  close() {
    this.closeDialog();
  }

  /**
   * Dispatches `accept-link-dialog` with the values, closes the dialog and empties the fields.
   * Does nothing without URL or with an unsafe one. `text` is empty when the text field is hidden.
   */
  accept() {
    const url = this.urlInput.value.trim();
    if (!this.urlAcceptable) {
      this.onUrlInput();
      return;
    }
    this.dispatchEvent(new CustomEvent('accept-link-dialog', {
      bubbles: true,
      composed: true,
      detail: {
        url,
        title: this.titleInput.value,
        text: this._mode == 'selection' ? '' : this.textInput.value,
      }
    }));
    this.close();
    this.urlInput.value = '';
    this.titleInput.value = '';
    this.textInput.value = '';
    this.onUrlInput();
  }
}
if (!customElements.get('dile-editor-link-dialog')) {
  customElements.define('dile-editor-link-dialog', DileEditorLinkDialog);
}
