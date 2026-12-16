import { DileMenu } from './src/DileMenu.js';
import { DileMenuItem } from './src/DileMenuItem.js';
import { DileMenuDivider } from './src/DileMenuDivider.js';

// The items go first, so they are ready when the menu reads them.
if (!customElements.get('dile-menu-item')) {
  customElements.define('dile-menu-item', DileMenuItem);
}
if (!customElements.get('dile-menu-divider')) {
  customElements.define('dile-menu-divider', DileMenuDivider);
}
if (!customElements.get('dile-menu')) {
  customElements.define('dile-menu', DileMenu);
}
