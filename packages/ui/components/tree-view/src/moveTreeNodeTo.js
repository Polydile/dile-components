/**
 * Returns a copy of a tree of node objects with one node moved to another position,
 * branch or level, as reported by the `dile-tree-view-move` event. Only the arrays and
 * nodes on the changed paths are copied: the rest keep their identity. When the node
 * cannot be found, or the target parent does not exist, is not a branch (no `children`
 * array) or is inside the moved node, the same `items` array is returned.
 * @param {Array<object>} items - Node objects of the tree (the `items` of `dile-tree-view`).
 * @param {string} value - Value of the node to move.
 * @param {string|null} toParentValue - Value of the new parent, `null` for the root level.
 * @param {number} toIndex - New index among the children of the new parent, counted without the moved node.
 * @returns {Array<object>}
 */
export function moveTreeNodeTo(items, value, toParentValue, toIndex) {
  const same = (node, key) => node && node.value !== undefined && node.value !== null && String(node.value) === String(key);
  const contains = (nodes, key) => Array.isArray(nodes)
    && nodes.some((node) => same(node, key) || contains(node?.children, key));

  // Take the node out.
  let moved;
  const remove = (nodes) => {
    const index = nodes.findIndex((node) => same(node, value));
    if (index !== -1) {
      moved = nodes[index];
      return nodes.filter((_, i) => i !== index);
    }
    let changed = false;
    const result = nodes.map((node) => {
      if (moved || !node || !Array.isArray(node.children)) return node;
      const children = remove(node.children);
      if (children === node.children) return node;
      changed = true;
      return { ...node, children };
    });
    return changed ? result : nodes;
  };
  const insertAt = (list) => {
    const result = [...list];
    result.splice(Math.max(0, Math.min(toIndex, result.length)), 0, moved);
    return result;
  };

  const without = remove(items);
  if (!moved) return items;
  const toRoot = toParentValue === null || toParentValue === undefined;
  if (!toRoot && (same(moved, toParentValue) || contains(moved.children, toParentValue))) return items;
  if (toRoot) return insertAt(without);

  let inserted = false;
  const insert = (nodes) => {
    let changed = false;
    const result = nodes.map((node) => {
      if (inserted || !node || !Array.isArray(node.children)) return node;
      if (same(node, toParentValue)) {
        inserted = true;
        changed = true;
        return { ...node, children: insertAt(node.children) };
      }
      const children = insert(node.children);
      if (children === node.children) return node;
      changed = true;
      return { ...node, children };
    });
    return changed ? result : nodes;
  };
  const result = insert(without);
  return inserted ? result : items;
}
