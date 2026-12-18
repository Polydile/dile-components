import './segment.js';
import { DileSegmentedControl } from './src/DileSegmentedControl.js';

if (!customElements.get('dile-segmented-control')) {
  customElements.define('dile-segmented-control', DileSegmentedControl);
}
