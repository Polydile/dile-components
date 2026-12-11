import { LitElement, html, css } from 'lit';
import '../../ajax/ajax.js';
import '@dile/ui/components/drop-file/drop-file.js';
import '@dile/ui/components/icon/icon.js';
import '@dile/ui/components/spinner/spinner.js';
import '@dile/iconlib/material-icons/delete.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import { ResponseApiAdapter } from '../../../lib/ResponseApiAdapter.js';
import { toLibraryImage } from './mapImage.js';

/**
 * Image library of a REST resource: a grid with the images of the `endpoint`, a drop zone that uploads an
 * image as soon as it is dropped or chosen, the selection of an image and the deletion of an image with a
 * confirmation inside its own thumbnail.
 *
 * The resource follows this contract (the item format can be adapted with `mapImage`):
 *
 * - `GET {endpoint}`: list of images, read with `responseAdapter.getElementList()`.
 * - `POST {endpoint}`: uploads the file of the `uploadFieldName` field (`multipart/form-data`) and answers with the new image, read with `responseAdapter.getData()`.
 * - `DELETE {endpoint}/{id}`: deletes an image.
 *
 * Each image is handed to the events as `{ id, thumbnail, url, alt, item }`, where `item` is the original API item.
 *
 * @fires dile-image-library-selected - When an image is selected: a click on its thumbnail, or a new upload. `detail`: `{ image }` (`null` when the selected image is deleted). Bubbles and is composed.
 * @fires dile-image-library-chosen - When the user double clicks an image. `detail`: `{ image }`. Bubbles and is composed.
 * @fires dile-image-library-uploaded - When an image is uploaded. `detail`: `{ image }`. Bubbles and is composed.
 * @fires dile-image-library-deleted - When an image is deleted. `detail`: `{ image }`. Bubbles and is composed.
 * @fires dile-image-library-error - When a request fails. `detail`: `{ operation, message }`: `operation` is `"load"`, `"upload"` or `"delete"`. Bubbles and is composed.
 *
 * @cssprop [--dile-image-library-thumbnail-size=110px] - Minimum width of the thumbnails of the grid.
 * @cssprop [--dile-image-library-gap=0.75rem] - Space between the thumbnails.
 * @cssprop [--dile-image-library-thumbnail-background-color=#f2f2f2] - Background color of the thumbnails while the images load.
 * @cssprop [--dile-image-library-thumbnail-border-radius=6px] - Border radius of the thumbnails.
 * @cssprop --dile-image-library-selected-color - Border color of the selected thumbnail and focus outline. Defaults to `--dile-primary-color`, then `#4a90d9`.
 * @cssprop [--dile-image-library-delete-background-color=rgba(30, 30, 30, 0.8)] - Background color of the delete button of a thumbnail.
 * @cssprop --dile-image-library-delete-hover-background-color - Background color of the delete button on hover and focus. Defaults to `#c0392b`.
 * @cssprop [--dile-image-library-error-color=#c0392b] - Color of the error messages.
 * @cssprop [--dile-image-library-empty-color=#777] - Color of the empty list message.
 */
export class DileCrudImageLibrary extends DileI18nMixin(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
      [hidden] {
        display: none;
      }
      .upload {
        position: relative;
        margin-bottom: 0.5rem;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(var(--dile-image-library-thumbnail-size, 110px), 1fr));
        gap: var(--dile-image-library-gap, 0.75rem);
      }
      .tile {
        position: relative;
        aspect-ratio: 1;
        border-radius: var(--dile-image-library-thumbnail-border-radius, 6px);
        overflow: hidden;
        background-color: var(--dile-image-library-thumbnail-background-color, #f2f2f2);
      }
      .thumbnail {
        display: block;
        width: 100%;
        height: 100%;
        padding: 0;
        border: 3px solid transparent;
        border-radius: var(--dile-image-library-thumbnail-border-radius, 6px);
        background: none;
        cursor: pointer;
      }
      .thumbnail:focus-visible {
        outline: 3px solid var(--dile-image-library-selected-color, var(--dile-primary-color, #4a90d9));
        outline-offset: -6px;
      }
      .thumbnail img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .selected .thumbnail {
        border-color: var(--dile-image-library-selected-color, var(--dile-primary-color, #4a90d9));
      }
      .delete {
        position: absolute;
        top: 4px;
        right: 4px;
        display: flex;
        padding: 5px;
        border: 2px solid #fff;
        border-radius: 50%;
        background-color: var(--dile-image-library-delete-background-color, rgba(30, 30, 30, 0.8));
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
        cursor: pointer;
        opacity: 0;
        transition: opacity 0.2s, background-color 0.2s;
        --dile-icon-size: 18px;
        --dile-icon-color: #fff;
      }
      .tile:hover .delete,
      .delete:focus-visible {
        opacity: 1;
      }
      .delete:hover,
      .delete:focus-visible {
        background-color: var(--dile-image-library-delete-hover-background-color, #c0392b);
      }
      .confirm {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        background-color: rgba(255, 255, 255, 0.95);
        color: #303030;
        font-size: 0.9rem;
        font-weight: bold;
      }
      .confirm div {
        display: flex;
        gap: 0.4rem;
      }
      .confirm button {
        padding: 0.25rem 0.6rem;
        border: 1px solid #999;
        border-radius: 4px;
        background-color: #fff;
        color: #303030;
        font-size: 0.85rem;
        cursor: pointer;
      }
      .confirm button.yes {
        border-color: var(--dile-image-library-delete-hover-background-color, #c0392b);
        background-color: var(--dile-image-library-delete-hover-background-color, #c0392b);
        color: #fff;
      }
      .busy {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: rgba(255, 255, 255, 0.85);
      }
      .error {
        margin: 0 0 0.75rem;
        color: var(--dile-image-library-error-color, #c0392b);
      }
      .empty {
        margin: 0.75rem 0 0;
        color: var(--dile-image-library-empty-color, #777);
      }
    `
  ];

  static get properties() {
    return {
      /** Base URL of the image resource: `GET` lists, `POST` uploads and `DELETE {endpoint}/{id}` deletes. */
      endpoint: { type: String },
      /** Name of the file field of the upload request. */
      uploadFieldName: { type: String },
      /** Extensions of the files that can be uploaded. */
      allowedExtensions: { type: Array },
      /** Hides the drop zone, so images can not be uploaded. */
      disableUpload: { type: Boolean },
      /** Hides the delete buttons of the thumbnails. */
      disableDelete: { type: Boolean },
      /** Do not load the images when the component connects: call `refresh()` when needed. */
      disableLoadOnStart: { type: Boolean },
      /** Id of the selected image. */
      selectedId: { type: String },
      /** Adapter that reads the list, the uploaded image and the error messages of the responses. See the response adapter docs. */
      responseAdapter: { type: Object },
      /**
       * Function that converts an item of the API into `{ id, thumbnail, url, alt }`.
       * By default the items already have these properties (`thumbnail` falls back to `url`).
       */
      mapImage: { attribute: false },
      /** Images of the library, as returned by `mapImage`, plus the original `item`. */
      images: { type: Array },
      _loading: { state: true },
      _uploading: { state: true },
      _errorMessage: { state: true },
      _confirmingDeleteId: { state: true },
      _deletingId: { state: true },
    };
  }

  constructor() {
    super();
    this.endpoint = '';
    this.uploadFieldName = 'image';
    this.allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    this.disableUpload = false;
    this.disableDelete = false;
    this.disableLoadOnStart = false;
    this.selectedId = null;
    this.responseAdapter = new ResponseApiAdapter();
    this.mapImage = undefined;
    this.images = [];
    this._loading = false;
    this._uploading = false;
    this._errorMessage = '';
    this._confirmingDeleteId = null;
    this._deletingId = null;
  }

  willUpdate() {
    if (!this.hasUpdated && !this.disableLoadOnStart) {
      this._loading = true;
    }
  }

  firstUpdated() {
    if (!this.disableLoadOnStart) {
      this.listAjax.generateRequest();
    }
  }

  /** @private */
  get listAjax() {
    return this.shadowRoot.getElementById('listajax');
  }

  /** @private */
  get uploadAjax() {
    return this.shadowRoot.getElementById('uploadajax');
  }

  /** @private */
  get deleteAjax() {
    return this.shadowRoot.getElementById('deleteajax');
  }

  /** @private */
  get dropFile() {
    return this.shadowRoot.querySelector('dile-drop-file');
  }

  render() {
    const t = this.translations;
    return html`
      <dile-ajax
        id="listajax"
        method="get"
        url="${this.endpoint}"
        .language=${this.language}
        .responseAdapter=${this.responseAdapter}
        @ajax-success=${this.listSuccess}
        @ajax-error=${this.listError}
      ></dile-ajax>
      <dile-ajax
        id="uploadajax"
        method="post"
        url="${this.endpoint}"
        sendDataAsFormData
        .language=${this.language}
        .responseAdapter=${this.responseAdapter}
        @ajax-success=${this.uploadSuccess}
        @ajax-error=${this.uploadError}
      ></dile-ajax>
      <dile-ajax
        id="deleteajax"
        method="delete"
        url="${this.endpoint}/${this._deletingId}"
        .language=${this.language}
        .responseAdapter=${this.responseAdapter}
        @ajax-success=${this.deleteSuccess}
        @ajax-error=${this.deleteError}
      ></dile-ajax>

      ${this._errorMessage ? html`<p class="error" role="alert">${this._errorMessage}</p>` : ''}
      ${this.disableUpload ? '' : this.uploadTemplate}
      <div class="grid">
        ${this.images.map(image => this.imageTemplate(image))}
      </div>
      ${!this._loading && this.images.length == 0
        ? html`<p class="empty">${t.image_library_empty}</p>`
        : ''
      }
    `;
  }

  /** @private */
  get uploadTemplate() {
    const t = this.translations;
    return html`
      <div class="upload">
        <dile-drop-file
          name="${this.uploadFieldName}"
          accept="${this.allowedExtensions.map(extension => `.${extension}`).join(',')}"
          .allowedExtensions=${this.allowedExtensions}
          dropLabel="${t.image_library_drop}"
          buttonLabel="${t.image_library_upload}"
          extensionErrorMessage="${t.extension_allowed}"
          @element-changed=${this.fileChanged}
        ></dile-drop-file>
        ${this._uploading || this._loading ? html`<div class="busy"><dile-spinner active></dile-spinner></div>` : ''}
      </div>
    `;
  }

  /** @private */
  imageTemplate(image) {
    const t = this.translations;
    const description = image.alt || t.image_library_no_alt;
    const selected = image.id == this.selectedId;
    return html`
      <div class="tile ${selected ? 'selected' : ''}">
        <button
          class="thumbnail"
          title="${description}"
          aria-label="${description}"
          aria-pressed="${selected}"
          @click=${() => this.select(image)}
          @dblclick=${() => this.choose(image)}
        >
          <img src="${image.thumbnail}" alt="" loading="lazy">
        </button>
        ${this.disableDelete || this._confirmingDeleteId == image.id ? '' : html`
          <button
            class="delete"
            title="${t.image_library_delete}"
            aria-label="${t.image_library_delete}"
            @click=${() => this._confirmingDeleteId = image.id}
          >
            <dile-icon icon="material.delete"></dile-icon>
          </button>
        `}
        ${this._confirmingDeleteId == image.id ? this.confirmTemplate(image) : ''}
        ${this._deletingId == image.id ? html`<div class="busy"><dile-spinner active></dile-spinner></div>` : ''}
      </div>
    `;
  }

  /** @private */
  confirmTemplate(image) {
    const t = this.translations;
    return html`
      <div class="confirm" role="alertdialog" aria-label="${t.image_library_delete}">
        <span>${t.image_library_delete_confirm}</span>
        <div>
          <button class="yes" @click=${() => this.delete(image)}>${t.image_library_yes}</button>
          <button class="no" @click=${() => this._confirmingDeleteId = null}>${t.image_library_no}</button>
        </div>
      </div>
    `;
  }

  /** Loads the images of the `endpoint` again. */
  refresh() {
    this._loading = true;
    this._errorMessage = '';
    this._confirmingDeleteId = null;
    this.updateComplete.then(() => this.listAjax.generateRequest());
  }

  /**
   * Selects an image, or clears the selection with `null`, and dispatches `dile-image-library-selected`.
   * @param {object|null} image - An image of `images`.
   */
  select(image) {
    this.selectedId = image ? image.id : null;
    this.dispatch('dile-image-library-selected', { image });
  }

  /**
   * Selects an image and dispatches `dile-image-library-chosen`, as a double click on its thumbnail.
   * @param {object} image - An image of `images`.
   */
  choose(image) {
    this.select(image);
    this.dispatch('dile-image-library-chosen', { image });
  }

  /** @private */
  dispatch(name, detail) {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail }));
  }

  /** @private */
  toImage(item) {
    return toLibraryImage(item, this.mapImage);
  }

  /** @private */
  listSuccess(e) {
    this._loading = false;
    this.responseAdapter.setResponse(e.detail);
    this.images = (this.responseAdapter.getElementList() || []).map(item => this.toImage(item));
  }

  /** @private */
  listError(e) {
    this._loading = false;
    this.showError('load', e.detail.message || this.translations.image_library_load_error);
  }

  /** @private */
  fileChanged(e) {
    e.stopPropagation();
    const file = e.detail.value;
    if (!(file instanceof File) || this._uploading) {
      return;
    }
    this._errorMessage = '';
    this._uploading = true;
    this.uploadAjax.data = { [this.uploadFieldName]: file };
    this.uploadAjax.generateRequest();
  }

  /** @private */
  uploadSuccess(e) {
    this._uploading = false;
    this.dropFile?.clear();
    this.responseAdapter.setResponse(e.detail);
    const image = this.toImage(this.responseAdapter.getData());
    this.images = [image, ...this.images];
    this.dispatch('dile-image-library-uploaded', { image });
    this.select(image);
  }

  /** @private */
  uploadError(e) {
    this._uploading = false;
    this.dropFile?.clear();
    const fieldError = e.detail.errors?.[this.uploadFieldName];
    this.showError('upload', fieldError || e.detail.message || this.translations.image_library_upload_error);
  }

  /**
   * Deletes an image without asking for confirmation.
   * @param {object} image - An image of `images`.
   */
  async delete(image) {
    this._confirmingDeleteId = null;
    this._errorMessage = '';
    this._deletingId = image.id;
    await this.updateComplete;
    this.deleteAjax.generateRequest();
  }

  /** @private */
  deleteSuccess() {
    const deletedId = this._deletingId;
    this._deletingId = null;
    const image = this.images.find(image => image.id == deletedId);
    this.images = this.images.filter(image => image.id != deletedId);
    this.dispatch('dile-image-library-deleted', { image });
    if (deletedId == this.selectedId) {
      this.select(null);
    }
  }

  /** @private */
  deleteError(e) {
    this._deletingId = null;
    this.showError('delete', e.detail.message || this.translations.image_library_delete_error);
  }

  /** @private */
  showError(operation, message) {
    this._errorMessage = message;
    this.dispatch('dile-image-library-error', { operation, message });
  }
}
