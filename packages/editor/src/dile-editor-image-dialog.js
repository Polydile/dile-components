import { LitElement, html } from 'lit';
import { NodeSelection } from "prosemirror-state"
import { schema } from "prosemirror-markdown";
import '@dile/ui/components/menu-overlay/menu-overlay.js';
import '@dile/ui/components/button/button.js';
import { DileI18nMixin } from './DileI18nMixin.js';
import { editorDialogStyles, EditorDialogMixin } from './editor-dialog.js';

/**
 * Dialog of the `dile-editor` toolbar to insert an image (URL and alt text). Use it in the
 * `dialogTemplate` of a custom `ToolbarImage` command (see the `additionalCommands` docs of `dile-editor`).
 * It is labelled as a dialog, moves the focus to the URL field when it opens, accepts with Enter,
 * cancels with Escape and gives the focus back to the editor when it closes. Accept is disabled while
 * the URL is empty.
 *
 * @fires accept-image-dialog - When the user accepts the dialog. `detail`: `{ src, alt }`: the image URL and its alternative text. Bubbles and is composed.
 */
export class DileEditorImageDialog extends EditorDialogMixin(DileI18nMixin(LitElement)) {
  static styles = [editorDialogStyles];

  render() {
    return this.dialogTemplate(this.translations.image_dialog || 'Insert image', html`
      <label for="src">${this.translations.url}</label>
      <input type="text" id="src" @input=${this.onUrlInput}>
      <label for="alt">${this.translations.alt}</label>
      <input type="text" id="alt">
    `);
  }
  /**
   * The URL input.
   * @private
   */
  get srcInput() {
    return this.shadowRoot.getElementById('src');
  }
  /**
   * The alt text input.
   * @private
   */
  get altInput() {
    return this.shadowRoot.getElementById('alt')
  }
  /**
   * Opens the dialog. When the editor selection is an image, the fields are filled with its `src` and `alt`.
   * The view gets the focus back when the dialog closes.
   * @param {EditorView} view - The ProseMirror view of the editor.
   */
  open(view) {
    if (view?.state.selection instanceof NodeSelection && view.state.selection.node.type == schema.nodes.image) {
      let attrs = view.state.selection.node.attrs
      this.srcInput.value = attrs.src;
      this.altInput.value = attrs.alt;
    }
    this.openDialog(view);
  }
  /** Closes the dialog without inserting the image. */
  close() {
    this.closeDialog();
  }
  /** Dispatches `accept-image-dialog` with the values, closes the dialog and empties the fields. Does nothing without URL. */
  accept() {
    const src = this.srcInput.value.trim();
    if (!src) {
      return;
    }
    this.dispatchEvent(new CustomEvent('accept-image-dialog', {
      bubbles: true,
      composed: true,
      detail: {
        src,
        alt: this.altInput.value,
      }
    }));
    this.close();
    this.srcInput.value = '';
    this.altInput.value = '';
    this.onUrlInput();
  }
}
if (!customElements.get('dile-editor-image-dialog')) {
  customElements.define('dile-editor-image-dialog', DileEditorImageDialog);
}
