Object with the icons of the buttons of `dile-crud` and `dile-crud-list`. Each icon is optional and replaces the default one.

| Key | Button | Default |
| --- | --- | --- |
| `insert` | Insert | `'material.add'` |
| `filters` | Filters | `'material.filter-alt'` |
| `pageSize` | Page size | `'material.description'` |
| `sort` | Sort | `'material.sort'` |
| `listView` | List option of the view switch | `'material.list'` |
| `gridView` | Grid option of the view switch | `'material.apps'` |
| `edit` | Edit button of each item | `'material.edit'` |
| `delete` | Delete button of each item | `'material.delete'` |
| `restore` | Restore button of each soft-deleted item | `'material.restore-from-trash'` |
| `prevPage` | Previous page | `'material.keyboard-double-arrow-left'`, or `'material.chevron-left'` with `paginationLayout: 'footer'` |
| `nextPage` | Next page | `'material.keyboard-double-arrow-right'`, or `'material.chevron-right'` with `paginationLayout: 'footer'` |
| `empty` | Not a button: the icon of the empty list, inside a circle | no icon |
| `selectAllArrow` | Arrow of the "select all" button of the list | `'material.arrow-drop-down'` |
| `actions` | Batch actions (also in `dile-crud-single`) | `'material.more-vert'` |

An icon is a `'family.name'` string of `@dile/iconlib`, whose module you have to import, or a Lit template, like an SVG or an icon of `@dile/icons`. The icons are merged one by one: the ones you don't define are taken from the [default config of the application](#default-config-of-the-application).

```javascript
import '@dile/iconlib/lucide-icons/funnel.js';
import '@dile/iconlib/lucide-icons/file-text.js';

icons: {
  filters: 'lucide.funnel',
  pageSize: 'lucide.file-text',
},
```
