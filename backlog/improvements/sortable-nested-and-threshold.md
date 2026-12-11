# dile-sortable: nested sortables and drag threshold

## Context

`dile-sortable` lives in `packages/ui/components/sortable/` (`src/DileSortable.js`, test `sortable.spec.js`, docs `docs/components/dile-sortable.md`, demo `demos/ui/dile-sortable.html`). It reorders its direct light DOM children by a `data-sortable-handle` (which can be inside an item's shadow DOM), previews with transforms and emits `dile-sortable-change` `{ from, to }`. Keyboard: Alt+↑/↓ on a focused handle.

These improvements are independent from the reordering of `dile-tree-view` (its `sortable` property), which has its own implementation. Both share the low-level drag mechanics in `packages/ui/lib/drag/pointerDrag.js` (pointer capture, threshold, autoscroll): the threshold already exists there (`startPointerDrag(host, e, { threshold })`), so `dile-sortable` has to pass it and move its own `preventDefault()` and drag state after the threshold (see `onRelease`).

## Problems

1. **Nested sortables**: `pointerdown` and `keydown` are composed and bubble. With a `dile-sortable` inside an item of another `dile-sortable` (e.g. a list of groups, each with its own sortable list), a handle of the inner list also starts a drag in the outer one: `_resolveTarget()` finds the handle in the composed path and an ancestor of it among its own children, so the whole group is dragged too. Same with Alt+↑/↓: both sortables emit `dile-sortable-change`.
2. **No drag threshold**: `_onPointerDown` calls `preventDefault()` and applies the drag state (shadow, `data-sortable-dragging`, inline styles, `dragging` attribute) immediately. A handle that is also clickable (or a big handle, like a whole card) flashes the drag state on every click, and the `preventDefault()` can prevent focus and text selection inside it.

## Proposal

1. In `_resolveTarget()`, only accept a handle whose nearest `dile-sortable` ancestor in the composed path is `this` (walk the path from the handle and stop at the first `dile-sortable`). Inner sortables then handle their own items and outer ones ignore the event. Handles of the outer list keep working. Test with two nested sortables: dragging and Alt+arrows in the inner list only emit from the inner one, and the outer list still sorts by its own handles.
2. Optional `threshold` property (px, default `0` to keep the current behavior, or a small default like `4` if it does not break existing uses: decide). Until the pointer moves beyond it, nothing is applied and nothing is prevented; a release before that is a normal click. Mind touch: without `preventDefault()` on `pointerdown`, the browser may start scrolling, so the handle keeps `touch-action: none` (already documented). Tests: a click without movement does not set `dragging` nor `data-sortable-dragging`; a movement beyond the threshold sorts as today.

Update the JSDoc (`threshold` property), `docs/components/dile-sortable.md` (nested lists, threshold) and the demo (a nested example).
