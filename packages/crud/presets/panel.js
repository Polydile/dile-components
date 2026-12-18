import '@dile/iconlib/lucide-icons/plus.js';
import '@dile/iconlib/lucide-icons/funnel.js';
import '@dile/iconlib/lucide-icons/file-text.js';
import '@dile/iconlib/lucide-icons/ellipsis-vertical.js';
import '@dile/iconlib/lucide-icons/menu.js';
import '@dile/iconlib/lucide-icons/layout-grid.js';
import '@dile/iconlib/lucide-icons/chevron-down.js';
import '@dile/iconlib/lucide-icons/chevron-left.js';
import '@dile/iconlib/lucide-icons/chevron-right.js';
import '@dile/iconlib/lucide-icons/pencil.js';
import '@dile/iconlib/lucide-icons/trash-2.js';
import '@dile/iconlib/tabler-icons/sort-ascending.js';

/**
 * Resource config of the "panel" preset: the search box, the buttons and the filters in a panel, and the
 * list in a card with a footer. It only has options of the look, none about what the CRUD can do.
 * Its custom properties are in `panel.css`.
 */
export const panelPreset = {
  customization: {
    toolbarLayout: 'panel',
    listSummaryPlacement: 'toolbar',
    searchIconPosition: 'left',
    showPageSizeInButton: true,
    showItemActionLabels: true,
    paginationLayout: 'footer',
    showEmptyClearFilters: true,
    listViewSwitchStyle: 'segmented',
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
    edit: 'lucide.pencil',
    delete: 'lucide.trash-2',
  },
};
