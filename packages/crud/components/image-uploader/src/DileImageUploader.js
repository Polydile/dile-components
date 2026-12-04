import { LitElement, html, css } from 'lit';
import '../../ajax-form/ajax-form.js';
import '../image-uploader-form.js';
import { ResponseApiAdapter } from '../../../lib/ResponseApiAdapter.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';

/**
 * Uploads an image to an API endpoint via Ajax. It validates the size and dimensions of the
 * selected image, shows a preview and can let the user crop it before the upload. It is built
 * on `dile-ajax-form` and sends the image as form data in the `image` field.
 *
 * The events of the internal `dile-ajax-form` (`save-success`, `save-error`...) bubble and are
 * composed, so they can be heard on this element too.
 *
 * @fires image-uploaded - When the server answers the upload with a success response. Bubbles and is composed. `detail`: the `detail` of the `save-success` event of `dile-ajax-form`: `{ data, msg, previousDetail }`, with the response `data` and the success `msg`.
 */
export class DileImageUploader extends DileI18nMixin(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      /** API endpoint that receives the uploaded image (an insert, `POST` request). */
      endpoint: { type: String },
      /** Label of the image selection field. When empty, a translated text is used. */
      selectImageLabel: { type: String },
      /** Label of the save button. When empty, a translated text is used. */
      saveLabel: { type: String },
      /** Allowed file extensions of the image. */
      allowedExtensions: { type: Array },
      /** Adapter that reads the API responses. See the response adapter docs of `@dile/crud`. */
      responseAdapter: { type: Object },
      /** Maximum file size in bytes. Bigger images are rejected with an error message. */
      maxFileSize: { type: Number },
      /** Minimum image width in pixels. */
      minWidth: { type: Number },
      /** Maximum image width in pixels. */
      maxWidth: { type: Number },
      /** Minimum image height in pixels. */
      minHeight: { type: Number },
      /** Maximum image height in pixels. */
      maxHeight: { type: Number },
      /** Shows an image cropper after selecting a file, so the user crops the image before the upload. */
      crop: { type: Boolean },
      /** Fixed aspect ratio of the crop selection (e.g. `1` for a square). Free selection when not set. */
      cropAspectRatio: { type: Number },
      /** Width in pixels of the uploaded cropped image. When not set, the natural resolution is kept. */
      cropOutputWidth: { type: Number },
      /** Height in pixels of the uploaded cropped image. When not set, the natural resolution is kept. */
      cropOutputHeight: { type: Number },
      /** MIME type of the cropped image (`image/png`, `image/jpeg`, `image/webp`). Defaults to the type of the selected file. */
      cropOutputType: { type: String },
      /** Shows a circular mask in the cropper. Only visual: the uploaded image is still rectangular. */
      cropRound: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.responseAdapter = new ResponseApiAdapter();
    this.allowedExtensions = ['jpeg', 'jpg', 'png'];
    this.crop = false;
    this.cropRound = false;
  }

  render() {
    return html`
      <dile-ajax-form 
        id="elform"
        operation="insert"
        endpoint=${this.endpoint}
        actionLabel="${this.saveLabelComputed(this.saveLabel, this.translations)}"
        sendDataAsFormData
        language="${this.language}"
        @save-success=${this.imageSaveSuccess}
        .responseAdapter=${this.responseAdapter}
      >
        <dile-image-uploader-form
          id="form"
          label="${this.selectLabelComputed(this.selectImageLabel, this.translations)}"
          .allowedExtensions=${this.allowedExtensions}
          .translations=${this.translations}
          .maxFileSize=${this.maxFileSize}
          .minWidth=${this.minWidth}
          .maxWidth=${this.maxWidth}
          .minHeight=${this.minHeight}
          .maxHeight=${this.maxHeight}
          ?crop=${this.crop}
          .cropAspectRatio=${this.cropAspectRatio}
          .cropOutputWidth=${this.cropOutputWidth}
          .cropOutputHeight=${this.cropOutputHeight}
          .cropOutputType=${this.cropOutputType}
          ?cropRound=${this.cropRound}
        ></dile-image-uploader-form>
      </dile-ajax-form>
    `;
  }

  /** @private Returns the label of the image selection field. */
  selectLabelComputed(label, translations) {
      return label ? label : translations?.select_image ? translations.select_image : 'Select an image';
  }

  /** @private Returns the label of the save button. */
  saveLabelComputed(label, translations) {
    return label ? label : translations?.save_image ? translations.save_image : 'Save image';
}

  /** @private Dispatches `image-uploaded` after a successful save. */
  imageSaveSuccess(e) {
    this.dispatchEvent(new CustomEvent('image-uploaded', {
      bubbles: true,
      composed: true,
      detail: e.detail
    }));
  }

}