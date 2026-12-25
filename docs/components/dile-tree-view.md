---
title: Tree View
package: '@dile/ui'
element: '&lt;dile-tree-view&gt;'
status: experimental
summary: Accessible tree for hierarchical data with expandable branches, single or multiple selection, lazy-loaded branches, drag and drop reordering (also between branches), icons, badges and full APG keyboard navigation.
tags: layout
---

# dile-tree-view

Web Component to present and browse hierarchical data, such as folders and files, nested categories or taxonomies. Branches expand and collapse, nodes can be selected (one or several), and branches can load their children on demand. It follows the WAI-ARIA tree view pattern, keyboard included.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component. This file registers both `<dile-tree-view>` and `<dile-tree-node>`.

```javascript
import '@dile/ui/components/tree-view/tree-view.js';
```

Give it the nodes with the `items` property:

```javascript
tree.items = [
  {
    value: 'docs',
    label: 'Documents',
    icon: 'lucide.folder',
    expandedIcon: 'lucide.folder-open',
    expanded: true,
    children: [
      { value: 'cv', label: 'CV.pdf', icon: 'lucide.file' },
    ],
  },
  { value: 'notes', label: 'Notes.txt', badge: 'new' },
];
```

Or compose the nodes with `<dile-tree-node>` child elements:

```html
<dile-tree-view accessibleLabel="Files">
  <dile-tree-node value="docs" label="Documents" icon="lucide.folder" expanded>
    <dile-tree-node value="cv" label="CV.pdf" icon="lucide.file"></dile-tree-node>
  </dile-tree-node>
  <dile-tree-node value="notes" label="Notes.txt" badge="new"></dile-tree-node>
</dile-tree-view>
```

> **Note:** there is always a single source of truth. When `items` is set, the child elements are ignored; otherwise the tree reads the `<dile-tree-node>` elements and watches them for changes. To change the data, assign a new `items` array (in-place mutations are not detected) or edit the markup.

## Node data

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `String` | index path | Unique identifier of the node. Used by `value`, `expanded`, events and methods. Without it, a position path like `"0.2"` is used. |
| `label` | `String` | `value` | Text of the node. |
| `icon` | `String` | `undefined` | Icon in the [dile-iconlib](/icons/dile-iconlib/) `"family.name"` format. Import the icon file you use (e.g. `@dile/iconlib/lucide-icons/folder.js`). |
| `expandedIcon` | `String` | `undefined` | Icon shown while the branch is expanded (attribute `expanded-icon`). |
| `badge` | `String` | `undefined` | Short status text shown after the label. |
| `disabled` | `Boolean` | `false` | The node can be focused but not selected, expanded or collapsed. |
| `expanded` | `Boolean` | `false` | Initial state: the branch is expanded the first time the node appears. |
| `children` | `Array` | `undefined` | Child nodes. A node with `children` (even `[]`) is a branch; without it, a leaf. With markup, add the `branch` attribute to declare an empty branch. |
| `lazy` | `Boolean` | `false` | Branch whose children are loaded on demand when it is expanded the first time. |

## Lazy branches

A node with `lazy: true` and no `children` is a branch that is not loaded yet. When it is expanded, the tree shows a spinner on it (`aria-busy="true"`) and dispatches `dile-tree-view-load`. Provide the children in one of these ways:

- Set `loadChildren`, an async function that receives the node and returns its children. If it rejects, the branch collapses and `dile-tree-view-load-error` is dispatched.
- Listen to `dile-tree-view-load` and call `setChildren(value, children)` when the data arrives.

```javascript
tree.loadChildren = async (node) => {
  const response = await fetch(`/api/folders/${node.value}`);
  return response.json();
};
```

Once loaded, the branch keeps its children, so collapsing and expanding again does not load them again. To load them again (e.g. after the data changed on the server), call `reloadBranch(value)`: the branch drops its children and, if it is expanded, loads at once through the same path. The selection and the expanded state of its descendants are kept, so they apply again to the nodes that come back.

```javascript
await saveFolder(folder);
tree.reloadBranch(folder.parentId);
```

A lazy branch loads whenever it ends up expanded and visible (all its ancestors expanded), not only through `expand()`: from the initial `expanded` property or attribute, from a node's own `expanded: true`, or from a later change to `expanded` or to the data, such as a lazy node that appears inside a branch that is already expanded. In every case `dile-tree-view-load` is dispatched, because a load starts. A lazy branch listed in `expanded` inside a collapsed ancestor waits until it becomes visible.

### Loading the root nodes

While the app fetches the root nodes, set `loading`: the tree shows a spinner with `loadingText` ("Loading...", translated) instead of `emptyText`, and the tree gets `aria-busy="true"`. When the tree already has nodes (a refresh), they stay visible under the spinner.

```javascript
tree.loading = true;
tree.items = await fetchRootFolders();
tree.loading = false;
```

There is only one request per branch while it loads. With `loadChildren`, collapsing and expanding the branch during the request does not start another one. Without `loadChildren`, collapsing the branch clears its loading state, so the next expansion dispatches `dile-tree-view-load` again. If `loadChildren` fails, the branch collapses and is not retried until it is expanded again.

## Sortable nodes

With the `sortable` property, each row gets a drag handle and the user can reorder the nodes **among their siblings**, dragging the handle or pressing Alt + ↑ / Alt + ↓ on the focused node. A line shows where the node will be dropped. An expanded branch moves with all its children. To also move nodes to other branches and levels, see [Moving nodes between branches](#moving-nodes-between-branches).

The tree does not change its data: like [dile-sortable](/components/dile-sortable/), it dispatches `dile-tree-view-reorder` and you reorder your data. With `items`, use the `moveTreeNode(items, parentValue, from, to)` helper, which returns a new array:

```javascript
import { moveTreeNode } from '@dile/ui/components/tree-view/index.js';

tree.addEventListener('dile-tree-view-reorder', (e) => {
  const { parentValue, from, to } = e.detail;
  tree.items = moveTreeNode(tree.items, parentValue, from, to);
});
```

With `<dile-tree-node>` markup, move the element of the node (`node.element`): the tree watches the markup and renders the new order.

```javascript
tree.addEventListener('dile-tree-view-reorder', (e) => {
  const element = e.detail.node.element;
  const siblings = [...element.parentElement.children]
    .filter((child) => child.localName === 'dile-tree-node' && child !== element);
  element.parentElement.insertBefore(element, siblings[e.detail.to] ?? null);
});
```

- Give every node a `value`: without it the key of a node is its position, and moving it would lose its selection and expanded state.
- `canMove(node, parentNode)` returns `false` for the nodes that must stay in place (they show no handle). `parentNode` is `null` for root nodes. A disabled tree cannot be sorted; disabled nodes can be moved unless `canMove` says otherwise.
- After each move, a polite live region announces the new position to screen readers ("CV.pdf, position 2 of 3 in Documents"). Change the text, for example to translate it, with `reorderMessage`.

### Moving nodes between branches

With `sortable-mode="tree"`, a dragged node can also go to another branch or level:

- Over the top of a row, the node goes before it; over the bottom, after it. After the last row of nested branches, the horizontal position of the pointer chooses the level (move it to the left to go out of the branches).
- Over the middle of a branch row, the branch is highlighted and the node goes inside it, as its last child. A collapsed branch that stays under the pointer expands after a moment, so the node can go deeper. Between an expanded branch and its first child, the node becomes the first child.
- Keyboard: Alt + → moves the focused node into its previous sibling branch (as its last child) and Alt + ← moves it out of its parent, right after it. Alt + ↑ / Alt + ↓ still move it among its siblings.

Some moves are never possible, and the tree shows no drop position for them (with a `no-drop` cursor): a node never goes inside itself or inside its own subtree, and only branches take children (not leaves, nor lazy branches that are not loaded yet). Use `canDrop(node, parentNode, index)` to forbid other targets.

In this mode the tree dispatches `dile-tree-view-move` (instead of `dile-tree-view-reorder`) for every move, and expands the new parent so the node stays visible. With `items`, the `moveTreeNodeTo(items, value, toParentValue, toIndex)` helper returns the new array:

```javascript
import { moveTreeNodeTo } from '@dile/ui/components/tree-view/index.js';

tree.addEventListener('dile-tree-view-move', (e) => {
  const { value, toParentValue, toIndex } = e.detail;
  tree.items = moveTreeNodeTo(tree.items, value, toParentValue, toIndex);
});
```

With markup, move the element into the element of the new parent (the tree itself for the root level). Keep the old parent as a branch with the `branch` attribute if it runs out of children:

```javascript
tree.addEventListener('dile-tree-view-move', (e) => {
  const { node, toParentNode, toIndex } = e.detail;
  const element = node.element;
  const oldParent = element.parentElement;
  const newParent = toParentNode ? toParentNode.element : tree;
  const siblings = [...newParent.children]
    .filter((child) => child.localName === 'dile-tree-node' && child !== element);
  newParent.insertBefore(element, siblings[toIndex] ?? null);
  if (oldParent !== tree && !oldParent.querySelector(':scope > dile-tree-node')) {
    oldParent.setAttribute('branch', '');
  }
});
```

## Form integration

`dile-tree-view` is a form-associated custom element: give it a `name` and a native `<form>` sends the selected value, like a `<select>`.

- Single selection sends one entry: `category=frontend`.
- Multiple selection sends one entry per selected value, with the same name, so read it with `formData.getAll('tags')`.
- With no selected node, or with `selection="none"`, nothing is sent. A disabled tree (its own `disabled`, or a disabled ancestor `<fieldset>` or form) is not sent either.
- Resetting the form restores the value the tree had after its first render.

```html
<form>
  <dile-tree-view name="tags" label="Tags" selection="multiple" required></dile-tree-view>
  <button>Send</button>
</form>
```

As in the other fields, `label` shows a visible label above the tree, with the required indicator when the tree is `required`. Outside forms, name the tree with `accessibleLabel` instead.

With `required`, the tree gets `aria-required` and the native `valueMissing` validity, so the browser blocks the submission while no node is selected (see [DileNativeValidity](/validation/dile-native-validity-mixin/)).

It also works inside a [DileForm](/mixins/dile-form-mixin/) like the other Dile fields: `getData()` / `setData()` read and set its `value` (an array in multiple mode), it dispatches `element-changed` when its value changes, `required` is checked with its `isEmpty()` method (no value or an empty array is empty) and the form shows the errors, client or server side, with its `errored` and `message` properties: an outline around the tree and the message under it.

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `items` | `Array` | `undefined` | Node objects. When set, `<dile-tree-node>` children are ignored. |
| `selection` | `String` | `"single"` | `"single"`, `"multiple"` or `"none"`. With `"none"`, clicking a branch or pressing Enter toggles it. |
| `value` | `String \| Array` | `undefined` | Selected value (single) or array of values (multiple). As an attribute in multiple mode, a comma separated list. |
| `expanded` | `Array` | `[]` | Values of the expanded branches. As an attribute, a comma separated list. |
| `label` | `String` | `""` | Visible label shown above the tree, only when it has a value. It names the tree (`aria-labelledby`), shows the required indicator with `required` and is the `{label}` of the `DileForm` validation messages. |
| `accessibleLabel` | `String` | `""` | Accessible name of the tree (`aria-label`) when there is no visible `label`, e.g. a file explorer or a navigation tree outside a form. Exposed via `accessiblelabel`. |
| `disabled` | `Boolean` | `false` | Disables the whole tree. A disabled tree is not sent with its form nor validated. |
| `name` | `String` | `undefined` | Name of the field in form submissions and in `DileForm`. Reflected. |
| `required` | `Boolean` | `false` | A node must be selected. Sets `aria-required` and the native `valueMissing` validity. Reflected. |
| `errored` | `Boolean` | `false` | Error state: outline around the tree, `aria-invalid="true"` and the error color in the message. Set by `DileForm` when it shows errors. |
| `message` | `String` | `""` | Message shown under the tree (an error message when `errored`), linked with `aria-describedby`. |
| `hideErrorOnInput` | `Boolean` | `false` | Clears `errored` and `message` when the user selects a node. Exposed via `hideerroroninput`. |
| `expandOnClick` | `Boolean` | `false` | Clicking a branch row selects it and also toggles it. Exposed via `expand-on-click`. |
| `emptyBranchText` | `String` | `"Empty"`, translated | Text shown inside an expanded branch without children. Empty string to show nothing. Exposed via `empty-branch-text`. |
| `emptyText` | `String` | `""` | Text shown when the tree has no nodes. Exposed via `empty-text`. |
| `loading` | `Boolean` | `false` | Shows a spinner and `loadingText` (instead of `emptyText`) and sets `aria-busy` on the tree, e.g. while the root nodes load. The nodes already shown stay visible. Reflected. See [Loading the root nodes](#loading-the-root-nodes). |
| `loadingText` | `String` | `"Loading..."`, translated | Text next to the spinner while `loading`. Empty string to show only the spinner. Exposed via `loading-text`. |
| `loadChildren` | `Function` | `undefined` | Async `(node) => children[]` to load lazy branches. |
| `contentRenderer` | `Function` | `undefined` | `(node) => TemplateResult` to render complementary content after the label. |
| `sortable` | `Boolean` | `false` | Lets the user reorder the nodes among their siblings with a drag handle or Alt + ↑ / Alt + ↓. See [Sortable nodes](#sortable-nodes). |
| `sortableMode` | `String` | `"siblings"` | `"siblings"` reorders among siblings (`dile-tree-view-reorder`); `"tree"` also moves nodes to other branches and levels (`dile-tree-view-move`). Exposed via `sortable-mode`. |
| `canMove` | `Function` | `undefined` | `(node, parentNode) => boolean`. Return `false` to keep a node in place in a sortable tree. |
| `canDrop` | `Function` | `undefined` | `(node, parentNode, index) => boolean`, for `sortable-mode="tree"`. Return `false` to forbid dropping `node` in `parentNode` (`null` for the root level) at `index`. |
| `reorderMessage` | `Function` | English text | `({ node, label, position, size, parentNode, parentLabel }) => string`: text announced to screen readers after a move. |
| `selectedNodes` | `Array` | — | Read only. Node objects of the selected nodes. |
| `isDisabled` | `Boolean` | — | Read only. `true` when the tree is disabled by `disabled` or by a disabled ancestor fieldset or form. |

Setting `value`, `expanded` or `items` from outside does not dispatch events. When the data changes, the selection is kept as it is, and if the focused node disappears the focus goes back to the first node.

## Methods

- **expand(value)**: Expands a branch (loading it when it is lazy). Returns `false` if it cannot be expanded.
- **collapse(value)**: Collapses a branch.
- **toggle(value)**: Expands or collapses a branch.
- **expandAll()**: Expands every loaded branch. Lazy branches not loaded yet stay closed. Dispatches no event.
- **collapseAll()**: Collapses every branch. Dispatches no event.
- **select(value)**: Selects a node (single) or toggles its selection (multiple). Returns `false` for disabled nodes or with `selection="none"`.
- **focusNode(value)**: Moves the keyboard focus to a visible node.
- **revealNode(value, { focus })**: Makes a node visible: expands its collapsed ancestors (dispatching `dile-tree-view-expanded-changed` for each one, disabled ancestors included), makes it the tab stop of the tree and scrolls it into view. The keyboard focus only moves with `{ focus: true }`, so it is safe to call on page load (e.g. to show the selected node). Returns a promise that resolves after the render, with `false` when the node does not exist.
- **getNode(value)**: Returns the node object with that value.
- **isEmpty()**: Returns `true` when no node is selected. Used by the `required` check of `DileForm` and of the native validity.
- **clear()**: Unselects every node (`[]` in multiple mode, `''` otherwise).
- **clearError()**: Sets `errored` to `false` and `message` to `''`.
- **checkValidity()**, **reportValidity()**, **setCustomValidity(message)**: The native constraint validation API, from [DileNativeValidity](/validation/dile-native-validity-mixin/).
- **reloadBranch(value)**: Loads the children of a lazy branch again. The branch drops its children and, when it is expanded and visible, loads through the usual path (`dile-tree-view-load`, `loadChildren`); a collapsed branch loads when it is expanded. Selected and expanded values of its descendants are kept. Nothing happens while the branch is loading. With `items`, a new array is assigned to `items`; with markup, the child `<dile-tree-node>` elements and the `loaded` attribute are removed. Returns `false` when there is no lazy branch with that value.
- **setChildren(value, children)**: Sets the children of a branch and clears its loading state. With `items`, a new array is assigned to `items` (your objects are not mutated); with markup, `<dile-tree-node>` elements are appended.

## Events

All events bubble and are composed. `node` is the node object (from `items`, or built from the markup).

- **dile-tree-view-selection-changed**: The selection changed by the user or `select()`. `detail`: `{ value, node, selected, selectedNodes }`, where `value` is the new tree value and `selected` whether `node` is now selected.
- **element-changed**: The value changed after the first render (by the user, `select()`, a form reset or setting `value`). `detail`: `{ name, value }`. Used by `DileForm` and live validation.
- **dile-tree-view-expanded-changed**: A branch was expanded or collapsed by the user, `expand()`, `collapse()` or `toggle()`. `detail`: `{ value, node, expanded, expandedValues }`.
- **dile-tree-view-load**: A lazy branch needs its children. `detail`: `{ value, node }`.
- **dile-tree-view-load-error**: `loadChildren` failed. `detail`: `{ value, node, error }`.
- **dile-tree-view-move**: With `sortable-mode="tree"`, the user moved a node (to another position, branch or level). `detail`: `{ value, node, fromParentValue, fromParentNode, fromIndex, toParentValue, toParentNode, toIndex }`. Parent values and nodes are `null` for the root level; `toIndex` is the new index among the children of the new parent, counted without the moved node. The tree does not change its data: see [Moving nodes between branches](#moving-nodes-between-branches).
- **dile-tree-view-reorder**: The user moved a node among its siblings in a `sortable` tree (default `sortable-mode="siblings"`). `detail`: `{ value, node, parentValue, parentNode, from, to }`, where `parentValue` and `parentNode` are `null` for root nodes and `from` / `to` are the old and new index among the siblings. The tree does not reorder its data: see [Sortable nodes](#sortable-nodes).

```javascript
tree.addEventListener('dile-tree-view-selection-changed', (e) => {
  console.log('Selected', e.detail.value, e.detail.node);
});
```

## CSS Shadow Parts

- **tree**: the `role="tree"` list.
- **field-label**: the visible label above the tree.
- **row**: the row of each node (also `row-selected` on selected rows).
- **icon**, **label**, **badge**: parts of a row.
- **empty-branch**, **empty**: empty texts.
- **loading**: the spinner and text shown while `loading`.
- **handle**: the drag handle of each row in a `sortable` tree.
- **drop-indicator**: the line that shows where a dragged node will be dropped.
- **container**: the box of the tree (border, background and padding), outlined when `errored`.

## CSS Custom Properties

By default the colors come from the [theme tokens](/colors/) (`--dile-on-background-color`, `--dile-primary-color`, `--dile-on-primary-color`, `--dile-secondary-color`, `--dile-link-color`, `--dile-gray-very-light-color`), so the tree follows the light and dark themes. Without a theme it takes the text color of its container and uses translucent backgrounds, which read well on light and dark pages.

Custom property | Description | Default
----------------|-------------|---------
--dile-tree-view-font-size | Font size | 1rem
--dile-tree-view-text-color | Text color | --dile-on-background-color or inherit
--dile-tree-view-background-color | Background of the box of the tree (the label and the message are outside it) | transparent
--dile-tree-view-border | Border of the box of the tree | none
--dile-tree-view-border-radius | Border radius of the box of the tree | 0
--dile-tree-view-padding | Padding of the box of the tree | 0
--dile-tree-view-indent | Indentation per level | 1.25rem
--dile-tree-view-row-gap | Gap between the parts of a row | 0.4rem
--dile-tree-view-row-min-height | Row minimum height | 2rem
--dile-tree-view-row-padding-x | Row horizontal padding | 0.5rem
--dile-tree-view-row-padding-y | Row vertical padding | 0.25rem
--dile-tree-view-row-border-radius | Row border radius | 6px
--dile-tree-view-hover-background-color | Row background on hover | --dile-on-background-color at 10% (gray at 10% without theme)
--dile-tree-view-focus-ring-color | Focus outline color | --dile-link-color or #12c9e9
--dile-tree-view-selected-background-color | Selected row background | --dile-primary-color or rgba(2, 132, 199, 0.18)
--dile-tree-view-selected-text-color | Selected row text color | --dile-on-primary-color or inherit
--dile-tree-view-selected-border-radius | Selected row border radius | var(--dile-tree-view-row-border-radius)
--dile-tree-view-selected-indicator-color | Selected row start bar color (only visible when `--dile-tree-view-selected-indicator-width` is set) | --dile-secondary-color or #0284c7
--dile-tree-view-selected-indicator-width | Selected row start bar width. Set it (e.g. `3px`) to show the bar | 0px
--dile-tree-view-selected-font-weight | Selected row font weight | 600
--dile-tree-view-icon-size | Node icon size | 1.15rem
--dile-tree-view-icon-color | Node icon color | currentColor
--dile-tree-view-selected-icon-color | Node icon color on selected rows | --dile-tree-view-icon-color or currentColor
--dile-tree-view-toggle-size | Expand/collapse toggle box size | 1.25rem
--dile-tree-view-toggle-icon-size | Chevron size | 1rem
--dile-tree-view-toggle-color | Chevron color | currentColor
--dile-tree-view-badge-background-color | Badge background | --dile-gray-very-light-color or rgba(128, 128, 128, 0.2)
--dile-tree-view-badge-text-color | Badge text color | --dile-on-gray-very-light-color or inherit
--dile-tree-view-badge-font-size | Badge font size | 0.75rem
--dile-tree-view-badge-padding | Badge padding | 0.2rem 0.45rem
--dile-tree-view-badge-border-radius | Badge border radius | 999px
--dile-tree-view-spinner-size | Loading spinner size | 1rem
--dile-tree-view-spinner-color | Loading spinner color | currentColor
--dile-tree-view-empty-color | Empty texts color | inherit
--dile-tree-view-empty-opacity | Empty texts opacity | 0.7
--dile-tree-view-empty-font-size | Empty texts font size | 0.875em
--dile-tree-view-disabled-node-opacity | Disabled node opacity | 0.5
--dile-tree-view-disabled-opacity | Disabled tree opacity | 0.6
--dile-tree-view-handle-color | Drag handle color | currentColor
--dile-tree-view-handle-opacity | Drag handle opacity (1 on row hover) | 0.5
--dile-tree-view-drop-indicator-color | Drop indicator line color, and outline of the branch that takes a dropped node | --dile-tree-view-focus-ring-color, --dile-link-color or #12c9e9
--dile-tree-view-drop-indicator-width | Drop indicator line and branch outline thickness | 2px
--dile-tree-view-dragging-opacity | Opacity of the node being dragged | 0.5
--dile-tree-view-error-border-color | Outline color of the tree when `errored` | --dile-input-error-border-color or #c00
--dile-tree-view-error-border-width | Outline width of the tree when `errored` | 1px

The visible label uses the label styles of the other Dile fields: `--dile-input-label-margin-bottom` (4px), `--dile-input-label-font-size` (1em), `--dile-input-label-color` (`--dile-on-background-color` or #59e) and `--dile-input-label-font-weight` (normal), and the required indicator `--dile-required-indicator` ("*"), `--dile-required-indicator-margin` (0.2em), `--dile-required-indicator-color` and `--dile-required-indicator-font-weight` (inherit).

The message under the tree is a [dile-input-message](/components/dile-input-message/), styled with `--dile-input-message-padding-top` (4px), `--dile-input-message-font-size` (0.875rem), `--dile-input-message-color` (#888) and `--dile-input-message-error-color` (#c00).

## Accessibility

The component follows the [WAI-ARIA tree view pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/):

- `role="tree"` (with `aria-multiselectable` in multiple mode), `role="treeitem"` nodes and `role="group"` for the children of each branch. Each node exposes `aria-level`, `aria-setsize`, `aria-posinset`, `aria-expanded` (branches only), `aria-selected` (unless `selection="none"`), `aria-disabled` and `aria-busy` while loading.
- A single tab stop (roving tabindex): the focused node, else the first selected node, else the first node.
- Selection is shown with a bolder label, not only with color. A start bar can be added with `--dile-tree-view-selected-indicator-width`.
- Long labels are cut with an ellipsis. Hovering a cut label shows its full text as a tooltip; screen readers always read the full label.
- Right to left: with `dir="rtl"` on the tree or an ancestor, the chevrons point to the start of the row, the selection bar is on the right, and Right and Left swap their actions (also with Alt and in the drag and drop between levels).
- Give the tree a name: `label` shows a visible label (clicking it moves the focus to the tree); without a visible label, use `accessibleLabel`.
- As a form field, the tree exposes `aria-required` when `required`, `aria-invalid="true"` when `errored`, and `aria-describedby` pointing to the message.

Key | Action
----|-------
Down / Up | Next / previous visible node
Right | Expands a closed branch; on an open branch, moves to its first child (Left in right to left)
Left | Collapses an open branch; otherwise moves to the parent (Right in right to left)
Home / End | First / last visible node
Enter / Space | Selects the node (toggles it in multiple mode); with `selection="none"`, toggles the branch
`*` | Expands all sibling branches of the focused node
Letters | Type-ahead: moves to the next node whose label starts with the typed text
Alt + Down / Alt + Up | With `sortable`, moves the focused node one position among its siblings
Alt + Right / Alt + Left | With `sortable-mode="tree"`, moves the focused node into its previous sibling branch / out of its parent

With `sortable`, the drag handles are hidden from assistive technologies and are not focusable, so the tree keeps a single tab stop; the keyboard alternative is Alt + arrows on the focused node.

## dile-tree-view demos

### Basic usage

```html:preview
<script type="module">
  import '@dile/ui/components/tree-view/tree-view.js';
  import '@dile/iconlib/lucide-icons/folder.js';
  import '@dile/iconlib/lucide-icons/folder-open.js';
  import '@dile/iconlib/lucide-icons/file.js';
</script>
<dile-tree-view accessibleLabel="Files" value="cv">
  <dile-tree-node value="docs" label="Documents" icon="lucide.folder" expanded-icon="lucide.folder-open" expanded>
    <dile-tree-node value="cv" label="CV.pdf" icon="lucide.file"></dile-tree-node>
    <dile-tree-node value="letter" label="Letter.docx" icon="lucide.file" disabled></dile-tree-node>
    <dile-tree-node value="archive" label="Archive" icon="lucide.folder" expanded-icon="lucide.folder-open">
      <dile-tree-node value="old" label="Old notes.txt" icon="lucide.file"></dile-tree-node>
    </dile-tree-node>
  </dile-tree-node>
  <dile-tree-node value="empty" label="Empty folder" icon="lucide.folder" expanded-icon="lucide.folder-open" branch></dile-tree-node>
  <dile-tree-node value="notes" label="Notes.txt" icon="lucide.file" badge="new"></dile-tree-node>
</dile-tree-view>
```

### Data, multiple selection and events

```html:preview
<script type="module">
  import { LitElement, html } from 'lit';

  class TreeViewSelectionDemo extends LitElement {
    static properties = { selected: { type: Array } };
    constructor() {
      super();
      this.selected = ['frontend'];
      this.items = [
        { value: 'web', label: 'Web development', expanded: true, children: [
          { value: 'frontend', label: 'Frontend', badge: '12' },
          { value: 'backend', label: 'Backend', badge: '8' },
        ] },
        { value: 'design', label: 'Design', children: [
          { value: 'ux', label: 'UX' },
          { value: 'ui', label: 'UI', disabled: true },
        ] },
      ];
    }
    render() {
      return html`
        <dile-tree-view
          accessibleLabel="Categories"
          selection="multiple"
          .items=${this.items}
          .value=${this.selected}
          @dile-tree-view-selection-changed=${(e) => this.selected = e.detail.value}
        ></dile-tree-view>
        <p>Selected: ${this.selected.join(', ') || 'none'}</p>
      `;
    }
  }
  customElements.define('tree-view-selection-demo', TreeViewSelectionDemo);
</script>
<tree-view-selection-demo></tree-view-selection-demo>
```

### Inside a form

The tree is sent with the form. Submit it with no node selected to see the required error, and reset it to go back to the initial value.

```html:preview
<form id="tree-view-form-demo">
  <dile-tree-view name="topics" label="Topics" selection="multiple" value="frontend" required hideErrorOnInput message="Pick one or more topics">
    <dile-tree-node value="web" label="Web development" expanded>
      <dile-tree-node value="frontend" label="Frontend"></dile-tree-node>
      <dile-tree-node value="backend" label="Backend"></dile-tree-node>
    </dile-tree-node>
    <dile-tree-node value="design" label="Design">
      <dile-tree-node value="ux" label="UX"></dile-tree-node>
      <dile-tree-node value="ui" label="UI"></dile-tree-node>
    </dile-tree-node>
  </dile-tree-view>
  <p style="display: flex; gap: 0.5rem;">
    <button type="submit">Send</button>
    <button type="reset">Reset</button>
  </p>
  <p class="output">Submit the form to see its data.</p>
</form>
<script>
  const form = document.getElementById('tree-view-form-demo');
  const tree = form.querySelector('dile-tree-view');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.querySelector('.output').textContent = `topics: ${new FormData(form).getAll('topics').join(', ')}`;
  });
  tree.addEventListener('invalid', () => {
    tree.errored = true;
    tree.message = tree.validationMessage;
  });
</script>
```

### Lazy branches

```html:preview
<script type="module">
  const tree = document.getElementById('lazyTree');
  let counter = 0;
  tree.items = [
    { value: 'server', label: 'Remote server', icon: 'lucide.folder', expandedIcon: 'lucide.folder-open', lazy: true },
    { value: 'void', label: 'Empty remote folder', icon: 'lucide.folder', expandedIcon: 'lucide.folder-open', lazy: true },
  ];
  tree.loadChildren = (node) => new Promise((resolve) => {
    setTimeout(() => {
      if (node.value === 'void') return resolve([]);
      counter++;
      resolve([
        { value: `${node.value}-file-${counter}`, label: `File ${counter}.txt`, icon: 'lucide.file' },
        { value: `${node.value}-dir-${counter}`, label: `Subfolder ${counter}`, icon: 'lucide.folder', expandedIcon: 'lucide.folder-open', lazy: true },
      ]);
    }, 1000);
  });
</script>
<dile-tree-view id="lazyTree" accessibleLabel="Remote files"></dile-tree-view>
```

### Without selection

With `selection="none"` the tree is only for browsing: clicking a branch toggles it.

```html:preview
<dile-tree-view accessibleLabel="Menu" selection="none">
  <dile-tree-node label="Settings" expanded>
    <dile-tree-node label="Profile"></dile-tree-node>
    <dile-tree-node label="Security"></dile-tree-node>
  </dile-tree-node>
  <dile-tree-node label="Help"></dile-tree-node>
</dile-tree-view>
```

### Sortable

Drag the handles, or focus a node and press Alt + ↑ / Alt + ↓. "README.md" cannot be moved (`canMove`).

```html:preview
<script type="module">
  import { LitElement, html } from 'lit';
  import { moveTreeNode } from '@dile/ui/components/tree-view/index.js';

  class TreeSortableDemo extends LitElement {
    static properties = { items: { state: true } };
    constructor() {
      super();
      this.items = [
        { value: 'src', label: 'src', icon: 'lucide.folder', expandedIcon: 'lucide.folder-open', expanded: true, children: [
          { value: 'button', label: 'button.js', icon: 'lucide.file' },
          { value: 'card', label: 'card.js', icon: 'lucide.file' },
          { value: 'modal', label: 'modal.js', icon: 'lucide.file' },
        ] },
        { value: 'docs', label: 'docs', icon: 'lucide.folder', expandedIcon: 'lucide.folder-open', children: [
          { value: 'intro', label: 'intro.md', icon: 'lucide.file' },
          { value: 'install', label: 'install.md', icon: 'lucide.file' },
        ] },
        { value: 'package', label: 'package.json', icon: 'lucide.file' },
        { value: 'readme', label: 'README.md', icon: 'lucide.file' },
      ];
    }
    render() {
      return html`
        <dile-tree-view
          sortable
          accessibleLabel="Project files"
          .items=${this.items}
          .canMove=${(node) => node.value !== 'readme'}
          @dile-tree-view-reorder=${(e) => (this.items = moveTreeNode(this.items, e.detail.parentValue, e.detail.from, e.detail.to))}
        ></dile-tree-view>
      `;
    }
  }
  customElements.define('tree-sortable-demo', TreeSortableDemo);
</script>
<tree-sortable-demo></tree-sortable-demo>
```

### Sortable between branches

Drag files between folders, or use Alt + → / Alt + ← on the focused node. The "Trash" folder accepts no folders (`canDrop`).

```html:preview
<script type="module">
  import { LitElement, html } from 'lit';
  import { moveTreeNodeTo } from '@dile/ui/components/tree-view/index.js';

  class TreeMoveDemo extends LitElement {
    static properties = { items: { state: true } };
    constructor() {
      super();
      this.items = [
        { value: 'work', label: 'Work', icon: 'lucide.folder', expandedIcon: 'lucide.folder-open', expanded: true, children: [
          { value: 'report', label: 'report.pdf', icon: 'lucide.file' },
          { value: 'clients', label: 'Clients', icon: 'lucide.folder', expandedIcon: 'lucide.folder-open', children: [
            { value: 'acme', label: 'acme.docx', icon: 'lucide.file' },
          ] },
        ] },
        { value: 'personal', label: 'Personal', icon: 'lucide.folder', expandedIcon: 'lucide.folder-open', children: [
          { value: 'photo', label: 'photo.jpg', icon: 'lucide.file' },
        ] },
        { value: 'trash', label: 'Trash', icon: 'lucide.folder', expandedIcon: 'lucide.folder-open', children: [] },
      ];
    }
    render() {
      return html`
        <dile-tree-view
          sortable
          sortable-mode="tree"
          accessibleLabel="Files"
          .items=${this.items}
          .canDrop=${(node, parentNode) => !(parentNode?.value === 'trash' && node.children)}
          @dile-tree-view-move=${(e) => (this.items = moveTreeNodeTo(this.items, e.detail.value, e.detail.toParentValue, e.detail.toIndex))}
        ></dile-tree-view>
      `;
    }
  }
  customElements.define('tree-move-demo', TreeMoveDemo);
</script>
<tree-move-demo></tree-move-demo>
```

### Styled

```html:preview
<style>
  .styled-tree {
    --dile-tree-view-background-color: #1e1b4b;
    --dile-tree-view-text-color: #e0e7ff;
    --dile-tree-view-icon-color: #a5b4fc;
    --dile-tree-view-hover-background-color: #312e81;
    --dile-tree-view-selected-background-color: #4338ca;
    --dile-tree-view-selected-text-color: #ffffff;
    --dile-tree-view-badge-background-color: #fbbf24;
    --dile-tree-view-badge-text-color: #1e1b4b;
    --dile-tree-view-border-radius: 12px;
    --dile-tree-view-padding: 0.5rem;
  }
</style>
<dile-tree-view class="styled-tree" accessibleLabel="Projects" value="api">
  <dile-tree-node value="apps" label="Apps" icon="lucide.folder" expanded-icon="lucide.folder-open" expanded>
    <dile-tree-node value="api" label="API" icon="lucide.file" badge="3"></dile-tree-node>
    <dile-tree-node value="web" label="Web" icon="lucide.file"></dile-tree-node>
  </dile-tree-node>
</dile-tree-view>
```
