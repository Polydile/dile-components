# Changelog of @dile/crud

Notable changes of the package. Older versions are only recorded in the git history.

## 3.10.0 - 2026-12-22

### Added

- `dile-crud-list-lite`: checkbox selection. Set `checkboxSelection` to show a checkbox in each item. The selected ids are in `selectedIds` (set it to preselect items), which is kept when the list loads other records, and every change dispatches `crud-list-lite-selection-changed` with `{ selectedIds, itemId, item, checked }`. New `clearSelection()` method.

## 3.9.0 - 2026-12-21

### Added

- New `dile-ajax-combobox` component: a `dile-combobox` that searches its options in an API with the Axios instance of the CRUD, with one value or several as chips. It follows the request conventions of `dile-ajax-select-crud`, gets the texts of the values set from outside, and can ask for a minimum of characters (`min-chars`).

### Changed

- **Needs `@dile/ui` 4.16.0 or later.** Update `@dile/ui` with this version.
- `dile-crud`: the calendar of the date filters has the new look of today and the selected day of `@dile/utils` 4.6.0, which is installed with the package. To keep the old one, see the changelog of `@dile/utils`.

## 3.8.2 - 2026-12-21

### Changed

- **Needs `@dile/ui` 4.15.0 or later.** It uses `@dile/utils` 4.5.0, whose `dile-country-select` needs it. Update `@dile/ui` with this version.

## 3.8.1 - 2026-12-20

### Fixed

- Some texts and icons with a fixed dark color could not be read in dark themes. They now use `--dile-on-background-color` by default, and look the same without a theme: the title of `dile-relation-checker`, the cancel button of `dile-ajax-form`, and the icons of the pagination links of `dile-crud-list`.
- `dile-crud-detail`: the default background is a soft tone of `--dile-on-background-color` instead of the fixed `#f5f5f5`, so the text that inherits the color of the page can be read in dark themes. If your template has a fixed dark color because of that background, remove it or set `--dile-crud-detail-data-background-color`.
- `dile-crud-single`: the border of the action groups and the hover of the `outline` buttons can be seen in dark themes.
- `dile-crud-item-delete`: the confirmation message uses the text color of the dialog, `--dile-modal-content-text-color`, instead of a fixed one.
- `dile-crud-select-all`: the checkboxes of the menu have the color of its text, `--dile-crud-menu-color` or `--dile-menu-overlay-color`, by default.

## 3.8.0 - 2026-12-20

### Changed

- **Needs `@dile/ui` 4.13.0 or later**, because of the new version of `@dile/utils`, which is installed with the package. Update both packages.
- `dile-crud`: the calendar of the date filters can have its own colors, whatever the background of the menus is, for example for a dark theme, with the new `--dile-calendar-*` custom properties of `@dile/utils`. The defaults don't change it.

## 3.7.0 - 2026-12-19

### Added

- `dile-crud`: new `calendarOnly` option in the `date` filters of `availableFilters`, `true` by default.
- `dile-crud`: new `searchable` option in the `select_ajax` filters of `availableFilters`, `false` by default. With `searchable: true` the options are searched in the server as the user types, for filters with many options. `queryStringVariable` sets the name of the search parameter (`q` by default) and `placeholder` the text of the empty field. The text of an initial `value` is requested to `{endpoint}/{value}`: if your API doesn't have it, set it in `valueLabel`.

### Changed

- `dile-crud`: in the `date` filters the date can no longer be typed by default, only chosen in the calendar, which has a button to clear it. To let the user type it, like in 3.6.0, set `calendarOnly: false` in the filter.
- **Needs `@dile/ui` 4.12.0 or later.** Update both packages.
- Needs `@dile/utils` 4.3.0 or later. It is installed with the package.

### Fixed

- `dile-ajax-select-crud` and `dile-ajax-select-crud-overlay`: the search is no longer written in the `additionalQueryString` object, so fields that share the object don't mix their parameters.
- `dile-ajax-select-crud` and `dile-ajax-select-crud-overlay`: the response of an old search that arrives late no longer replaces the results of the last one.
- `dile-ajax-select-crud` and `dile-ajax-select-crud-overlay`: after a request error, the next searches no longer show the error message when they have no results.

## 3.6.0 - 2026-12-18

### Added

- `dile-crud`: two new types of filters in `availableFilters`. `date` selects one date with `dile-datepicker`, for filters like "from", "to" or an exact day, and `date_range` selects a start and an end with `dile-date-range-picker`, with optional quick ranges like "Last 30 days". Their values are `YYYY-MM-DD` and `YYYY-MM-DD/YYYY-MM-DD`, and your API has to apply them. Their chips show the label and the dates in the format of the language.

### Changed

- **Needs `@dile/ui` 4.11.1 or later.** Update both packages. With an older version, opening a calendar closes the filters menu.
- New dependency: `@dile/utils`, which has the date components. It is installed with the package.

## 3.5.1 - 2026-12-18

### Fixed

- `dile-crud`: without a `heading`, the insert button is aligned with the right side of the toolbar and the list. It had a gap of `1rem`.

## 3.5.0 - 2026-12-18

### Added

- `dile-crud`: `flat` property. It removes the backgrounds, borders, shadows and side padding of the toolbar and the list, for a CRUD inside a card, an accordion or the detail of another resource.
- `dile-crud`, `dile-crud-list` and `dile-crud-item-actions`: custom properties for the text transform of their buttons: `--dile-crud-insert-button-text-transform`, `--dile-crud-list-empty-button-text-transform` and `--dile-crud-list-item-action-button-text-transform`. By default they still use `--dile-button-text-transform`.

### Changed

- **Needs `@dile/ui` 4.11.0 or later.** Update both packages.
- `dile-crud`: the segmented list / grid switch is now a `dile-segmented-control` of `@dile/ui`. The background of the selected view slides to the new one, the arrow keys change the view and screen readers announce the group as "View". The `--dile-crud-view-segments-*` custom properties work as before.
- Panel preset: it uses more colors of the theme. The toolbar buttons, the selected view and the pagination buttons have the accent color (`--dile-primary-light-color`), and the search box and the top bar and footer of the list have a soft tint of `--dile-primary-color`. The new `--dile-crud-panel-button-color`, `--dile-crud-panel-on-button-color`, `--dile-crud-panel-button-border-color` and `--dile-crud-panel-button-hover-color` change the buttons. To have them as in 3.4.0, set them to `var(--dile-crud-panel-surface-color)`, `var(--dile-crud-panel-text-color)`, `var(--dile-crud-panel-border-color)` and a light gray.
- Panel preset: more space around the selected view in the list / grid switch, which has the same height as the other buttons.
- Panel preset: the insert, edit, delete and empty list buttons no longer use `--dile-button-text-transform`, so they match the toolbar buttons in applications with uppercase buttons. To have all of them in uppercase, set `--dile-crud-list-options-text-transform: uppercase`.

### Fixed

- `dile-crud`, `dile-crud-single` and the toolbar and "Select all" buttons: the icon has the color of the text of its button, also on hover, when the custom properties of the CRUD (or the panel preset) set it. Until now, `--dile-button-icon-color` and `--dile-button-icon-hover-color` of the application were still used for the icon, which could be invisible on hover.
- Toolbar buttons and the actions menu: `--dile-crud-action-color` and `--dile-on-crud-action-color` also work in applications that set `--dile-button-background-color` or `--dile-button-text-color`, which were used instead.
- Panel preset: the toolbar buttons keep their border on hover, even if the application sets `--dile-button-hover-border-color`.

## 3.4.0 - 2026-12-18

### Added

- `setDefaultCrudConfig()`, in `@dile/crud/lib/defaultCrudConfig.js`: sets the default resource config of your application, so you don't repeat the same options in every resource. `CrudConfigBuilder` merges it between the defaults of the library and the config of the resource.
- `CrudConfigBuilder`: accepts several configs, merged in order.
- Panel preset, a design of the CRUD ready to use: `panelPreset`, in `@dile/crud/presets/panel.js`, for `setDefaultCrudConfig()` or `CrudConfigBuilder`, and `@dile/crud/presets/panel.css`, with the `dile-crud-panel` class. Its colors come from the theme, and `--dile-crud-panel-*` custom properties replace them.
- `dile-crud` and `dile-crud-list`: custom properties to style only the CRUD, without changing the rest of the application: `--dile-crud-filter-chip-*` for the chips of the active filters and `--dile-crud-menu-*` for the menus. In the list, also `--dile-crud-data-grid-border`, `--dile-crud-data-grid-border-radius` and `--dile-crud-data-grid-selection-width`.
- `dile-crud`: `subheading` property, a text below the title.
- `dile-crud`: custom properties to style the header: `--dile-crud-header-margin-bottom`, `--dile-crud-subheading-*` (font size, font weight, color and margin) and, for the insert button only, `--dile-crud-insert-button-*` (background, text and border colors, also on hover, border width and radius, font weight and box shadow). By default everything looks the same.
- `dile-crud`: `customization.toolbarLayout` option. With `'panel'`, the search box and the buttons go together in a panel between the header and the list, customizable with `--dile-crud-toolbar-panel-*`. The default, `'bar'`, is the layout it had.
- `dile-crud`: the search box has a placeholder (`labels.searchPlaceholder`), can have its icon on the left (`customization.searchIconPosition: 'left'`, which needs `@dile/ui` 4.10.0) and its own `--dile-crud-search-*` custom properties: maximum width, background and border colors, border radius, padding, font size, and icon size and color.
- Resource config: `customization.listSummaryPlacement`. With `'toolbar'` (and `toolbarLayout: 'panel'`), `dile-crud` shows the active filters and the total of items at the bottom of the toolbar panel instead of in the list, customizable with `--dile-crud-toolbar-summary-*`.
- Resource config: `labels.countSummary`, a function with the text of the total of items, and `labels.noActiveFilters`, the text of the toolbar panel without active filters.
- `dile-crud-list`: `hideSummary` property and `crud-list-summary-changed` event, to show the active filters and the total in another element.
- `dile-crud-list`: custom properties to show the list as a card, `--dile-crud-list-background-color`, `--dile-crud-list-border`, `--dile-crud-list-border-radius` and `--dile-crud-list-box-shadow`, and for the summary bar, `--dile-crud-list-summary-margin-bottom` and `--dile-crud-list-summary-justify-content`.
- `dile-crud-list`: `--dile-crud-select-all-*` custom properties for the "select all" button only (colors, border, font, padding and arrow size), and `icons.selectAllArrow` in the resource config to replace its arrow.
- Resource config: `customization.showItemActionLabels`, to show the text of the edit, delete and restore buttons of each item next to their icon. The texts can be replaced with `labels.editItemAction`, `labels.deleteItemAction` and `labels.restoreItemAction`, and the icons with `icons.edit`, `icons.delete` and `icons.restore`. The text is customizable with `--dile-crud-list-item-action-button-font-size`, `-font-weight` and `-icon-separation`, and `--dile-crud-list-item-edit-text-color` and the like.
- Resource config: `customization.paginationLayout`. With `'footer'`, the list has a footer with the number of items on the left (`labels.shownItems`), and the current page and the buttons on the right, which can be used with the keyboard. It is customizable with `--dile-crud-pagination-footer-*` and `--dile-crud-pagination-button-*`. The default, `'centered'`, is the pagination it had. In both, `icons.prevPage` and `icons.nextPage` replace the icons.
- Empty list: `icons.empty` in the resource config shows an icon, and `labels.emptyTitle`, `labels.emptyDescription`, `labels.emptyFilteredTitle` and `labels.emptyFilteredDescription` set the texts, different when there are active filters. Customizable with `--dile-crud-list-empty-*`.
- Resource config: `customization.showEmptyClearFilters`. When the list is empty because of the keyword or the filters, it says so and has a button to clear them instead of the insert button. `dile-crud` has a `clearFilters()` method, and `dile-crud-list` dispatches `crud-list-clear-filters`.
- `dile-crud-list-item`: `config` and `language` properties, passed to the item actions.
- Toolbar buttons of `dile-crud` (filters, page size, sort and batch actions): `--dile-crud-action-*` custom properties for the border, hover colors, and icon size and separation, also for the round buttons of narrow screens (`--dile-crud-action-round-icon-size` and `--dile-crud-action-round-icon-padding`), and `--dile-crud-list-options-menu-*` for the background, text color and padding of their menus.
- Resource config: `icons`, to replace the icons of the insert, filters, page size, sort and batch actions buttons, and of the list / grid view switch.
- Resource config: `customization.showPageSizeInButton`, to show the current size in the page size button, like "Page (25)".
- Resource config: `customization.listViewSwitchStyle`. With `'segmented'`, the list / grid view switch of `dile-crud` shows both options with the current one selected, customizable with `--dile-crud-view-segments-*`. The default, `'button'`, is the button it had.
- `dile-crud-list-options`, `dile-crud-filters`, `dile-crud-page-size`, `dile-crud-sort-form` and `dile-crud-actions`: `menuAlign` property (`"right"` or `"left"`), and `icon` in the ones that didn't have it.
- Titles of `dile-crud` and of the insert, update, detail and single components: `--dile-crud-h1-color`, `--dile-crud-h1-line-height` and `--dile-crud-h1-letter-spacing` custom properties.
- `dile-relation-checker`: `relation-error-save` has a `detail`, `{ message, data, errors, status }`, with the message of the server.

### Changed

- It needs `@dile/ui` 4.10.0 or later (peer dependency). Update both packages together.
- `CrudConfigBuilder`: the config is merged the first time `getConfig()` is called, instead of in the constructor. If you change the object you passed to it, do it before that call.

### Fixed

- `dile-crud-list`: the buttons to go to the previous and next page can be used with the keyboard and have an accessible name. Before, they only worked with a click.
- `dile-crud-item-actions`: the accessible names of the edit, delete and restore buttons are translated. Before, they were always in English. If your tests look for the buttons by name in another language, update them.
- `dile-crud-list`: the header of the actions column of the grid is translated, like "Acciones" in Spanish. Before, it was always "Actions". `grid.actionsColumnHeader` and `labels.actionsHeader` still replace it.
- Toolbar buttons: on narrow screens, the round icons use `--dile-on-crud-action-color`, as documented. Before, they were always white.
- `dile-crud-list`: after sorting a column of the grid (`config.grid.columns` or a `config.templates.grid` with `dile-data-grid`) with the keyboard, the focus goes back to the header of that column when the data arrives, instead of being lost while the list loads. It needs `@dile/ui` 4.10.0, which can sort the grid with the keyboard. It doesn't move the focus if the user has moved it in the meantime.
- `dile-crud-list`: after a load error, the list shows the items again as soon as a request succeeds (a refresh or a change of filters, keyword, sort or page size). Before, the error message stayed until the user clicked the retry button.
- `dile-relation-checker`: when saving fails, the checkbox goes back to its previous state. Before, it kept the state of the click and not even `refresh()` corrected it. Several changes in a row are now saved one by one, in order, instead of in parallel.

## 3.3.0 - 2026-12-17

### Added

- `dile-crud-list`: `--dile-crud-list-page-loading-opacity` custom property (default `0.5`): the opacity of the items while another page is loading.

### Fixed

- `dile-crud-list`: going to the next or previous page now shows that the list is working: the pagination shows a spinner with the loading text and the current items are dimmed until the new page arrives. Before, nothing changed until the server responded. The pagination buttons are disabled meanwhile, so repeated clicks no longer send duplicated requests.

## 3.2.3 - 2026-12-11

### Added

- `dile-crud-list`: `--dile-crud-list-padding` custom property (default `0 0 1rem 0`): the padding of the list, whose bottom space was fixed.
- `dile-crud-list-item`: `--dile-crud-list-item-last-line-separator` custom property: the bottom border of the last item. Set it to `none` to keep the line only between the items. Without it, the last item looks like the others.

### Changed

- `dile-ajax-form`: with `actionIcon` and `cancelIcon`, the actions are now native buttons (they were `<a href="#">` links), named by the text of the submit and cancel buttons. They are disabled while the form is being sent, like the buttons with text: before, a second click sent the form again.
- All the components: the internal icons come from `@dile/iconlib` instead of `@dile/icons`, with the same look.

## 3.2.2 - 2026-12-10

### Changed

- The npm package no longer includes the test files.

## 3.2.1 - 2026-12-10

### Added

- `dile-ajax-switch`: new `accessibleLabel` property, the accessible name of a switch whose labels only tell the state ("Yes" / "No"). It needs `@dile/ui` 4.2.1.

## 3.2.0 - 2026-12-08

### Added

- `placement` in the `insertOperation` and `updateOperation` config, and in `dile-modal-crud-insert` and `dile-modal-crud-update`: with `end` or `start`, the form is shown in a side sheet. It needs `@dile/ui` 4.1.

## 3.1.0 - 2026-12-07

### Added

- Image library of a REST resource: `dile-crud-image-library` (grid of images with upload, selection and deletion), `dile-crud-image-library-dialog` (modal to pick an image and save its alternative text, with the contract of the image dialog of `dile-editor`) and `createImageLibraryUploader()` (an `imageUploader` for `dile-editor` that uploads to the same resource). The REST contract is in the docs page "Image library". Import them from `@dile/crud/components/image-library/`.

## 3.0.0 - 2026-12-07

Major version (3.0.0): it needs `@dile/ui` 4 and renames the `title` property of four components. Follow the upgrade guide below, and the one of `@dile/ui` 4 (`packages/ui/CHANGELOG.md`).

### Upgrading from 2.x

#### `@dile/ui` and `@dile/iconlib` are peer dependencies

`@dile/ui` and `@dile/iconlib` are no longer in `dependencies`, but in `peerDependencies`: your project installs them, so the whole app shares one copy and the custom elements are registered once. Before, a version mismatch made npm install a second nested copy, and the elements of the copy that loaded first were used silently. Add them to your project if they are not there yet (npm 7+ and pnpm install peers automatically, Yarn doesn't):

```bash
npm i @dile/ui @dile/iconlib
```

#### `title` is now `heading`

The `title` property of these components was also the native `title` attribute of HTML, so the browser showed it as a tooltip over the whole component (over the whole CRUD, in `dile-crud`). It is renamed to `heading`, in the attribute (`heading="..."`) and in the property (`.heading=${...}`, `el.heading = ...`). Nothing else changes: same rendering and styles. The `insertWindowTitle`, `updateWindowTitle` and `helpTitle` labels of the configuration keep their names.

| Component | Before | Now |
|---|---|---|
| `dile-crud` | `title` | `heading` |
| `dile-crud-insert` | `title` | `heading` |
| `dile-crud-update` | `title` | `heading` |
| `dile-steps-form` | `title` | `heading` |

A `title` left on these elements is not an error: it becomes a plain native `title` again (a tooltip), and the component shows no heading. Search your templates for `<dile-crud title=`, `<dile-crud-insert title=`, `<dile-crud-update title=`, `<dile-steps-form title=` and for `.title` on these elements.

The components of `@dile/ui` that `@dile/crud` uses changed too (for example `dile-card`, `dile-modal-help` and `dile-confirm-text` use `heading` instead of `title`): see the upgrade guide of `@dile/ui` 4 if you use them in your forms or templates.

#### `customization.disableListWiewSwitch` is now `disableListViewSwitch`

The key of the resource configuration that hides the list/grid switch button had a typo. It is renamed to `customization.disableListViewSwitch`, and the old name is not read any more: a `disableListWiewSwitch: true` left in your configuration is ignored, and the switch button shows again when both views are configured. Search your configurations for `disableListWiewSwitch`.

#### Language of the texts

The `language` property of the components has no default value any more (it was `"en"`). When it is not set, the language is resolved from the page: the closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English. **On a page with `<html lang="es">`, the texts of the CRUD are now in Spanish.** Set `language="en"` to keep them in English. A `language` set on a component (also `"en"`) is handed to its form for the validation messages; without one, the form keeps the language of the page.

#### Import paths: always the full file

`package.json` no longer has `"main": "index.js"`: that file never existed, so `import '@dile/crud'` failed anyway. Import each module by its full path, with the extension. The paths without `.js` and the directory paths (`@dile/crud/lib/CrudConfigBuilder`) only worked because bundlers like Vite or webpack complete them: Node in ESM mode, browsers with import maps and some CDNs don't. They still work with those bundlers, but the docs and demos now use the full paths, which work everywhere:

| Before | Now |
|---|---|
| `@dile/crud/lib/CrudConfigBuilder` | `@dile/crud/lib/CrudConfigBuilder.js` |
| `@dile/crud/components/single/crud-single` | `@dile/crud/components/single/crud-single.js` |

#### Removed duplicate entry points

Two files of `components/crud/` only repeated the registration of another file, and are removed:

| Removed | Use instead |
|---|---|
| `@dile/crud/components/crud/crud-single.js` | `@dile/crud/components/single/crud-single.js` (`dile-crud-single`) |
| `@dile/crud/components/crud/delete-action.js` | `@dile/crud/components/action/crud-delete-action.js` (`dile-crud-delete-action`) |

### Changed

- The icon properties that took a Lit template (`icon` of `dile-crud-list-options`, `listIcon` of `dile-many-relation`, `actionIcon` and `cancelIcon` of `dile-ajax-form`, `openModalIcon` of `dile-modal-crud-insert` / `dile-modal-crud-update`) also accept a `"family.name"` string of `@dile/iconlib`, as the `icon` of `dile-icon` in `@dile/ui` 4. Import the module of the icon.
- The buttons with an icon (insert and list/grid switch of `dile-crud`, edit of `dile-crud-single`, `dile-crud-list-options`, `dile-crud-select-all` and the open button of `dile-modal-crud-insert` / `dile-modal-crud-update`) are `dile-button` instead of the deprecated `dile-button-icon` of `@dile/ui` 4. The `--dile-button-icon-*` custom properties keep working. Only the default hover color of the icon changes: it follows the hover text color of the button (`--dile-button-hover-text-color`, then `--dile-on-primary-light-color`) instead of `--dile-on-primary-light-color`, then `#888`. If you style these buttons with a `dile-button-icon` selector in your CSS, use `dile-button`.
- `@dile/icons` is declared as a dependency: some components import it, and it only resolved because `@dile/ui` installed it.
- Needs `@dile/ui` 4. `dile-data-grid` no longer dispatches `item-checkbox-changed`: `dile-crud-list` listens to `dile-data-grid-item-selected` from the grid (`config.grid.columns` or a `dile-data-grid` in `templates.grid`) and dispatches `item-checkbox-changed` (`detail`: `{ checked, itemId }`) itself, so `dile-crud` and your listeners keep working. `dile-crud-list-item` still dispatches `item-checkbox-changed`.
- `dile-select-ajax-simple` overrides `emitChange()` instead of the deprecated `emmitChange()` of `@dile/ui` 4. If you extend it and override `emmitChange()`, rename your override to `emitChange()`.
- `dile-ajax`: the `errors` of `ajax-error` (400 and 422) are `{ field: message }`, read with the new `responseAdapter` property (`ResponseApiAdapter` by default), the same shape `dile-ajax-form` uses. Laravel arrays keep their first message. To read every message of a field, as before, use `detail.data.errors`. The `getValidationErrors` property is deprecated, and still wins over the adapter when set.
- `dile-ajax-form`, `dile-step-form` and `dile-crud-actions` pass their `responseAdapter` to their inner `dile-ajax`.
- `dile-ajax`: the `message` of `ajax-error` is read with `responseAdapter.getMessage()` for every error status, with the translated message of the status as fallback. With the default adapter nothing changes. If the adapter throws, `ajax-error` is still dispatched with the default values and a warning is logged.

### Added

- `dile-steps-form`: `validatePreviousSteps` property. The last step is only saved (not with the alternative exit) when the forms of the previous steps are valid; otherwise the first invalid step is shown with its errors. Off by default. `dile-step-form` gets the `endValidator` property it relies on.
- `dile-steps-form` shows a feedback message ("Check the highlighted fields", translated with the new `step_invalid` key) when a step is not saved because its form is not valid.
- `dile-relation-checker`: `--dile-relation-checker-*` custom properties. The old `--relation-checker-*` names still work as fallbacks.

### Fixed

- The default batch action (`DeleteAction` of `config.actions.list`) showed "Delete" in every language. It has no `label` in the default configuration any more, and `dile-crud-actions` / `dile-crud-single-action-dispatcher` show the translated `delete_label` for a `DeleteAction` without one. A `label` you set is kept.
- `components/item-restore/index.js` exports `DileCrudItemRestore`. It re-exported a `DileCrudItemDelete` from a file that does not exist, so importing it failed.
- `dile-relation-checker`: `--relation-checker-title-color` had no effect (invalid CSS).
- `dile-crud-list`: `--dile-crud-data-grid-margin-top` had no effect (invalid CSS). The documented 0.25rem top margin of the data grid is applied now.
- `dile-crud-page-size`: the label of the select was always in Spanish. It is translated now (`page_size_label` key).
- `dile-crud-list`: `setPageSize()` stores the page size as a number (the `page-size-changed` event still sends a string).

## 2.18.0 - 2026-11-29

### Changed

- `dile-ajax-form`, `dile-crud-actions` and `dile-steps-form` hand their language to the form as soon as they get it, so live and submit validation use the same language. The default English of the CRUD components is not handed any more, so the forms keep the language of the page.
- Server validation errors are normalized to `{ field: 'message' }` (`ResponseApiAdapter`), like client errors.
- `dile-ajax-form` reveals the fields with server errors inside collapsed containers (`dile-reveal`).

## 2.17.0 - 2026-11-29

Frontend validation. Needs `@dile/ui` 3.24.0.

### Added

- The CRUD forms (`dile-ajax-form`, so `dile-crud-insert` and `dile-crud-update`, the action forms of `dile-crud-actions` and the steps of `dile-steps-form`) call `validate()` on their form before sending it. `dile-ajax-form` has a new `skipValidation` property.
- `config.validation` in the resource configuration: rules for `insert`, `update` and each action, plus `messages`. The CRUD hands them to the form with `setValidationSchema()`.
- `dile-select-ajax-simple` is now form-associated and sends its value in a native `<form>`.

### Changed

- Forms with a datepicker, time-picker, input-mask or input-phone now block the submit of invalid values on the client. Use `novalidate` on the form or `skipValidation` on `dile-ajax-form` to keep the old behavior.
