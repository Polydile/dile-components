import { DileSegmentBar } from './src/DileSegmentBar.js';

if (!customElements.get('dile-segment-bar')) {
  window.customElements.define('dile-segment-bar', DileSegmentBar);
}
