import { DileSkeletonLoader } from './src/DileSkeletonLoader.js';

if (!customElements.get('dile-skeleton-loader')) {
  window.customElements.define('dile-skeleton-loader', DileSkeletonLoader);
}
