import { LitElement, html, css } from 'lit';
import '@dile/ui/components/input/input-search.js';
import '@dile/ui/components/nav/nav.js';
import '@dile/ui/components/select/select.js';
import '@dile/ui/components/modal/modal.js';
import '@dile/ui/components/modal/modal-help.js';
import '@dile/ui/components/icon/icon.js';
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
import { addIcon, appsIcon, listIcon } from '@dile/icons';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import { canSwitchListView } from '../../../lib/listViewMode.js';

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
            .insertButtonContainer dile-button-icon {
                --dile-button-padding-y: var(--dile-crud-insert-button-padding-y, 0.5rem);
                --dile-button-padding-x: var(--dile-crud-insert-button-padding-x, 0.8rem);
                --dile-button-font-size: var(--dile-crud-insert-button-font-size, 1rem);
                --dile-icon-size: var(--dile-crud-insert-icon-size, 24px);
                --dile-button-icon-separation: var(--dile-crud-insert-icon-separation, 0.3rem);
            }
            .view-switch dile-button-icon {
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
                .view-switch dile-button-icon {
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
        title: { type: String },
        config: { type: Object },
        actionIds: { type: Array },
        batchLimit: { type: Number },
        keyword: { type: String },
        belongsTo: { type: String },
        relationId: { type: String },
        filtersAlwaysVisible: { type: Boolean },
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
    get modalInsert() {
        return this.shadowRoot.getElementById('modalInsert');
    }
    get listElement() {
        return this.shadowRoot.querySelector('dile-crud-list');
    }
    get deleteElement() {
        return this.shadowRoot.getElementById('eldelete');
    }
    get restoreElement() {
        return this.shadowRoot.getElementById('elrestore');
    }
    get filtersElement() {
        return this.shadowRoot.getElementById('elfilters');
    }
    get sortFormElement() {
        return this.shadowRoot.getElementById('elsort');
    }
    get searchInputElement() {
        return this.shadowRoot.querySelector('dile-input-search');
    }

    // TEMPLATES

    render() {
        return html`
            <header>
                ${this.title 
                    ? html`<h1 class="main-crud-title">${this.title}</h1>`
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

    get insertButtomTemplate() {
        return html`
            <div class="insertButtonContainer">
                <dile-button-icon @click="${this.openInsert}" .icon="${addIcon}">
                    ${this.insertLabelComputed(this.config.labels.insertAction, this.translations)}
                </dile-button-icon>
            </div>
        `
    }

    get insertTemplate() {
        return html`
            <dile-modal 
                id="modalInsert"
                showCloseIcon
                blocking
            >
                <dile-crud-insert
                    title=${this.insertLabelComputed(this.config.labels.insertWindowTitle, this.translations)}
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
    get helpTemplate() {
        return html`
            <dile-modal-help 
                title="${this.helpLabelComputed(this.config.labels.helpTitle, this.translations)}"
                label="${this.helpLabelComputed(this.config.labels.helpButtonLabel, this.translations)}"
            >${this.config.templates.help()}</dile-modal-help>`
    }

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

    get canSwitchListView() {
        return canSwitchListView(this.config);
    }

    get listViewSwitchTemplate() {
        const label = this._viewMode === 'grid'
            ? this.listViewLabelComputed(this.config.labels.listViewAction, this.translations)
            : this.gridViewLabelComputed(this.config.labels.gridViewAction, this.translations);
        const icon = this._viewMode === 'grid' ? listIcon : appsIcon;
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
                <dile-button-icon
                    @click=${this.toggleListView}
                    .icon=${icon}
                >
                    ${label}
                </dile-button-icon>
            </div>
        `
    }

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

    toggleListView() {
        this._viewMode = this._viewMode === 'grid' ? 'item' : 'grid';
    }

    viewSwitchIconKeydown(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.toggleListView();
        }
    }

    listViewLabelComputed(label, translations) {
        return label ? label : translations?.list_view_label ? translations.list_view_label : 'List view';
    }

    gridViewLabelComputed(label, translations) {
        return label ? label : translations?.grid_view_label ? translations.grid_view_label : 'Grid view';
    }

    openInsert() {
        this.dispatchEvent(new CustomEvent('crud-item-insert', { bubbles: true, composed: true }));
        if (this.config.insertOperation?.type === 'modal') {
            this.modalInsert.open();
        } else if (this.config.insertOperation?.type == 'handler') {
            this.config.insertOperation.handler(this);
        }          
    }

    insertSaveSuccess() {
        this.refresh();
    }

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

    editItem(id) {
        this.updateElement.edit(id);
    }

    keywordChanged(e) {
        this.setKeyword(e.detail.keyword);
    }

    setKeyword(keyword) {
        this.keyword = keyword ?? '';
        this.applyKeywordToList(this.keyword, { force: true });
    }

    // Moves the keyword into dile-crud-list. Before the list has run its first update it
    // only receives the value, so its initial load (DileCrudList.firstUpdated → refresh)
    // is already filtered and no unfiltered request is made. Afterwards it triggers a new
    // search, unless the list already has that keyword (e.g. updated() after setKeyword()).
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

    sortFormChanged(e) {
        this.listElement.setSort(e.detail);
    }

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

    pageSizeChanged(e) {
        this.listElement.setPageSize(e.detail.pageSize);
    }

    itemCheckboxChanged(e) {
        if(e.detail.checked) {
            this.attachActionId(e.detail.itemId);
        } else {
            this.detachActionId(e.detail.itemId);
        }
    }

    attachActionId(id) {
        if(! this.actionIds.includes(id)) {
            this.actionIds = [
                ...this.actionIds,
                id
            ];
        }
    }

    detachActionId(id) {
        if(this.actionIds.includes(id)) {
            this.actionIds.splice(this.actionIds.indexOf(id), 1);
            this.count = this.actionIds.length;
        }
        this.actionIds = [...this.actionIds]
    }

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

    removeActionItems(idsArray) {
        idsArray.forEach(item => this.detachActionId(item));
    }

    filtersChanged(e) {
        this.listElement.setFilters(e.detail.filters);
    }

    filtersDisplayChanged() {
        this.listElement?.refreshFiltersList?.();
    }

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

    crudSelectAll(e) {
        this.actionIds = e.detail.ids;
    }

    batchLimitChanged(e) {
        this.batchLimit = e.detail.limit;
    }

    itemDeleteRequest(e) {
        this.deleteElement.delete(e.detail.itemId, e.detail.item);
    }

    itemRestoreRequest(e) {
        this.restoreElement.restore(e.detail.itemId)
    }

    // SUCCESS HANDLERS
    modalInsertSuccess() {
        this.modalInsert.close();
        this.refresh();
    }

    deleteSuccess() {
        this.refresh();
    }

    restoreSuccess() {
        this.refresh();
    }

    refresh({ resetPage = false } = {}) {
        this.listElement.refresh({ resetPage });
    }

    setScope(belongsTo = '', relationId = '') {
        this.belongsTo = belongsTo;
        this.relationId = relationId;
    }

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
