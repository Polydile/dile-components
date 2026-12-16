import { DilePulse } from './src/DilePulse.js';

if (!customElements.get('dile-pulse')) {
  window.customElements.define('dile-pulse', DilePulse);
}
