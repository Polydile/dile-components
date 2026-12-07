This property is an object that contains template functions for rendering different parts of the CRUD interface. Each template function uses Lit's `html` template literal to return the DOM structure for that specific part.

**Type:** `Object`

**Default Value:**

```javascript
templates: {
  item: () => templatePlaceholder('item'),
  grid: null,
  insertForm: (belongsTo, relationId) => templatePlaceholder('insertForm'),
  updateForm: () => templatePlaceholder('updateForm'),
  help: () => templatePlaceholder('help'),
  detail: () => templatePlaceholder('detail'),
  formActions: (actionName) => html`
    <dile-pages attrForSelected="action" selected="${actionName}">
      <dile-crud-delete-action  action="DeleteAction"></dile-crud-delete-action>
    </dile-pages>
  `,
  relations: () => '',
  formSingleActions: () => '',
  deleteConfirmMessage: null,
}
```

## Template Functions

### `item`
Renders each individual item in the list view.

**Parameters:**
- `item` (Object): The resource element to render

**Returns:** Lit `html` template result

### `grid`
Optional. When defined, it overrides the default per-item rendering to render the whole listing as a fully custom DataGrid component instead — an escape hatch for when the declarative [`grid`](#grid) property isn't expressive enough for your needs.

**Parameters:**
- `elements` (Array): The elements to display
- `actionIds` (Array): The currently selected item ids, for batch actions
- `config` (Object): The full resource configuration object, so your component can resolve permissions (`isItemEditable`, `isItemDeletable`), compute ids (`computeItemId`), etc.
- `sort` (Object): The current `{ sortField, sortDirection }`, or `null` before any sort is applied. If your component sorts server-side (`sort-mode="external"`), forward this into `<dile-data-grid>` as `.sortField`/`.sortDirection` so the sort icon and asc/desc toggle survive the server round-trip triggered by `setSort`.

**Returns:** Lit `html` template result, or `null`/`undefined` when not used (the list falls back to `grid.columns` or `item`)

See [Rendering Modes → Option B](/crud/crud-list/#option-b) on the `dile-crud-list` page for a complete worked example and details on how this integrates with sorting and selection.

> If `item` is also explicitly configured alongside a grid (`grid.columns` or this `templates.grid`), both views coexist: `dile-crud-list` shows the item view by default and switches based on its `viewMode` property, normally driven by a toggle button that `dile-crud` renders automatically. See [List/Grid View Switch](/crud/crud-component/#list-grid-view-switch).

### `insertForm`
Renders the form for creating new items.

**Parameters:**
- `belongsTo` (Object): Parent resource (if applicable)
- `relationId` (String|Number): Parent resource ID (if applicable)

**Returns:** Lit `html` template result

### `updateForm`
Renders the form for editing existing items.

**Parameters:**
- `item` (Object): The resource element being edited

**Returns:** Lit `html` template result

### `help`
Renders the help content shown to users.

**Parameters:** None

**Returns:** Lit `html` template result

### `detail`
Renders the detail view of a single item.

**Parameters:**
- `item` (Object): The resource element to display

**Returns:** Lit `html` template result

### `formActions`
Renders the action buttons that appear in the item form (edit/delete operations).

**Parameters:**
- `actionName` (String): The name of the action being displayed

**Returns:** Lit `html` template result

### `relations`
Renders related resources or relationships for an item.

**Parameters:**
- `item` (Object): The resource element whose relations are being displayed

**Returns:** Lit `html` template result

### `formSingleActions`
Renders custom action buttons for a specific item (in addition to standard CRUD actions).

**Parameters:**
- `actionName` (String): The name of the action being displayed
- `item` (Object): The resource element

**Returns:** Lit `html` template result

### `deleteConfirmMessage`
Optional. Computes the message shown in the confirmation dialog when an item is deleted from the list, so it can depend on the item being deleted. When it is `null` (default), the `delete_confirm_message` translation is used.

**Parameters:**
- `item` (Object): The resource element that is going to be deleted

**Returns:** `String` or Lit `html` template result (HTML such as `<strong>` is rendered)

```javascript
deleteConfirmMessage: (item) => item.usage_count > 0
  ? html`The tag <strong>${item.name}</strong> will be removed from ${item.usage_count} items.`
  : html`The tag <strong>${item.name}</strong> is not used anywhere.`,
```

This template only affects the deletion of a single item (`dile-crud-item-delete`). Batch deletion keeps using the `delete_confirm_message_plural` translation.

## Example

```javascript
import { html } from 'lit';
import { CrudConfigBuilder } from '@dile/crud/lib/CrudConfigBuilder.js';

export const countryConfig = new CrudConfigBuilder('https://example.com/api/countries', {
  templates: {
    item: (country) => html`<demo-country-item .country=${country}></demo-country-item>`,
    insertForm: () => html`<demo-country-form id="insertform"></demo-country-form>`,
    updateForm: () => html`<demo-country-form id="updateform"></demo-country-form>`,
    help: () => html`<p>This is the help provided to the countries resource.</p>`,
    detail: (country) => html`<demo-country-detail .country="${country}"></demo-country-detail>`,
    relations: (country) => html`
      <p>${country.name}</p>
      <demo-country-relations .country=${country}></demo-country-relations>
    `,
    formSingleActions: (actionName, country) => html`
      <dile-pages attrForSelected="action" selected="${actionName}">
        <demo-set-europe-as-continent-action action="SetEurope" .country=${country}></demo-set-europe-as-continent-action>
        <demo-set-asia-as-continent-action action="SetAsia" .country=${country}></demo-set-asia-as-continent-action>
      </dile-pages>
    `,
  },
});
```

All template functions must return Lit `html` template results to work properly with the Web Components used by the CRUD system.
