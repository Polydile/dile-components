import { DileSegment } from './src/DileSegment.js';

if (!customElements.get('dile-segment')) {
  customElements.define('dile-segment', DileSegment);
}
