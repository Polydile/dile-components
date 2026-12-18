import { html } from "lit";
import { ResponseApiAdapter } from "./ResponseApiAdapter.js";
import { RequestApiAdapter } from "./RequestApiAdapter.js";

const templatePlaceholder = (templateName) => `Please provide config.templates.${templateName}`

export const defaultConfig = {
  endpoint: '',
  availableFilters: [],
  sort: {
    options: [],
    initialSortField: null,
  },
  pageSize: {
    available: [10, 25, 50],
    initial: 25,
  },
  maxBatchActionItems: 100,
  grid: null,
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
  responseAdapter: new ResponseApiAdapter(),
  requestAdapter: new RequestApiAdapter(),
  insertOperation: {
    type: 'modal'
  },
  updateOperation: {
    type: 'modal'
  },
  computeItemId(element) {
    return element.id;
  },
  isItemEditable(element) {
    return true;
  },
  isItemDeletable(element) {
    return true;
  },
  actions: {
    list: [
      {
        name: 'DeleteAction',
        destructive: true,
      }
    ],
    single: [],
    directSingleActions: [],
    singleGroups: [],
  },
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
    // Optional. (item) => string | TemplateResult with the confirmation message
    // shown when deleting an item. If null, the delete_confirm_message translation is used.
    deleteConfirmMessage: null,
  },
  labels: {

  },
  // Optional icons of the buttons: 'family.name' strings of @dile/iconlib or Lit templates
  icons: {},
  // Optional validation rules, used by forms with the DileFormValidation mixin of @dile/validation:
  // { insert: { field: rules }, update: { field: rules }, actions: { ActionName: { field: rules } }, messages: { rule: 'message' } }
  validation: null,
  formIds: {
    insertForm: 'insertform',
    updateForm: 'updateform',
  },
  onActionListSuccess(actionSuccessDetail) {},
  onActionSingleSuccess(actionSuccessDetail) {},
  destructiveActionNames: ['DeleteAction'],
}
