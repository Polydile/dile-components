import { LitElement, html, css } from 'lit';
import { DileLoading, loadingStyles } from '../../../lib/DileLoading.js';
import '@dile/ui/components/button/button.js';
import '../../ajax/ajax.js'
import '../../ui/crud-filters-list.js';
import '../../list/crud-list-pagination-links.js';
import '../crud-list-item.js';
import '../crud-select-all.js';
import '../crud-list-service.js';
import '../crud-data-grid.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import { hasGridView, hasItemView } from '../../../lib/listViewMode.js';

/**
 * Lists the records of a REST resource, configured with a resource `config` object. It supports
 * pagination, keyword search, filters, sorting, item selection for batch actions and two rendering
 * modes: one `config.templates.item` per record or a data grid (`config.grid.columns` or `config.templates.grid`).
 *
 * @fires crud-list-get-success - When a page of records is received. Bubbles and is composed. `detail`: `{ elements, numItems, maxIds, paginationData }`: the records, the total number of items, the maximum number of ids accepted by the server (or `null`) and the pagination data `{ nextPage, prevPage, currentPage }`.
 * @fires crud-list-data-error - When the request of the records fails. Bubbles and is composed. `detail`: the `detail` of the `ajax-error` event of `dile-ajax`: `{ message, data, errors, status }`.
 * @fires crud-list-batch-limit-changed - After each listing response. Bubbles and is composed. `detail`: `{ limit }`: the `batchLimit` (the maximum number of items a batch action accepts, or `undefined`).
 * @fires insert-requested - When the user clicks the insert button of the empty list. Bubbles and is composed. No `detail`.
 * @fires crud-list-refresh - When the list is about to reload its data (`refresh()`, or a change of `belongsTo` / `relationId`). Bubbles and is composed. No `detail`.
 * @fires crud-list-sort-changed - Each time `setSort()` is called (from a grid header, the sort form or code). Bubbles and is composed. `detail`: the sort object `{ sortField, sortDirection }`.
 * @fires crud-list-all-ids-selected - When the "select all" menu selects or clears the items of the page or all matching items. Bubbles and is composed. `detail`: `{ ids }`: the array of selected ids.
 * @fires crud-select-all-error - When "select all matching" fails: the request failed or the server returned a different number of ids than the listing. Bubbles and is composed. `detail`: `{ msg }`: the error message.
 * @fires item-checkbox-changed - From a list item, or dispatched by the list when a row of the grid is selected (`dile-data-grid-item-selected`), when the user checks or unchecks an item. Bubbles and is composed. `detail`: `{ checked, itemId }`.
 * @fires crud-item-edit - From the item actions, when the user clicks the edit button of an item. Bubbles and is composed. `detail`: `{ item, itemId }`.
 * @fires crud-item-delete - From the item actions, when the user clicks the delete button of an item. Bubbles and is composed. `detail`: `{ item, itemId }`.
 * @fires crud-item-restore - From the item actions, when the user clicks the restore button of a deleted item. Bubbles and is composed. `detail`: `{ item, itemId }`.
 * @fires crud-pagination-prev - From the pagination links, when the user clicks the previous page button. The list loads the previous page itself; listen to it to react to the navigation. Bubbles and is composed. No `detail`.
 * @fires crud-pagination-next - From the pagination links, when the user clicks the next page button. The list loads the next page itself; listen to it to react to the navigation. Bubbles and is composed. No `detail`.
 * @fires dile-chip-icon-click - From the active filter chips, when the user clicks the close icon of a chip. Bubbles and is composed. `detail`: `{ name }`: the name of the filter (`"keyword"` for the search keyword).
 * @cssprop --dile-background-color - Background color of the list. Defaults to `#ffffff`.
 * @cssprop [--dile-crud-list-padding=0 0 1rem 0] - Padding of the list.
 * @cssprop --dile-crud-list-summary-background-color - Background color of the summary bar. Defaults to `--dile-primary-light-color`, then `#999`.
 * @cssprop --dile-crud-list-summary-color - Text color of the summary bar. Defaults to `--dile-on-primary-light-color`, then `#fff`.
 * @cssprop --dile-primary-light-color - Theme color used as the background of the summary bar.
 * @cssprop --dile-on-primary-light-color - Theme color used as the text color of the summary bar.
 * @cssprop [--dile-crud-list-summary-font-size=0.8rem] - Font size of the summary bar.
 * @cssprop [--dile-crud-list-summary-border-bottom=1px solid #ccc] - Bottom border of the summary bar.
 * @cssprop [--dile-crud-list-summary-padding=0.4rem 1rem] - Padding of the summary bar.
 * @cssprop [--dile-crud-list-filters-list-margin=0] - Margin of the active filters list.
 * @cssprop [--dile-crud-filters-list-margin=0 0.5rem] - Margin of the container of the active filter chips.
 * @cssprop [--dile-crud-filters-list-gap=0.5rem] - Gap between the active filter chips.
 * @cssprop [--dile-crud-list-empty-padding=3rem 1rem] - Padding of the empty list message.
 * @cssprop [--dile-crud-list-empty-text-align=center] - Text alignment of the empty list message.
 * @cssprop [--dile-crud-list-error-padding=3rem 1rem] - Padding of the load error message.
 * @cssprop [--dile-crud-list-error-text-align=center] - Text alignment of the load error message.
 * @cssprop [--dile-crud-list-error-background-color=#fff3cd] - Background color of the load error message.
 * @cssprop [--dile-crud-list-error-border=1px solid #ffc107] - Border of the load error message.
 * @cssprop [--dile-crud-list-error-border-radius=4px] - Border radius of the load error message.
 * @cssprop [--dile-crud-list-error-color=#333] - Text color of the load error message.
 * @cssprop [--dile-crud-list-error-font-size=1rem] - Font size of the load error message.
 * @cssprop [--dile-crud-list-elements-container-template-columns=minmax(0, 1fr)] - `grid-template-columns` of the container of the items.
 * @cssprop [--dile-crud-list-elements-container-gap=0] - Gap between the items.
 * @cssprop [--dile-crud-list-grid-container-margin=0 0 1rem 0] - Margin of the data grid container.
 * @cssprop [--dile-crud-data-grid-margin-top=0.25rem] - Top margin of the data grid rendered from `config.grid`.
 * @cssprop [--dile-crud-list-page-loading-opacity=0.5] - Opacity of the items while another page is loading.
 * @cssprop [--dile-crud-list-pagination-margin-top=1rem] - Top margin of the pagination links.
 * @cssprop --dile-on-secondary-color - Icon color of the pagination buttons. Defaults to `#fff`.
 * @cssprop --dile-secondary-color - Background color of the pagination buttons. Defaults to `#2962FF`.
 * @cssprop --dile-on-secondary-dark-color - Icon color of the pagination buttons on hover. Defaults to `#1942DF`.
 * @cssprop --dile-secondary-dark-color - Background color of the pagination buttons on hover. Defaults to `#fff`.
 * @cssprop [--dile-crud-pagination-nav-button-disabled-icon-color=#f5f5f5] - Icon color of a disabled pagination button.
 * @cssprop [--dile-crud-pagination-nav-button-disabled-background-color=#ddd] - Background color of a disabled pagination button.
 * @cssprop --dile-crud-select-all-checkbox-color - Color of the checkbox icon of the "select all" button. Defaults to `--dile-button-icon-color`, then `--dile-on-primary-color`, then `#ffffff`.
 * @cssprop [--dile-crud-select-all-checkbox-size=1.5rem] - Size of the checkbox icons of the "select all" menu.
 * @cssprop [--dile-crud-select-all-overlay-checkbox-color=#303030] - Color of the checkbox icons of the "select all" menu options.
 * @cssprop [--dile-crud-select-all-overlay-checkbox-disabled-color=#c0c0c0] - Icon color of the disabled options of the "select all" menu.
 * @cssprop [--dile-crud-select-all-limit-font-size=0.8rem] - Font size of the message below an option over the batch limit.
 * @cssprop [--dile-crud-select-all-limit-color=inherit] - Color of the message below an option over the batch limit.
 * @cssprop [--dile-crud-select-all-separator-color=#ddd] - Color of the line above the "Clear selection" option.
 * @cssprop [--dile-crud-select-all-focus-outline-color=#2563eb] - Outline color of the focused option of the "select all" menu.
 * @cssprop [--dile-crud-list-options-font-size=1rem] - Font size of the "Select" button.
 * @cssprop [--dile-crud-list-options-font-weight=bold] - Font weight of the "Select" button.
 * @cssprop [--dile-crud-list-options-text-transform=none] - Text transform of the "Select" button.
 * @cssprop [--dile-crud-list-options-letter-spacing=0] - Letter spacing of the "Select" button.
 * @cssprop [--dile-crud-list-options-padding-y=0.5rem] - Vertical padding of the "Select" button.
 * @cssprop [--dile-crud-list-options-padding-x=0.8rem] - Horizontal padding of the "Select" button.
 */
export class DileCrudList extends DileI18nMixin(DileLoading(LitElement)) {
    static styles = [
        loadingStyles,
        css`
            :host {
                display: block;
                padding: var(--dile-crud-list-padding, 0 0 1rem 0);
                background-color: var(--dile-background-color, #ffffff);
            }
            
            .prev-summary {
                display: flex;
                flex-direction: column;
                background-color: var(--dile-crud-list-summary-background-color, var(--dile-primary-light-color, #999));
                color: var(--dile-crud-list-summary-color, var(--dile-on-primary-light-color, #fff));
                font-size: var(--dile-crud-list-summary-font-size, 0.8rem);
                margin-bottom: 0.5rem;
                border-bottom: var(--dile-crud-list-summary-border-bottom, 1px solid #ccc);
                padding: var(--dile-crud-list-summary-padding, 0.4rem 1rem);
                line-height: 1.2rem;
            }
            dile-crud-select-all {
                margin: 0.3rem 0.2rem 0.4rem 0;
            }
            dile-crud-filters-list {
                margin: var(--dile-crud-list-filters-list-margin, 0);
            }

            .empty {
                padding: var(--dile-crud-list-empty-padding, 3rem 1rem);
                text-align: var(--dile-crud-list-empty-text-align, center);
            }

            .error {
                padding: var(--dile-crud-list-error-padding, 3rem 1rem);
                text-align: var(--dile-crud-list-error-text-align, center);
                background-color: var(--dile-crud-list-error-background-color, #fff3cd);
                border: var(--dile-crud-list-error-border, 1px solid #ffc107);
                border-radius: var(--dile-crud-list-error-border-radius, 4px);
                color: var(--dile-crud-list-error-color, #333);
            }

            .error p {
                margin: 0 0 1rem 0;
                font-size: var(--dile-crud-list-error-font-size, 1rem);
            }
            
            @media(min-width: 500px) {
                .prev-summary {
                    flex-direction: row;
                    align-items: center;
                }
                dile-crud-select-all {
                    margin: 0.2rem 0.6rem 0.2rem 0;
                }
            }
            .elements-container {
                display: grid;
                grid-template-columns: var(--dile-crud-list-elements-container-template-columns, minmax(0, 1fr));
                gap: var(--dile-crud-list-elements-container-gap, 0);
            }
            .page-loading {
                opacity: var(--dile-crud-list-page-loading-opacity, 0.5);
                pointer-events: none;
            }
            .grid-container {
                display: block;
                width: 100%;
                margin: var(--dile-crud-list-grid-container-margin, 0 0 1rem 0);
            }
        `
    ];

    static get properties() {
      return {
        /** Resource configuration object (see the resource config docs of `@dile/crud`). */
        config: { type: Object },
        /** Records of the current page, as received from the API. */
        elements: { type: Array },
        /** Pagination data of the last response: `{ nextPage, prevPage, currentPage }`. */
        paginationData: { type: Object },
        /** Total number of items of the listing. `undefined` while loading. */
        numItems: { type: Number },
        /** Number of items per page. `config.pageSize.initial` overrides it on the first render. */
        pageSize: { type: Number },
        /** Search keyword sent to the API. */
        keyword: { type: String },
        /** Whether one of the "select all" options (page or all matching) is active. */
        isSelectAllActive: { type: Boolean },
        /** Maximum number of ids accepted by the server, from the last listing response (`responseAdapter.getMaxIds()`). */
        maxIds: { type: Number },
        /**
         * Current sort, as `{ sortField, sortDirection }`. When not set before the first render, it is
         * initialized from `config.sort.initialSortField` and `config.sort.initialSortDirection` (default `"desc"`).
         */
        sort: { type: Object },
        /** Ids of the selected items, for batch actions. */
        actionIds: { type: Array },
        /** Filters applied to the listing (the `availableFilters` objects with their `value` and `active`). */
        filters: { type: Array },
        /** Parent resource that scopes the listed records, sent with `relationId`. Changing it reloads the list from the first page. */
        belongsTo: { type: String },
        /** Id of the parent resource (`belongsTo`). Changing it reloads the list from the first page. */
        relationId: { type: String },
        /** Prevents the first load of data on startup, so the loading is managed manually with `refresh()`. */
        disableLoadOnStart: { type: Boolean },
        /** Error `detail` of the last failed load. While set, an error message with a retry button is shown. */
        listError: { type: Object },
        /**
         * `"item"` or `"grid"`. Decides what renders only when both a grid (`config.grid.columns` or
         * `config.templates.grid`) and `config.templates.item` are configured.
         */
        viewMode: { type: String },
        // Another page is being requested: the current items stay visible until it arrives.
        _loadingPage: { type: Boolean, state: true },
      };
    }

    constructor() {
        super();
        this.paginationData = {};
        this.elements = [];
        this.pageSize = 10;
        this.keyword = '';
        this.actionIds = [];
        this.filters = [];
        /** @private */
        this.delayTime = 200;
        /** @private */
        this.delayTimer = null;
        this.isSelectAllActive = false;
        this.maxIds = null;
        this.loading = true;
        this.disableLoadOnStart = false;
        this.listError = null;
        this.viewMode = 'item';
        this._loadingPage = false;
    }

    firstUpdated() {
        this.pageSize = this.config.pageSize?.initial ?? this.pageSize;
        this.elservice = this.shadowRoot.getElementById('elservice');
        this.ajaxgetallids = this.shadowRoot.getElementById('ajaxgetallids');

        const activeFilters = (this.config?.availableFilters || []).filter(filter => filter.active);
        if (activeFilters.length > 0) {
            this.filters = activeFilters;
        }

        this.applyInitialSort();

        if(!this.disableLoadOnStart) {
            this.updateComplete.then( () => this.refresh()); 
        }
    }

    // Takes the initial sort from config.sort.initialSortField / initialSortDirection so the
    // first request is already sorted. It must not depend on <dile-crud-sort-form> echoing
    // its initial value (that echo is intentionally ignored since 2.10.8). The 'desc'
    // default matches the one DileCrud uses when rendering the sort-form. A sort set from
    // outside before firstUpdated wins. No request or crud-list-sort-changed is dispatched.
    /** @private Sets the initial sort from `config.sort`. */
    applyInitialSort() {
        const initialSortField = this.config?.sort?.initialSortField;
        if (this.sort || !initialSortField) {
            return;
        }
        this.sort = {
            sortField: initialSortField,
            sortDirection: this.config.sort.initialSortDirection || 'desc',
        };
        // Also set it on the service right away (not only via the template binding), so a
        // manual refresh() issued before the next render already includes it.
        this.elservice.sort = this.sort;
    }

    willUpdate(changedProperties) {
        if (this.hasUpdated && (changedProperties.has('belongsTo') || changedProperties.has('relationId'))) {
            this.refresh({ resetPage: true });
        }
    }

    render() {
        return html`
            ${this.ajaxTemplate}

            ${this.countSummaryTemplate}

            ${this.filterListTemplate}

            ${this.listError
                ? this.errorTemplate
                : this.loading 
                    ? this.loadingTemplate 
                    : this.elements.length == 0
                        ? this.emptyTemplate
                        : html`
                            <div class="${this._loadingPage ? 'page-loading' : ''}" aria-busy="${this._loadingPage}">
                                ${this.elementsTemplate}
                            </div>
                            ${this.config.customization?.hidePageReport ? '' : this.paginationTemplate}
                        `
            }
        `;
    }

    /** @private Template of the active filters list. */
    get filterListTemplate() {
        return html`
            <dile-crud-filters-list
                keyword="${this.keyword}"
                .filters="${this.filters}"
            ></dile-crud-filters-list>
        `
    }

    /** @private Template of the summary bar. */
    get countSummaryTemplate() {
        return this.config.customization?.hideCountSummary ? '' : html`
            <div class="prev-summary">
                ${this.config.customization.hideCheckboxSelection
                  ? ''
                  : html`
                    <dile-crud-select-all 
                        @crud-select-all=${this.crudSelectAll}
                        pageSize=${this.pageSize}
                        numItems=${this.numItems}
                        ?disablePagination=${this.config.customization?.disablePagination}
                        language="${this.language}"
                        .maxBatchActionItems=${this.batchLimit}
                        .selectedCount=${this.actionIds.length}
                    ></dile-crud-select-all>
                  `
                }
                <span>
                    ${this.numItems != undefined 
                        ? html`
                            ${this.numItems} ${this.translations.items_total}. ${this.config.customization?.disablePagination ? '' : this.translations.showing_page_size(this.pageSize) }
                          `
                        : this.translations.loading 
                    }
                </span>
            </div>
        `
    }

    /** @private Template of the data service and the ajax element of the ids request. */
    get ajaxTemplate() {
        return html`
            <dile-crud-list-service
                id="elservice"
                .config=${this.config}
                .filters=${this.filters}
                pageSize=${this.pageSize}
                .keyword=${this.keyword}
                .sort=${this.sort}
                belongsTo=${this.belongsTo}
                relationId=${this.relationId}
                @crud-list-get-success=${this.getSuccess}
                @crud-list-data-error=${this.onListError}
                language="${this.language}"
            ></dile-crud-list-service>
            <dile-ajax
                id="ajaxgetallids"
                method="get"
                url="${this.allIdsUrl}"
                @ajax-success="${this.doSuccessGetIds}"
                @ajax-error="${this.doErrorGetIds}"
                language="${this.language}"
            ></dile-ajax>
        `;
    }

    /** @private Template of the empty list message. */
    get emptyTemplate() {
        return html`
            <div class="empty">
                <p>${this.translations.empty_list}</p>
                ${this.config.customization.disableInsert || this.config.customization?.hideEmptyInsertButton
                    ? ''
                    : html`
                        <p>
                            <dile-button @click=${this.dispatchInsertRequest}>
                                ${this.insertLabelComputed(this.config.labels.insertAction, this.translations)}
                            </dile-button>
                        </p>
                      `
                }
            </div>
        `;
    }

    /** @private Template of the load error message. */
    get errorTemplate() {
        return html`
            <div class="error">
                <p>${this.translations.list_load_error}</p>
                <p>
                    <dile-button @click=${this.retryLoadList}>
                        ${this.translations.retry_label}
                    </dile-button>
                </p>
            </div>
        `;
    }

    /** @private Returns the label of the insert button. */
    insertLabelComputed(label, translations) {
        return label ? label : translations?.insert_label ? translations.insert_label : 'Insert';
    }

    /** @private Template of the items or the grid. */
    get elementsTemplate() {
        // When both a grid and an item view are configured, the item template is
        // shown by default and the grid is only rendered once the user switches
        // view via dile-crud's navActionsTemplate (see listViewMode.js).
        const showGrid = hasGridView(this.config) && (!hasItemView(this.config) || this.viewMode === 'grid');

        if (showGrid && this.config?.templates?.grid && typeof this.config.templates.grid === 'function') {
            return html`
                <div
                    class="grid-container"
                    @item-checkbox-changed=${this.onItemsCheckboxChanged}
                    @dile-data-grid-item-selected=${this.onGridItemSelected}
                    @dile-data-grid-sort=${this.onGridSort}
                >
                    ${this.config.templates.grid(this.elements, this.actionIds, this.config, this.sort)}
                </div>
            `;
        }
        if (showGrid && this.config?.grid?.columns && Array.isArray(this.config.grid.columns)) {
            return html`
                <div
                    class="grid-container"
                    @item-checkbox-changed=${this.onItemsCheckboxChanged}
                    @dile-data-grid-item-selected=${this.onGridItemSelected}
                    @dile-data-grid-sort=${this.onGridSort}
                >
                    <dile-crud-data-grid
                        .items=${this.elements}
                        .selectedIds=${this.actionIds}
                        .config=${this.config}
                        .sort=${this.sort}
                    ></dile-crud-data-grid>
                </div>
            `;
        }
        return html`
            <div class="elements-container">
                ${this.elements.map(element => html`
                    <dile-crud-list-item 
                        .item=${element}
                        itemId="${this.computeItemId(element)}"
                        .actionIds="${this.actionIds}"
                        ?disableEdit=${!this.isItemEditable(element)}
                        ?disableDelete=${!this.isItemDeletable(element)}
                        ?disableRestore=${this.config?.customization?.disableRestore || this.config?.customization?.disableListActions}
                        ?hideCheckboxSelection="${this.config?.customization?.hideCheckboxSelection}"
                        @item-checkbox-changed=${this.onItemsCheckboxChanged}
                        ?isDeleted=${element.deleted_at}
                    >
                        ${this.config.templates.item(element)}
                    </dile-crud-list-item>
                `)}
            </div>
        `;
    }

    /** @private Stores the received records. */
    getSuccess(e) {
        this.loading = false;
        this._loadingPage = false;
        this.elements = e.detail.elements;
        this.numItems = e.detail.numItems;
        this.paginationData = e.detail.paginationData;
        this.maxIds = e.detail.maxIds ?? null;
        this.dispatchEvent(new CustomEvent('crud-list-batch-limit-changed', {
            bubbles: true,
            composed: true,
            detail: { limit: this.batchLimit }
        }));
    }

    /**
     * Maximum number of items a batch action can receive: the lower of
     * config.maxBatchActionItems and the maxIds sent by the server with the listing.
     */
    get batchLimit() {
        const limits = [this.config?.maxBatchActionItems, this.maxIds]
            .filter(limit => Number.isFinite(limit));
        return limits.length ? Math.min(...limits) : undefined;
    }

    /**
     * Returns the id of a record, with `config.computeItemId`.
     * @param {object} element - The record.
     * @returns {string|number}
     */
    computeItemId(element) {
        return this.config.computeItemId(element);
    }

    /**
     * Whether a record can be edited, from `config.customization` and `config.isItemEditable`.
     * @param {object} element - The record.
     * @returns {boolean}
     */
    isItemEditable(element) {
        const isGloballyDisabled = this.config?.customization?.disableListActions || this.config?.customization?.disableEdit;
        const isItemEditable = this.config?.isItemEditable(element) ?? true;
        return !isGloballyDisabled && isItemEditable;
    }

    /**
     * Whether a record can be deleted, from `config.customization` and `config.isItemDeletable`.
     * @param {object} element - The record.
     * @returns {boolean}
     */
    isItemDeletable(element) {
        const isGloballyDisabled = this.config?.customization?.disableListActions || this.config?.customization?.disableDelete;
        const isItemDeletable = this.config?.isItemDeletable(element) ?? true;
        return !isGloballyDisabled && isItemDeletable;
    }

    /** @private URL of the request of all the ids. */
    get allIdsUrl() {
        return `${this.config.endpoint}/allids`;
    }

    /** @private Template of the pagination links. */
    get paginationTemplate() {
        if(! this.config.customization?.disablePagination) {
          return html`
            <dile-crud-list-pagination-links
                  .paginationData=${this.paginationData}
                  numItems="${this.numItems}"
                  pageSize="${this.pageSize}"
                  ?loading=${this._loadingPage}
                  @crud-pagination-prev=${this.goPrev}
                  @crud-pagination-next=${this.goNext}
                  language="${this.language}"
            ></dile-crud-list-pagination-links>
          `
        }
    } 

    /** @private Dispatches `insert-requested`. */
    dispatchInsertRequest() {
        this.dispatchEvent(new CustomEvent('insert-requested', {
            bubbles: true,
            composed: true,
        }));
    }

    /** Loads the next page. The current items stay visible, dimmed, until it arrives. Does nothing while another page is loading. */
    goNext() {
        if (this._loadingPage) {
            return;
        }
        this._loadingPage = Boolean(this.elservice.goNext());
    }

    /** Loads the previous page. The current items stay visible, dimmed, until it arrives. Does nothing while another page is loading. */
    goPrev() {
        if (this._loadingPage) {
            return;
        }
        this._loadingPage = Boolean(this.elservice.goPrev());
    }

    /**
     * Reloads the list from the API. Keeps the current page unless `resetPage` is `true`.
     * @param {object} [options]
     * @param {boolean} [options.resetPage=false] - Reload from the first page.
     */
    refresh({ resetPage = false } = {}) {
        this.dispatchEvent(new CustomEvent('crud-list-refresh', {
            bubbles: true,
            composed: true,
        }));
        this.loading = true;
        this.numItems = undefined;
        if (this.isSelectAllActive) {
            this.shadowRoot.querySelector('dile-crud-select-all').reset();
        }
        resetPage ? this.elservice.cleanAndRefresh() : this.elservice.refresh();
    }    

    /**
     * Sets the search keyword and reloads the list from the first page.
     * @param {string} keyword
     */
    setKeyword(keyword) {
        this.loading = true;
        this.keyword = keyword;
        this.elservice.setKeyword(keyword);
    }

    /**
     * Sets the sort, reloads the list from the first page and dispatches `crud-list-sort-changed`.
     * @param {{sortField: string, sortDirection: string}} sortObject
     */
    setSort(sortObject) {
        this.loading = true;
        this.sort = sortObject;
        this.elservice.setSort(sortObject);
        this.dispatchEvent(new CustomEvent('crud-list-sort-changed', {
            bubbles: true,
            composed: true,
            detail: sortObject,
        }));
    }

    /** @private Sorts the list from a grid header click. */
    onGridSort(e) {
        if (e.detail?.field) {
            this.setSort({
                sortField: e.detail.field,
                sortDirection: e.detail.direction || 'asc',
            });
        } else {
            this.setSort({
                sortField: null,
                sortDirection: null,
            });
        }
    }

    /**
     * Sets the page size and reloads the list from the first page.
     * @param {number|string} size - The page size. A string (like the `detail` of `page-size-changed`) is converted to a number.
     */
    setPageSize(size) {
        size = Number(size);
        this.loading = true;
        this.pageSize = size;
        this.elservice.setPageSize(size);
    }

    /**
     * Re-renders the active filters chips without reloading the list
     * (e.g. when the label of a select_ajax filter value becomes known).
     */
    refreshFiltersList() {
        this.shadowRoot.querySelector('dile-crud-filters-list')?.requestUpdate();
    }

    /**
     * Sets the filters and reloads the list from the first page.
     * @param {Array} filters
     */
    setFilters(filters) {
        this.loading = true;
        this.filters = filters;
        this.elservice.setFilters(filters);
    }

    /** @private Handles the options of the select all menu. */
    crudSelectAll(e) {
        this.isSelectAllActive = e.detail.pageChecked || e.detail.allChecked;
        if (e.detail.pageChecked) {
            this.dispactSelectAll(this.getPageIds());
        } else if (e.detail.allChecked) {
            this.getAllIds();
        } else if (!e.detail.pageChecked && !e.detail.allChecked) {
            this.dispactSelectAll([]);
        }
    }

    /** @private Sets the selected ids and dispatches `crud-list-all-ids-selected`. */
    dispactSelectAll(ids) {
        this.actionIds = ids;
        this.dispatchEvent(new CustomEvent('crud-list-all-ids-selected', {
            bubbles: true,
            composed: true,
            detail: {
                ids
            }
        }));
    }

    /**
     * Returns the ids of the records of the current page.
     * @returns {Array}
     */
    getPageIds() {
        return this.elements.map(element => this.config.computeItemId(element));
    }

    /**
     * Selects the ids of all the matching records. With pagination, it requests them to `${endpoint}/allids`
     * with the keyword, filters, sort and `belongsTo` / `relationId` of the list.
     */
    getAllIds() {
      if(this.config.customization?.disablePagination) {
        let ids = this.elements.map(item => this.config.computeItemId(item));
        this.dispactSelectAll(ids);
      } else {
        let data = {
            keyword: this.keyword,
            filters: this.filters,
        }
        // The server applies the same order as the listing, in case it truncates the ids
        if (this.sort?.sortField) {
            data.sortField = this.sort.sortField;
        }
        if (this.sort?.sortDirection) {
            data.sortDirection = this.sort.sortDirection;
        }
        if (this.belongsTo && this.relationId) {
            data.belongsTo = this.belongsTo;
            data.relationId = this.relationId;
        }
        data = this.config.requestAdapter.adaptIdsRequestData(data);
        this.ajaxgetallids.data = data;
        this.ajaxgetallids.generateRequest();
      }
    }

    /** @private Selects the received ids when their number matches the listing. */
    doSuccessGetIds(e) {
        this.config.responseAdapter.setResponse(e.detail);
        const ids = this.config.responseAdapter.getIds();
        // A different number means the list changed (or the server truncated the ids):
        // selecting them would apply actions to items the user didn't see.
        if (!Array.isArray(ids) || ids.length !== this.numItems) {
            this.selectAllFailed(this.translations.select_all_count_changed);
            this.refresh();
            return;
        }
        this.dispactSelectAll(ids);
    }

    /** @private Handles the error of the ids request. */
    doErrorGetIds(e) {
        this.selectAllFailed(e.detail?.message || this.translations.select_all_error);
    }

    /** @private Resets the select all menu and dispatches `crud-select-all-error`. */
    selectAllFailed(msg) {
        this.shadowRoot.querySelector('dile-crud-select-all')?.reset();
        this.dispatchEvent(new CustomEvent('crud-select-all-error', {
            bubbles: true,
            composed: true,
            detail: { msg }
        }));
    }

    /** @private Resets the select all menu when an item is unchecked. */
    onItemsCheckboxChanged(e) {
        if (!e.detail.checked && this.isSelectAllActive) {
            this.shadowRoot.querySelector('dile-crud-select-all').resetWithoutDispatch();
        }
    }

    /**
     * @private Translates the selection of a row of `dile-data-grid` to the `item-checkbox-changed`
     * event of the CRUD, so `dile-crud` keeps `actionIds` in sync.
     */
    onGridItemSelected(e) {
        const detail = { checked: e.detail.checked, itemId: e.detail.itemId };
        this.onItemsCheckboxChanged({ detail });
        this.dispatchEvent(new CustomEvent('item-checkbox-changed', {
            bubbles: true,
            composed: true,
            detail,
        }));
    }

    /** @private Stores the load error. */
    onListError(e) {
        this.loading = false;
        this._loadingPage = false;
        this.listError = e.detail;
    }

    /** @private Clears the error and reloads the list. */
    retryLoadList() {
        this.listError = null;
        this.refresh();
    }
}
