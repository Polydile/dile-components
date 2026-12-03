# Ajax tree view (`dile-crud-tree-view`)

## Idea

A tree view that loads its root nodes and its lazy branches from a REST endpoint, built on `dile-tree-view` (`packages/ui/components/tree-view/`). It is to `dile-tree-view` what `dile-crud-list-lite` is to a plain list: simple props for the endpoint and for which item properties to use, with no big resource config object needed.

## Why it is worth it

`dile-tree-view` already supports lazy branches through `loadChildren` (an async `(node) => children[]`), so an app can load from an API by itself. The ajax version is still worth it because every app would rewrite the same code:

- the root request, its loading and error states, and a `refresh()`;
- mapping API items to tree nodes (`id` → `value`, `name` → `label`, a "has children" flag → `lazy`, inline children);
- building the children request for a node (a `parent` query param or a nested URL);
- the shared Axios instance (`DileAxios`): auth headers and interceptors configured once for the app, the same way the other crud components use them.

Typical cases are hierarchical resources in admin apps: categories, folders, org units, menus, taxonomies.

**Overlap risk:** keep it a thin subclass. Everything about the tree (selection, keyboard, ARIA, events, styles) stays in `dile-tree-view`, and the ajax layer only provides `items` and the children loader. Do not add a second fetch-based flavour now (see below).

## Package and flavours

- **`@dile/crud` only, Axios-based**: `packages/crud/components/tree-view/` (or `crud-tree-view/`), tag `dile-crud-tree-view`, class `DileCrudTreeView`. `@dile/crud` already depends on `@dile/ui`.
- Precedents to study and mirror:
  - `packages/crud/components/list-lite/src/DileCrudListLite.js` (docs `docs/crud/crud-list-lite.md`): the simple-props API (`endpoint`, `resultDataProperty`, `getResultList`, `additionalQueryString`, `idProperty`, `labelProperty`, `iconProperty`, `ajaxErrorMessage`, `emptyMessage`, `disableLoadOnStart`, `refresh()`), and its `loading` / `ajaxError` states.
  - `packages/crud/components/ajax-select-crud/src/DileAjaxSelectCrud.js`: the subclass pattern `DileAxios(DileSelectAjax)`, where a `@dile/ui` component gets Axios transport in `@dile/crud`.
  - `packages/crud/lib/DileAxios.js`: `this.axiosInstance` (`window.axiosInstance`, then `window.axios`).
  - `packages/ui/components/select/src/DileSelectAjax.js`: the fetch-based `@dile/ui` flavour (`endpoint`, `queryStringVariable`, `resultDataProperty`, `idProperty`, `displayProperty`).
  - `packages/crud/lib/ResponseApiAdapter.js`: its default `getElementList()` returns `response.data`, which is why `resultDataProperty` defaults to `'data'` in list-lite.
- **No fetch flavour in `@dile/ui` for now.** With fetch there are no shared interceptors or auth, so the gain over writing `loadChildren` is small. Keep all transport in one method (`requestNodes(params, url)`) so a fetch subclass could be added later if someone asks for it, as with `DileSelectAjax` / `DileAjaxSelectCrud`.

## How it builds on dile-tree-view

Subclass, not composition: `class DileCrudTreeView extends DileAxios(DileTreeView)`.

- Composition would mean re-exposing `value`, `selection`, `expanded`, the methods and the events of the inner tree, which duplicates the API and moves the events across a shadow boundary. A subclass inherits all of that.
- The root load assigns `this.items` with the mapped nodes. Lazy branches use the existing mechanism: the subclass gives `loadChildren` a default in the constructor (`(node) => this.loadNodeChildren(node)`), so `dile-tree-view-load`, the spinner, `aria-busy`, `setChildren` and `dile-tree-view-load-error` are all reused as they are. A `loadChildren` set by the developer replaces the default, and that is fine.
- The subclass adds its own render states around `super.render()`: loading and error messages for the root request, like list-lite does. The empty state reuses `emptyText`.

### Changes needed in `dile-tree-view` first

- ~~**Restoring an expanded lazy branch**~~: done. `dile-tree-view` now loads a lazy branch whenever it ends up expanded and visible (the `expanded` property, a node's `expanded` flag, or data changes), with one request per branch and the same events.
- **Reloading a branch:** a `reloadBranch(value)` (or `resetBranch`) method that puts a loaded lazy branch back to "not loaded" and loads it again if it is expanded. It belongs in `dile-tree-view` because it changes its model, and the ajax tree uses it.

## Proposed API

### Endpoint config

| Property | Default | Description |
| :--- | :--- | :--- |
| `endpoint` | `''` | Resource URL. The root request is `GET endpoint`. |
| `parentParamName` | `'parent'` | Query param with the parent id in the children request: `GET endpoint?parent=<id>`. |
| `childrenEndpoint` | `''` | Optional URL template for APIs with nested routes, e.g. `/api/folders/{id}/children`. When set, it is used instead of `parentParamName`. |
| `additionalQueryString` | `{}` | Extra params sent in every request (root and children), as in list-lite. Changing it reloads the tree. |
| `disableLoadOnStart` | `false` | Do not load the root on connect; call `refresh()` later. |

### Adapter contract

Simple props first, with function props to override each step, as in list-lite:

| Property | Default | Description |
| :--- | :--- | :--- |
| `resultDataProperty` | `'data'` | Property of the JSON response that holds the array. Empty string when the response is the array. |
| `getResultList` | `undefined` | `(json) => array`. Replaces `resultDataProperty`. |
| `idProperty` | `'id'` | Becomes the node `value`. |
| `labelProperty` | `'name'` | Becomes the node `label` (same default as list-lite). |
| `iconProperty` / `icon` | `''` / `''` | Icon from the item, or a fixed icon for every node. Maybe also `branchIcon` / `branchExpandedIcon` for folder-like trees. |
| `hasChildrenProperty` | `'has_children'` | Truthy → the node is `lazy` (a branch not loaded yet). |
| `childrenProperty` | `'children'` | If the item already has its children array, they are mapped recursively and the branch is loaded (no request). |
| `buildNode` | `undefined` | `(item, parentNode) => node`. Full control over the node object. When set, the property-based mapping is skipped. |
| `getChildrenRequest` | `undefined` | `(node) => ({ url, params })`. Full control over the children request (for example, a cursor or extra filters per level). |

- The root request is `requestNodes({ ...additionalQueryString }, endpoint)`.
- The children request is `requestNodes({ ...additionalQueryString, [parentParamName]: node.value }, endpoint)`, the `childrenEndpoint` template, or `getChildrenRequest(node)`.
- Keep the original API item on the node (`node.item`, not enumerable or under a clear key) so event listeners can read it.
- Pagination of large branches is out of scope for the first version (see Open questions).

### Loading and errors

- **Root:** a `loading` state with a spinner (reuse `dile-spinner` as list-lite does), and an `ajaxError` state showing `ajaxErrorMessage`. Dispatch `dile-tree-view-load-error` with `{ value: null, node: null, error }` so there is one error event for the whole tree.
- **Branches:** reuse `dile-tree-view-load` / `dile-tree-view-load-error` exactly as `dile-tree-view` dispatches them. A failed branch collapses, and expanding it again retries (it stays "not loaded").
- **Methods:** `refresh()` (reload the root; the selection is kept, since `dile-tree-view` does not prune it) and `reloadBranch(value)` (see "Changes needed").
- Do not show an error per branch in the row for now; the event is enough, and the app can show a toast.

### Search and filtering

- Server filters work with `additionalQueryString` plus `refresh()`.
- Searching a hierarchy (matches shown with their ancestors expanded) is backend-specific. Leave it out of the first version. If it is wanted later, the endpoint would return a pruned tree with inline `children`, which the `childrenProperty` mapping already supports.
- Client-side filtering of loaded nodes belongs in `dile-tree-view` (a separate improvement), not in the ajax layer.

### Known limits to document

- `value` can name nodes that are not loaded yet. `selectedNodes` only returns loaded ones.
- Assigning `items` by hand on this component is overwritten by the next `refresh()`.

## Tests, docs and demo

- **Test:** `packages/crud/components/tree-view/crud-tree-view.spec.js` (Vitest browser mode). Mock Axios with `window.axiosInstance = { get }`, as in `packages/crud/components/ajax-form/ajax-form.spec.js` (delete it in `afterEach`). Cover:
  - the root request and its params;
  - the mapping props and `buildNode`;
  - `getResultList` and `resultDataProperty`;
  - inline children;
  - the children request (param, template, `getChildrenRequest`);
  - root loading and error states and events;
  - a branch error and its retry;
  - `refresh()`, and a reload when `additionalQueryString` changes.
- **Docs:** `docs/crud/crud-tree-view.md` (crud naming: no `dile-` prefix, `element: dile-crud-tree-view`). Use the `dile-docs-pages` skill, and link to `/components/dile-tree-view/` for everything inherited. Document the API response shape the defaults expect.
- **Demo:** `demos/crud/dile-crud-tree-view.html`, added in order to `demos/crud/index.html`. Use the same fake API or mock approach the other crud demos use (check `demos/crud/` for how list-lite is demoed). Include a folder-like tree with `has_children` and a failing branch.

## Open questions

- Name: `dile-crud-tree-view` (crud naming) or `dile-ajax-tree-view` (like `dile-ajax-select-crud`).
- Pagination or "load more" inside big branches.
- Whether to also accept the crud `config.responseAdapter` (`getElementList()`) for apps that already have one, or keep only `getResultList` as list-lite does (simpler; recommended).
