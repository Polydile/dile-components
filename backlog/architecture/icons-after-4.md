# Icons: pending work after @dile/ui 4.0

## Context

In @dile/ui 4.0 (December 2026) the `icon` properties were unified: every component that took a Lit template (`dile-icon`, `dile-chip`, `dile-card-slide`, `dile-modal-help`...) also accepts a `"family.name"` string of `@dile/iconlib`, so icons can be set from plain HTML. `dile-icon` renders strings with `dile-iconlib` and templates as before (`packages/ui/components/icon/src/DileIcon.js`). Templates stay supported for good: they are a type union, not an alias, and allow custom SVGs, logos and `<img>`. The defaults moved to strings of the same Material glyphs (`material.clear`, `material.info`, `material.arrow-drop-down`, `material.help`). `dile-iconlib` warns once per icon when its module is not imported (`packages/iconlib/src/DileIconWrapperBase.js`). `dile-button` accepts templates and `dile-button-icon` is deprecated.

The full analysis (inventory of icon props, how iconlib works, options) was done before 4.0; this file keeps the work that did not need a major version. None of it is breaking: do it in 4.x minors, except where noted.

## Pending work

### 1. Remove the manual import toll: an icon loader (minor of @dile/iconlib)

Today a `"family.name"` string doesn't load its icon: the app imports `@dile/iconlib/<family>-icons/<name>.js` by hand. Add a loader the app registers once, e.g. `setIconLoader((family, name) => import(...))` in `@dile/iconlib`. `dile-iconlib` calls it for icons whose element is not defined, before the warning. Icon elements upgrade by themselves when their module loads, so no re-render is needed.

- Ship recipes in the docs (and maybe ready-made loaders):
  - CDN / no bundler / import maps: `import(new URL(`../${family}-icons/${name}.js`, import.meta.url))`.
  - Vite: `import.meta.glob` over an explicit list or a folder (warn about the size of a whole family).
  - webpack: `import()` with `webpackInclude`.
- Do **not** make automatic loading the default inside iconlib: with Vite and webpack, an `import()` built from a variable turns into a chunk per icon over ~25,000 icons (~21 MB), and Vite's dev pre-bundling may pull them all. The code of the loader must not be reachable from the main modules of iconlib. An opt-in loader for unbundled / CDN setups is fine.
- Keep the reserved space while loading (already done) to avoid layout jumps.

### 2. Move the internals from `@dile/icons` to iconlib strings

About 50 source files import `@dile/icons` (ui, crud, editor, lib). `@dile/utils` is done: since 4.0 it uses iconlib strings and no longer depends on `@dile/icons`. Replace the templates with `"family.name"` strings of the same Material glyphs, and check that they look the same (the color moves from `fill` to `currentColor`; check CSS that targets `path` or `svg`). Examples: the close icon of `dile-modal` (`packages/ui/components/modal/src/DileModal.js`), the info / warning / close icons of `dile-info-box`, the file icons of `dile-file-preview` (`fileIcon`), and the icons that `@dile/crud` passes to `dile-crud-list-options` and to `dile-button` (`DileCrudFilters.js`, `DileCrudSortForm.js`, `DileCrudPageSize.js`, `DileCrudActions.js`, `DileCrud.js`, `DileCrudSingle.js`, `DileCrudSelectAll.js`, `DileCrudPaginationNavButton.js`, `DileModalCrudOperationsMixin.js`). `draft` has no Material equivalent in iconlib (only `drafts`).

### 3. Stop using `dile-button-icon` internally

`dile-button-icon` is deprecated in 4.0 and is removed in the next major (`remove-4x-deprecated-names.md`), but `@dile/crud` still uses it: `DileCrud.js`, `DileCrudSingle.js`, `DileCrudList.js`, `DileCrudSelectAll.js` and `DileCrudItemActions.js`. Replace it with `dile-button` (same `icon`, which accepts templates) and check that the look and the CSS custom properties stay the same. It must be done before the removal. `@dile/ui` no longer uses it (`dile-modal-help` and `dile-order-switch` moved to `dile-button` in 4.0).

### 4. Optional, later

- A build plugin (separate package) that scans templates and HTML for `icon="family.name"` and adds the imports, like unplugin-icons: no runtime cost and no flash.
- iconlib 3.0 (a major of iconlib): a data registry (`registerIcon('lucide.timer', svg)` and one renderer) instead of ~25,000 custom element definitions. Lighter modules and a cheaper lookup.
- In @dile/ui 5.0: drop `@dile/icons` from the dependencies of `@dile/ui` once nothing imports it, and deprecate it on npm.
