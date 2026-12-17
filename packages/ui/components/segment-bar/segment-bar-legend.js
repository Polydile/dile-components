import { DileSegmentBarLegend } from './src/DileSegmentBarLegend.js';

if (!customElements.get('dile-segment-bar-legend')) {
  window.customElements.define('dile-segment-bar-legend', DileSegmentBarLegend);
}
