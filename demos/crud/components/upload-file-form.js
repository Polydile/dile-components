import { LitElement, html, css } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js'
import '@dile/ui/components/input/input.js';
import '@dile/ui/components/drop-file/drop-file.js';

export class UploadFileForm extends DileForm(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  render() {
    return html`
      <dile-input name="nombre" label="Name" hideErrorOnInput></dile-input>
      <dile-drop-file name="file" label="imagen"></dile-drop-file>
    `;
  }
}
if (!customElements.get('upload-file-form')) {
  customElements.define('upload-file-form', UploadFileForm);
}
