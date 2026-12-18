This property allows you to customize the behavior and visibility of various elements and features in the CRUD component.

The `customization` property is an object containing multiple boolean flags that control different aspects of the component's functionality and UI.

#### Available customization options

- **`disableKeywordSearch`** (boolean): When set to `true`, disables the keyword search functionality. Default: `true`.
- **`hideCountSummary`** (boolean): When set to `true`, hides the summary showing the total count of items. Default: `false`.
- **`hidePageReport`** (boolean): When set to `true`, hides the page information (e.g., "Page 1 of 5"). Default: `false`.
- **`hideCheckboxSelection`** (boolean): When set to `true`, hides checkboxes used for selecting multiple items. Default: `true`.
- **`hideEmptyInsertButton`** (boolean): When set to `true`, hides the insert button when no items exist. Default: `false`.
- **`disableInsert`** (boolean): When set to `true`, disables the ability to insert new items. Default: `false`.
- **`disableEdit`** (boolean): When set to `true`, disables the ability to edit existing items. Can be overridden per-item using `isItemEditable()`. Default: `false`.
- **`disableDelete`** (boolean): When set to `true`, disables the ability to delete items. Can be overridden per-item using `isItemDeletable()`. Default: `false`.
- **`disableRestore`** (boolean): When set to `true`, disables the restore functionality for soft-deleted items. Default: `false`.
- **`disableListActions`** (boolean): When set to `true`, disables all row-level actions (Edit, Delete, Restore) across lists and DataGrids at once. Default: `false`.
- **`disablePagination`** (boolean): When set to `true`, disables pagination controls. Default: `true`.
- **`disableSort`** (boolean): When set to `true`, disables sorting functionality. Default: `true`.
- **`disableFilter`** (boolean): When set to `true`, disables filtering functionality. Default: `true`.
- **`disableHelp`** (boolean): When set to `true`, hides the help information. Default: `true`.
- **`disableListActionsOnSingleComponent`** (boolean): When set to `true`, hides list actions (batch actions menu) in the `dile-crud-single` component. Useful when you only want single-item actions or direct actions visible. Default: `false`.
- **`disableListViewSwitch`** (boolean): When set to `true`, hides the list/grid view-switch button that `dile-crud` shows automatically whenever both `templates.item` and a grid (`grid.columns` or `templates.grid`) are configured for the same resource. Has no effect when only one of the two views is configured — the switch button never appears in that case. Default: `false`. See [List/Grid View Switch](/crud/crud-component/#list-grid-view-switch).
- **`singleLayout`** (string): Layout used by the `dile-crud-single` component. `'stacked'` shows the actions below the detail; `'sidebar'` shows the detail on the left and the actions in a column on the right. The `layout` property of `dile-crud-single` takes priority over this value. Default: `'stacked'`. See [Layouts](/crud/crud-single/#layouts).
- **`toolbarLayout`** (string): Place of the search box and the buttons of `dile-crud`. `'bar'` shows the search box in the header and the buttons in a bar; `'panel'` shows them together in a panel between the header and the list. See [Toolbar panel](/crud/crud-component/#toolbar-panel). Default: `'bar'`.
- **`listSummaryPlacement`** (string): Place of the active filters and the total of items of `dile-crud`. `'list'` shows them in the list; `'toolbar'` shows them at the bottom of the toolbar panel, and needs `toolbarLayout: 'panel'`. Default: `'list'`.
- **`searchIconPosition`** (string): Place of the search icon in the search box of `dile-crud`: `'right'` or `'left'`. Default: `'right'`.
- **`showPageSizeInButton`** (boolean): When set to `true`, the page size button shows the current size, like "Page (25)". Default: `false`.
- **`paginationLayout`** (string): Layout of the pagination of the list. `'centered'` shows the current page between the two buttons; `'footer'` shows the number of items on the left (`labels.shownItems`), and the current page and the buttons on the right, also with one page or an empty list. It needs `disablePagination: false`. Default: `'centered'`.
- **`showEmptyClearFilters`** (boolean): When set to `true`, a list that is empty because of the keyword or the active filters says so and shows a button to clear them, instead of the insert button. Default: `false`.
- **`showItemActionLabels`** (boolean): When set to `true`, the edit, delete and restore buttons of each item show their text next to the icon. Below a 605px viewport width they only show the icon. Default: `false`.
- **`listViewSwitchStyle`** (string): Style of the list/grid view switch. `'button'` shows a button with the view it changes to; `'segmented'` shows both options, with the current one selected. Default: `'button'`.

#### Example usage

```javascript
customization: {
  disableKeywordSearch: false,  // Enable keyword search
  hideCountSummary: false,      // Show total count
  hidePageReport: false,        // Show page information
  hideCheckboxSelection: false, // Show selection checkboxes
  disablePagination: false,     // Enable pagination
  disableSort: false,           // Enable sorting
  disableFilter: false,         // Enable filtering
  disableHelp: false,           // Show help
  disableEdit: false,           // Enable editing
  disableDelete: false,         // Enable deletion
  disableListActions: false,    // Disable all list-item actions at once
  disableListActionsOnSingleComponent: false,  // Show list actions in single view
  disableListViewSwitch: false, // Show the list/grid view-switch button when both views are configured
  singleLayout: 'sidebar',      // Detail on the left, actions column on the right in dile-crud-single
},
```

#### Default value

The default configuration disables most features and hides selection UI elements:

```javascript
customization: {
  disableKeywordSearch: true,
  hideCountSummary: false,
  hidePageReport: false,
  hideCheckboxSelection: true,
  hideEmptyInsertButton: false,
  disableInsert: false,
  disableEdit: false,
  disableDelete: false,
  disableRestore: false,
  disableListActions: false,
  disablePagination: true,
  disableSort: true,
  disableFilter: true,
  disableHelp: true,
  disableListActionsOnSingleComponent: false,
  disableListViewSwitch: false,
  singleLayout: 'stacked',
  toolbarLayout: 'bar',
  listSummaryPlacement: 'list',
  searchIconPosition: 'right',
  showPageSizeInButton: false,
  showItemActionLabels: false,
  paginationLayout: 'centered',
  showEmptyClearFilters: false,
  listViewSwitchStyle: 'button',
},
```
