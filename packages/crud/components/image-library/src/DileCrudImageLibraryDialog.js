import { LitElement, html, css } from 'lit';
import '@dile/ui/components/modal/modal.js';
import '@dile/ui/components/icon/icon.js';
import '@dile/ui/components/button/button.js';
import '@dile/iconlib/material-icons/clear.js';
import '../../ajax-form/ajax-form.js';
import '../crud-image-library.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import { ResponseApiAdapter } from '../../../lib/ResponseApiAdapter.js';
import { toLibraryImage } from './mapImage.js';
import { DileCrudImageLibraryAltForm } from './DileCrudImageLibraryAltForm.js';

if (!customElements.get('dile-crud-image-library-alt-form')) {
  customElements.define('dile-crud-image-library-alt-form', DileCrudImageLibraryAltForm);
}

/**
 * Modal dialog to choose an image of a `dile-crud-image-library` (upload, select, delete) and insert it with
 * an alternative text. When an image is selected, a footer shows its thumbnail, the alternative text field
 * (filled with the `alt` of the image) and the Insert button. Insert saves the alternative text in the
 * resource (`PUT {endpoint}/{id}` with the `altFieldName` field, unless `disableAltSave`) and accepts the dialog.
 * A double click on an image accepts it at once, with its current alternative text.
 *
 * It has the contract of the image dialog of `dile-editor` (`open()`, `close()` and the
 * `dile-editor-image-dialog-accept` event), so it can be the `dialogTemplate` of a `ToolbarImage` item
 * with the id `imageDialog`.
 *
 * @fires dile-editor-image-dialog-accept - When the user accepts an image. `detail`: `{ src, alt, image }`: the `url` and the alternative text of the image, and the image (`{ id, thumbnail, url, alt, item }`). Bubbles and is composed.
 *
 * @cssprop [--dile-image-library-dialog-width=92vw] - Width of the dialog.
 * @cssprop [--dile-image-library-dialog-max-width=760px] - Maximum width of the dialog.
 * @cssprop [--dile-image-library-dialog-header-background-color=#eee] - Background color of the header.
 * @cssprop [--dile-image-library-dialog-header-color=#303030] - Text color of the header.
 * @cssprop --dile-image-library-dialog-close-icon-color - Color of the close icon. Defaults to `--dile-primary-color`, then `#303030`.
 * @cssprop [--dile-image-library-dialog-footer-background-color=#fff] - Background color of the footer with the selected image.
 */
export class DileCrudImageLibraryDialog extends DileI18nMixin(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
        --dile-modal-width: var(--dile-image-library-dialog-width, 92vw);
        --dile-modal-max-width: var(--dile-image-library-dialog-max-width, 760px);
        --dile-modal-content-padding: 0;
        cursor: default;
      }
      [hidden] {
        display: none;
      }
      .header {
        position: sticky;
        top: 0;
        z-index: 1;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem 1rem;
        background-color: var(--dile-image-library-dialog-header-background-color, #eee);
        color: var(--dile-image-library-dialog-header-color, #303030);
        font-weight: bold;
      }
      .close {
        display: flex;
        padding: 0;
        border: none;
        background: none;
        cursor: pointer;
        --dile-icon-color: var(--dile-image-library-dialog-close-icon-color, var(--dile-primary-color, #303030));
      }
      .body {
        padding: 1rem;
      }
      .footer {
        position: sticky;
        bottom: 0;
        display: grid;
        grid-template-columns: 64px 1fr;
        gap: 1rem;
        align-items: center;
        padding: 0.75rem 1rem;
        border-top: 1px solid #ddd;
        background-color: var(--dile-image-library-dialog-footer-background-color, #fff);
        --dile-ajax-form-actions-margin-top: 0.25rem;
      }
      .footer.empty {
        visibility: hidden;
      }
      .footer img {
        width: 64px;
        height: 64px;
        object-fit: cover;
        border-radius: 6px;
      }
      .footer dile-button {
        margin-top: 0.25rem;
      }
    `
  ];

  static get properties() {
    return {
      /** Base URL of the image resource. See `dile-crud-image-library`. */
      endpoint: { type: String },
      /** Title of the dialog. By default, a translated "Insert an image". */
      heading: { type: String },
      /** Name of the field with the alternative text in the `PUT` request. */
      altFieldName: { type: String },
      /** Do not save the alternative text in the resource: Insert only accepts the dialog. */
      disableAltSave: { type: Boolean },
      /** Name of the file field of the upload request. See `dile-crud-image-library`. */
      uploadFieldName: { type: String },
      /** Extensions of the files that can be uploaded. See `dile-crud-image-library`. */
      allowedExtensions: { type: Array },
      /** Hides the drop zone of the library. */
      disableUpload: { type: Boolean },
      /** Hides the delete buttons of the library. */
      disableDelete: { type: Boolean },
      /** Adapter that reads the responses of the resource. See the response adapter docs. */
      responseAdapter: { type: Object },
      /** Function that converts an item of the API into `{ id, thumbnail, url, alt }`. See `dile-crud-image-library`. */
      mapImage: { attribute: false },
      /** Selected image. */
      selectedImage: { type: Object },
    };
  }

  constructor() {
    super();
    this.endpoint = '';
    this.heading = '';
    this.altFieldName = 'alt';
    this.disableAltSave = false;
    this.uploadFieldName = 'image';
    this.allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    this.disableUpload = false;
    this.disableDelete = false;
    this.responseAdapter = new ResponseApiAdapter();
    this.mapImage = undefined;
    this.selectedImage = null;
  }

  /** @private */
  get modal() {
    return this.shadowRoot.querySelector('dile-modal');
  }

  /** The inner `dile-crud-image-library`. */
  get library() {
    return this.shadowRoot.querySelector('dile-crud-image-library');
  }

  /** @private */
  get ajaxForm() {
    return this.shadowRoot.querySelector('dile-ajax-form');
  }

  /** @private */
  get altForm() {
    return this.shadowRoot.querySelector('dile-crud-image-library-alt-form');
  }

  render() {
    const t = this.translations;
    return html`
      <dile-modal blocking>
        <div class="header">
          <span>${this.heading || t.image_library_heading}</span>
          <button class="close" title="${t.image_library_close}" aria-label="${t.image_library_close}" @click=${this.close}>
            <dile-icon icon="material.clear"></dile-icon>
          </button>
        </div>
        <div class="body">
          <dile-crud-image-library
            endpoint="${this.endpoint}"
            uploadFieldName="${this.uploadFieldName}"
            .allowedExtensions=${this.allowedExtensions}
            ?disableUpload=${this.disableUpload}
            ?disableDelete=${this.disableDelete}
            disableLoadOnStart
            .responseAdapter=${this.responseAdapter}
            .mapImage=${this.mapImage}
            .language=${this.language}
            .selectedId=${this.selectedImage?.id ?? null}
            @dile-image-library-selected=${this.imageSelected}
            @dile-image-library-chosen=${this.imageChosen}
          ></dile-crud-image-library>
        </div>
        <div class="footer ${this.selectedImage ? '' : 'empty'}">
          <img src="${this.selectedImage?.thumbnail ?? ''}" alt="">
          ${this.disableAltSave ? this.insertOnlyTemplate : this.saveAndInsertTemplate}
        </div>
      </dile-modal>
    `;
  }

  /** @private */
  get altFormTemplate() {
    const t = this.translations;
    return html`
      <dile-crud-image-library-alt-form
        id="form"
        fieldName="${this.altFieldName}"
        label="${t.image_library_alt_label}"
        placeholder="${t.image_library_alt_placeholder}"
      ></dile-crud-image-library-alt-form>
    `;
  }

  /** @private */
  get saveAndInsertTemplate() {
    return html`
      <dile-ajax-form
        operation="update"
        endpoint="${this.endpoint}"
        relatedId="${this.selectedImage?.id ?? ''}"
        actionLabel="${this.translations.image_library_insert}"
        .language=${this.language}
        .responseAdapter=${this.responseAdapter}
        @save-success=${this.altSaved}
      >
        ${this.altFormTemplate}
      </dile-ajax-form>
    `;
  }

  /** @private */
  get insertOnlyTemplate() {
    return html`
      <div>
        ${this.altFormTemplate}
        <dile-button @click=${this.insertWithoutSaving}>${this.translations.image_library_insert}</dile-button>
      </div>
    `;
  }

  /**
   * Opens the dialog with no selected image and loads the images again.
   * The argument the toolbar of `dile-editor` passes (its editor view) is ignored.
   */
  open() {
    this.selectedImage = null;
    this.modal.open();
    this.library.refresh();
  }

  /** Closes the dialog. */
  close() {
    this.modal.close();
  }

  /** @private */
  async imageSelected(e) {
    this.selectedImage = e.detail.image;
    if (!this.selectedImage) {
      return;
    }
    await this.updateComplete;
    this.ajaxForm?.clearErrors();
    this.altForm.setData({ [this.altFieldName]: this.selectedImage.alt });
  }

  /** @private */
  imageChosen(e) {
    this.accept(e.detail.image);
  }

  /** @private */
  altSaved(e) {
    this.accept(toLibraryImage(e.detail.data, this.mapImage));
  }

  /** @private */
  insertWithoutSaving() {
    const alt = this.altForm.getData()[this.altFieldName] ?? '';
    this.accept({ ...this.selectedImage, alt });
  }

  /**
   * Dispatches `dile-editor-image-dialog-accept` with the image and closes the dialog.
   * @param {object} image - The image, as `{ id, thumbnail, url, alt, item }`.
   */
  accept(image) {
    this.dispatchEvent(new CustomEvent('dile-editor-image-dialog-accept', {
      bubbles: true,
      composed: true,
      detail: {
        src: image.url,
        alt: image.alt,
        image,
      }
    }));
    this.close();
  }
}
