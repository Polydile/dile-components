import { html } from 'lit';
import { CrudConfigBuilder } from '@dile/crud/lib/CrudConfigBuilder.js';
import { ResponseApiAdapter } from '@dile/crud/lib/ResponseApiAdapter.js';
import '@dile/ui/components/pages/pages.js';
import '@dile/iconlib/lucide-icons/funnel.js';
import '@dile/iconlib/lucide-icons/file-text.js';
import '@dile/iconlib/tabler-icons/sort-ascending.js';
import '@dile/iconlib/lucide-icons/ellipsis-vertical.js';
import '@dile/iconlib/lucide-icons/plus.js';
import '@dile/iconlib/lucide-icons/users.js';
import '@dile/iconlib/lucide-icons/chevron-left.js';
import '@dile/iconlib/lucide-icons/chevron-right.js';
import '@dile/iconlib/lucide-icons/pencil.js';
import '@dile/iconlib/lucide-icons/trash-2.js';
import '@dile/iconlib/lucide-icons/chevron-down.js';
import '@dile/iconlib/lucide-icons/menu.js';
import '@dile/iconlib/lucide-icons/layout-grid.js';

class ClientResponseApiAdapter extends ResponseApiAdapter {
  getElementList() {
    return this.response.data.result.data;
  }
}

const baseConfig = {
  customization: {
    hideCheckboxSelection: false,
    disablePagination: false,
    disableHelp: true,
    disableKeywordSearch: false,
    disableSort: false,
    disableFilter: false,
  },
  grid: {
    columns: [
      { field: 'name', header: 'Nombre', sortable: true },
      { field: 'type', header: 'Tipo' },
    ],
  },
  pageSize: {
    available: [5, 10, 25, 50],
    initial: 5,
  },
  sort: {
    options: [
      { name: 'name', label: 'Nombre', direction: 'asc' },
      { name: 'id', label: 'Alta', direction: 'desc' },
    ],
    initialSortField: 'id',
    initialSortDirection: 'asc',
  },
  availableFilters: [
    {
      name: 'type',
      label: 'Tipo',
      active: false,
      value: false,
      type: 'select',
      options: [
        { value: 'Particular', label: 'Particular' },
        { value: 'Empresa', label: 'Empresa' },
      ],
    },
  ],
  labels: {
    insertAction: 'Crear',
    insertWindowTitle: 'Crear cliente',
  },
  responseAdapter: new ClientResponseApiAdapter(),
  templates: {
    item: (client) => html`<demo-client-item .client=${client}></demo-client-item>`,
    insertForm: () => html`<demo-client-form id="insertform"></demo-client-form>`,
    updateForm: () => html`<demo-client-form id="updateform"></demo-client-form>`,
  },
};

export const clientConfig = new CrudConfigBuilder('/api/clients', baseConfig);

// The same resource, with the options the custom design needs.
export const clientStyledConfig = new CrudConfigBuilder('/api/clients', {
  ...baseConfig,
  customization: {
    ...baseConfig.customization,
    toolbarLayout: 'panel',
    listSummaryPlacement: 'toolbar',
    searchIconPosition: 'left',
    showPageSizeInButton: true,
    showItemActionLabels: true,
    paginationLayout: 'footer',
    showEmptyClearFilters: true,
    listViewSwitchStyle: 'segmented',
  },
  templates: {
    ...baseConfig.templates,
    item: (client) => html`<demo-client-styled-item .client=${client}></demo-client-styled-item>`,
  },
  icons: {
    insert: 'lucide.plus',
    filters: 'lucide.funnel',
    pageSize: 'lucide.file-text',
    sort: 'tabler.sort-ascending',
    actions: 'lucide.ellipsis-vertical',
    listView: 'lucide.menu',
    gridView: 'lucide.layout-grid',
    selectAllArrow: 'lucide.chevron-down',
    prevPage: 'lucide.chevron-left',
    nextPage: 'lucide.chevron-right',
    empty: 'lucide.users',
    edit: 'lucide.pencil',
    delete: 'lucide.trash-2',
  },
  labels: {
    ...baseConfig.labels,
    deleteItemAction: 'Eliminar',
    emptyTitle: 'Todavía no hay clientes',
    emptyDescription: 'Cuando crees un cliente aparecerá aquí.',
    emptyFilteredTitle: 'No hay clientes que coincidan',
    emptyFilteredDescription: 'Prueba con otro nombre o tipo, o quita los filtros para ver todos los clientes.',
    searchPlaceholder: 'Buscar clientes por nombre o tipo...',
    noActiveFilters: 'Mostrando todos los clientes',
    countSummary: (total, pageSize) => `${total} ${total === 1 ? 'elemento' : 'elementos'} en total · Mostrando ${pageSize} por página`,
  },
});
