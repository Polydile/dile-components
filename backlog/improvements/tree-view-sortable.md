# Reorder dile-tree-view nodes with drag and drop

## Context

- `dile-tree-view`: `packages/ui/components/tree-view/src/DileTreeView.js` (test `tree-view.spec.js`, docs `docs/components/dile-tree-view.md`, demo `demos/ui/dile-tree-view.html`). It builds an internal model from `items` or from `<dile-tree-node>` markup (entries with `key`, `parent`, `level`, `children`, indexed by key) and renders every row inside its own shadow DOM: `<ul role="tree">` → `<li role="treeitem">` (row + nested `<ul role="group">`), with `repeat()` keyed by node value. `_visibleEntries()` gives the visible rows in display order. Keyboard follows the WAI-ARIA APG tree pattern with a roving tabindex (`_onKeyDown` on the `role="tree"` list).
- `dile-sortable`: `packages/ui/components/sortable/src/DileSortable.js` (test `sortable.spec.js`, docs `docs/components/dile-sortable.md`). It reorders its direct light DOM children by a `data-sortable-handle`, never moves the DOM (transforms as preview, then `dile-sortable-change` `{ from, to }`), and has the `moveItem()` helper.
- Demo of the current situation: `demos/ui/dile-tree-view-sortable.html` (the naive combination, which does not work, plus two workarounds: one tree per root inside a `dile-sortable`, and move up / down buttons rendered with `contentRenderer`).

## Problem

Wrapping a tree in `<dile-sortable>` does nothing useful: the sortable only sees its direct light DOM children (the tree itself), and the rows live in the tree's shadow root. The `<dile-tree-node>` elements are `display: none`. Today a whole tree can only be reordered with buttons in `contentRenderer`; drag and drop only works for root nodes split into separate trees, which breaks the single tree semantics, keyboard navigation and selection.

## Decision: implement it in the tree, not by adapting dile-sortable

Reordering is implemented inside `dile-tree-view`. `dile-sortable` stays a simple component for flat lists. Reasons:

- **Keyboard**: `dile-sortable` relies on a focusable handle with Alt+↑/↓. Focusable handles inside treeitems break the tree's roving tabindex; using it would require options to switch its keyboard handling off.
- **ARIA**: a `<dile-sortable>` element between `role="tree"` / `role="group"` and the `treeitem`s needs role passthrough and screen reader checks, patches that only serve this case.
- **Geometry**: `dile-sortable` shifts the other items by the dragged item's height, which assumes similar sizes. Tree siblings can be expanded branches of very different heights.
- **Moving between parents** (the natural next step) is impossible for a one-dimensional list reorder. A tree-specific implementation computes drop targets from the visible rows and can grow into reparenting without changing approach.
- The tree already owns the model (visible rows, levels, parents, stable keys), the focus and the keyboard: everything stays in one place.

Low-level drag mechanics are shared instead of duplicated (point 1). Independent improvements of `dile-sortable` (nested sortables, drag threshold) are a separate item: `backlog/improvements/sortable-nested-and-threshold.md`. They are not a prerequisite.

## Proposal

### 1. Shared drag helper

Extract from `DileSortable` the framework-agnostic mechanics to an internal module (e.g. `packages/ui/lib/drag/`): pointer capture and listeners lifecycle, drag threshold, autoscroll near the viewport edges with `requestAnimationFrame`, transition duration with `prefers-reduced-motion`, cleanup on `pointercancel` / disconnect. `DileSortable` is refactored to use it with no change in behavior (its tests must keep passing). The tree uses the same module. Not public API: do not export it from the package index (or mark it `@internal`).

### 2. API in dile-tree-view

- New boolean property `sortable` (attribute `sortable`, reflected). Off by default. `disabled` on the tree disables sorting too.
- Optional `canMove(node, parentNode) => boolean` callback to forbid moving some nodes (e.g. pinned items). Disabled nodes can be moved unless `canMove` says otherwise (`disabled` only blocks selection and expansion). Decide and document.
- Event `dile-tree-view-reorder`, bubbles and composed, `detail`: `{ value, node, parentValue, parentNode, from, to }` (`parentValue` `null` for roots).
- The tree does not reorder the data itself (same philosophy as `dile-sortable`): the consumer updates `items`. Export a pure helper `moveTreeNode(items, parentValue, from, to)` from `packages/ui/components/tree-view/index.js` (the demo has a version of it). For markup mode, document how to move `node.element` (or add a `reorder-mode="event|auto"` option where `auto` reorders `items` / the `dile-tree-node` elements before dispatching the event: decide).
- Nodes without `value` use a position path as key (`"0.2"`): reordering changes their keys and loses selection / expanded state. Document that sortable trees need a `value` on every node.

### 3. Pointer interaction

- Each row renders a grip (`part="handle"`, `touch-action: none`, `aria-hidden="true"`, not focusable) when `sortable` is set. Clicks on the rest of the row keep selecting / expanding. A pointerdown on the grip starts the drag only after the threshold, so a click on it does nothing.
- During the drag, compute the target from the visible rows (`_visibleEntries()`) and the pointer position, restricted to the siblings of the dragged node (same parent). Show the preview: either moving the dragged `<li>` (with its subtree) with transforms and shifting the siblings by the real height of each one, or a drop indicator line between rows. The indicator line is simpler with siblings of different heights and is what reparenting will need later: prefer it.
- An expanded branch moves with its whole subtree. Collapsed branches are not expanded on hover (that belongs to reparenting).
- The `empty-branch` text and the loading spinner are not drop targets.
- Styles: `--dile-tree-view-drop-indicator-color`, `--dile-tree-view-dragging-opacity` (or shadow), cursor `grab` / `grabbing`, `part="handle"`.

### 4. Keyboard and accessibility

- Alt+↑ / Alt+↓ on the focused treeitem moves the node among its siblings. `_onKeyDown` handles ArrowUp/ArrowDown today without checking `altKey`: Alt+arrows must go to the reorder logic (and, without `sortable`, keep doing nothing special).
- No move at the edges (first / last sibling). Keep the focus on the moved treeitem after the update (keys are stable; `focusNode()` after `updateComplete`).
- Announce the result through an `aria-live="polite"` region ("button.js, position 2 of 3 in components"). Overridable texts, following `backlog/improvements/tree-view-i18n.md`.
- Mention the shortcut in the docs and, optionally, through `aria-describedby` on the tree when `sortable` is set.

### 5. Docs, demo, tests, JSDoc

- JSDoc of `DileTreeView`: `sortable`, `canMove`, `@fires dile-tree-view-reorder`, `@csspart handle`, the new custom properties. Run `npm run analyze`.
- `docs/components/dile-tree-view.md`: "Sortable nodes" section with a live example and `moveTreeNode()`.
- Demo: replace the workarounds of `demos/ui/dile-tree-view-sortable.html` with the real feature, or move the example into `demos/ui/dile-tree-view.html` and delete the page and its entry in `demos/index.html`.
- Tests (`tree-view.spec.js`): reorder event detail at root and nested levels, drag preview cleaned up after drop and after `pointercancel`, click on a row still selects, click on the grip without movement does nothing, Alt+↑/↓ moves and keeps the focus, no move at the edges, `canMove` respected, `disabled` tree does not sort, selection and expanded state survive the reorder. `sortable.spec.js` must keep passing after the helper extraction.

## Later (separate item)

Moving nodes between parents: drop before / after / inside a node at any level, auto-expand a collapsed branch on hover, forbid dropping a node into its own subtree, `canMove` with the target parent, a `dile-tree-view-move` event `{ value, fromParent, fromIndex, toParent, toIndex }` and a keyboard alternative (e.g. Alt+← / Alt+→ to outdent / indent). The drop indicator and target computation of point 3 should be designed so this extends them instead of replacing them.
