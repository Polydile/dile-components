import { LitElement, html, css } from 'lit';
import '@dile/ui/components/input/input.js';
import '@dile/ui/components/select/select.js';
import { DileForm } from '@dile/ui/mixins/form/index.js';

export class DemoClientForm extends DileForm(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  render() {
    return html`
      <dile-input label="Nombre" name="name" id="name" hideErrorOnInput></dile-input>
      <dile-select label="Tipo" name="type" id="type" hideErrorOnInput>
        <select slot="select">
          <option value="">Selecciona...</option>
          <option value="Particular">Particular</option>
          <option value="Empresa">Empresa</option>
        </select>
      </dile-select>
    `;
  }
}
if (!customElements.get('demo-client-form')) {
  customElements.define('demo-client-form', DemoClientForm);
}
