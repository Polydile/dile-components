import '../menu/menu.js';
import { DileCombobox } from './src/DileCombobox.js';

if (!customElements.get('dile-combobox')) {
  customElements.define('dile-combobox', DileCombobox);
}
