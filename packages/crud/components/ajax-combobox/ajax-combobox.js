import '@dile/ui/components/combobox/combobox.js';
import { DileAjaxCombobox } from './src/DileAjaxCombobox.js';

if (!customElements.get('dile-ajax-combobox')) {
  customElements.define('dile-ajax-combobox', DileAjaxCombobox);
}
