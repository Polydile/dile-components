import { DileSkeleton } from './src/DileSkeleton.js';

if (!customElements.get('dile-skeleton')) {
  window.customElements.define('dile-skeleton', DileSkeleton);
}
