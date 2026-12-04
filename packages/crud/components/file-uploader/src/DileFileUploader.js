import { LitElement, html, css } from 'lit';
import '../../ajax-form/ajax-form.js';
import '../file-uploader-form.js';
import { ResponseApiAdapter } from '../../../lib/ResponseApiAdapter.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';

/**
 * Uploads files to an API endpoint via Ajax. It is built on `dile-ajax-form` and sends the
 * data as form data: the file in the `file` field, or `files[]` entries when `multiple` is set.
 *
 * The events of the internal `dile-ajax-form` (`save-success`, `save-error`...) bubble and are
 * composed, so they can be heard on this element too.
 *
 * @fires file-uploaded - When the server answers the upload with a success response. Bubbles and is composed. `detail`: the `detail` of the `save-success` event of `dile-ajax-form`: `{ data, msg, previousDetail }`, with the response `data` and the success `msg`.
 */
export class DileFileUploader extends DileI18nMixin(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      /** API endpoint that receives the uploaded file (an insert, `POST` request). */
      endpoint: { type: String },
      /** Label of the file selection field. When empty, a translated text is used. */
      selectFileLabel: { type: String },
      /** Label of the save button. When empty, a translated text is used. */
      saveLabel: { type: String },
      /** Allowed file extensions, like `['pdf', 'docx']`. `['*']` allows any extension. */
      allowedExtensions: { type: Array },
      /** Adapter that reads the API responses. See the response adapter docs of `@dile/crud`. */
      responseAdapter: { type: Object },
      /** Allows selecting and uploading several files at once, sent as `files[]` entries. */
      multiple: { type: Boolean },
    };
  }
  
  constructor() {
    super();
    this.responseAdapter = new ResponseApiAdapter();
    this.allowedExtensions = ['*'];
    this.multiple = false;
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
        @save-success=${this.fileSaveSuccess}
        .responseAdapter=${this.responseAdapter}
      >
        <dile-file-uploader-form 
          id="form"
          label="${this.selectLabelComputed(this.selectFileLabel, this.translations)}"
          .allowedExtensions=${this.allowedExtensions}
          ?multiple=${this.multiple}
          .translations=${this.translations}
        ></dile-file-uploader-form>
      </dile-ajax-form>
    `;
  }

  /** @private Returns the label of the file selection field. */
  selectLabelComputed(label, translations) {
    if (label) {
      return label;
    }
    if (this.multiple) {
      return translations?.select_files_label ? translations.select_files_label : 'Select files';
    }
    return translations?.select_file_label ? translations.select_file_label : 'Select a file';
  }

  /** @private Returns the label of the save button. */
  saveLabelComputed(label, translations) {
    return label ? label : translations?.save_file_label ? translations.save_file_label : 'Save file';
  }

  /** @private Dispatches `file-uploaded` after a successful save. */
  fileSaveSuccess(e) {
    this.dispatchEvent(new CustomEvent('file-uploaded', {
      bubbles: true,
      composed: true,
      detail: e.detail
    }));
  }
}
