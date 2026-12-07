import { LitElement, html, css } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';
import '@dile/ui/components/input/input.js';

/**
 * Form of `dile-crud-image-library-dialog` with the alternative text of the selected image.
 * @internal
 */
export class DileCrudImageLibraryAltForm extends DileForm(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      /** Name of the alternative text field. */
      fieldName: { type: String },
      /** Label of the field. */
      label: { type: String },
      /** Placeholder of the field. */
      placeholder: { type: String },
    };
  }

  constructor() {
    super();
    this.fieldName = 'alt';
    this.label = '';
    this.placeholder = '';
  }

  render() {
    return html`
      <dile-input
        name="${this.fieldName}"
        hideErrorOnInput
        label="${this.label}"
        placeholder="${this.placeholder}"
      ></dile-input>
    `;
  }
}
