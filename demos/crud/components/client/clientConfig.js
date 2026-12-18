import { html } from 'lit';
import { CrudConfigBuilder } from '@dile/crud/lib/CrudConfigBuilder.js';
import { ResponseApiAdapter } from '@dile/crud/lib/ResponseApiAdapter.js';
import { panelPreset } from '@dile/crud/presets/panel.js';
import '@dile/ui/components/pages/pages.js';
import '@dile/iconlib/lucide-icons/users.js';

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

// The same resource, with the panel preset and the texts and the item template of the design.
export const clientStyledConfig = new CrudConfigBuilder('/api/clients', panelPreset, {
  ...baseConfig,
  templates: {
    ...baseConfig.templates,
    item: (client) => html`<demo-client-styled-item .client=${client}></demo-client-styled-item>`,
  },
  icons: {
    empty: 'lucide.users',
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
