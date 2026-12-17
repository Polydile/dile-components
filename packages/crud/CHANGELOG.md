# Changelog of @dile/crud

Notable changes of the package. Older versions are only recorded in the git history.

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
