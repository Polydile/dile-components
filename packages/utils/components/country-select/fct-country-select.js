import { LitElement, html, css } from 'lit';
import { COUNTRIES } from './countriesData.js';

/**
 * Legacy country select with Spanish texts and a fixed `name` (`"country"`). It is not exported
 * from the package index and has no docs page: use `dile-country-select` instead.
 */
export class FctCountrySelect extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      /** ISO code of the selected country. */
      value: { type: String },
      /** Not used: the inner select always uses the name `"country"`. */
      name: { type: String },
      /** Shows the field in the error state. */
      errored: { type: Boolean },
      /** Message shown below the field. */
      message: { type: String },
    };
  }

  constructor() {
    super();
    /** @private List of countries shown in the select. */
    this.countries = COUNTRIES;
  }

  render() {
    return html`
      <dile-select 
          value="${this.value}"
          quietOnStart 
          name="country" 
          label="País" 
          ?errored=${this.errored} 
          hideErrorOnInput 
          message="${this.message}"
          @element-changed=${this.selectChanged}
      >
        <select slot="select">
          <option value="">Selecciona un país</option>
          ${this.countries.map(country => html`<option value="${country.iso}">${country.name} (${country.iso})</option>`)}
        </select>
      </dile-select>
    `;
  }

  /** @private Handles the change of the inner select. */
  selectChanged(e) {
    this.value = e.detail.value;
  }
}
if (!customElements.get('fct-country-select')) {
  customElements.define('fct-country-select', FctCountrySelect);
}
