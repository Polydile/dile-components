import { LitElement, html, css } from 'lit';
import { clearIcon, imageIcon, pdfIcon, videocamIcon, draftIcon, folderZipIcon } from '@dile/icons';
import '../../icon/icon.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Preview of a selected file: an icon for its type (from the extension of `fileName`), the
 * `selectedFileLabel` and the name, and a remove button. `dile-drop-file` shows one per selected
 * file; it can also be used alone. It renders nothing while `fileName` is empty.
 *
 * Icons by extension: `png`, `jpg`, `jpeg`, `gif` (image); `pdf`; `mp4`, `avi`, `mkv`, `mov` (video);
 * `zip`, `gz`, `rar` (compressed); any other, a generic file icon.
 *
 * @fires dile-file-preview-clear - When the user clicks the remove button. `detail`: `{ fileName }`: the name of the file. Bubbles and is composed.
 * @fires dile-file-clear - Deprecated: same as `dile-file-preview-clear`, dispatched too during 4.x. Removed in the next major version.
 * @cssprop [--dile-file-preview-margin-top=7px] - Space above the preview.
 * @cssprop [--dile-file-preview-background-color=#eee] - Background of the preview.
 * @cssprop [--dile-file-preview-color=#303030] - Text color of the preview.
 * @cssprop [--dile-file-preview-padding=0.5rem 1rem] - Padding of the preview.
 * @cssprop [--dile-file-preview-border-radius=1rem] - Border radius of the preview.
 * @cssprop [--dile-file-preview-font-size=0.8rem] - Font size of the preview.
 * @cssprop [--dile-file-preview-clear-icon-color=#39f] - Color of the remove icon.
 * @cssprop [--dile-file-preview-file-icon-color=#303030] - Color of the file type icon.
 */
export class DileFilePreview extends LitElement {
  static styles = [
    css`
      * { box-sizing: border-box }
      :host {
        display: block;
        margin-top: var(--dile-file-preview-margin-top, 7px);
      }
      div {
        display: flex;
        align-items: center;
        width: 100%;
        background-color: var(--dile-file-preview-background-color, #eee);
        color: var(--dile-file-preview-color, #303030);
        padding: var(--dile-file-preview-padding, 0.5rem 1rem);
        border-radius: var(--dile-file-preview-border-radius, 1rem);
        font-size: var(--dile-file-preview-font-size, 0.8rem);
      }
      div span {
        flex-grow: 1;
        margin: 0 0.75rem;
      }
      button {
        padding: 0;
        border: none;
        background: none;
        font: inherit;
        color: inherit;
        cursor: pointer;
      }
      .clearicon {
        --dile-icon-color: var(--dile-file-preview-clear-icon-color, #39f);
      }
      .fileicon {
        --dile-icon-color: var(--dile-file-preview-file-icon-color, #303030);
      }
    `
  ];

  static get properties() {
    return {
      /** Name of the file. The preview is only rendered when it is set; its extension chooses the icon. Attribute `filename`. */
      fileName: { type: String },
      /** Extension of `fileName`, in lower case. Calculated when `fileName` changes. */
      fileExtension: { type: String },
      /** Icon of the file type. Calculated from `fileExtension` when `fileName` changes. */
      fileIcon:  { type: Object },
      /** Text shown before the name, followed by a colon (e.g. `"Selected file"`). Attribute `selectedfilelabel`. Default: "Selected file", translated to the language of the element (see `DILE_TEXTS`). */
      selectedFileLabel: { type: String },
    };
  }

  constructor() {
    super();
    this.fileIcon = draftIcon;
    this.availableExtensions = [
      {
        extensions: ['png', 'jpg', 'jpeg', 'gif'],
        icon: imageIcon, 
      },
      {
        extensions: ['pdf'],
        icon: pdfIcon, 
      },
      {
        extensions: ['mp4', 'avi', 'mkv', 'mov'],
        icon: videocamIcon,
      },
      {
        extensions: ['zip', 'gz', 'rar'],
        icon: folderZipIcon,
      },
    ]
  }

  render() {
    return html`
      ${this.fileName
        ? html`
          <div>
            <dile-icon class="fileicon" .icon=${this.fileIcon}></dile-icon>
            <span>${(this.selectedFileLabel ?? dileText(this, 'dropFile.selectedFile'))}: ${this.fileName}</span>
            <button
              type="button"
              aria-label="${dileText(this, 'dropFile.remove', { name: this.fileName })}"
              @click=${this.dispatchClear}
            ><dile-icon class="clearicon" .icon="${clearIcon}"></dile-icon></button>
          </div>
        `
        : ''
      }
    `;
  }

  updated(changedProperties) {
    if(changedProperties.has('fileName')) {
      this.fileExtension = this._getFileExtension(this.fileName);
      this.fileIcon = this._getIconFromExtension(this.fileExtension);
    }
  }

  _getFileExtension(fileName) {
    return fileName.split('.').pop().toLowerCase();
  }

  _getIconFromExtension(fileExtension) {
    const extensionMatch = this.availableExtensions.find(item =>
      item.extensions.includes(fileExtension)
    );
    return extensionMatch ? extensionMatch.icon : draftIcon;
  }

  dispatchClear() {
    for (const name of ['dile-file-preview-clear', 'dile-file-clear']) {
      // 'dile-file-clear' is the deprecated name, dispatched too during 4.x.
      this.dispatchEvent(new CustomEvent(name, {
        bubbles: true,
        composed: true,
        detail: {
          fileName: this.fileName
        }
      }));
    }
  }
}
