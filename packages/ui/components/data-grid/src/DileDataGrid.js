import { html, css, LitElement, nothing } from 'lit';
import '@dile/iconlib/dile-iconlib.js';
import '@dile/iconlib/material-icons/arrow-drop-up.js';
import '@dile/iconlib/material-icons/arrow-drop-down.js';
import '../../checkbox/checkbox.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Responsive data grid that renders an array of objects as a table, with column
 * definitions, custom cell renderers, client or external sorting, selection checkboxes
 * and sticky columns. Below 600px of container width (`responsive-mode="auto"`) rows
 * switch to an accessible card layout through CSS container queries.
 *
 * @fires dile-data-grid-sort - When a sortable column header is clicked or activated with the keyboard (cycles `asc`, `desc`, none). `detail`: `{ field, direction, column }`: the sorted `field` (`''` when sorting is cleared), the new `direction` (`'asc'`, `'desc'` or `''`) and the `column` configuration object. Bubbles and is composed.
 * @fires dile-data-grid-row-click - When a body row is clicked. `detail`: `{ row, index, event }`: the `row` object, its `index` in the displayed list and the original click `event`. Bubbles and is composed.
 * @fires dile-data-grid-item-selected - When a row selection checkbox is toggled. `detail`: `{ checked, itemId, row, index }`: the new `checked` state, the row id (see `rowIdField` / `computeRowId`), the `row` object and its `index`. Bubbles and is composed.
 * @cssprop [--dile-data-grid-font-family=inherit] - Font family of the grid.
 * @cssprop [--dile-data-grid-background-color=#ffffff] - Background of the table container.
 * @cssprop [--dile-data-grid-border=1px solid #e2e8f0] - Border of the table container.
 * @cssprop [--dile-data-grid-border-radius=6px] - Border radius of the table container.
 * @cssprop [--dile-data-grid-header-background-color=#f8fafc] - Background of the header row.
 * @cssprop [--dile-data-grid-header-border-bottom=2px solid #e2e8f0] - Bottom border of the header row.
 * @cssprop [--dile-data-grid-header-padding=0.75rem 1rem] - Padding of the header cells.
 * @cssprop [--dile-data-grid-header-color=#334155] - Text color of the header cells.
 * @cssprop [--dile-data-grid-header-font-weight=600] - Font weight of the header cells.
 * @cssprop [--dile-data-grid-header-font-size=0.875rem] - Font size of the header cells.
 * @cssprop [--dile-data-grid-header-hover-background-color=#f1f5f9] - Background of a sortable header on hover.
 * @cssprop [--dile-data-grid-header-focus-outline-color=currentColor] - Outline color of a sortable header with the keyboard focus.
 * @cssprop [--dile-data-grid-sort-icon-color=#94a3b8] - Color of the inactive sort icon.
 * @cssprop [--dile-data-grid-sort-icon-active-color=#2563eb] - Color of the active sort icon.
 * @cssprop [--dile-data-grid-selection-width=44px] - Width of the selection checkbox column.
 * @cssprop [--dile-data-grid-checkbox-unchecked-color=#888] - Unchecked color of the row selection checkboxes.
 * @cssprop [--dile-data-grid-row-border-bottom=1px solid #f1f5f9] - Bottom border of body rows.
 * @cssprop [--dile-data-grid-row-padding=0.75rem 1rem] - Padding of body cells.
 * @cssprop [--dile-data-grid-row-color=#1e293b] - Text color of body cells.
 * @cssprop [--dile-data-grid-row-font-size=0.875rem] - Font size of body cells.
 * @cssprop [--dile-data-grid-row-hover-background-color=#f8fafc] - Background of a row on hover.
 * @cssprop [--dile-data-grid-row-striped-background-color=#fcfdfe] - Background of even rows when `striped`.
 * @cssprop [--dile-data-grid-deleted-opacity=0.6] - Opacity of rows with the `deleted` or `is-deleted` class (see `rowClass`).
 * @cssprop [--dile-data-grid-deleted-background-color=rgba(239, 68, 68, 0.04)] - Background of rows with the `deleted` or `is-deleted` class.
 * @cssprop --dile-data-grid-sticky-background-color - Background of sticky body cells. Defaults to `--dile-data-grid-background-color`, then `#ffffff`.
 * @cssprop --dile-data-grid-sticky-header-background-color - Background of sticky header cells. Defaults to `--dile-data-grid-header-background-color`, then `#f8fafc`.
 * @cssprop --dile-data-grid-sticky-striped-background-color - Background of sticky cells in even rows when `striped`. Defaults to `--dile-data-grid-row-striped-background-color`, then `#fcfdfe`.
 * @cssprop [--dile-data-grid-sticky-shadow=2px 0 5px -2px rgba(0, 0, 0, 0.12)] - Shadow of left sticky cells.
 * @cssprop [--dile-data-grid-sticky-right-shadow=-2px 0 5px -2px rgba(0, 0, 0, 0.12)] - Shadow of right sticky cells.
 * @cssprop [--dile-data-grid-empty-padding=2.5rem 1rem] - Padding of the empty state cell.
 * @cssprop [--dile-data-grid-empty-color=#64748b] - Text color of the empty state.
 * @cssprop [--dile-data-grid-empty-font-size=0.875rem] - Font size of the empty state.
 * @cssprop [--dile-data-grid-card-background-color=#ffffff] - Background of each card in the card layout.
 * @cssprop [--dile-data-grid-card-border=1px solid #e2e8f0] - Border of each card.
 * @cssprop [--dile-data-grid-card-border-radius=8px] - Border radius of each card.
 * @cssprop [--dile-data-grid-card-columns=minmax(0, 1fr)] - Columns of the card layout, as a `grid-template-columns` value. One card per row by default. With `repeat(auto-fill, minmax(280px, 1fr))` there are as many as fit.
 * @cssprop [--dile-data-grid-card-gap=0.75rem] - Space between cards, also between their columns.
 * @cssprop [--dile-data-grid-card-padding=0.5rem 0] - Padding inside each card.
 * @cssprop [--dile-data-grid-card-box-shadow=0 1px 3px rgba(0, 0, 0, 0.05)] - Shadow of each card.
 * @cssprop [--dile-data-grid-card-cell-padding=0.5rem 1rem] - Padding of each field row inside a card.
 * @cssprop [--dile-data-grid-card-cell-border-bottom=1px solid #f1f5f9] - Border between the fields of a card.
 * @cssprop [--dile-data-grid-card-title-font-size=1rem] - Font size of the header of a card (the column with `cardTitle`).
 * @cssprop [--dile-data-grid-card-title-font-weight=bold] - Font weight of the header of a card (the column with `cardTitle`).
 * @cssprop [--dile-data-grid-card-label-color=#64748b] - Color of the field labels in the card layout.
 * @cssprop [--dile-data-grid-card-label-font-size=0.8rem] - Font size of the field labels in the card layout.
 * @cssprop [--dile-data-grid-card-label-font-weight=600] - Font weight of the field labels in the card layout.
 */
export class DileDataGrid extends LitElement {
  static get properties() {
    return {
      /** Array of row objects to display in the grid */
      items: { type: Array },

      /** Column configurations: { field, header, sortable, width, align, render, comparator, hideOnCard, hideCardLabel, cardTitle, sticky }. In the card layout, `hideOnCard` (boolean, or a function `(row, index) => boolean`) hides the field and `cardTitle` makes it the header of the card, next to the checkbox. */
      columns: { type: Array },

      /** Currently sorted column field */
      sortField: { type: String },

      /** Sort direction: 'asc', 'desc', or '' */
      sortDirection: { type: String },

      /** Mode of sorting: 'client' (sorts data internally) or 'external' (only emits event) */
      sortMode: { type: String, attribute: 'sort-mode' },

      /** Responsive mode: 'auto' (container query card switch), 'cards' (always card), or 'scroll' (table scroll) */
      responsiveMode: { type: String, attribute: 'responsive-mode', reflect: true },

      /** Makes the first column sticky to the left */
      stickyFirstColumn: { type: Boolean, attribute: 'sticky-first-column' },

      /** Message to display when there are no items Default: "No data available", translated to the language of the element (see `DILE_TEXTS`). */
      emptyMessage: { type: String, attribute: 'empty-message' },

      /** Unique property name for identifying rows */
      rowIdField: { type: String },

      /** Enables striped rows styling */
      striped: { type: Boolean },

      /** Enables selection checkboxes column for batch operations */
      selectable: { type: Boolean },

      /** Array of selected row IDs */
      selectedIds: { type: Array },

      /** Optional function to compute row ID from a row object: (row) => string|number */
      computeRowId: { type: Function },

      /** Optional function to compute custom CSS class for a row: (row, index) => string */
      rowClass: { type: Function },
    };
  }

  constructor() {
    super();
    this.items = [];
    this.columns = [];
    this.sortField = '';
    this.sortDirection = '';
    this.sortMode = 'client';
    this.responsiveMode = 'auto';
    this.stickyFirstColumn = false;
    this.rowIdField = 'id';
    this.striped = false;
    this.selectable = false;
    this.selectedIds = [];
    this.computeRowId = null;
    this.rowClass = null;
  }

  static get styles() {
    return css`
      :host {
        display: block;
        width: 100%;
        box-sizing: border-box;
        container-type: inline-size;
        font-family: var(--dile-data-grid-font-family, inherit);
      }

      *, *::before, *::after {
        box-sizing: border-box;
      }

      .table-container {
        width: 100%;
        overflow-x: auto;
        background-color: var(--dile-data-grid-background-color, #ffffff);
        border: var(--dile-data-grid-border, 1px solid #e2e8f0);
        border-radius: var(--dile-data-grid-border-radius, 6px);
      }

      table {
        width: 100%;
        border-collapse: collapse;
        text-align: left;
      }

      thead {
        background-color: var(--dile-data-grid-header-background-color, #f8fafc);
        border-bottom: var(--dile-data-grid-header-border-bottom, 2px solid #e2e8f0);
      }

      th {
        padding: var(--dile-data-grid-header-padding, 0.75rem 1rem);
        color: var(--dile-data-grid-header-color, #334155);
        font-weight: var(--dile-data-grid-header-font-weight, 600);
        font-size: var(--dile-data-grid-header-font-size, 0.875rem);
        user-select: none;
        white-space: nowrap;
      }

      th.sortable {
        cursor: pointer;
        transition: background-color 0.15s ease-in-out;
      }

      th.sortable:hover {
        background-color: var(--dile-data-grid-header-hover-background-color, #f1f5f9);
      }

      .sort-button {
        all: unset;
      }

      .header-content {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
      }

      .sort-button:focus-visible {
        outline: 2px solid var(--dile-data-grid-header-focus-outline-color, currentColor);
        outline-offset: 2px;
        border-radius: 2px;
      }

      .sort-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.1rem;
        height: 1.1rem;
        color: var(--dile-data-grid-sort-icon-color, #94a3b8);
      }

      .sort-icon.active {
        color: var(--dile-data-grid-sort-icon-active-color, #2563eb);
      }

      .sort-icon dile-iconlib {
        display: block;
        --dile-icon-size: 1.1rem;
        --dile-icon-color: currentColor;
      }

      tbody tr {
        border-bottom: var(--dile-data-grid-row-border-bottom, 1px solid #f1f5f9);
        transition: background-color 0.15s ease-in-out;
      }

      tbody tr:last-child {
        border-bottom: none;
      }

      tbody tr:hover {
        background-color: var(--dile-data-grid-row-hover-background-color, #f8fafc);
      }

      :host([striped]) tbody tr:nth-child(even),
      .striped tbody tr:nth-child(even) {
        background-color: var(--dile-data-grid-row-striped-background-color, #fcfdfe);
      }

      :host([striped]) tbody tr:nth-child(even):hover,
      .striped tbody tr:nth-child(even):hover {
        background-color: var(--dile-data-grid-row-hover-background-color, #f8fafc);
      }

      tbody tr.is-deleted,
      tbody tr.deleted {
        opacity: var(--dile-data-grid-deleted-opacity, 0.6);
        background-color: var(--dile-data-grid-deleted-background-color, rgba(239, 68, 68, 0.04));
      }

      td {
        padding: var(--dile-data-grid-row-padding, 0.75rem 1rem);
        color: var(--dile-data-grid-row-color, #1e293b);
        font-size: var(--dile-data-grid-row-font-size, 0.875rem);
        vertical-align: middle;
      }

      .align-left {
        text-align: left;
      }

      .align-center {
        text-align: center;
      }

      .align-right {
        text-align: right;
      }

      .empty-cell {
        text-align: center;
        padding: var(--dile-data-grid-empty-padding, 2.5rem 1rem);
        color: var(--dile-data-grid-empty-color, #64748b);
        font-size: var(--dile-data-grid-empty-font-size, 0.875rem);
      }

      /* Selection Checkbox Cell */
      th.selection-cell,
      td.selection-cell {
        width: var(--dile-data-grid-selection-width, 44px);
        min-width: var(--dile-data-grid-selection-width, 44px);
        max-width: var(--dile-data-grid-selection-width, 44px);
        text-align: center;
        padding-left: 0.5rem;
        padding-right: 0.5rem;
      }

      td.selection-cell dile-checkbox {
        display: inline-flex;
        vertical-align: middle;
        --dile-checkbox-unchecked-color: var(--dile-data-grid-checkbox-unchecked-color, #888);
      }

      /* Sticky Columns */
      th.selection-cell.sticky-left,
      td.selection-cell.sticky-left {
        position: sticky;
        left: 0;
        z-index: 2;
        background-color: var(--dile-data-grid-sticky-background-color, var(--dile-data-grid-background-color, #ffffff));
      }

      th.selection-cell.sticky-left {
        z-index: 3;
        background-color: var(--dile-data-grid-sticky-header-background-color, var(--dile-data-grid-header-background-color, #f8fafc));
      }

      th.selection-cell.sticky-left.has-shadow,
      td.selection-cell.sticky-left.has-shadow {
        box-shadow: var(--dile-data-grid-sticky-shadow, 2px 0 5px -2px rgba(0, 0, 0, 0.12));
      }

      th.sticky-left,
      td.sticky-left {
        position: sticky;
        left: 0;
        z-index: 2;
        background-color: var(--dile-data-grid-sticky-background-color, var(--dile-data-grid-background-color, #ffffff));
        box-shadow: var(--dile-data-grid-sticky-shadow, 2px 0 5px -2px rgba(0, 0, 0, 0.12));
      }

      th.sticky-left {
        z-index: 3;
        background-color: var(--dile-data-grid-sticky-header-background-color, var(--dile-data-grid-header-background-color, #f8fafc));
      }

      th.sticky-left-after-selection,
      td.sticky-left-after-selection {
        position: sticky;
        left: var(--dile-data-grid-selection-width, 44px);
        z-index: 2;
        background-color: var(--dile-data-grid-sticky-background-color, var(--dile-data-grid-background-color, #ffffff));
        box-shadow: var(--dile-data-grid-sticky-shadow, 2px 0 5px -2px rgba(0, 0, 0, 0.12));
      }

      th.sticky-left-after-selection {
        z-index: 3;
        background-color: var(--dile-data-grid-sticky-header-background-color, var(--dile-data-grid-header-background-color, #f8fafc));
      }

      th.sticky-right,
      td.sticky-right {
        position: sticky;
        right: 0;
        z-index: 2;
        background-color: var(--dile-data-grid-sticky-background-color, var(--dile-data-grid-background-color, #ffffff));
        box-shadow: var(--dile-data-grid-sticky-right-shadow, -2px 0 5px -2px rgba(0, 0, 0, 0.12));
      }

      th.sticky-right {
        z-index: 3;
        background-color: var(--dile-data-grid-sticky-header-background-color, var(--dile-data-grid-header-background-color, #f8fafc));
      }

      :host([striped]) tbody tr:nth-child(even) td.sticky-left,
      .striped tbody tr:nth-child(even) td.sticky-left,
      :host([striped]) tbody tr:nth-child(even) td.sticky-left-after-selection,
      .striped tbody tr:nth-child(even) td.sticky-left-after-selection,
      :host([striped]) tbody tr:nth-child(even) td.selection-cell.sticky-left,
      .striped tbody tr:nth-child(even) td.selection-cell.sticky-left,
      :host([striped]) tbody tr:nth-child(even) td.sticky-right,
      .striped tbody tr:nth-child(even) td.sticky-right {
        background-color: var(--dile-data-grid-sticky-striped-background-color, var(--dile-data-grid-row-striped-background-color, #fcfdfe));
      }

      tbody tr:hover td.sticky-left,
      tbody tr:hover td.sticky-left-after-selection,
      tbody tr:hover td.selection-cell.sticky-left,
      tbody tr:hover td.sticky-right {
        background-color: var(--dile-data-grid-row-hover-background-color, #f8fafc);
      }

      /* Explicit Cards layout (responsive-mode="cards") */
      :host([responsive-mode="cards"]) .table-container {
        background-color: transparent;
        border: none;
      }

      :host([responsive-mode="cards"]) thead {
        display: none;
      }

      :host([responsive-mode="cards"]) table,
      :host([responsive-mode="cards"]) tbody {
        display: block;
        width: 100%;
      }

      :host([responsive-mode="cards"]) tbody {
        display: grid;
        grid-template-columns: var(--dile-data-grid-card-columns, minmax(0, 1fr));
        gap: var(--dile-data-grid-card-gap, 0.75rem);
      }

      :host([responsive-mode="cards"]) tbody tr {
        display: block;
        min-width: 0;
        background-color: var(--dile-data-grid-card-background-color, #ffffff);
        border: var(--dile-data-grid-card-border, 1px solid #e2e8f0);
        border-radius: var(--dile-data-grid-card-border-radius, 8px);
        padding: var(--dile-data-grid-card-padding, 0.5rem 0);
        box-shadow: var(--dile-data-grid-card-box-shadow, 0 1px 3px rgba(0, 0, 0, 0.05));
      }

      :host([responsive-mode="cards"]) .empty-row {
        grid-column: 1 / -1;
      }

      :host([responsive-mode="cards"]) td {
        display: flex;
        justify-content: space-between;
        align-items: center;
        overflow-wrap: anywhere;
        padding: var(--dile-data-grid-card-cell-padding, 0.5rem 1rem);
        border-bottom: var(--dile-data-grid-card-cell-border-bottom, 1px solid #f1f5f9);
        text-align: right;
        position: static;
        box-shadow: none;
      }

      /* Rendered elements, like a badge, keep their words whole when they share the cell with a long text */
      :host([responsive-mode="cards"]) td > * {
        overflow-wrap: break-word;
      }

      :host([responsive-mode="cards"]) td.selection-cell {
        justify-content: flex-start;
        padding-top: 0.35rem;
        padding-bottom: 0.35rem;
        width: 100%;
        max-width: 100%;
      }

      :host([responsive-mode="cards"]) td.selection-cell::before {
        display: none !important;
      }

      :host([responsive-mode="cards"]) td:last-child {
        border-bottom: none;
      }

      :host([responsive-mode="cards"]) td.hide-on-card {
        display: none !important;
      }

      :host([responsive-mode="cards"]) td::before {
        content: attr(data-label);
        font-weight: var(--dile-data-grid-card-label-font-weight, 600);
        color: var(--dile-data-grid-card-label-color, #64748b);
        font-size: var(--dile-data-grid-card-label-font-size, 0.8rem);
        text-align: left;
        margin-right: 1rem;
        flex-shrink: 0;
      }

      :host([responsive-mode="cards"]) td[data-label=""]::before,
      :host([responsive-mode="cards"]) td.no-card-label::before {
        display: none;
      }

      :host([responsive-mode="cards"]) td[data-label=""]:not(.selection-cell),
      :host([responsive-mode="cards"]) td.no-card-label {
        justify-content: flex-end;
      }

      :host([responsive-mode="cards"]) .empty-cell {
        display: block;
        text-align: center;
      }

      :host([responsive-mode="cards"]) .empty-cell::before {
        display: none;
      }

      :host([responsive-mode="cards"]) td {
        /* Sticky cells have their own background, also striped and on hover, for the table */
        background-color: transparent !important;
      }

      /* A column with cardTitle is the header of the card, in the same line as the checkbox */
      :host([responsive-mode="cards"]) tbody tr.has-card-title {
        display: flex;
        flex-flow: row wrap;
        align-content: flex-start;
      }

      :host([responsive-mode="cards"]) tr.has-card-title td {
        box-sizing: border-box;
        flex: 0 0 100%;
      }

      :host([responsive-mode="cards"]) tr.has-card-title td.selection-cell {
        order: -2;
        flex: 0 0 auto;
        width: auto;
        min-width: 0;
        padding-right: 0;
      }

      :host([responsive-mode="cards"]) tr.has-card-title td.card-title {
        order: -1;
        flex: 1 1 0;
        width: auto;
        min-width: 0;
        justify-content: flex-start;
        text-align: left;
        font-size: var(--dile-data-grid-card-title-font-size, 1rem);
        font-weight: var(--dile-data-grid-card-title-font-weight, bold);
      }

      :host([responsive-mode="cards"]) tr.has-card-title td.card-title::before {
        display: none;
      }

      /* Container Query: responsive card transformation when container width <= 600px */
      @container (max-width: 600px) {
        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) .table-container {
          background-color: transparent;
          border: none;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) thead {
          display: none;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) table,
        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) tbody {
          display: block;
          width: 100%;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) tbody {
          display: grid;
          grid-template-columns: var(--dile-data-grid-card-columns, minmax(0, 1fr));
          gap: var(--dile-data-grid-card-gap, 0.75rem);
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) tbody tr {
          display: block;
          min-width: 0;
          background-color: var(--dile-data-grid-card-background-color, #ffffff);
          border: var(--dile-data-grid-card-border, 1px solid #e2e8f0);
          border-radius: var(--dile-data-grid-card-border-radius, 8px);
          padding: var(--dile-data-grid-card-padding, 0.5rem 0);
          box-shadow: var(--dile-data-grid-card-box-shadow, 0 1px 3px rgba(0, 0, 0, 0.05));
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) .empty-row {
          grid-column: 1 / -1;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) td {
          display: flex;
          justify-content: space-between;
          align-items: center;
          overflow-wrap: anywhere;
          padding: var(--dile-data-grid-card-cell-padding, 0.5rem 1rem);
          border-bottom: var(--dile-data-grid-card-cell-border-bottom, 1px solid #f1f5f9);
          text-align: right;
          position: static;
          box-shadow: none;
        }

        /* Rendered elements, like a badge, keep their words whole when they share the cell with a long text */
        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) td > * {
          overflow-wrap: break-word;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) td.selection-cell {
          justify-content: flex-start;
          padding-top: 0.35rem;
          padding-bottom: 0.35rem;
          width: 100%;
          max-width: 100%;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) td.selection-cell::before {
          display: none !important;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) td:last-child {
          border-bottom: none;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) td.hide-on-card {
          display: none !important;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) td::before {
          content: attr(data-label);
          font-weight: var(--dile-data-grid-card-label-font-weight, 600);
          color: var(--dile-data-grid-card-label-color, #64748b);
          font-size: var(--dile-data-grid-card-label-font-size, 0.8rem);
          text-align: left;
          margin-right: 1rem;
          flex-shrink: 0;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) td[data-label=""]::before,
        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) td.no-card-label::before {
          display: none;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) td[data-label=""]:not(.selection-cell),
        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) td.no-card-label {
          justify-content: flex-end;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) .empty-cell {
          display: block;
          text-align: center;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) .empty-cell::before {
          display: none;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) td {
          /* Sticky cells have their own background, also striped and on hover, for the table */
          background-color: transparent !important;
        }

        /* A column with cardTitle is the header of the card, in the same line as the checkbox */
        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) tbody tr.has-card-title {
          display: flex;
          flex-flow: row wrap;
          align-content: flex-start;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) tr.has-card-title td {
          box-sizing: border-box;
          flex: 0 0 100%;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) tr.has-card-title td.selection-cell {
          order: -2;
          flex: 0 0 auto;
          width: auto;
          min-width: 0;
          padding-right: 0;
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) tr.has-card-title td.card-title {
          order: -1;
          flex: 1 1 0;
          width: auto;
          min-width: 0;
          justify-content: flex-start;
          text-align: left;
          font-size: var(--dile-data-grid-card-title-font-size, 1rem);
          font-weight: var(--dile-data-grid-card-title-font-weight, bold);
        }

        :host(:not([responsive-mode="scroll"]):not([responsive-mode="cards"])) tr.has-card-title td.card-title::before {
          display: none;
        }
      }
    `;
  }

  /**
   * Items in the order they are rendered: a sorted copy of `items` when `sortMode` is
   * `'client'` and a sort is active, otherwise `items` as is. Read only.
   * @returns {Array}
   */
  get displayedItems() {
    if (!this.items || !Array.isArray(this.items)) {
      return [];
    }

    if (this.sortMode !== 'client' || !this.sortField || !this.sortDirection) {
      return this.items;
    }

    const column = (this.columns || []).find((col) => col.field === this.sortField);
    const directionFactor = this.sortDirection === 'desc' ? -1 : 1;

    return [...this.items].sort((a, b) => {
      const valA = a ? a[this.sortField] : undefined;
      const valB = b ? b[this.sortField] : undefined;

      if (column && typeof column.comparator === 'function') {
        return directionFactor * column.comparator(valA, valB, a, b);
      }

      // Safe fallback comparisons
      if (valA === undefined || valA === null) {
        return valB === undefined || valB === null ? 0 : 1;
      }
      if (valB === undefined || valB === null) {
        return -1;
      }

      if (typeof valA === 'string' && typeof valB === 'string') {
        return directionFactor * valA.localeCompare(valB, undefined, { numeric: true, sensitivity: 'base' });
      }

      if (valA < valB) return -1 * directionFactor;
      if (valA > valB) return 1 * directionFactor;
      return 0;
    });
  }

  _getRowId(row) {
    if (!row) return undefined;
    if (typeof this.computeRowId === 'function') {
      return this.computeRowId(row);
    }
    return row[this.rowIdField];
  }

  _isRowSelected(row) {
    if (!this.selectedIds || !Array.isArray(this.selectedIds)) {
      return false;
    }
    const rowId = this._getRowId(row);
    const stringIds = this.selectedIds.map(String);
    return stringIds.includes(String(rowId));
  }

  _getStickyLeftClass(column, colIndex) {
    const isSticky = column.sticky === true || column.sticky === 'left' || (this.stickyFirstColumn && colIndex === 0);
    if (!isSticky) {
      return '';
    }
    if (this.selectable) {
      return 'sticky-left-after-selection';
    }
    return 'sticky-left';
  }

  _isStickyRight(column) {
    return column.sticky === 'right';
  }

  render() {
    const items = this.displayedItems;
    const cols = this.columns || [];
    const totalCols = (cols.length || 1) + (this.selectable ? 1 : 0);

    return html`
      <div class="table-container ${this.striped ? 'striped' : ''}">
        <table>
          <thead>
            <tr>
              ${this.selectable ? this._renderSelectionHeaderCell() : ''}
              ${cols.map((col, colIndex) => this._renderHeaderCell(col, colIndex))}
            </tr>
          </thead>
          <tbody>
            ${items.length === 0
              ? html`
                  <tr class="empty-row">
                    <td class="empty-cell" colspan="${totalCols}" data-label="">
                      ${(this.emptyMessage ?? dileText(this, 'dataGrid.empty'))}
                    </td>
                  </tr>
                `
              : items.map((row, rowIndex) => this._renderRow(row, rowIndex, cols))}
          </tbody>
        </table>
      </div>
    `;
  }

  _renderSelectionHeaderCell() {
    const isSticky = this.stickyFirstColumn;
    const hasShadow = !this.columns.some((col, idx) => (col.sticky === true || col.sticky === 'left' || (this.stickyFirstColumn && idx === 0)));
    const stickyClass = isSticky ? `sticky-left ${hasShadow ? 'has-shadow' : ''}` : '';

    return html`
      <th class="selection-cell ${stickyClass}" aria-label="Select"></th>
    `;
  }

  _renderHeaderCell(column, colIndex) {
    const isSorted = this.sortField === column.field && !!this.sortDirection;
    const alignClass = column.align ? `align-${column.align}` : 'align-left';
    const sortableClass = column.sortable ? 'sortable' : '';
    const stickyLeftClass = this._getStickyLeftClass(column, colIndex);
    const stickyRightClass = this._isStickyRight(column) ? 'sticky-right' : '';
    const stickyClass = `${stickyLeftClass} ${stickyRightClass}`.trim();
    const styleWidth = column.width ? `width: ${column.width};` : '';
    const notSorted = column.sortable && column.field ? 'none' : nothing;
    const content = html`
      <span>${column.header || column.field || ''}</span>
      ${column.sortable ? this._renderSortIcon(column) : ''}
    `;

    // The click of the button, also the one of the keyboard, bubbles to the cell, which is clickable as a whole
    return html`
      <th
        class="${alignClass} ${sortableClass} ${stickyClass}"
        style="${styleWidth}"
        @click=${() => this._handleHeaderClick(column)}
        aria-sort="${isSorted ? (this.sortDirection === 'asc' ? 'ascending' : 'descending') : notSorted}"
      >
        ${column.sortable && column.field
          ? html`<button type="button" class="sort-button header-content">${content}</button>`
          : html`<div class="header-content">${content}</div>`}
      </th>
    `;
  }

  _renderSortIcon(column) {
    const isSorted = this.sortField === column.field && !!this.sortDirection;
    if (!isSorted) {
      return html`<span class="sort-icon" aria-hidden="true"></span>`;
    }

    const icon = this.sortDirection === 'asc' ? 'material.arrow-drop-up' : 'material.arrow-drop-down';

    return html`
      <span class="sort-icon active" aria-hidden="true">
        <dile-iconlib icon="${icon}"></dile-iconlib>
      </span>
    `;
  }

  _renderRow(row, rowIndex, columns) {
    let rowClassName = '';
    if (typeof this.rowClass === 'function') {
      rowClassName = this.rowClass(row, rowIndex) || '';
    }

    // Only the first one is the header
    const titleColumn = columns.find((col) => col.cardTitle && !this._isHiddenOnCard(col, row, rowIndex));

    return html`
      <tr class="${rowClassName} ${titleColumn ? 'has-card-title' : ''}" @click=${(e) => this._handleRowClick(row, rowIndex, e)}>
        ${this.selectable ? this._renderSelectionCell(row, rowIndex) : ''}
        ${columns.map((col, colIndex) => this._renderCell(row, rowIndex, col, colIndex, col === titleColumn))}
      </tr>
    `;
  }

  _isHiddenOnCard(column, row, rowIndex) {
    return Boolean(typeof column.hideOnCard === 'function' ? column.hideOnCard(row, rowIndex) : column.hideOnCard);
  }

  _renderSelectionCell(row, rowIndex) {
    const isSticky = this.stickyFirstColumn;
    const hasShadow = !this.columns.some((col, idx) => (col.sticky === true || col.sticky === 'left' || (this.stickyFirstColumn && idx === 0)));
    const stickyClass = isSticky ? `sticky-left ${hasShadow ? 'has-shadow' : ''}` : '';
    const isSelected = this._isRowSelected(row);

    return html`
      <td
        class="selection-cell ${stickyClass}"
        data-label=""
        @click=${(e) => e.stopPropagation()}
      >
        <dile-checkbox
          ?checked=${isSelected}
          @dile-checkbox-changed=${(e) => this._handleCheckboxChange(row, rowIndex, e)}
        ></dile-checkbox>
      </td>
    `;
  }

  _handleCheckboxChange(row, rowIndex, event) {
    const itemId = this._getRowId(row);
    const checked = Boolean(event.detail.checked);

    this.dispatchEvent(
      new CustomEvent('dile-data-grid-item-selected', {
        bubbles: true,
        composed: true,
        detail: {
          checked,
          itemId,
          row,
          index: rowIndex,
        },
      })
    );
  }

  _renderCell(row, rowIndex, column, colIndex, isCardTitle) {
    const alignClass = column.align ? `align-${column.align}` : 'align-left';
    const hideOnCardClass = this._isHiddenOnCard(column, row, rowIndex) ? 'hide-on-card' : '';
    const cardTitleClass = isCardTitle ? 'card-title' : '';
    const noCardLabelClass = column.hideCardLabel ? 'no-card-label' : '';
    const stickyLeftClass = this._getStickyLeftClass(column, colIndex);
    const stickyRightClass = this._isStickyRight(column) ? 'sticky-right' : '';
    const stickyClass = `${stickyLeftClass} ${stickyRightClass}`.trim();
    const label = column.hideCardLabel ? '' : (column.header || column.field || '');

    let content;
    if (typeof column.render === 'function') {
      content = column.render(row, rowIndex, column);
    } else if (column.field && row && row[column.field] !== undefined) {
      content = row[column.field];
    } else {
      content = '';
    }

    return html`
      <td
        class="${alignClass} ${hideOnCardClass} ${noCardLabelClass} ${cardTitleClass} ${stickyClass}"
        data-label="${label}"
      >
        ${content}
      </td>
    `;
  }

  /**
   * Moves the focus to the header button of a sortable column, like after sorting it when the grid is rendered again.
   * @param {string} field - The `field` of the column.
   * @returns {boolean} Whether the column has a header button that got the focus.
   */
  focusSortHeader(field) {
    const index = (this.columns || []).findIndex((column) => column.field === field);
    const button = index < 0 ? null : this.shadowRoot?.querySelectorAll('thead th:not(.selection-cell)')[index]?.querySelector('.sort-button');
    button?.focus();
    return !!button;
  }

  _handleHeaderClick(column) {
    if (!column.sortable || !column.field) {
      return;
    }

    let nextDirection = 'asc';
    if (this.sortField === column.field) {
      if (this.sortDirection === 'asc') {
        nextDirection = 'desc';
      } else if (this.sortDirection === 'desc') {
        nextDirection = '';
      } else {
        nextDirection = 'asc';
      }
    }

    this.sortField = nextDirection ? column.field : '';
    this.sortDirection = nextDirection;

    this.dispatchEvent(
      new CustomEvent('dile-data-grid-sort', {
        bubbles: true,
        composed: true,
        detail: {
          field: this.sortField,
          direction: this.sortDirection,
          column,
        },
      })
    );
  }

  _handleRowClick(row, index, event) {
    this.dispatchEvent(
      new CustomEvent('dile-data-grid-row-click', {
        bubbles: true,
        composed: true,
        detail: {
          row,
          index,
          event,
        },
      })
    );
  }
}
