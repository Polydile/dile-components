---
title: Data Grid
package: '@dile/ui'
element: '&lt;dile-data-grid&gt;'
status: stable
summary: Reactive and accessible data grid component with Container Queries responsiveness (Cards vs Table), Horizontal Scroll with Sticky Columns, custom cell renderers, and client/external sorting.
---

# dile-data-grid

`dile-data-grid` is a reactive and customizable data grid web component for displaying tabular data. It leverages **CSS Container Queries** (`@container`) to adapt dynamically to its container's width (switching to an accessible Card layout when narrow), supports **Horizontal Scroll with Sticky Columns** (`position: sticky; left: 0 / right: 0`), custom cell render callbacks, client/external sorting, selection checkboxes, and CSS theming.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component:

```javascript
import '@dile/ui/components/data-grid/data-grid.js';
```

Use the component in HTML or Lit templates:

```html
<dile-data-grid id="myGrid"></dile-data-grid>
```

```javascript
const grid = document.getElementById('myGrid');

grid.columns = [
  { field: 'id', header: 'ID', sortable: true, width: '80px', align: 'center', sticky: true },
  { field: 'name', header: 'Name', sortable: true },
  { 
    field: 'role', 
    header: 'Role',
    render: (row) => html`<strong>${row.role}</strong>`
  }
];

grid.items = [
  { id: 1, name: 'Alice', role: 'Admin' },
  { id: 2, name: 'Bob', role: 'Editor' }
];
```

## Properties

- **items** (`Array`, default: `[]`): Array of data objects to display.
- **columns** (`Array`, default: `[]`): Array of column configuration objects.
- **selectable** (`Boolean`, default: `false`): Enables the checkbox selection column in the header and rows.
- **selectedIds** (`Array`, default: `[]`): Array of IDs of currently selected items.
- **rowIdField** (`String`, default: `'id'`): Property key to uniquely identify rows (used with `selectedIds`).
- **computeRowId** (`Function`, default: `(row) => row[this.rowIdField]`): Custom callback to compute unique ID for a row.
- **rowClass** (`Function`, default: `null`): Callback `(row, index) => string` returning additional CSS class names for each `<tr>`.
- **sortField** (`String`, default: `''`): The field currently used to sort the data.
- **sortDirection** (`String`, default: `''`): Direction of the sort (`'asc'`, `'desc'`, or `''`).
- **sortMode** (`String`, default: `'client'`): Sorting mode. Set to `'client'` to sort items internally, or `'external'` when sorting is handled by a parent component/server.
- **responsiveMode** (`String`, default: `'auto'`): Layout responsiveness strategy:
  - `'auto'`: Uses Container Queries (`@container (max-width: 600px)`) to automatically switch from standard table to Card layout when container is narrow.
  - `'cards'`: Forces Card layout at any container size.
  - `'scroll'`: Forces traditional table layout with horizontal scroll.
- **stickyFirstColumn** (`Boolean`, default: `false`): Fixes the first data column (and selection column if present) to the left while scrolling horizontally.
- **emptyMessage** (`String`, default: `'No data available'`, translated to the language of the component): Message displayed when the items list is empty.
- **striped** (`Boolean`, default: `false`): Applies alternating background colors to rows.

## Column Configuration

Each item in the `columns` array can have the following properties:

- **field** (`String`): The property key in the row object to display.
- **header** (`String`): The column header title (also used as label in Card layout).
- **sortable** (`Boolean`): Whether the column can be sorted from its header, with a click or with the keyboard.
- **sticky** (`Boolean | 'left' | 'right'`): Fixes the column position to the left (`true` or `'left'`) or right (`'right'`) while scrolling horizontally.
- **width** (`String`): CSS width for the column (e.g. `'100px'`, `'20%'`).
- **align** (`String`): Text alignment (`'left'`, `'center'`, or `'right'`).
- **render** (`Function`): Custom render callback `(row, rowIndex, column) => TemplateResult | string`.
- **comparator** (`Function`): Custom comparator callback `(valA, valB, rowA, rowB) => number` for custom sorting logic.
- **hideOnCard** (`Boolean | Function`): If `true`, this column is hidden when in Card layout. With a function `(row, index) => Boolean`, only in the cards where it returns `true`, like `(row) => !row.notes` to skip the empty fields.
- **cardTitle** (`Boolean`): If `true`, this column is the header of the card in Card layout: the first line, without label and next to the selection checkbox. Only one column can be the header.
- **hideCardLabel** (`Boolean`): If `true`, the `data-label` is not displayed in Card layout (useful for actions buttons).

## Several Cards per Row

The Card layout shows one card per row. Set `--dile-data-grid-card-columns` to any `grid-template-columns` value to show more. With `auto-fill`, there are as many as fit in the container:

```css
dile-data-grid {
  --dile-data-grid-card-columns: repeat(auto-fill, minmax(280px, 1fr));
}
```

```html
<dile-data-grid responsive-mode="cards"></dile-data-grid>
```

- It works in the `'cards'` and `'auto'` modes. In `'auto'` there are only cards up to 600px of container width, so use `'cards'` to have a grid of cards in wide containers.
- The cards of the same row have the same height, and `--dile-data-grid-card-gap` separates both rows and columns.
- Long texts break to fit in the card. If a column has a `render` callback that returns an element with a long text without spaces, like a URL, give that element `min-width: 0`.

## Methods

- **focusSortHeader(field)**: Moves the focus to the header button of the sortable column with that `field`. Returns `false` when there is no such button, like in the Card layout. Use it to give the focus back to the header when the grid is rendered again after sorting.

## Custom Events

- **dile-data-grid-sort**: Dispatched when a sortable column header is clicked or activated with the keyboard. Detail contains `{ field, direction, column }`.
- **dile-data-grid-row-click**: Dispatched when a table row is clicked. Detail contains `{ row, index, event }`.
- **dile-data-grid-item-selected**: Dispatched when a row checkbox is toggled. Detail contains `{ checked, itemId, row, index }`.

## Accessibility

- The header of each sortable column has a native button: <kbd>Tab</kbd> reaches it and <kbd>Enter</kbd> or <kbd>Space</kbd> sorts, like a click on any point of the header cell.
- The sortable headers have `aria-sort` with the current direction, or `none`. The other columns aren't reached with <kbd>Tab</kbd>, and only have `aria-sort` when the items are already sorted by them.
- In the Card layout the headers aren't shown, so there is no sorting from the grid.

## CSS Custom Properties

| Custom property | Description | Default |
| :--- | :--- | :--- |
| `--dile-data-grid-font-family` | Font family for the grid | `inherit` |
| `--dile-data-grid-background-color` | Table container background | `#ffffff` |
| `--dile-data-grid-border` | Table container border | `1px solid #e2e8f0` |
| `--dile-data-grid-border-radius` | Container border radius | `6px` |
| `--dile-data-grid-header-background-color` | Header row background | `#f8fafc` |
| `--dile-data-grid-header-border-bottom` | Header bottom border | `2px solid #e2e8f0` |
| `--dile-data-grid-header-color` | Header text color | `#334155` |
| `--dile-data-grid-header-font-weight` | Header font weight | `600` |
| `--dile-data-grid-header-font-size` | Header font size | `0.875rem` |
| `--dile-data-grid-header-padding` | Header cell padding | `0.75rem 1rem` |
| `--dile-data-grid-header-hover-background-color` | Sortable header hover color | `#f1f5f9` |
| `--dile-data-grid-header-focus-outline-color` | Outline color of a sortable header with the keyboard focus | `currentColor` |
| `--dile-data-grid-sort-icon-color` | Inactive sort icon color | `#94a3b8` |
| `--dile-data-grid-sort-icon-active-color` | Active sort icon color | `#2563eb` |
| `--dile-data-grid-selection-width` | Width of selection column | `44px` |
| `--dile-data-grid-checkbox-unchecked-color` | Unchecked color of the row selection checkboxes | `#888` |
| `--dile-data-grid-row-border-bottom` | Row bottom border | `1px solid #f1f5f9` |
| `--dile-data-grid-row-padding` | Body cell padding | `0.75rem 1rem` |
| `--dile-data-grid-row-color` | Body cell text color | `#1e293b` |
| `--dile-data-grid-row-font-size` | Body cell font size | `0.875rem` |
| `--dile-data-grid-row-hover-background-color` | Row hover background color | `#f8fafc` |
| `--dile-data-grid-row-striped-background-color` | Striped row alternate background | `#fcfdfe` |
| `--dile-data-grid-deleted-opacity` | Opacity of rows with the `deleted` or `is-deleted` class (see `rowClass`) | `0.6` |
| `--dile-data-grid-deleted-background-color` | Background of rows with the `deleted` or `is-deleted` class | `rgba(239, 68, 68, 0.04)` |
| `--dile-data-grid-sticky-background-color` | Background for sticky body cells | `#ffffff` |
| `--dile-data-grid-sticky-header-background-color` | Background for sticky header cells | `#f8fafc` |
| `--dile-data-grid-sticky-striped-background-color` | Background for sticky cells in even rows when `striped` | `--dile-data-grid-row-striped-background-color` or `#fcfdfe` |
| `--dile-data-grid-sticky-shadow` | Left shadow for sticky left cells | `2px 0 5px -2px rgba(0, 0, 0, 0.12)` |
| `--dile-data-grid-sticky-right-shadow` | Right shadow for sticky right cells | `-2px 0 5px -2px rgba(0, 0, 0, 0.12)` |
| `--dile-data-grid-card-background-color` | Card background in card layout | `#ffffff` |
| `--dile-data-grid-card-border` | Card border | `1px solid #e2e8f0` |
| `--dile-data-grid-card-border-radius` | Card border radius | `8px` |
| `--dile-data-grid-card-columns` | Columns of the card layout, as a `grid-template-columns` value | `minmax(0, 1fr)` (one card per row) |
| `--dile-data-grid-card-gap` | Gap between cards, also between their columns | `0.75rem` |
| `--dile-data-grid-card-padding` | Padding inside card | `0.5rem 0` |
| `--dile-data-grid-card-box-shadow` | Card shadow | `0 1px 3px rgba(0, 0, 0, 0.05)` |
| `--dile-data-grid-card-cell-padding` | Padding inside card row | `0.5rem 1rem` |
| `--dile-data-grid-card-cell-border-bottom` | Border between items in card | `1px solid #f1f5f9` |
| `--dile-data-grid-card-title-font-size` | Font size of the header of the card (the column with `cardTitle`) | `1rem` |
| `--dile-data-grid-card-title-font-weight` | Font weight of the header of the card | `bold` |
| `--dile-data-grid-card-label-color` | Color for card label (::before) | `#64748b` |
| `--dile-data-grid-card-label-font-size` | Font size for card label | `0.8rem` |
| `--dile-data-grid-card-label-font-weight` | Font weight for card label | `600` |
| `--dile-data-grid-empty-padding` | Empty state padding | `2.5rem 1rem` |
| `--dile-data-grid-empty-color` | Empty state text color | `#64748b` |
| `--dile-data-grid-empty-font-size` | Empty state font size | `0.875rem` |
