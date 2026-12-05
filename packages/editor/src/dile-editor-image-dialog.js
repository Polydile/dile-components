import { LitElement, html } from 'lit';
import { NodeSelection } from "prosemirror-state"
import { schema } from "prosemirror-markdown";
import '@dile/ui/components/menu-overlay/menu-overlay.js';
import '@dile/ui/components/button/button.js';
import { DileI18nMixin } from './DileI18nMixin.js';
import { editorDialogStyles, EditorDialogMixin } from './editor-dialog.js';
import { getImageUpload } from './prosemirror/image-upload-plugin.js';
import { isSafeUrl } from './url-utils.js';

/**
 * Dialog of the `dile-editor` toolbar to insert an image (URL and alt text). The toolbar renders one,
 * shared by the `ToolbarImage` items (custom `ToolbarImage` items without a `dialogTemplate` open it too).
 * It is labelled as a dialog, moves the focus to the URL field when it opens, accepts with Enter,
 * cancels with Escape and gives the focus back to the editor when it closes. Accept is disabled while
 * the URL is empty or unsafe (like `javascript:` URLs).
 *
 * When the editor has an `imageUploader`, the dialog also shows a file field: the chosen image is
 * uploaded and its URL fills the URL field.
 *
 * @fires accept-image-dialog - When the user accepts the dialog. `detail`: `{ src, alt }`: the image URL and its alternative text. Bubbles and is composed.
 * @internal
 */
export class DileEditorImageDialog extends EditorDialogMixin(DileI18nMixin(LitElement)) {
  static styles = [editorDialogStyles];

  static get properties() {
    return {
      /** Upload function of the editor, when it has an `imageUploader` */
      _upload: { state: true },
    };
  }

  constructor() {
    super();
    this._upload = null;
  }

  render() {
    const t = this.translations;
    return this.dialogTemplate(t.image_dialog || 'Insert image', html`
      <label for="src">${t.url}</label>
      <input type="text" id="src" @input=${this.onUrlInput}>
      <label for="alt">${t.alt}</label>
      <input type="text" id="alt">
      <label for="file" ?hidden=${!this._upload}>${t.image_file || 'Upload image'}</label>
      <input type="file" id="file" accept="image/*" ?hidden=${!this._upload} @change=${this.onFileChange}>
      <p class="status" role="status">${this._busy ? (t.uploading || 'Uploading...') : ''}</p>
    `);
  }

  /**
   * Image URLs reject `javascript:` and other unsafe schemes, and allow raster `data:image/...` URLs.
   * @protected
   */
  isUrlAllowed(url) {
    return isSafeUrl(url, { image: true });
  }

  /**
   * The file input.
   * @private
   */
  get fileInput() {
    return this.shadowRoot.getElementById('file');
  }

  /**
   * Uploads the chosen file and puts its URL in the URL field.
   * @private
   */
  async onFileChange() {
    const file = this.fileInput.files?.[0];
    if (!file || !this._upload) {
      return;
    }
    this._busy = true;
    this.fileInput.setAttribute('aria-busy', 'true');
    try {
      const image = await this._upload(file);
      if (image) {
        this.srcInput.value = image.src;
        if (!this.altInput.value && image.alt) {
          this.altInput.value = image.alt;
        }
      }
    } finally {
      this._busy = false;
      this.fileInput.removeAttribute('aria-busy');
      this.fileInput.value = '';
      this.onUrlInput();
    }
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
   * The view gets the focus back when the dialog closes. The file field is shown when the editor can
   * upload images.
   * @param {EditorView} view - The ProseMirror view of the editor.
   */
  open(view) {
    this._upload = getImageUpload(view);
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
  /** Dispatches `accept-image-dialog` with the values, closes the dialog and empties the fields. Does nothing without URL, with an unsafe URL or while uploading. */
  accept() {
    const src = this.srcInput.value.trim();
    if (!this.urlAcceptable || this._busy) {
      this.onUrlInput();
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
