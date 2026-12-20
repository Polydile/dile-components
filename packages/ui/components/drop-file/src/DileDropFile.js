import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import '../file-preview.js';
import '../../button/button.js';
import { labelStyles } from '../../input/src/label-styles.js';
import { messageStyles } from '../../input/src/message-styles.js';
import { DileNativeValidity, DileEmitChange, FIELD_MESSAGE_ID } from '../../../mixins/form/index.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Form-associated file field with a drag and drop zone and a button that opens the
 * native file picker. Shows a preview of the selected file (or one per file in
 * `multiple` mode), validates the file extensions and sets the files as the form value.
 *
 * @fires dile-drop-file-changed - When the selected files change (selection, drop, removal or `clear()`). `detail`: `{ file, files }`: `file` is the selected file (the first one in `multiple` mode, `null` when empty) and `files` the array of all the selected files. Bubbles and is composed. Not dispatched for files rejected by `allowedExtensions`.
 * @fires element-changed - When the selected files change, at the same moments as `dile-drop-file-changed` (never for rejected files). `detail`: `{ name, value }`.
 * @fires dile-file-preview-clear - When the user clicks the remove icon of a file preview (it comes from the inner `dile-file-preview`). `detail`: `{ fileName }`: the name of the removed file. Bubbles and is composed.
 * @fires dile-file-clear - Deprecated: same as `dile-file-preview-clear`, dispatched too during 4.x. Removed in the next major version.
 * @cssprop [--dile-drop-zone-min-height=auto] - Minimum height of the drop zone.
 * @cssprop [--dile-drop-zone-border-color=#ccc] - Color of the dashed border of the drop zone.
 * @cssprop [--dile-drop-zone-color=#ccc] - Text color of the drop zone.
 * @cssprop [--dile-drop-zone-font-size=16px] - Font size of the drop zone.
 * @cssprop [--dile-drop-zone-padding=1rem] - Padding of the drop zone.
 * @cssprop --dile-drop-zone-hover-border-color - Border color of the drop zone while a file is dragged over it. Defaults to `--dile-on-background-color`, then `#333`.
 * @cssprop --dile-drop-zone-hover-color - Text color of the drop zone while a file is dragged over it. Defaults to `--dile-on-background-color`, then `#333`.
 * @cssprop [--dile-input-section-width=100%] - Width of the label section.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space between the label and the drop zone.
 * @cssprop [--dile-required-indicator="*"] - Content of the required indicator shown after the label.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 * @cssprop [--dile-required-indicator-margin=0.2em] - Space between the label and the required indicator.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-padding-top=4px] - Space above the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 * @cssprop [--dile-file-preview-margin-top=7px] - Space above each file preview.
 * @cssprop [--dile-file-preview-background-color=#eee] - Background of the file preview.
 * @cssprop [--dile-file-preview-color=#303030] - Text color of the file preview.
 * @cssprop [--dile-file-preview-padding=0.5rem 1rem] - Padding of the file preview.
 * @cssprop [--dile-file-preview-border-radius=1rem] - Border radius of the file preview.
 * @cssprop [--dile-file-preview-font-size=0.8rem] - Font size of the file preview.
 * @cssprop [--dile-file-preview-clear-icon-color=#39f] - Color of the remove icon of the file preview.
 * @cssprop [--dile-file-preview-file-icon-color=#303030] - Color of the file type icon of the file preview.
 */
export class DileDropFile extends DileNativeValidity(DileEmitChange(LitElement)) {
  static styles = [
    labelStyles,
    messageStyles,
    css`
      :host {
        display: block;
        box-sizing: border-box;
        margin-bottom: 10px;
        padding-bottom: 1px;
      }
      *, *::before, *::after {
        box-sizing: border-box;
      }
      #dropZone {
        width: 100%;
        min-height: var(--dile-drop-zone-min-height, auto);
        border: 2px dashed var(--dile-drop-zone-border-color, #ccc);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        color: var(--dile-drop-zone-color, #ccc);
        font-size: var(--dile-drop-zone-font-size, 16px);
        transition: border-color 0.3s, color 0.3s;
        cursor: pointer;
        padding: var(--dile-drop-zone-padding, 1rem);
      }

      p {
        margin: 0.5rem;
      }
      #dropZone.hover {
        border-color: var(--dile-drop-zone-hover-border-color, var(--dile-on-background-color, #333));
        color: var(--dile-drop-zone-hover-color, var(--dile-on-background-color, #333));
      }

      input[type="file"] {
        display: none;
      }

      main {
        width: var(--dile-input-section-width, 100%);
      }
    `
  ];

  static get properties() {
    return {
      /** Text of the label shown above the drop zone. */
      label: { type: String },
      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
      /**
       * Message shown below the drop zone (help or error text). It is also the accessible
       * description of the select file button. Replaced by the extension error message
       * when a file is not allowed, and restored when a valid file is chosen.
       */
      message: { type: String },
      /** Shows the message with the error style. Set when a file has a not allowed extension. */
      errored: { type: Boolean },
      /** Text shown inside the drop zone. Default: "Drop your file here", translated to the language of the element (see `DILE_TEXTS`). */
      dropLabel: { type: String },
      /** Label of the button that opens the native file picker. Default: "Select file", translated to the language of the element (see `DILE_TEXTS`). */
      buttonLabel: { type: String },
      /** Name of the selected file (single mode). Set by the component; empty when there is no file. */
      fileName: { type: String },
      /** Text shown before the file name in the preview (`"<selectedFileLabel>: <fileName>"`). Default: "Selected file", translated to the language of the element (see `DILE_TEXTS`). */
      selectedFileLabel: { type: String },
      /**
       * Allowed file extensions, lowercase and without the dot (e.g. `['pdf', 'docx']`).
       * Empty array or `['*']` allows any extension. Files with other extensions are
       * discarded before any change event is dispatched and the error message is shown.
       * In single mode, a rejected file also clears the previously selected file.
       */
      allowedExtensions: { type: Array },
      /** Error message shown when a file is not allowed; the list of `allowedExtensions` is appended to it. Default: "Only these file extensions are allowed:", translated to the language of the element (see `DILE_TEXTS`). */
      extensionErrorMessage: { type: String },
      /** Name of the field in the form data. In `multiple` mode every file is appended with this name (`files` when empty). */
      name: { type: String, reflect: true },
      /** Value of the native `accept` attribute to filter the file picker (e.g. `"application/pdf,image/*"`). Empty: no filter. */
      accept: { type: String },
      /** Value of the native `capture` attribute for mobile devices: `"user"` (front camera) or `"environment"` (rear camera). */
      capture: { type: String },
      /**
       * Allows selecting several files. Files from successive drops or selections are
       * accumulated (duplicates ignored) and each one gets its own preview. `value` is then an array.
       */
      multiple: { type: Boolean, reflect: true },
      files: { state: true },
    };
  }

  static get formAssociated() {
    return true;
  }
  
  constructor() {
    super();
    this.label = '';
    this.fileName = '';
    this.message = '';
    this.allowedExtensions = [];
    this.accept = '';
    this.capture = '';
    this.multiple = false;
    this.files = [];
    /** `ElementInternals` of the form-associated element, used to set the form value. */
    this.internals = this.attachInternals();
  } 

  firstUpdated() {
    this.firstMessage = this.message;
  }

  render() {
    return html`
      <main>
        ${this.label
          ? html`<label for="fileInput" class="field-label">${this.label}</label>`
          : ""
        }
      </main>
      <div
        id="dropZone"
        @click=${this.openFileDialog}
        @dragenter=${this.dragHover}
        @dragover=${this.dragHover}
        @dragleave=${this.dragLeave}
        @drop=${this.dragHandle}
      >
        ${this.dropLabelTemplate}
      </div>
      ${this.messageTemplate}
      <input type="file" id="fileInput" ?multiple=${this.multiple} @change=${this._handleFileInput} accept=${ifDefined(this.accept || undefined)} capture=${ifDefined(this.capture || undefined)}>
      ${this.multiple
        ? this.files.map((file, index) => html`
          <dile-file-preview
            fileName="${file.name}"
            selectedFileLabel="${(this.selectedFileLabel ?? dileText(this, 'dropFile.selectedFile'))}"
            @dile-file-preview-clear=${() => this.removeFile(index)}
          ></dile-file-preview>
        `)
        : html`
          <dile-file-preview 
            fileName="${this.fileName}"
            selectedFileLabel="${(this.selectedFileLabel ?? dileText(this, 'dropFile.selectedFile'))}"
            @dile-file-preview-clear=${this.clear}
          ></dile-file-preview>
        `
      }
    `;
  }

  /**
   * Template of the message below the drop zone.
   * @protected
   */
  get messageTemplate() {
    return html`
      ${this.message 
        ? html`<div id="${FIELD_MESSAGE_ID}" class="message ${this.errored ? 'errored-msg' : ''}"><span>${this.message}</span></div>`
        : ''
      }
    `
  }

  /**
   * Template of the drop zone content (drop label and button).
   * @protected
   */
  get dropLabelTemplate() {
    return html`
      <p>${(this.dropLabel ?? dileText(this, 'dropFile.drop'))}</p>
      <p><dile-button .accessibleDescription=${this.message || undefined}>${(this.buttonLabel ?? dileText(this, 'dropFile.button'))}</dile-button></p>
    `
  }

  /**
   * The native `<input type="file">` inside the shadow DOM.
   * @returns {HTMLInputElement}
   */
  get fileInput() {
    return this.renderRoot.querySelector('#fileInput');
  }

  /** @private Handles `dragenter` / `dragover` on the drop zone. */
  dragHover(e) {
    this._preventDefaults(e); 
    this._toggleHover(true);
  }

  /** @private Handles `dragleave` on the drop zone. */
  dragLeave(e) {
    this._preventDefaults(e); 
    this._toggleHover(false);
  }

  /** @private Handles the `drop` on the drop zone. */
  dragHandle(e) {
    this._handleDrop(e); 
    this._toggleHover(false);
  }

  _preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  _handleDrop(e) {
    this._preventDefaults(e);
    const dt = e.dataTransfer;
    const files = dt.files;
    this.fileInput.files = files;
    this._processFile(files);
  }

  _processFile(files) {
    if (this.multiple) {
      this._processMultipleFiles(files);
      return;
    }
    if (files.length === 0) {
      this.internals.setFormValue(null);
      return;
    }
    const file = files[0];
    if (!this._isValidExtension(file.name)) {
      this._rejectFile();
      return;
    }
    this.internals.setFormValue(file);
    this.fileName = file.name;
    this.message = this.firstMessage || '';
    this.errored = false;
    this.emitChange();
    this._emitDropFileChanged(file);
  }

  // Discards a file with a not allowed extension, before any change event is dispatched.
  // The previous file, if any, is cleared (and that change is notified).
  _rejectFile() {
    if (this.fileName) {
      this.clear();
    } else {
      this.fileInput.value = '';
      this.internals.setFormValue(null);
    }
    this._showExtensionError();
  }

  _showExtensionError() {
    this.message = `${(this.extensionErrorMessage ?? dileText(this, 'dropFile.extensionError'))} ${this.allowedExtensions.join(', ')}`;
    this.errored = true;
  }

  _processMultipleFiles(files) {
    const incoming = Array.from(files);
    if (incoming.length === 0) {
      // Restore the input files, as a canceled dialog empties it
      this._syncFileInput();
      return;
    }
    const validFiles = incoming.filter(file => this._isValidExtension(file.name));
    const newFiles = validFiles.filter(file => !this.files.some(current => this._isSameFile(current, file)));
    if (validFiles.length < incoming.length) {
      this._showExtensionError();
    } else {
      this.message = this.firstMessage || '';
      this.errored = false;
    }
    if (newFiles.length === 0) {
      // Nothing changed: restore the input files without notifying a change
      this._syncFileInput();
      return;
    }
    this.files = [...this.files, ...newFiles];
    this._syncFiles();
  }

  _isSameFile(a, b) {
    return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
  }

  _syncFileInput() {
    if (!this.fileInput) return;
    const dataTransfer = new DataTransfer();
    this.files.forEach(file => dataTransfer.items.add(file));
    this.fileInput.files = dataTransfer.files;
  }

  _syncFiles() {
    this._syncFileInput();
    if (this.files.length > 0) {
      const formData = new FormData();
      this.files.forEach(file => formData.append(this.name || 'files', file));
      this.internals.setFormValue(formData);
    } else {
      this.internals.setFormValue(null);
    }
    this.emitChange();
    this._emitDropFileChanged(this.files[0] || null);
  }

  /**
   * In `multiple` mode, removes the file at the given position and updates the form value.
   * @param {number} index - Position of the file in the selected files.
   */
  removeFile(index) {
    if (index < 0 || index >= this.files.length) return;
    this.files = this.files.filter((_, i) => i !== index);
    this._syncFiles();
  }

  _isValidExtension(fileName) {
    if(this.allowedExtensions.length === 0) {
      return true;
    }
    // If wildcard '*' is present, allow any extension
    if(this.allowedExtensions.includes('*')) {
      return true;
    }
    const extension = fileName.split('.').pop().toLowerCase();
    if(this.allowedExtensions.includes(extension)) {
      return true;
    }
    return false;
  }

  _handleFileInput(e) {
      this._processFile(this.fileInput.files);
  }

  _toggleHover(isHovering) {
    const dropZone = this.renderRoot.querySelector('#dropZone');
    if (isHovering) {
      dropZone.classList.add('hover');
    } else {
      dropZone.classList.remove('hover');
    }
  }

  _emitDropFileChanged(file) {
    this.dispatchEvent(new CustomEvent('dile-drop-file-changed', {
      bubbles: true,
      composed: true,
      detail: {
        file: file,
        files: this.multiple ? [...this.files] : (file ? [file] : []),
      }
    }));
  }

  /** Opens the native file selection dialog. */
  openFileDialog() {
    this.fileInput.click();
  }
  
  /** Clears the selected file (all the files in `multiple` mode) and the form value. */
  clear() {
    this.fileInput.value = "";
    this.fileName = "";
    this.files = [];
    this.internals.setFormValue(null);
    this._emitDropFileChanged(null);
    this.emitChange();
  }

  /**
   * Returns the selected files.
   * @returns {FileList|File[]} The `FileList` of the native input, or an array of `File` in `multiple` mode.
   */
  getFiles() {
    if (this.multiple) {
      return [...this.files];
    }
    return this.fileInput.files;
  }

  /**
   * Selected file: a `File` (`undefined` when empty), or an array of `File` in `multiple` mode.
   * Setting it has no effect.
   */
  get value() {
    if (this.multiple) {
      return [...this.files];
    }
    if(this.fileInput) {
      return this.fileInput.files[0];
    } else {
      return '';
    }
  }

  set value(value) {
    // this.fileInput.value = value;
  }

}