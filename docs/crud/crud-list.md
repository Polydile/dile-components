---
title: List
tags: operations
element: dile-crud-list
package: '@dile/crud'
summary: Lists resource records with pagination, filters, sorting, per-item actions, and optional DataGrid support.
---

# dile-crud-list

The `dile-crud-list` component is designed to list existing elements in a REST API resource. It is a sophisticated component with multiple customization options to adapt to various needs and web service configurations.

The component allows you to create lists of resource elements, with or without pagination, provide various controls on the items, such as edit and delete buttons, as well as apply filters, different sorting options, and **render using either traditional list items or a full DataGrid component**.

## Installation

```bash
npm i @dile/crud @dile/ui @dile/iconlib
```

## Usage

Import the dile-crud-list component.

```javascript
import '@dile/crud/components/list/crud-list.js';
```
Use the component.

```html
<dile-crud-list
  .config=${this.config}
></dile-crud-list>
```

### Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `config` | `Object` | `undefined` | The configuration object that customizes the behavior and appearance of the component. |
| `elements` | `Array` | `[]` | The list of items to be displayed by the list component. |
| `paginationData` | `Object` | `{}` | The data used for pagination, such as current page and total pages. |
| `numItems` | `Number` | `undefined` | The total number of items being listed. |
| `pageSize` | `Number` | `10` | The number of items to display per page. Overridden by `config.pageSize.initial` when it is configured. |
| `keyword` | `String` | `""` | The search keyword used to filter the items in the list. |
| `isSelectAllActive` | `Boolean` | `false` | Indicates whether the "select all" feature is active. |
| `maxIds` | `Number` | `null` | Maximum number of ids accepted by the server, taken from the last listing response (`responseAdapter.getMaxIds()`). |
| `sort` | `Object` | `undefined` | The current sort, as `{ sortField, sortDirection }`. If it is not set before the first render, it is initialized from `config.sort.initialSortField` and `config.sort.initialSortDirection` (default `'desc'`), so the first request is already sorted. This initialization does not dispatch `crud-list-sort-changed`. |
| `actionIds` | `Array` | `[]` | The IDs of the selected items for batch actions. |
| `filters` | `Array` | `[]` | The filters applied to the list to refine the displayed items. |
| `belongsTo` | `String` | `undefined` | The name of the parent resource used to scope the listed records (sent to the backend together with `relationId`). It can be changed at any time: the list reloads automatically from the first page. |
| `relationId` | `String` | `undefined` | The identifier of the parent resource used to scope the listed records. Changing it also reloads the list from the first page. |
| `listError` | `Object` | `null` | Error of the last failed load. While set, the list shows an error message with a retry button instead of the items. The next successful load clears it. |
| `language` | `String` | `"en"` | The interface and feedback messages language. Available `"en"`, `"es"`. Fallback to `"en"`. |
| `disableLoadOnStart` | `Boolean` | `false` | When `true`, the component does not trigger the initial loading of data on startup, allowing data loading to be managed manually. |
| `viewMode` | `String` | `"item"` | `"item"` or `"grid"`. Only meaningful when **both** a grid (`config.grid.columns` or `config.templates.grid`) and an explicit `config.templates.item` are configured — in that case it decides which one renders. Ignored otherwise: with only one view configured, that one always renders. Normally set automatically by `dile-crud`'s [List/Grid View Switch](/crud/crud-component/#list-grid-view-switch) button; see [Rendering Modes](#rendering-modes). |
| `hideSummary` | `Boolean` | `false` | Hides the active filters and the total of items, because another element shows them with the data of `crud-list-summary-changed`. The "select all" menu is kept. |

### Methods

- **goNext()**: Go to the next page, in paginated lists. The current items stay visible, dimmed, until the new page arrives, and the pagination shows a loading indicator. Does nothing while another page is loading.
- **goPrev()**: Go to the previous page, in paginated lists. Same loading behavior as `goNext()`.
- **refresh({ resetPage = false } = {})**: Refresh the list. This method makes a new request to the API server and display the elements. By default it keeps the current page (useful after editing or deleting an item). Pass `{ resetPage: true }` to reload from the first page, for example after changing a search criterion from outside the component.
- **setKeyword(keyword)**: Set the keyword value for filtering.
- **setSort(sortObject)**: Set the sort object to a new value.
- **setPageSize(size)**: Change the page size, on paginated lists.
- **setFilters(filters)**: Set the filters of the list element.
- **getPageIds()**: Get the ids of the selected elements.
- **getAllIds()**: Get the ids of all elements in the resource. This method will make a request to the web service with the keyword, filters, sort and `belongsTo`/`relationId` of the list. When the response is received the component executes `doSuccessGetIds(e)`, which selects the ids only if their number matches the number of items of the listing. Otherwise the list changed in the meantime (or the server truncated the ids), so it selects nothing, dispatches `crud-select-all-error` and refreshes the list.

### Getters

- **batchLimit**: The lower of `config.maxBatchActionItems` and `maxIds`, or `undefined` when neither is set. It is the limit used by the "select all" menu and by `dile-crud-actions`.

### Select all menu

The "select all" menu offers to select the items of the current page or all matching items. When there are selected items (`actionIds`), including items checked one by one, its "Clear selection" option shows their count and empties the selection. The option is always visible, disabled while nothing is selected.

The menu is keyboard accessible: open it with <kbd>Enter</kbd> on the "Select" button, move through the options with <kbd>Tab</kbd>, activate them with <kbd>Enter</kbd> or <kbd>Space</kbd> and close it with <kbd>Escape</kbd>. The options are native buttons that announce their checked state with `aria-pressed`. Disabled options use `aria-disabled`, so they stay reachable with <kbd>Tab</kbd> and screen readers can read why they are disabled.

### Events

- **insert-requested**: This event is dispatched when the list component requests to open the insertion form. This can happen when there are no items in the list, either because the resource is empty or the filtering yields no results, in which case a button may appear to insert new items.
- **crud-list-refresh**: This event is dispatched when the list component is about to refresh its data. This happens when the `refresh()` method is called, either programmatically or through user interaction, and also when `belongsTo` or `relationId` change.
- **crud-item-edit**: This event is dispatched when the user clicks on the edit icon for an item in the list. The event detail includes a property called `itemId`, which contains the identifier of the item to be edited.
- **crud-item-delete**: This event is dispatched when the user clicks on the delete icon for an item in the list. The event detail includes a property called `itemId`, which contains the identifier of the item to be deleted.
- **crud-list-all-ids-selected**: This event is dispatched when one of the controls for selecting multiple items has been activated (either all items on a page or all items in the resource). The event detail contains the list of selected IDs.
- **crud-list-get-success**: This event is dispatched when the list component has received a set of records from the API server that it will display. The detail includes `elements`, `numItems`, `maxIds` and `paginationData`.
- **crud-list-batch-limit-changed**: Dispatched after each listing response, with `{ limit }` (the `batchLimit` getter). `dile-crud` uses it to pass the limit to `dile-crud-actions`.
- **crud-select-all-error**: Dispatched when "select all matching" fails, with `{ msg }`: the server rejected the request (for example, more items than its limit) or returned a different number of ids than the listing. Listen to it to show the message to the user, as with `crud-action-error`.
- **crud-list-sort-changed**: This event is dispatched every time `setSort()` is called, whether from a grid column header, the `dile-crud-sort-form` control, or programmatically. The event detail is `{ sortField, sortDirection }`. `dile-crud` listens for this to keep `dile-crud-sort-form` in sync with sorting done from a DataGrid.
- **crud-list-summary-changed**: Dispatched when the total, the page size, the keyword or the filters of the list change. It does not bubble. The event detail is `{ numItems, pageSize, keyword, filters }`; `numItems` is `undefined` while the list loads.
- **crud-list-clear-filters**: Dispatched when the button of the empty list that clears the filters is clicked (`customization.showEmptyClearFilters`). `dile-crud` clears them; with `dile-crud-list` on its own, listen to it to do it. Bubbles and is composed, no `detail`.
- **crud-pagination-prev**: Dispatched when the previous page button is clicked. The list loads the previous page itself; listen to it to react to the navigation (scroll to top, analytics...). Bubbles and is composed, no `detail`.
- **crud-pagination-next**: Dispatched when the next page button is clicked. The list loads the next page itself. Bubbles and is composed, no `detail`.


### CSS Custom Properties

You can customize it using CSS Custom Properties.

Custom property | Description | Default
----------------|-------------|---------
--dile-crud-list-padding | Padding of the list | 0 0 1rem 0
--dile-crud-list-background-color | Background color of the list | var(--dile-background-color, #ffffff)
--dile-crud-list-border | Border of the list | none
--dile-crud-list-border-radius | Border radius of the list. The summary bar, the first element, also gets it in its top corners | 0
--dile-crud-list-box-shadow | Box shadow of the list | none
--dile-crud-list-summary-background-color | Background color of the summary section | var(--dile-primary-light-color, #999)
--dile-crud-list-summary-color | Text color of the summary section | var(--dile-on-primary-light-color, #fff)
--dile-crud-list-summary-font-size | Font size of the summary section | 0.8rem
--dile-crud-list-summary-border-bottom | Border bottom of the summary section | 1px solid #ccc
--dile-crud-list-summary-padding | Padding of the summary section | 0.4rem 1rem
--dile-crud-list-summary-margin-bottom | Space below the summary bar | 0.5rem
--dile-crud-list-summary-justify-content | `justify-content` of the summary bar from 500px. With `space-between`, the total goes to the right | flex-start
--dile-crud-list-page-loading-opacity | Opacity of the items while another page is loading | 0.5
--dile-crud-list-pagination-margin-top | Top margin of the pagination section | 1rem
--dile-crud-filters-list-margin | Margin of the filters list container | 0 0.5rem
--dile-crud-filters-list-gap | Gap between filter items | 0.5rem
--dile-crud-list-filters-list-margin | Margin of the filters list inside dile-crud-list | 0
--dile-crud-filter-chip-background-color | Background color of the chips of the active filters | var(--dile-chip-background-color), then the default of dile-chip
--dile-crud-filter-chip-text-color | Text color of the chips of the active filters | var(--dile-chip-text-color), then the default of dile-chip
--dile-crud-filter-chip-icon-color | Icon color of the chips of the active filters | var(--dile-chip-icon-color), then the default of dile-chip
--dile-crud-filter-chip-border-radius | Border radius of the chips of the active filters | var(--dile-chip-border-radius), then the default of dile-chip
--dile-crud-filter-chip-padding-x | Horizontal padding of the chips of the active filters | var(--dile-chip-padding-x), then the default of dile-chip
--dile-crud-filter-chip-padding-y | Vertical padding of the chips of the active filters | var(--dile-chip-padding-y), then the default of dile-chip
--dile-crud-filter-chip-font-size | Font size of the chips of the active filters | var(--dile-chip-font-size), then the default of dile-chip
--dile-crud-filter-chip-icon-size | Icon size of the chips of the active filters | var(--dile-chip-icon-size), then the default of dile-chip
--dile-crud-filter-chip-icon-separation | Space between the text and the icon of the chips of the active filters | var(--dile-chip-icon-separation), then the default of dile-chip
--dile-crud-menu-background-color | Background color of the panel of the menus | var(--dile-menu-overlay-background-color), then the default of dile-menu-overlay
--dile-crud-menu-color | Text color of the panel of the menus | var(--dile-menu-overlay-color), then the default of dile-menu-overlay
--dile-crud-menu-border-radius | Border radius of the panel of the menus | var(--dile-menu-overlay-border-radius), then the default of dile-menu-overlay
--dile-crud-menu-box-shadow | Box shadow of the panel of the menus | var(--dile-menu-overlay-box-shadow), then the default of dile-menu-overlay
--dile-crud-list-empty-padding | Padding of the empty list message | 3rem 1rem
--dile-crud-list-empty-text-align | Text alignment of the empty list message | center
--dile-crud-list-empty-icon-size | Size of the icon of the empty list (`icons.empty`) | 1.5rem
--dile-crud-list-empty-icon-color | Color of the icon of the empty list | #303030
--dile-crud-list-empty-icon-circle-size | Size of the circle of the icon of the empty list | 3rem
--dile-crud-list-empty-icon-background-color | Background color of the circle of the icon of the empty list | #eee
--dile-crud-list-empty-icon-border | Border of the circle of the icon of the empty list | none
--dile-crud-list-empty-title-font-size | Font size of the title of the empty list | inherit
--dile-crud-list-empty-title-font-weight | Font weight of the title of the empty list | inherit
--dile-crud-list-empty-title-color | Color of the title of the empty list | inherit
--dile-crud-list-empty-title-margin | Margin of the title of the empty list | 1em 0
--dile-crud-list-empty-description-font-size | Font size of the description of the empty list | 0.9rem
--dile-crud-list-empty-description-color | Color of the description of the empty list | inherit
--dile-crud-list-empty-description-margin | Margin of the description of the empty list | 0 auto 1em
--dile-crud-list-empty-description-max-width | Maximum width of the description of the empty list | 24rem
--dile-crud-list-empty-button-background-color | Background color of the button of the empty list | --dile-button-background-color or the default of dile-button
--dile-crud-list-empty-button-text-color | Text color of the button of the empty list | --dile-button-text-color or the default of dile-button
--dile-crud-list-empty-button-border-width | Border width of the button of the empty list | --dile-button-border-width or the default of dile-button
--dile-crud-list-empty-button-border-color | Border color of the button of the empty list | --dile-button-border-color or the default of dile-button
--dile-crud-list-empty-button-border-radius | Border radius of the button of the empty list | --dile-button-border-radius or the default of dile-button
--dile-crud-list-empty-button-hover-background-color | Background color on hover of the button of the empty list | --dile-button-hover-background-color or the default of dile-button
--dile-crud-list-empty-button-hover-text-color | Text color on hover of the button of the empty list | --dile-button-hover-text-color or the default of dile-button
--dile-crud-list-empty-button-hover-border-color | Border color on hover of the button of the empty list | --dile-button-hover-border-color or the default of dile-button
--dile-crud-list-empty-button-font-size | Font size of the button of the empty list | --dile-button-font-size or the default of dile-button
--dile-crud-list-empty-button-font-weight | Font weight of the button of the empty list | --dile-button-font-weight or the default of dile-button
--dile-crud-list-empty-button-text-transform | Text transform of the button of the empty list | --dile-button-text-transform or the default of dile-button
--dile-crud-list-empty-button-padding-y | Vertical padding of the button of the empty list | --dile-button-padding-y or the default of dile-button
--dile-crud-list-empty-button-padding-x | Horizontal padding of the button of the empty list | --dile-button-padding-x or the default of dile-button
--dile-crud-list-elements-container-template-columns | CSS grid template columns for the elements container | 1fr
--dile-crud-list-elements-container-gap | Gap between elements in the container | 0
--dile-icon-color | Icon color in pagination navigation buttons | var(--dile-on-secondary-color, #fff)
--dile-icon-rounded-background-color | Background color of pagination navigation buttons | var(--dile-secondary-color, #2962FF)
--dile-on-secondary-dark-color | Icon color on hover for pagination navigation buttons | #1942DF
--dile-secondary-dark-color | Background color on hover for pagination navigation buttons | #fff
--dile-crud-pagination-nav-button-disabled-icon-color | Icon color when pagination button is disabled | #f5f5f5
--dile-crud-pagination-nav-button-disabled-background-color | Background color when pagination button is disabled | #ddd
--dile-crud-pagination-footer-padding | Padding of the pagination footer (`customization.paginationLayout: 'footer'`) | 0.75rem 1rem
--dile-crud-pagination-footer-background-color | Background color of the pagination footer | transparent
--dile-crud-pagination-footer-border-top | Line above the pagination footer | 1px solid #ddd
--dile-crud-pagination-footer-gap | Gap between the two sides of the pagination footer | 0.5rem 1rem
--dile-crud-pagination-footer-font-size | Font size of the pagination footer | 0.8rem
--dile-crud-pagination-footer-font-weight | Font weight of the pagination footer | normal
--dile-crud-pagination-footer-color | Text color of the pagination footer | inherit
--dile-crud-pagination-button-size | Width and height of the buttons of the pagination footer | 2rem
--dile-crud-pagination-button-gap | Space between the page and the buttons of the pagination footer | 0.5rem
--dile-crud-pagination-button-border | Border of the buttons of the pagination footer | 1px solid #ccc
--dile-crud-pagination-button-border-radius | Border radius of the buttons of the pagination footer | 0.25rem
--dile-crud-pagination-button-background-color | Background color of the buttons of the pagination footer | transparent
--dile-crud-pagination-button-color | Icon color of the buttons of the pagination footer | --dile-on-background-color or #303030
--dile-crud-pagination-button-icon-size | Icon size of the buttons of the pagination footer | 1.25rem
--dile-crud-pagination-button-hover-background-color | Background color of the buttons of the pagination footer on hover | 6% tint of `--dile-on-background-color` (`#303030`)
--dile-crud-pagination-button-disabled-opacity | Opacity of the disabled buttons of the pagination footer | 0.4
--dile-crud-pagination-button-focus-outline-color | Outline color of the focused pagination button | #2563eb
--dile-crud-select-all-checkbox-color | Checkbox icon color in select all button | --dile-button-icon-color or --dile-on-primary-color or #ffffff
--dile-crud-select-all-checkbox-size | Checkbox icon size in select all | 1.5rem
--dile-crud-select-all-overlay-checkbox-color | Checkbox icon color in select all overlay menu | --dile-crud-menu-color, --dile-menu-overlay-color or #303030
--dile-crud-select-all-overlay-checkbox-disabled-color | Icon color of the disabled options in select all overlay menu | #c0c0c0
--dile-crud-select-all-limit-font-size | Font size of the message below an option over the limit in select all overlay menu | 0.8rem
--dile-crud-select-all-limit-color | Color of the message below an option over the limit in select all overlay menu | inherit
--dile-crud-select-all-background-color | Background color of the "select all" button | --dile-button-background-color or the default of dile-button
--dile-crud-select-all-text-color | Text color of the "select all" button | --dile-button-text-color or the default of dile-button
--dile-crud-select-all-border-width | Border width of the "select all" button | --dile-button-border-width or the default of dile-button
--dile-crud-select-all-border-color | Border color of the "select all" button | --dile-button-border-color or the default of dile-button
--dile-crud-select-all-border-radius | Border radius of the "select all" button | --dile-button-border-radius or the default of dile-button
--dile-crud-select-all-hover-background-color | Background color of the "select all" button on hover | --dile-button-hover-background-color or the default of dile-button
--dile-crud-select-all-hover-text-color | Text color of the "select all" button on hover | --dile-button-hover-text-color or the default of dile-button
--dile-crud-select-all-hover-border-color | Border color of the "select all" button on hover | --dile-button-hover-border-color or the default of dile-button
--dile-crud-select-all-font-size | Font size of the "select all" button | var(--dile-crud-list-options-font-size, 1rem)
--dile-crud-select-all-font-weight | Font weight of the "select all" button | var(--dile-crud-list-options-font-weight, bold)
--dile-crud-select-all-padding-y | Vertical padding of the "select all" button | var(--dile-crud-list-options-padding-y, 0.5rem)
--dile-crud-select-all-padding-x | Horizontal padding of the "select all" button | var(--dile-crud-list-options-padding-x, 0.8rem)
--dile-crud-select-all-arrow-size | Size of the arrow of the "select all" button | var(--dile-crud-select-all-checkbox-size, 1.5rem)
--dile-crud-select-all-separator-color | Color of the line above the "Clear selection" option in select all overlay menu | #ddd
--dile-crud-select-all-focus-outline-color | Outline color of the focused option in select all overlay menu | #2563eb
--dile-crud-data-grid-margin-top | Data grid component margin top | 0.25rem
--dile-crud-data-grid-border | Border of the data grid | var(--dile-data-grid-border), then the default of dile-data-grid
--dile-crud-data-grid-border-radius | Border radius of the data grid | var(--dile-data-grid-border-radius), then the default of dile-data-grid
--dile-crud-data-grid-selection-width | Width of the column of the checkboxes of the data grid | var(--dile-data-grid-selection-width), then the default of dile-data-grid
--dile-crud-list-options-font-size | Font size of the "Select" (select all) button. Inside `dile-crud`, it also applies to the toolbar buttons (Filters, Page size, Order, Actions, Grid view switch) | 1rem
--dile-crud-list-options-font-weight | Font weight of the "Select" (select all) button. Inside `dile-crud`, it also applies to the toolbar buttons (Filters, Page size, Order, Actions, Grid view switch) | bold
--dile-crud-list-options-text-transform | Text transformation of the "Select" (select all) button. Inside `dile-crud`, it also applies to the toolbar buttons (Filters, Page size, Order, Actions, Grid view switch) | none
--dile-crud-list-options-letter-spacing | Letter spacing of the "Select" (select all) button. Inside `dile-crud`, it also applies to the toolbar buttons (Filters, Page size, Order, Actions, Grid view switch) | 0
--dile-crud-list-options-padding-y | Vertical padding of the "Select" (select all) button. Inside `dile-crud`, it also applies to the toolbar buttons (Filters, Page size, Order, Actions, Grid view switch) | 0.5rem
--dile-crud-list-options-padding-x | Horizontal padding of the "Select" (select all) button. Inside `dile-crud`, it also applies to the toolbar buttons (Filters, Page size, Order, Actions, Grid view switch) | 0.8rem

To customize the appearance of the listings, check other CRUD system components such as [dile-list-item](/crud/crud-list-item/) or [dile-chip](/components/dile-chip/).

## Configuration

This component requires a configuration object with numerous properties, methods, and templates to customize its behavior, functionality, and appearance.

Complete information on how to configure it easily can be found on the [general CRUD guides page](/crud/). Also, you can find implementation examples below.

> To simplify the use of CRUD components, the configuration object required is the same for all the various CRUD components, such as lists, fully functional CRUD pages, or detail pages for a record.

## Rendering Modes {#rendering-modes}

`dile-crud-list` decides how to render each element with the following logic:

1. **Is a grid configured?** A grid is considered configured when either `config.templates.grid` (a function) or `config.grid.columns` (a declarative array) is set. If neither is set, the list always renders each element via `config.templates.item`, exactly as described above under [Usage](#usage) and [Configuration](#configuration).
2. **Is `config.templates.item` also explicitly configured?** If a grid is configured but no explicit item template is, the grid always renders — there's nothing to switch between. Within the grid itself, `config.templates.grid` wins over `config.grid.columns` when both happen to be set.
3. **Both configured?** When a grid *and* an explicit `config.templates.item` are both present, the `viewMode` property decides which one renders: `'item'` (the default) shows the item template, `'grid'` shows the grid (again preferring `config.templates.grid` over `config.grid.columns`). `dile-crud` drives `viewMode` automatically with a toggle button — see [List/Grid View Switch](/crud/crud-component/#list-grid-view-switch) — but it's a plain reactive property, so you can also set it directly if you're using `dile-crud-list` on its own.

For most tabular listings, you don't need to write any DataGrid component yourself: configure **Option A** below. Only reach for **Option B** when the declarative columns aren't expressive enough for what you need.

### Option A (Recommended): Declarative Data Grid via `config.grid` {#option-a}

Setting `config.grid.columns` renders the built-in `<dile-crud-data-grid>` component for you. It automatically builds an `Actions` column (using `DileCrudItemActions.hasActions(config)` and `<dile-crud-item-actions>` internally — see [dile-crud-item-actions](/crud/crud-list-item/#dile-crud-item-actions)) and forwards grid-level options to the underlying `@dile/ui` `<dile-data-grid>` primitive. No custom component is required.

#### Column definition reference

Each entry in `config.grid.columns` accepts:

Property | Type | Description
---------|------|------------
`field` | String | Property name read from each row when no `render` is given.
`header` | String | Column header text. Falls back to `field` if omitted.
`width` | String (CSS value) | Sets a fixed column width, e.g. `'110px'`.
`align` | `'left' \| 'center' \| 'right'` | Cell/header text alignment. Default `'left'`.
`sortable` | Boolean | Sorts by this column from its header, with a click or with the keyboard, and shows the sort icon.
`render(item, rowIndex, column)` | Function | Custom cell content; overrides the `field` lookup.
`cardTitle` | Boolean | Makes this column the header of the card in the responsive card layout, next to the selection checkbox. Needs `@dile/ui` 4.11.0.
`hideOnCard` | Boolean \| Function | Hides this column in the responsive card layout. With a function `(item, rowIndex) => Boolean`, only in some cards, like the ones where the field is empty. The function needs `@dile/ui` 4.11.0.
`hideCardLabel` | Boolean | Hides the auto-generated field label in card layout.
`sticky` | `true \| 'left' \| 'right'` | Pins the column.

> **Only mark a column `sortable` if the backend can actually order by it.** `dile-crud-data-grid` always sorts externally (see [Sort Mode](#sort-mode) below) — clicking the header just asks the backend to sort by `field`, with no client-side fallback. If the backend can't honor it (e.g. `field` is resolved from a joined/derived table), the request still goes out, and whatever order the backend falls back to will look like an unrelated re-shuffle of the list rather than a real sort. If you also expose [`sort.options`](/crud/resource-config/#sort) via `dile-crud-sort-form`, keep both lists in sync: a sortable grid column whose `field` isn't in `sort.options` is silently ignored by the sort-form sync described below, rather than erroring — see [Shared Behavior](#shared-behavior-between-both-grid-modes).

#### Grid-level options reference

All of the following live under `config.grid`:

Property | Type | Default | Description
---------|------|---------|------------
`columns` | Array | — | Required to activate this rendering mode.
`stickyFirstColumn` | Boolean | `true` | Pins the first column while scrolling horizontally.
`striped` | Boolean | `true` | Alternates row background colors.
`responsiveMode` | `'auto' \| 'cards' \| 'scroll'` | `'auto'` | Controls how the grid degrades on small containers.
`emptyMessage` | String | `'No data available'` | Message shown when there are no rows.
`selectable` | Boolean | `!config.customization.hideCheckboxSelection` | Overrides the global checkbox-selection setting for this grid specifically.
`hideActionsColumn` | Boolean | `false` | Suppresses the automatic `Actions` column entirely.
`actionsColumnHeader` | String | `config.labels.actionsHeader` or `translations.actions_label` (`'Actions'`) | Header text for the auto-injected `Actions` column.
`actionsColumnWidth` | String | `'110px'` | Width of the auto-injected `Actions` column.
`actionsColumnAlign` | `'left' \| 'center' \| 'right'` | `'right'` | Alignment of the auto-injected `Actions` column.
`actionsColumnSticky` | `true \| 'left' \| 'right'` | — | Pins the auto-injected `Actions` column, same semantics as a column's `sticky` property above.

#### Example

This is the configuration used by the Countries DataGrid demo:

```javascript
grid: {
  columns: [
    {
      field: 'id',
      header: 'ID',
      width: '70px',
      align: 'center',
      sortable: true,
    },
    {
      field: 'name',
      header: 'Name',
      sortable: true,
    },
    {
      field: 'continent',
      header: 'Continent',
      sortable: true,
      render: (country) => html`
        <span style="display: inline-block; padding: 0.2rem 0.5rem; border-radius: 12px; background-color: var(--dile-primary-light-color, #e0f2fe); color: var(--dile-primary-dark-color, #0369a1); font-size: 0.8rem; font-weight: 600;">
          ${country.continent || 'N/A'}
        </span>
      `,
    },
  ],
  stickyFirstColumn: true,
  striped: true,
},
```

No `templates.grid` function and no custom component are needed — `<dile-crud-data-grid>` and its automatic `Actions` column handle the rest.

### Option B (Escape Hatch): Fully Custom Component via `config.templates.grid` {#option-b}

Use this only when `config.grid.columns` isn't expressive enough — for example, if you need full control over the grid wrapper, multiple grids on the same page, non-`<dile-data-grid>` markup, or client-side sorting (see [Sort Mode](#sort-mode) below). Instead of rendering individual items via `templates.item`, you render the entire listing yourself by configuring `templates.grid(elements, actionIds, config, sort)`:

```javascript
templates: {
  grid: (elements, actionIds, config, sort) => html`
    <customers-data-grid
      .items=${elements}
      .selectedIds=${actionIds}
      .config=${config}
      .sort=${sort}
    ></customers-data-grid>
  `,
}
```

When `templates.grid` is defined:
1. `DileCrudList` delegates the rendering of all rows and selection check states to your DataGrid component.
2. The `config` object is passed as the third parameter to the template, allowing your DataGrid (and its internal `<dile-crud-item-actions .item=${item} .config=${this.config}>`) to automatically respect global and per-item edit/delete/restore permissions without manual configuration.
3. Clicking a column header emits `dile-data-grid-sort`, which is automatically captured by `DileCrudList` to trigger backend sorting via `setSort({ sortField, sortDirection })`.
4. Checkbox changes of `dile-data-grid` emit `dile-data-grid-item-selected`. `DileCrudList` translates them to `item-checkbox-changed`, synchronizing `actionIds` across both the list and batch actions toolbar. A custom grid that is not a `dile-data-grid` can dispatch `item-checkbox-changed` (`detail: { checked, itemId }`, bubbling and composed) itself.
5. The `sort` object (`{ sortField, sortDirection }`, or `null` before any sort is applied) is passed as the **fourth** parameter, reflecting the sort currently confirmed by the backend. **You must forward it back into `<dile-data-grid>` as `.sortField`/`.sortDirection`** (see the example below) when using `sort-mode="external"`. `DileCrudList` re-renders its content behind a loading indicator on every sort request, which unmounts and remounts your grid component — without feeding `sort` back in, the grid loses track of the current column/direction on every round-trip, the sort icon disappears, and clicking the same header again restarts at ascending instead of toggling to descending.

Unlike `config.grid.columns`, this path does **not** auto-inject an `Actions` column — you are responsible for adding one yourself using `DileCrudItemActions.hasActions(config)` and `<dile-crud-item-actions>`, exactly as shown in the example below and as documented in [dile-crud-item-actions](/crud/crud-list-item/#dile-crud-item-actions).

#### Implementing a CRUD DataGrid Component

Here is a complete, real-world example of a custom DataGrid component tailored for a CRUD resource. Notice how:
- It declares `items`, `selectedIds`, and `config` properties.
- It uses `DileCrudItemActions.hasActions(this.config)` to conditionally include the `Actions` column.
- Inside the `Actions` column `render` method, `<dile-crud-item-actions .item=${item} .config=${this.config}>` automatically takes care of edit/delete/restore permissions and events.
- Custom cell elements use `part="..."` in their render template, allowing the host component to easily style them with `dile-data-grid::part(...)` across the Shadow DOM boundary.
- `selectable` is derived from `config.customization.hideCheckboxSelection`, matching the behavior of the built-in `<dile-crud-data-grid>` from Option A, instead of being hardcoded.
- It declares `sort-mode="external"` explicitly and forwards the `sort` parameter back into `<dile-data-grid>` as `.sortField`/`.sortDirection`, so the sort icon and asc/desc toggle keep working correctly across the server round-trips triggered by `setSort`.

```javascript
import { LitElement, html, css } from 'lit';
import '@dile/ui/components/data-grid/data-grid.js';
import { DileCrudItemActions } from '@dile/crud/components/list/src/DileCrudItemActions.js';
import '@dile/crud/components/list/crud-item-actions.js';

export class CustomersDataGrid extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
      dile-data-grid::part(country-badge) {
        display: inline-block;
        padding: 0.2rem 0.5rem;
        border-radius: 12px;
        background-color: var(--dile-primary-light-color, #e0f2fe);
        color: var(--dile-primary-dark-color, #0369a1);
        font-size: 0.8rem;
        font-weight: 600;
      }
    `
  ];

  static get properties() {
    return {
      items: { type: Array },
      selectedIds: { type: Array },
      config: { type: Object },
      sort: { type: Object },
    };
  }

  constructor() {
    super();
    this.items = [];
    this.selectedIds = [];
    this.config = null;
    this.sort = null;
  }

  get columns() {
    const cols = [
      {
        field: 'id',
        header: 'ID',
        width: '70px',
        align: 'center',
        sortable: true,
      },
      {
        field: 'name',
        header: 'Customer Name',
        sortable: true,
      },
      {
        field: 'country',
        header: 'Country',
        sortable: true,
        render: (customer) => html`
          <span part="country-badge">${customer.country || 'N/A'}</span>
        `,
      },
    ];

    // Conditionally include Actions column only if actions are enabled
    if (DileCrudItemActions.hasActions(this.config)) {
      cols.push({
        header: 'Actions',
        align: 'right',
        width: '110px',
        hideCardLabel: true,
        render: (customer) => html`
          <dile-crud-item-actions
            .item=${customer}
            .config=${this.config}
          ></dile-crud-item-actions>
        `,
      });
    }

    return cols;
  }

  render() {
    return html`
      <dile-data-grid
        .items=${this.items}
        .columns=${this.columns}
        .selectedIds=${this.selectedIds}
        .sortField=${this.sort?.sortField || ''}
        .sortDirection=${this.sort?.sortDirection || ''}
        ?selectable=${!this.config?.customization?.hideCheckboxSelection}
        sticky-first-column
        striped
        sort-mode="external"
      ></dile-data-grid>
    `;
  }
}

customElements.define('customers-data-grid', CustomersDataGrid);
```

### Shared Behavior Between Both Grid Modes {#shared-behavior-between-both-grid-modes}

While the sorted data loads, the grid is replaced by the loading message. When the column was sorted with the keyboard, the list gives the focus back to its header when the data arrives, so the user can keep sorting without going back with <kbd>Tab</kbd>. In a `config.templates.grid` this needs a `dile-data-grid` inside.

Both Option A and Option B render inside the same `.grid-container` wrapper inside `dile-crud-list`, which listens for `dile-data-grid-item-selected` and `item-checkbox-changed` (syncing `actionIds`/selection) and `dile-data-grid-sort` (calling `setSort({ sortField, sortDirection })`). Selection sync and server-driven sort behave identically regardless of which option you use.

Every call to `setSort()` — whether triggered by a grid header click or by any other sort control — also makes `dile-crud-list` dispatch a bubbling `crud-list-sort-changed` event (`detail: { sortField, sortDirection }`). Inside `dile-crud`, this keeps the `dile-crud-sort-form` control (the sort dropdown in the toolbar) in sync: sorting from the grid updates which option the form shows as selected, and vice versa. If the incoming `sortField` isn't one of `config.sort.options` — for example a grid column that's `sortable` but has no equivalent entry in `sort.options` — `dile-crud` leaves the form's current selection untouched rather than pointing it at an option it has no control for.

### Sort Mode: One Real Capability Difference {#sort-mode}

`config.grid.columns` always uses `sort-mode="external"` on the underlying `<dile-data-grid>`, meaning every column sort click triggers a new server request via `setSort`. A hand-written `templates.grid` component (Option B) can instead set `sort-mode="client"` to sort a small/unpaginated dataset entirely client-side, without hitting the server — something the declarative path cannot currently do.

## Unpaginated List Example

### Create configuration object for a resource

Before looking at implementation examples of lists, it’s important to understand how to build configuration objects, as they are absolutely necessary for centrally providing the parameters needed to customize functionality.

You can learn how to create configuration objects on the page that explains the [resource configuration object](/crud/crud-item-delete/).

{% include "componentes-crud/country-config.md" %}

### Create a item Component

The list components require a template to implement the list items. This template typically uses a component that receives the item object as an attribute to render it.

> Here you can [find more information on how to create components for list items](/crud/crud-list-item/), as well as examples and a guide to generate their scaffolding using the [Dile Components CLI](/cli/).

In this first example, you can find the implementation of a list item. 

{% include "componentes-crud/country-item.md" %}

### Unpaginated list component

This is a simple list component without pagination. When the edit and delete icons are clicked, messages will be displayed in the console.

Additionally, clicking the name of the continent in each country's item will also log a message to the console. This continent event demonstrates that item components can have their own behaviors and events, which can be handled by the components implementing the lists.

```html:preview
<script type="module">
  import { LitElement, html, css } from 'lit';
  import '@dile/crud/components/list/crud-list.js'
  
  class DemoCountryList extends LitElement {
    static styles = [
      css`
        :host {
          display: block;
        }
      `
    ];

    static get properties() {
      return {
        config: { type: Object },
      };
    }

    constructor() {
      super();
      // The countryConfig variable has been defined globally to simplify this demo. Ideally, it should be imported from a module.
      this.config = window.countryConfig.getConfig();
    }

    render() {
      return html`
        <dile-crud-list
          @continent-event=${this.showOnConsole}
          @crud-item-edit=${this.showOnConsole}
          @crud-item-delete=${this.showOnConsole}
          .config="${this.config}"
        ></dile-crud-list>
      `;
    }

    showOnConsole(e) {
      console.log(e.detail);
    }

  }
  customElements.define('demo-country-list', DemoCountryList);
</script>
<demo-country-list></demo-country-list>
```

## Paginated List Example

### Create configuration object for a resource

Configuration objects creation are explained on the page that explains the [resource configuration object](/crud/crud-item-delete/).

{% include "componentes-crud/board-game-config.md" %}

### Create a item Component

This components acts as a template for the list items.

{% include "componentes-crud/board-game-item.md" %}

### Paginated list component

The use of paginated lists primarily differs in the definition of a different configuration object, which has additional requirements.

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

export class DemoBoardGameList extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      config: { type: Object },
    };
  }

  constructor() {
    super();
    this.config = window.boardGameConfig.getConfig();
  }

  render() {
    return html`
      <dile-crud-list
        .config="${this.config}"
        pageSize="15"
      ></dile-crud-list>
    `;
  }

}
customElements.define('demo-board-game-list', DemoBoardGameList);
</script>
<demo-board-game-list></demo-board-game-list>
```
