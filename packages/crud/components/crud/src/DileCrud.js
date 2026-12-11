import { LitElement, html, css } from 'lit';
import '@dile/ui/components/input/input-search.js';
import '@dile/ui/components/nav/nav.js';
import '@dile/ui/components/select/select.js';
import '@dile/ui/components/modal/modal.js';
import '@dile/ui/components/modal/modal-help.js';
import '@dile/ui/components/icon/icon.js';
import '@dile/ui/components/button/button.js';
import '../../item-delete/crud-item-delete.js';
import '../../item-restore/crud-item-restore.js';
import '../../list/crud-list.js';
import '../../ui/crud-sort-form.js';
import '../../ui/crud-page-size.js';
import '../../ui/crud-filters.js';
import '../../ui/crud-filters-inline.js';
import '../../insert/crud-insert.js';
import '../../update/crud-update.js';
import '../../action/crud-actions.js';
import '../../action/crud-delete-action.js';
import '../../action/crud-single-action-dispatcher.js';
import { formStyles } from '../../../styles/form-styles.js';
import { DileCrudMixin } from '../../../lib/DileCrudMixin.js';
import { crudStyles } from '../../../styles/crud-styles.js';
import '@dile/iconlib/material-icons/add.js';
import '@dile/iconlib/material-icons/apps.js';
import '@dile/iconlib/material-icons/list.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import { canSwitchListView } from '../../../lib/listViewMode.js';

/**
 * Complete CRUD for a REST resource, driven by a `config` object (resource config): list with
 * pagination, filters, sort and keyword search, insert and update in modals, delete, restore and
 * batch actions on the selected items. It combines `dile-crud-list`, `dile-crud-insert`,
 * `dile-crud-update`, `dile-crud-item-delete`, `dile-crud-actions` and others, so their bubbling
 * events can be heard on `dile-crud` too.
 *
 * @fires crud-item-insert - When the insert operation starts (insert button or `openInsert()`), before the insert modal opens or the insert handler runs. No `detail`. Bubbles and is composed.
 * @fires crud-action-requested - From the inner actions component, when the user opens an action form. `detail`: `{ action }`. Bubbles and is composed.
 * @fires crud-action-start - From the inner actions component, when an action is sent. `detail`: `{ action, actionIds }`. Bubbles and is composed.
 * @fires crud-action-success - From the inner actions component, when an action succeeds. `detail`: `{ msg, action, data }`. Bubbles and is composed.
 * @fires crud-action-error - From the inner actions component, when an action fails on the server. `detail`: `{ msg, errors }`. Bubbles and is composed.
 * @fires crud-action-invalid - From the inner actions component, when an action form is not valid. `detail`: `{ action, errors }`. Bubbles and is composed.
 * @cssprop [--dile-crud-h1-font-size=1.5rem] - Font size of the title.
 * @cssprop [--dile-crud-h1-font-weight=bold] - Font weight of the title.
 * @cssprop [--dile-crud-h1-margin=0 0 1rem 0] - Margin of the title.
 * @cssprop [--dile-crud-insert-button-padding-y=0.5rem] - Vertical padding of the insert button.
 * @cssprop [--dile-crud-insert-button-padding-x=0.8rem] - Horizontal padding of the insert button.
 * @cssprop [--dile-crud-insert-button-font-size=1rem] - Font size of the insert button.
 * @cssprop [--dile-crud-insert-icon-size=24px] - Icon size of the insert button.
 * @cssprop [--dile-crud-insert-icon-separation=0.3rem] - Space between the icon and the text of the insert button.
 * @cssprop --dile-crud-view-switch-background-color - Background color of the list / grid view switch. Defaults to `--dile-primary-color`, then `#7BB93D` (full button); `--dile-crud-action-color`, then `#888` (round icon on narrow screens).
 * @cssprop --dile-crud-view-switch-text-color - Text / icon color of the view switch. Defaults to `--dile-on-primary-color`, then `#fff` (full button); `--dile-on-crud-action-color`, then `#fff` (round icon).
 * @cssprop --dile-crud-view-switch-border-color - Border color of the full view switch button. Defaults to `--dile-primary-dark-color`, then `#12354d`.
 * @cssprop [--dile-crud-list-options-font-size=1rem] - Font size of the view switch button (shared with the list option buttons).
 * @cssprop [--dile-crud-list-options-font-weight=bold] - Font weight of the view switch button.
 * @cssprop [--dile-crud-list-options-text-transform=none] - Text transform of the view switch button.
 * @cssprop [--dile-crud-list-options-letter-spacing=0] - Letter spacing of the view switch button.
 * @cssprop [--dile-crud-list-options-padding-y=0.5rem] - Vertical padding of the view switch button.
 * @cssprop [--dile-crud-list-options-padding-x=0.8rem] - Horizontal padding of the view switch button.
 * @cssprop [--dile-crud-action-color=#888] - Background color of the round action icons.
 * @cssprop [--dile-on-crud-action-color=#fff] - Color of the round action icons.
 * @cssprop [--dile-crud-action-focus-color=#12354d] - Focus outline color of the round view switch icon.
 * @cssprop --dile-crud-single-action-background-color - Background color of the single action dispatcher button (`singleActionDispatcher`). Defaults to `--dile-primary-color`, then `#7BB93D`.
 * @cssprop --dile-crud-single-action-text-color - Text color of the single action dispatcher button. Defaults to `--dile-on-primary-color`, then `#fff`.
 * @cssprop --dile-crud-single-action-border-color - Border color of the single action dispatcher button. Defaults to `--dile-primary-dark-color`, then `#12354d`.
 * @cssprop --dile-crud-single-action-hover-background-color - Background color of the single action dispatcher button on hover. Defaults to `--dile-primary-light-color`, then `#f3f3ae`.
 * @cssprop --dile-crud-single-action-hover-text-color - Text color of the single action dispatcher button on hover. Defaults to `--dile-on-primary-light-color`, then `#303030`.
 * @cssprop --dile-crud-single-action-hover-border-color - Border color of the single action dispatcher button on hover. Defaults to `--dile-primary-color`, then `#666666`.
 * @cssprop [--dile-background-color=#fff] - Background color of the insert / update modals.
 * @cssprop [--dile-on-background-color=#303030] - Text color of the insert / update modals.
 */
export class DileCrud extends DileI18nMixin(DileCrudMixin(LitElement)) {
    static styles = [
        formStyles,
        crudStyles,
        css`
            :host {
                display: block;
                --dile-nav-padding-y: 0.4rem;
                --dile-nav-padding-x: 0.8rem;
            }
            header {
                display: grid;
                grid-template-columns: 1fr auto;
                column-gap: 1rem;
                row-gap: 0.5rem;
                align-items: center;
                margin-bottom: 0.5rem;
            }
            dile-input-search {
                grid-column-start: 1;
                grid-column-end: 3;
            }
            .actions {
                display: flex;
                
            }
            .action-controller {
                margin-right: 0.5rem;
            }
            .action-controller:last-child {
                margin-right: 0;
            }
            .simplecard {
                --dile-card-box-shadow: none;
                --dile-card-border: none;
                margin: 0.7rem;
            }
            .insertButtonContainer {
                display: flex;
                justify-content: flex-end;
            }
            .insertButtonContainer dile-button {
                --dile-button-padding-y: var(--dile-crud-insert-button-padding-y, 0.5rem);
                --dile-button-padding-x: var(--dile-crud-insert-button-padding-x, 0.8rem);
                --dile-button-font-size: var(--dile-crud-insert-button-font-size, 1rem);
                --dile-icon-size: var(--dile-crud-insert-icon-size, 24px);
                --dile-button-icon-separation: var(--dile-crud-insert-icon-separation, 0.3rem);
            }
            .view-switch dile-button {
                display: none;
                --dile-button-background-color: var(--dile-crud-view-switch-background-color, var(--dile-primary-color, #7BB93D));
                --dile-button-text-color: var(--dile-crud-view-switch-text-color, var(--dile-on-primary-color, #fff));
                --dile-button-border-color: var(--dile-crud-view-switch-border-color, var(--dile-primary-dark-color, #12354d));
                --dile-button-font-size: var(--dile-crud-list-options-font-size, 1rem);
                --dile-button-font-weight: var(--dile-crud-list-options-font-weight, bold);
                --dile-button-text-transform: var(--dile-crud-list-options-text-transform, none);
                --dile-button-letter-spacing: var(--dile-crud-list-options-letter-spacing, 0);
                --dile-button-padding-y: var(--dile-crud-list-options-padding-y, 0.5rem);
                --dile-button-padding-x: var(--dile-crud-list-options-padding-x, 0.8rem);
            }
            .view-switch dile-icon {
                cursor: pointer;
                --dile-icon-color: var(--dile-crud-view-switch-text-color, var(--dile-on-crud-action-color, #fff));
                --dile-icon-rounded-background-color: var(--dile-crud-view-switch-background-color, var(--dile-crud-action-color, #888));
            }
            .view-switch dile-icon:focus-visible {
                outline: 2px solid var(--dile-crud-action-focus-color, #12354d);
                outline-offset: 2px;
            }
            @media (min-width: 605px) {
                .view-switch dile-button {
                    display: block;
                }
                .view-switch dile-icon {
                    display: none;
                }
            }
            @media(min-width: 400px) {
                .simplecard {
                    --dile-card-border: none;
                    margin: 1rem;
                }   
            }
            @media(min-width: 500px) {
                .simplecard {
                    margin: 1.2rem 0.5rem;
                }
            }
            @media(min-width: 500px) {
                .simplecard {
                    margin: 1rem 0rem;
                }
            }
        `
    ];

    static get properties() {
      return {
        /** Optional title shown at the top (it was `title` up to version 2). */
        heading: { type: String },
        /** Resource config object that defines the endpoint, templates, labels, actions, filters, sort, pagination, validation and customization of the CRUD. */
        config: { type: Object },
        /** Ids of the items selected for batch actions. */
        actionIds: { type: Array },
        /** Maximum number of items a batch action accepts. Set from the `crud-list-batch-limit-changed` event of the list. */
        batchLimit: { type: Number },
        /** Search keyword that filters the list. Set before mounting, the first request is already filtered. Kept in sync with the search box; changing it is like `setKeyword()`. */
        keyword: { type: String },
        /** Name of the resource the listed items belong to (scope). Changing it reloads the list from the first page. */
        belongsTo: { type: String },
        /** Id of the resource the listed items belong to (scope). Changing it reloads the list from the first page. */
        relationId: { type: String },
        /** When `true`, the filters form is always visible below the actions bar instead of in an overlay. */
        filtersAlwaysVisible: { type: Boolean },
        /** Name of an action of `config.actions.list` that runs directly on the selected items with a single button, instead of the actions menu. */
        singleActionDispatcher: { type: String },
        _viewMode: { state: true },
      };
    }

    constructor() {
        super();
        this.actionIds = [];
        this.filtersAlwaysVisible = false;
        this._viewMode = 'item';
        this.keyword = '';
    }

    updated(changedProperties) {
        super.updated?.(changedProperties);
        if (changedProperties.has('keyword')) {
            this.applyKeywordToList(this.keyword ?? '');
        }
    }

    // GETTERS ELEMENTOS
    /** The insert `dile-modal`. */
    get modalInsert() {
        return this.shadowRoot.getElementById('modalInsert');
    }
    /** The inner `dile-crud-list`. */
    get listElement() {
        return this.shadowRoot.querySelector('dile-crud-list');
    }
    /** The inner `dile-crud-item-delete`. */
    get deleteElement() {
        return this.shadowRoot.getElementById('eldelete');
    }
    /** The inner `dile-crud-item-restore`. */
    get restoreElement() {
        return this.shadowRoot.getElementById('elrestore');
    }
    /** The inner filters element (`dile-crud-filters` or `dile-crud-filters-inline`). */
    get filtersElement() {
        return this.shadowRoot.getElementById('elfilters');
    }
    /** The inner `dile-crud-sort-form`. */
    get sortFormElement() {
        return this.shadowRoot.getElementById('elsort');
    }
    /** The keyword `dile-input-search`. */
    get searchInputElement() {
        return this.shadowRoot.querySelector('dile-input-search');
    }

    // TEMPLATES

    render() {
        return html`
            <header>
                ${this.heading 
                    ? html`<h1 class="main-crud-title">${this.heading}</h1>`
                    : ''
                }
                ${this.config.customization.disableInsert ? '' : this.insertButtomTemplate}
                ${this.config.customization.disableKeywordSearch ? '' : html`<dile-input-search .value=${this.keyword ?? ''} @dile-input-search=${this.keywordChanged}></dile-input-search>`}
            </header>

            <main>
                ${this.navActionsTemplate}
                ${this.filtersAlwaysVisible && !this.config.customization.disableFilter ? this.filtersAlwaysVisibleTemplate : ''}
                <div
                    @item-checkbox-changed=${this.itemCheckboxChanged}
                    @dile-chip-icon-click=${this.removeFilter}
                    @crud-list-all-ids-selected=${this.crudSelectAll}
                    @crud-list-batch-limit-changed=${this.batchLimitChanged}
                    @crud-list-sort-changed=${this.listSortChanged}
                >
                    ${this.listTemplate}
                </div>
            </main>
            
            ${this.config.customization.disableUpdate ? '' : this.updateTemplate}

            <dile-crud-item-delete 
                id="eldelete"
                endpoint="${this.config.endpoint}"
                .confirmMessageTemplate=${this.config.templates.deleteConfirmMessage}
                @delete-success=${this.deleteSuccess}
                language="${this.language}"
            ></dile-crud-item-delete>

            <dile-crud-item-restore 
                id="elrestore"
                endpoint="${this.config.endpoint}"
                @restore-success=${this.restoreSuccess}
                language="${this.language}"
            ></dile-crud-item-restore>

            ${this.insertTemplate}
            ${this.updateTemplate}
        `;
    }

    /**
     * Template of the insert button.
     * @protected
     */
    get insertButtomTemplate() {
        return html`
            <div class="insertButtonContainer">
                <dile-button @click="${this.openInsert}" icon="material.add">
                    ${this.insertLabelComputed(this.config.labels.insertAction, this.translations)}
                </dile-button>
            </div>
        `
    }

    /**
     * Template of the insert modal.
     * @protected
     */
    get insertTemplate() {
        return html`
            <dile-modal 
                id="modalInsert"
                showCloseIcon
                blocking
                placement=${this.config.insertOperation?.placement ?? 'center'}
            >
                <dile-crud-insert
                    heading=${this.insertLabelComputed(this.config.labels.insertWindowTitle, this.translations)}
                    endpoint="${this.config.endpoint}"
                    .responseAdapter=${this.config.responseAdapter}
                    .formTemplate=${this.config.templates.insertForm}
                    actionLabel=${this.insertLabelComputed(this.config.labels.insertAction, this.translations)}
                    formIdentifier="${this.config.formIds.insertForm}"
                    .validationSchema=${this.config.validation?.insert}
                    .validationMessages=${this.config.validation?.messages}
                    language="${this.language}"
                    @crud-insert-success="${this.modalInsertSuccess}"
                    belongsTo=${this.belongsTo}
                    relationId=${this.relationId}
                ></dile-crud-insert>
            </dile-modal>
        `
    }

    /**
     * Template of the list.
     * @protected
     */
    get listTemplate() {
        return html`
            <dile-crud-list
                .config=${this.config}
                @crud-item-edit=${this.updateRequest}
                @crud-item-delete=${this.itemDeleteRequest}
                @crud-item-restore=${this.itemRestoreRequest}
                @insert-requested=${this.openInsert}
                .actionIds=${this.actionIds}
                .viewMode=${this._viewMode}
                belongsTo=${this.belongsTo}
                relationId=${this.relationId}
                language="${this.language}"
            ></dile-crud-list>
        `
    }
    /**
     * Template of the help modal.
     * @protected
     */
    get helpTemplate() {
        return html`
            <dile-modal-help 
                heading="${this.helpLabelComputed(this.config.labels.helpTitle, this.translations)}"
                label="${this.helpLabelComputed(this.config.labels.helpButtonLabel, this.translations)}"
            >${this.config.templates.help()}</dile-modal-help>`
    }

    /**
     * Template of the actions bar.
     * @protected
     */
    get navActionsTemplate() {
        return html`
            ${this.disableAllActionFunctionalities 
                ? ''
                : html`
                <dile-nav>
                    ${this.config.customization.disableHelp
                        ? ''
                        : html`<div slot="menu">${this.helpTemplate}</div>`
                    }
                    <div class="actions" slot="actions">
                        ${this.canSwitchListView ? this.listViewSwitchTemplate : ''}
                        ${this.actionsTemplate}
                        ${this.config.customization.disableFilter || this.filtersAlwaysVisible
                            ? ''
                            : html`
                                <dile-crud-filters
                                    class="action-controller"
                                    id="elfilters"
                                    @filters-changed=${this.filtersChanged}
                                    @filters-display-changed=${this.filtersDisplayChanged}
                                    .filters=${this.config.availableFilters || []}
                                    language="${this.language}"
                                ></dile-crud-filters>
                            `
                        }
                        ${this.config.customization.disablePagination || this.config.pageSize.available.length <= 1
                            ? ''
                            : html`
                                <dile-crud-page-size 
                                    class="action-controller" 
                                    @page-size-changed=${this.pageSizeChanged}
                                    .pageSizes=${this.config.pageSize.available || [10, 25, 50]}
                                    pageSize="${this.config.pageSize.initial}"
                                    language="${this.language}"
                                ></dile-crud-page-size>
                            `
                        } 
                        ${this.config.customization.disableSort
                            ? ''
                            : html`
                                <dile-crud-sort-form
                                    id="elsort"
                                    class="action-controller"
                                    .sortOptions=${this.config.sort.options || []}
                                    sortField="${this.config.sort.initialSortField}"
                                    sortDirection="${this.config.sort.initialSortDirection || 'desc'}"
                                    @sort-changed=${this.sortFormChanged}
                                    language="${this.language}"
                                ></dile-crud-sort-form>
                            `
                        }
                    </div>   
                </dile-nav>
            `
          }
        `
    }

    /** `true` when the resource config defines both the item view and the grid view. */
    get canSwitchListView() {
        return canSwitchListView(this.config);
    }

    /**
     * Template of the list / grid view switch.
     * @protected
     */
    get listViewSwitchTemplate() {
        const label = this._viewMode === 'grid'
            ? this.listViewLabelComputed(this.config.labels.listViewAction, this.translations)
            : this.gridViewLabelComputed(this.config.labels.gridViewAction, this.translations);
        const icon = this._viewMode === 'grid' ? 'material.list' : 'material.apps';
        return html`
            <div class="view-switch action-controller">
                <dile-icon
                    rounded
                    tabindex="0"
                    role="button"
                    aria-label="${label}"
                    title="${label}"
                    .icon=${icon}
                    @click=${this.toggleListView}
                    @keydown=${this.viewSwitchIconKeydown}
                ></dile-icon>
                <dile-button
                    @click=${this.toggleListView}
                    .icon=${icon}
                >
                    ${label}
                </dile-button>
            </div>
        `
    }

    /**
     * Template of the always visible filters form.
     * @protected
     */
    get filtersAlwaysVisibleTemplate() {
        return html`
            <dile-crud-filters-inline
                id="elfilters"
                @filters-changed=${this.filtersChanged}
                @filters-display-changed=${this.filtersDisplayChanged}
                .filters=${this.config.availableFilters || []}
                language="${this.language}"
            ></dile-crud-filters-inline>
        `
    }

    /** `true` when every option of the actions bar is disabled, so the bar is not rendered. */
    get disableAllActionFunctionalities() {
        const customization = this.config.customization;
        return customization.disableHelp
            && (customization.disableFilter || this.filtersAlwaysVisible)
            && customization.disablePagination
            && customization.disableSort
            && customization.hideCheckboxSelection
            && !this.canSwitchListView;
    }
    // BEHAVIOURS

    /** Switches the list between the item view and the grid view. */
    toggleListView() {
        this._viewMode = this._viewMode === 'grid' ? 'item' : 'grid';
    }

    /** @private Toggles the view with Enter or Space on the round icon. */
    viewSwitchIconKeydown(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.toggleListView();
        }
    }

    /**
     * Text of the switch to the list view.
     * @param {string} label - Custom label (`config.labels.listViewAction`).
     * @param {Object} translations - Translations of the component.
     * @returns {string}
     */
    listViewLabelComputed(label, translations) {
        return label ? label : translations?.list_view_label ? translations.list_view_label : 'List view';
    }

    /**
     * Text of the switch to the grid view.
     * @param {string} label - Custom label (`config.labels.gridViewAction`).
     * @param {Object} translations - Translations of the component.
     * @returns {string}
     */
    gridViewLabelComputed(label, translations) {
        return label ? label : translations?.grid_view_label ? translations.grid_view_label : 'Grid view';
    }

    /** Starts the insert operation: dispatches `crud-item-insert` and opens the insert modal or runs `config.insertOperation.handler(crud)`. */
    openInsert() {
        this.dispatchEvent(new CustomEvent('crud-item-insert', { bubbles: true, composed: true }));
        if (this.config.insertOperation?.type === 'modal') {
            this.modalInsert.open();
        } else if (this.config.insertOperation?.type == 'handler') {
            this.config.insertOperation.handler(this);
        }          
    }

    /** Refreshes the list after an insert. */
    insertSaveSuccess() {
        this.refresh();
    }

    /** @private Handles the edit request of an item: opens the update modal or runs `config.updateOperation.handler(itemId, crud, item)`. */
    updateRequest(e) {
        const itemId = e.detail.itemId;
        const item = e.detail.item;
        if (this.config.updateOperation?.type === 'modal') {
            this.editItem(itemId);
            this.modalUpdate.open();
        } else if (this.config.updateOperation?.type == 'handler') {
            this.config.updateOperation.handler(itemId, this, item);
        }        
    }

    /**
     * Loads the item in the update form.
     * @param {string|number} id - Id of the item.
     */
    editItem(id) {
        this.updateElement.edit(id);
    }

    /** @private Handles the search box. */
    keywordChanged(e) {
        this.setKeyword(e.detail.keyword);
    }

    /**
     * Sets `keyword` and reloads the list from the first page filtered by it.
     * @param {string} keyword - The keyword.
     */
    setKeyword(keyword) {
        this.keyword = keyword ?? '';
        this.applyKeywordToList(this.keyword, { force: true });
    }

    // Moves the keyword into dile-crud-list. Before the list has run its first update it
    // only receives the value, so its initial load (DileCrudList.firstUpdated → refresh)
    // is already filtered and no unfiltered request is made. Afterwards it triggers a new
    // search, unless the list already has that keyword (e.g. updated() after setKeyword()).
    /**
     * Moves the keyword into the inner list (see the comment above).
     * @param {string} keyword - The keyword.
     * @param {{force: boolean}} [options] - `force` searches again even when the list has that keyword.
     */
    applyKeywordToList(keyword, { force = false } = {}) {
        const list = this.shadowRoot?.querySelector('dile-crud-list');
        if (!list) {
            return;
        }
        if (!list.hasUpdated) {
            list.keyword = keyword;
        } else if (force || list.keyword !== keyword) {
            list.setKeyword(keyword);
        }
    }

    /** @private Applies the sort form to the list. */
    sortFormChanged(e) {
        this.listElement.setSort(e.detail);
    }

    /** @private Syncs the sort form with a sort made in the list. */
    listSortChanged(e) {
        if (!this.sortFormElement) {
            return;
        }
        const sortField = e.detail?.sortField;
        const isKnownSortOption = !sortField || (this.config.sort?.options || []).some(option => option.name === sortField);
        if (!isKnownSortOption) {
            // The sort came from a source the sort-form doesn't know about (e.g. a DataGrid
            // column not listed in config.sort.options) — leave the form's selection as-is
            // instead of pointing it at an option it can't render.
            return;
        }
        this.sortFormElement.syncSort(sortField, e.detail?.sortDirection);
    }

    /** @private Applies the page size to the list. */
    pageSizeChanged(e) {
        this.listElement.setPageSize(e.detail.pageSize);
    }

    /** @private Adds or removes an item from `actionIds`. */
    itemCheckboxChanged(e) {
        if(e.detail.checked) {
            this.attachActionId(e.detail.itemId);
        } else {
            this.detachActionId(e.detail.itemId);
        }
    }

    /**
     * Adds an id to `actionIds`.
     * @param {string|number} id - Id of the item.
     */
    attachActionId(id) {
        if(! this.actionIds.includes(id)) {
            this.actionIds = [
                ...this.actionIds,
                id
            ];
        }
    }

    /**
     * Removes an id from `actionIds`.
     * @param {string|number} id - Id of the item.
     */
    detachActionId(id) {
        if(this.actionIds.includes(id)) {
            this.actionIds.splice(this.actionIds.indexOf(id), 1);
            this.count = this.actionIds.length;
        }
        this.actionIds = [...this.actionIds]
    }

    /** @private Handles a successful batch action: removes deleted items, refreshes and calls `config.onActionListSuccess`. */
    actionSuccess(e) {
        if (e.detail.action === 'DeleteAction') {
            this.removeActionItems(e.detail.data.delete_elems);
        }
        this.refresh();
        if(this.config.onActionListSuccess) {
            const handler = this.config.onActionListSuccess.bind(this);
            handler(e.detail);
        }
    }

    /**
     * Removes several ids from `actionIds`.
     * @param {Array} idsArray - Ids of the items.
     */
    removeActionItems(idsArray) {
        idsArray.forEach(item => this.detachActionId(item));
    }

    /** @private Applies the filters to the list. */
    filtersChanged(e) {
        this.listElement.setFilters(e.detail.filters);
    }

    /** @private Refreshes the list of applied filters. */
    filtersDisplayChanged() {
        this.listElement?.refreshFiltersList?.();
    }

    /** @private Removes a filter (or the keyword) from its chip. */
    removeFilter(e) {
        if(e.detail.name == 'keyword') {
            const searchInput = this.searchInputElement;
            if (searchInput?.value) {
                // clear() emits dile-input-search('') → keywordChanged → setKeyword('')
                searchInput.clear();
            } else {
                this.setKeyword('');
            }
        } else {
            this.filtersElement.removeFilter(e.detail.name);
        }
    }

    /** @private Selects all the ids of the list. */
    crudSelectAll(e) {
        this.actionIds = e.detail.ids;
    }

    /** @private Sets `batchLimit` from the list. */
    batchLimitChanged(e) {
        this.batchLimit = e.detail.limit;
    }

    /** @private Starts the deletion of an item. */
    itemDeleteRequest(e) {
        this.deleteElement.delete(e.detail.itemId, e.detail.item);
    }

    /** @private Starts the restoration of an item. */
    itemRestoreRequest(e) {
        this.restoreElement.restore(e.detail.itemId)
    }

    // SUCCESS HANDLERS
    /** @private Closes the insert modal and refreshes. */
    modalInsertSuccess() {
        this.modalInsert.close();
        this.refresh();
    }

    /** @private Refreshes after a delete. */
    deleteSuccess() {
        this.refresh();
    }

    /** @private Refreshes after a restore. */
    restoreSuccess() {
        this.refresh();
    }

    /**
     * Reloads the list from the server, keeping the current page.
     * @param {{resetPage: boolean}} [options] - `resetPage: true` reloads from the first page.
     */
    refresh({ resetPage = false } = {}) {
        this.listElement.refresh({ resetPage });
    }

    /**
     * Changes `belongsTo` and `relationId` at once; the list reloads from the first page with one request. Without arguments it removes the scope.
     * @param {string} [belongsTo] - Name of the parent resource.
     * @param {string} [relationId] - Id of the parent resource.
     */
    setScope(belongsTo = '', relationId = '') {
        this.belongsTo = belongsTo;
        this.relationId = relationId;
    }

    /**
     * Sets an option of `config.customization` (e.g. `disableInsert`, `hideCheckboxSelection`).
     * @param {string} optionName - Name of the option.
     * @param {*} value - New value.
     */
    setCustomizationOption(optionName, value) {
        this.config = {
            ...this.config,
            customization: {
                ...this.config.customization,
                [optionName]: value
            }
        }
    }
}
