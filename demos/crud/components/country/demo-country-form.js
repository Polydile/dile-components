import { LitElement, html, css } from 'lit';
import '@dile/ui/components/input/input.js';
import '@dile/ui/components/select/select.js';
import { DileForm } from '@dile/ui/mixins/form/index.js'

export class DemoCountryForm extends DileForm(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  render() {
    return html`
      <dile-input label="Nombre" name="name" id="name" required hideErrorOnInput></dile-input>
      <dile-input label="Slug" name="slug" id="slug" required hideErrorOnInput></dile-input>
      <dile-select name="continent" id="continent" required label="Continente" hideErrorOnInput>
        <select slot="select">
          <option value="">Selecciona...</option>
          <option value="Europe">Europa</option>
          <option value="South America">América del Sur</option>
          <option value="North America">Norte América</option>
          <option value="Asia">Asia</option>
          <option value="Africa">Africa</option>
          <option value="Oceania">Oceania</option>
        </select>
      </dile-select>
    `;
  }
}
if (!customElements.get('demo-country-form')) {
  customElements.define('demo-country-form', DemoCountryForm);
}
