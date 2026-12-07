---
layout: layout.html
title: Upgrading to Dile Components 4
hasMarkdown: true
markdownFolder: general
---

# Upgrading to Dile Components 4

In December 2026 the packages of the library were released together with new major versions. They fix names that could only be fixed by breaking compatibility, translate the default texts and make `@dile/ui` and `@dile/iconlib` peer dependencies, so the whole app shares one copy of each.

| Package | Before | Now | Upgrade guide |
|---|---|---|---|
| `@dile/ui` | 3.x | 4.0.0 | [CHANGELOG of @dile/ui](https://github.com/Polydile/dile-components/blob/master/packages/ui/CHANGELOG.md) |
| `@dile/crud` | 2.x | 3.0.0 | [CHANGELOG of @dile/crud](https://github.com/Polydile/dile-components/blob/master/packages/crud/CHANGELOG.md) |
| `@dile/utils` | 3.x | 4.0.0 | [CHANGELOG of @dile/utils](https://github.com/Polydile/dile-components/blob/master/packages/utils/CHANGELOG.md) |
| `@dile/editor` | 3.x | 4.0.0 | [CHANGELOG of @dile/editor](https://github.com/Polydile/dile-components/blob/master/packages/editor/CHANGELOG.md) |
| `@dile/lib` | 1.x | 2.0.0 | [CHANGELOG of @dile/lib](https://github.com/Polydile/dile-components/blob/master/packages/lib/CHANGELOG.md) |
| `@dile/viewer` | 0.x (`@dile/pdf-viewer`) | 1.0.0 | [CHANGELOG of @dile/viewer](https://github.com/Polydile/dile-components/blob/master/packages/viewer/CHANGELOG.md) |
| `@dile/scanner` | 0.4 | 0.5.0 | [CHANGELOG of @dile/scanner](https://github.com/Polydile/dile-components/blob/master/packages/scanner/CHANGELOG.md) |
| `@dile/iconlib` | 2.1 | 2.2.0 | No breaking changes |
| `@dile/validation` | 0.1 | 0.2.0 | No breaking changes |

Each `CHANGELOG.md` is also inside the installed package: `node_modules/@dile/ui/CHANGELOG.md`.

## Step by step

### 1. Update every package at once

The new versions of crud, utils, editor, lib, viewer and scanner need `@dile/ui` 4, so update them together. `@dile/ui` and `@dile/iconlib` are now peer dependencies: install them in your project if they are not there yet (npm 7+ and pnpm install peers automatically, Yarn doesn't).

```bash
npm i @dile/ui@^4 @dile/iconlib
```

Then update the packages you use, for example:

```bash
npm i @dile/crud@^3 @dile/utils@^4
```

### 2. Follow the guide of `@dile/ui` first

The other packages build on `@dile/ui`, so most changes come from it. Search your code (JavaScript, HTML templates and CSS) for every old name of its guide. The main changes:

- **Events start with `dile-`**: `overlay-opened` is `dile-overlay-opened`, `enter-pressed` is `dile-enter-pressed`... Most old names are still dispatched during 4.x (deprecated); a few were renamed outright.
- **`title` is now `heading`** in the components where it set a heading (cards, accordion item, confirm, info box, modal help...). A `title` property showed the native tooltip over the whole component.
- **Default texts follow the language of the page**: the closest `lang` attribute, `setDefaultLanguage()`, the `lang` of the document, then English. On a page with `<html lang="es">` the components show their texts in Spanish. Set `language="en"` to keep them in English.
- **Import paths always end in `.js`**: `@dile/ui/components/button/button.js`, not `.../button/button`.
- **Icons**: the `icon` properties take a `"family.name"` string of `@dile/iconlib` (`icon="lucide.house"`, importing its module) or a Lit template.
- **Renamed and removed CSS custom properties**, misspelled names fixed and removed components (`dile-web-visor`, `dile-input-contact`).

### 3. Follow the guide of each other package

- **`@dile/crud`**: `title` is now `heading` in four components, `disableListWiewSwitch` is now `disableListViewSwitch`, its texts follow the language of the page and some duplicate entry points were removed.
- **`@dile/utils`**: the country, phone prefix, phone and duration components follow the language of the page, the date pickers take their default `locale` from the page too (so the date format can change), and only `country-select.js` registers `dile-country-select`.
- **`@dile/editor`**: the interface follows the language of the page, the events of the link and image dialogs are renamed (`dile-editor-link-dialog-accept`, `dile-editor-image-dialog-accept`) and the misspelled `--dile-editor-code-bakground-color` is removed.
- **`@dile/lib`**: `@reduxjs/toolkit` is a peer dependency, each piece has its own entry point (`@dile/lib/state.js`, `@dile/lib/router.js`...) and `dile-router-link` renames `title` to `pageTitle`.
- **`@dile/viewer`**: it replaces `@dile/pdf-viewer` (deprecated on npm). The viewers follow the language of the page and `dile-pdf-viewer` has no default `filename`.
- **`@dile/scanner`**: its texts follow the language of the page (Spanish on Spanish pages, `labels` still win) and `open()` returns a promise.

### 4. Check the deprecations

Some old names keep working during 4.x and will be removed in the next major version: the old event names, a few property aliases and `dile-button-icon` (use `dile-button`, whose `icon` accepts the same values). They are listed in the "Deprecated" section of the guide of `@dile/ui`. Replacing them now makes the next upgrade easier.
