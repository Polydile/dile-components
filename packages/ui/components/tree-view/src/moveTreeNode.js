/**
 * Returns a copy of a tree of node objects with one node moved among its siblings,
 * as reported by the `dile-tree-view-reorder` event. Only the arrays and nodes on
 * the path to the changed list are copied: the rest keep their identity.
 * @param {Array<object>} items - Node objects of the tree (the `items` of `dile-tree-view`).
 * @param {string|null} parentValue - Value of the parent of the moved node, `null` for root nodes.
 * @param {number} from - Old index of the node among its siblings.
 * @param {number} to - New index of the node among its siblings.
 * @returns {Array<object>}
 */
export function moveTreeNode(items, parentValue, from, to) {
  const move = (list) => {
    const result = [...list];
    const [moved] = result.splice(from, 1);
    result.splice(to, 0, moved);
    return result;
  };
  if (parentValue === null || parentValue === undefined) return move(items);
  const key = String(parentValue);
  const visit = (nodes) => {
    let changed = false;
    const result = nodes.map((node) => {
      if (!node || !Array.isArray(node.children)) return node;
      if (node.value !== undefined && node.value !== null && String(node.value) === key) {
        changed = true;
        return { ...node, children: move(node.children) };
      }
      const children = visit(node.children);
      if (children === node.children) return node;
      changed = true;
      return { ...node, children };
    });
    return changed ? result : nodes;
  };
  return visit(items);
}
