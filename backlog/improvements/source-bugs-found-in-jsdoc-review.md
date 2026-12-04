# Source bugs found while writing the Custom Elements Manifest JSDoc

## Problem

The commit "Complete the JSDoc that feeds the Custom Elements Manifest" (`c7294a6ca`) reviewed every component to document its API. That change was comments only, so the bugs it found in the code were left as they were. They are listed here, grouped by kind, with how sure we are of each one.

When fixing one, update its JSDoc, its docs page and its spec in the same change (see `AGENTS.md`). The JSDoc of some of these components currently describes the buggy behavior on purpose (it follows the source), so it has to change with the fix.

Docs-only mismatches are in `docs-source-mismatches.md`, next to this file.

## Broken code

### `dile-textarea` uses members that do not exist (sure)

- File: `packages/ui/components/textarea/src/DileTextarea.js` (`render()`, around lines 178-187).
- The template reads `this.disableAutocomplete`, `this.labelRight`, `this._lookForEnter`, `this.doBlur` and `this.doFocus`. None of them is declared in `DileTextarea` or in its mixins (`DileNativeValidity`, `DileEmmitChange`). They were copied from `DileInput` (`packages/ui/components/input/src/DileInput.js`), which defines them.
- Effect today: `autocomplete` is always `"on"`, the `labelright` span is never rendered, and the `@keypress`, `@blur` and `@focus` listeners are bound to `undefined` (no-ops).
- Expected fix: decide which features the textarea should have. Either declare and implement them (e.g. `disableAutocomplete` and `labelRight` properties, `doBlur`/`doFocus` hooks), or remove them from the template. Enter must not submit from a textarea, so `_lookForEnter` should most likely just go. Add tests for whatever stays.

### `packages/crud/components/crud/crud-single.js` imports a file that does not exist (sure)

- It imports `./src/DileCrudSingle.js`, but `packages/crud/components/crud/src/` only has `DileCrud.js`. The real class is in `packages/crud/components/single/src/DileCrudSingle.js`, registered by `packages/crud/components/single/crud-single.js` (identical code, correct path).
- Anyone importing `@dile/crud/components/crud/crud-single.js` gets a module-not-found error. Nothing in the repo imports it.
- Expected fix: delete the file (the right entry point is `components/single/crud-single.js`), or make it re-export the right one if we want to keep the path for compatibility. Check the published `exports` before deleting.

## Invalid CSS (sure)

These declarations are invalid, so the browser drops them and the custom property they mention has no effect.

- `packages/crud/components/relation-checker/src/DileRelationChecker.js` line 33: `color: #303030(--relation-checker-title-color, #303030);`. Expected: `color: var(--relation-checker-title-color, #303030);`. Also check whether the property should be renamed to the `--dile-` prefix (and keep the old name as a fallback).
- `packages/crud/components/list/src/DileCrudDataGrid.js` line 22: `margin-top: var(--dile-crud-data-grid-margin-top: 0.25rem);` (colon instead of comma). Expected: `var(--dile-crud-data-grid-margin-top, 0.25rem)`. Note that fixing it adds a 0.25rem margin that is not applied today: check the CRUD list layout.
- `packages/ui/components/avatar/src/DileAvatar.js` line 35: `calc(var(--dile-avatar-size, 36px) - var(--dile-avatar-font-size-subtract, 14))`. `14` has no unit, so the `calc()` is invalid and the default font size is lost (unless the user sets `--dile-avatar-font-size` or a subtract value with a unit). Expected: `14px`. The JSDoc of `DileAvatar` currently tells users to give the value a unit; update it after the fix.

## Wrong texts

### `dile-confirm` default `cancelLabel` is `"Cancell"` (sure)

- `packages/ui/components/confirm/src/DileConfirm.js` line 96: `this.cancelLabel = "Cancell";`.
- Expected: `"Cancel"`. Update `packages/ui/components/confirm/confirm.spec.js` (line 20 expects `'Cancell'`) and `docs/components/dile-confirm.md` if it shows the default.

### `dile-crud-page-size-select` has a hard-coded Spanish label (sure)

- `packages/crud/components/ui/src/DileCrudPageSizeSelect.js` line 29: `label="Tamaño de página"`. Every other CRUD text goes through `DileI18nMixin` (`packages/crud/lib/DileI18nMixin.js`, translations in `packages/crud/lib/i18n/en.js` and `es.js`).
- It is used by `dile-crud-page-size` (`packages/crud/components/ui/src/DileCrudPageSize.js`), which already has `this.translations`.
- Expected fix: add a translation key (e.g. `page_size_label`) to every language file and either apply `DileI18nMixin` to the select or pass the label down from `DileCrudPageSize`.
- Related quirk, check while there: `page-size-changed` sends `pageSize` as a string (the value of the `<option>`), not a number.

## Behavior

### `dile-radio-group-dialog` fires its change events twice per selection (likely)

- `packages/ui/components/radio-group/src/DileRadioGroupDialog.js`, `selectItem(index)` (around line 271): sets `this.value`, then calls `this.emmitChange()` and `this.dispatchChangeEvent()`.
- Its parent `DileRadioGroup` (`packages/ui/components/radio-group/src/DileRadioGroup.js`, `updated()`, line 85) also calls `emmitChange()` and `dispatchChangeEvent()` whenever `value` changes after the first render.
- So a click or keyboard selection that changes the value should dispatch `element-changed` and `dile-radio-group-changed` twice each. Not confirmed with a running test.
- Expected fix: first add a test in `radio-group-dialog.spec.js` that counts the events per selection. If it confirms the bug, remove the two dispatch calls from `selectItem()` and let `updated()` do it (selecting the value that is already selected then fires nothing, the same as `dile-radio-group`).

### Small quirks found at the same time (sure, low priority)

Decide whether each one is intended; if so, document it, otherwise fix it.

- `dile-number-picker` (`packages/ui/components/number-picker/`): `dile-number-picker-value-changed` sends the value as a formatted string, not a Number, and also fires on the first render.
- `dile-menu-hamburger`: `dile-menu-hamburger-closed` fires on the first render.
- `dile-light-mode-switch`: its change event fires on the first render.
- `dile-crud-sort-form`: `sort-changed` does not bubble.
- `dile-crud-list`: `crud-pagination-prev` / `crud-pagination-next` do not bubble out of the list, though the docs list them as list events.
- `dile-ajax-change` and `dile-select-ajax-change` (`packages/crud/components/ajax/`): `requestApiAdapter` is declared but never used; the body is always `{ [dataFieldName]: value }`. `dile-ajax-switch` does use it.
- `DileAuthGuard` (`packages/lib`): `validateAdditionalRules()` is called with `state` but declared without parameters.
- `dile-pdf-viewer`: `src` is only loaded in `firstUpdated()`, so changing it later does nothing; `page-changed` is not fired when `page` is set directly.
- iconlib badges: they observe `rounded` but it has no visual effect; setting `icon` / `variant` as properties does not re-render.
- `dile-radio-group-dialog`: `--dile-radio-group-dialog-item-description-margin-top` is declared but never used.
- `dile-crud-list`: `--dile-crud-select-all-checkbox-color` is set but never read.

## Dead or hidden code

### `fct-country-select` is unused (sure)

- `packages/utils/components/country-select/fct-country-select.js`: a legacy country select with Spanish texts and a fixed `name`. It is not exported from the package index, has no docs page or demo, and nothing imports it. It still appears in `packages/utils/custom-elements.json`.
- Expected fix: delete the file (and check nothing outside the repo is expected to import it by path; it is a breaking change only for deep imports).

### `dile-input-contact` is deprecated

- Already tracked in `backlog/architecture/remove-dile-input-contact.md`. Its JSDoc keeps it public until that item is done.

### `dile-file-preview` is `@internal` but still exported (decision needed)

- `packages/ui/components/drop-file/src/DileFilePreview.js` is marked `@internal`, so the manifest leaves it out, because it has no docs page and is only used inside `dile-drop-file`.
- But `packages/ui/components/drop-file/index.js` still exports `DileFilePreview`, so it is reachable public API.
- Expected fix: choose one. Either make it public (remove `@internal`, document it in `docs/components/dile-drop-file.md` with its `--dile-file-preview-*` custom properties), or stop exporting it (breaking change for whoever imports it).

## Analyzer limits (not bugs, for reference)

These are limits of `@custom-elements-manifest/analyzer`, not of the components. Only fix them if they start to matter, in `custom-elements-manifest.config.mjs`:

- Inheritance across packages is not resolved: utils/crud/editor subclasses do not list the CSS custom properties and members of the `@dile/ui` class they extend.
- A subclass that overrides a property type keeps the parent's type (`icon` on `DileButtonIcon` and `DileCardSlide`).
- `DileHtmlTransform`'s reactive `init` property cannot be hidden.
- lib factories with two arrows (`(store) => (superclass) => class`) come out as `function`, not `mixin`.
