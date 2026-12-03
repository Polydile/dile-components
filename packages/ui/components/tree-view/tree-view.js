import { DileTreeView } from './src/DileTreeView.js';
import { DileTreeNode } from './src/DileTreeNode.js';

if (!customElements.get('dile-tree-view')) {
  window.customElements.define('dile-tree-view', DileTreeView);
}
if (!customElements.get('dile-tree-node')) {
  window.customElements.define('dile-tree-node', DileTreeNode);
}
