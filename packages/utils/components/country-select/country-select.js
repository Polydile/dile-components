import { DileCountrySelect } from './src/DileCountrySelect.js';

if (!customElements.get('dile-country-select')) {
  customElements.define('dile-country-select', DileCountrySelect);
}
