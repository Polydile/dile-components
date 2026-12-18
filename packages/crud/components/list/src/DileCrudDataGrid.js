import { LitElement, html, css } from 'lit';
import '@dile/ui/components/data-grid/data-grid.js';
import { DileCrudItemActions } from './DileCrudItemActions.js';
import '../crud-item-actions.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';

/**
 * Data grid of a `dile-crud-list` built from `config.grid`: it renders a `dile-data-grid` with the
 * configured columns plus an automatic actions column (`dile-crud-item-actions`). Sorting is always
 * external: header clicks dispatch `dile-data-grid-sort` and `dile-crud-list` asks the API.
 *
 * The events of the inner `dile-data-grid` (`dile-data-grid-sort`, `dile-data-grid-item-selected`...) and of the
 * item actions (`crud-item-edit`, `crud-item-delete`, `crud-item-restore`) reach the parent list.
 *
 * @cssprop [--dile-crud-data-grid-margin-top=0.25rem] - Top margin of the inner `dile-data-grid`.
 */
export class DileCrudDataGrid extends DileI18nMixin(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }

      dile-data-grid {
        margin-top: var(--dile-crud-data-grid-margin-top, 0.25rem);
      }
    `
  ];

  static get properties() {
    return {
      /** Records shown in the grid. */
      items: { type: Array },
      /** Ids of the selected rows. */
      selectedIds: { type: Array },
      /** Resource configuration object. Its `grid` key has the columns and the grid options. */
      config: { type: Object },
      /** Current sort `{ sortField, sortDirection }`, shown in the sortable headers. */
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

  /** @private The configured columns plus the actions column. */
  get columns() {
    const configuredCols = this.config?.grid?.columns || [];
    const cols = [...configuredCols];

    const hideActions = Boolean(this.config?.grid?.hideActionsColumn);

    if (!hideActions && DileCrudItemActions.hasActions(this.config)) {
      const customActionsHeader = this.config?.grid?.actionsColumnHeader || this.config?.labels?.actionsHeader || this.translations?.actions_label || 'Actions';
      const customActionsWidth = this.config?.grid?.actionsColumnWidth || '110px';
      const customActionsAlign = this.config?.grid?.actionsColumnAlign || 'right';
      const customActionsSticky = this.config?.grid?.actionsColumnSticky;

      cols.push({
        header: customActionsHeader,
        align: customActionsAlign,
        width: customActionsWidth,
        hideCardLabel: true,
        sticky: customActionsSticky,
        render: (item) => html`
          <dile-crud-item-actions
            .item=${item}
            .config=${this.config}
            .language=${this.language}
          ></dile-crud-item-actions>
        `,
      });
    }

    return cols;
  }

  /** @private Function that computes the id of a row with `config.computeItemId`. */
  get computeRowId() {
    const computeItemId = this.config?.computeItemId;
    if (typeof computeItemId !== 'function') {
      return null;
    }
    return (row) => computeItemId(row);
  }

  /** @private Function that returns `is-deleted` for soft-deleted rows. */
  get rowClass() {
    return (row) => (row?.deleted_at ? 'is-deleted' : '');
  }

  render() {
    const gridConfig = this.config?.grid || {};

    return html`
      <dile-data-grid
        .items=${this.items}
        .columns=${this.columns}
        .selectedIds=${this.selectedIds}
        .computeRowId=${this.computeRowId}
        .rowClass=${this.rowClass}
        .sortField=${this.sort?.sortField || ''}
        .sortDirection=${this.sort?.sortDirection || ''}
        ?selectable=${gridConfig.selectable !== undefined ? gridConfig.selectable : !this.config?.customization?.hideCheckboxSelection}
        ?sticky-first-column=${gridConfig.stickyFirstColumn !== undefined ? gridConfig.stickyFirstColumn : true}
        ?striped=${gridConfig.striped !== undefined ? gridConfig.striped : true}
        responsive-mode=${gridConfig.responsiveMode || 'auto'}
        empty-message=${gridConfig.emptyMessage || 'No data available'}
        sort-mode="external"
      ></dile-data-grid>
    `;
  }
}
