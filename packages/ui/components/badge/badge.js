import { DileBadge } from './src/DileBadge.js';

if (!customElements.get('dile-badge')) {
  window.customElements.define('dile-badge', DileBadge);
}
