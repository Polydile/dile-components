import { DilePopover } from './src/DilePopover.js';

if (!customElements.get('dile-popover')) {
  customElements.define('dile-popover', DilePopover);
}
