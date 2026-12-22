# Changelog of @dile/editor

Notable changes of the package. Older versions are only recorded in the git history.

## Unreleased

### Fixed

- `dile-editor`: the toolbar buttons wrap onto more lines when the editor is narrow, instead of overflowing it.

## 4.1.2 - 2026-12-11

### Changed

- The internal icons come from `@dile/iconlib` instead of `@dile/icons`, with the same look. The `icon` of the default toolbar items is a `"material.name"` string. `@dile/iconlib` is now a peer dependency, as it already was of `@dile/ui` 4.

## 4.1.1 - 2026-12-10

### Changed

- The npm package no longer includes the test files.

## 4.1.0 - 2026-12-09

### Added

- The `@dile/editor` entry point exports the toolbar extension API: `ToolbarItem`, `ToolbarLink`, `ToolbarImage`, the ProseMirror commands of the default options (`boldCommand`, `headingCommandCreator`, `setLinkCommand`...) and the `DileEditorImageDialog` / `DileEditorLinkDialog` classes. Import them from `@dile/editor` instead of the `src/` paths, which keep working.
- `errored` is reflected as an attribute, like in `dile-textarea`: `dile-editor[errored]` works in CSS.
- `focus(options)` passes the options of `HTMLElement.focus()` to the Markdown textarea.
- CSS custom property `--dile-editor-views-nav-selected-background-color` (default `transparent`): background of the selected view tab. With a `transparent` line color, the selected tab looks like a pill.
- CSS custom property `--dile-editor-views-nav-tabs-margin` (default `0 0 0.3rem 0`): margin of the view tabs inside the views bar.
- CSS custom property `--dile-editor-views-nav-tab-padding` (default `8px 8px 2px 6px`): padding of each view tab.

### Fixed

- The image dialog opened with the URL and alt text of a cancelled use: now its fields are empty unless the selection is an image.
- The `dialogTemplate(language)` of a custom toolbar item received an empty string when `dile-editor` had no `language`: now it gets the language resolved from the page (and the later changes of `language`).
- `focus()` threw a `TypeError` when it was called before the first render: now it does nothing.

### Docs

- The `icon` of a `ToolbarItem` can also be the `"family.name"` string of an `@dile/iconlib` icon (`'lucide.house'`), as `dile-icon` renders it.

## 4.0.0 - 2026-12-07

Major version (4.0.0): it needs `@dile/ui` 4, renames the events of the link and image dialogs and removes a misspelled CSS custom property. Follow the upgrade guide below, and the one of `@dile/ui` 4 (`packages/ui/CHANGELOG.md`, "Upgrading from 3.x") if you use its components in your own code.

### Upgrading from 3.x

#### `@dile/ui` and `@dile/iconlib` are peer dependencies

`@dile/ui` is no longer in `dependencies`, but in `peerDependencies`: your project installs it, so the whole app shares one copy and its custom elements are registered once. `@dile/ui` 4 has `@dile/iconlib` as a peer dependency too (the toolbar icons are rendered by `dile-icon`, which uses it). Add both to your project if they are not there yet (npm 7+ and pnpm install peers automatically, Yarn doesn't):

```bash
npm i @dile/ui @dile/iconlib
```

`dile-editor` needs `@dile/ui` 4: it uses `DileEmitChange` / `emitChange()`, the new names of `DileEmmitChange` / `emmitChange()`. If you extend `dile-editor` and override `emmitChange()` (for example to add data to the `detail` of `element-changed`), rename your override to `emitChange()`, or it will not be called any more.

#### Language of the interface

The `language` property of `dile-editor` has no default value any more (it was `"en"`). When it is not set, it is resolved from the page: the closest `lang` attribute (or `DileForm` with a `language`), `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English. **On a page with `<html lang="es">`, the interface is now in Spanish** (also in Catalan, French or German with those `lang` values). Set `language="en"` to keep it in English.

#### Renamed events of the link and image dialogs

| Component | Before | Now |
|---|---|---|
| `dile-editor-link-dialog` | `accept-link-dialog` | `dile-editor-link-dialog-accept` (same `detail`: `{ url, title, text }`) |
| `dile-editor-image-dialog` | `accept-image-dialog` | `dile-editor-image-dialog-accept` (same `detail`: `{ src, alt }`) |

The old names are not dispatched nor listened to any more. They bubbled out of `dile-editor` every time a link or an image was inserted: now the toolbar stops them, so they do not leave the editor. If you listened to them on `dile-editor` or an ancestor, listen to `element-changed` instead. If a `ToolbarImage` or `ToolbarLink` item of your `additionalCommands` has a `dialogTemplate` with your own dialog, it must dispatch the new name (bubbling and composed), or the toolbar will not insert anything. Dialogs made with `dile-editor-image-dialog` / `dile-editor-link-dialog` need no change.

#### Removed CSS custom property

| Removed | Use instead |
|---|---|
| `--dile-editor-code-bakground-color` (misspelled name, read as a fallback since 3.3.0) | `--dile-editor-code-background-color` |

### Changed

- `dile-editor` no longer lets the events of its inner components out: the `dile-selected-changed` events of the view tabs and pages (also the initial one, 500ms after the first render), and the `dile-overlay-opened`, `dile-overlay-ready`, `dile-overlay-closed` events (and the deprecated `overlay-*` names) of the link and image dialogs. A listener of those events on an ancestor of the editor received them as if they came from your own components.
- `dile-editor-link-dialog` and `dile-editor-image-dialog` are documented (they were `@internal`), as the dialogs a `dialogTemplate` can render. The docs describe the contract of a custom dialog: the `id` of the item's dialog, an `open(view)` method and the accept event.

## 3.4.1 - 2026-12-06

No changes of its own: updated dependencies.

## 3.4.0 - 2026-12-05

Review of the editor: bugs, accessibility, form field parity and new editing features.

### Added

- Markdown input rules in the rich view (headings, lists, blockquote, code block, bold, italic, inline code), following the enabled toolbar options.
- Toolbar options `blockquote` (a toggle, also with <kbd>Ctrl</kbd>+<kbd>></kbd>), `horizontal_rule` and `sink`, `h5` / `h6` in the block selector, <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> in lists.
- <kbd>Mod</kbd>+<kbd>K</kbd> opens the link dialog. The link dialog inserts a link at the cursor, links the selected text or edits the link at the cursor.
- `pasteMarkdown` and `imageUploader` properties, with the `dile-editor-image-upload` and `dile-editor-image-upload-error` events.
- `disabled` (also from a disabled `<fieldset>` or form), `readonly`, `placeholder` and `resizable` properties. A native form reset restores the initial value, and the browser can restore the value of the form.
- `ToolbarItem` options `label`, `shortcut`, `mark` and `isPressed`.
- Catalan, French and German translations. Unknown languages fall back to English.
- CSS parts and more CSS custom properties, with theme token fallbacks.

### Changed

- The toolbar follows the WAI-ARIA toolbar pattern: buttons with translated names, shortcut tooltips, `aria-pressed` and a roving tabindex. The link and image dialogs work with the keyboard and reject unsafe URLs.
- One link dialog and one image dialog per editor, shared by the toolbar items.
- The Markdown is only serialized when the document changes. Content updates replace only the changed range and keep the undo history.

### Fixed

- The slot content keeps `>`, `<` and `&` and loses its common indentation.
- The view tabs follow `viewSelected` set from code, and `language`, `disableToolbarItems` and `additionalCommands` apply after initialization.
- The label names both views, and missing translations were added.

## 3.3.3 - 2026-12-04

No changes of its own: updated dependencies.

## 3.3.2 - 2026-12-04

No changes of its own: updated dependencies.

## 3.3.1 - 2026-12-04

The README links the `custom-elements.json` manifest for agents and editor tooling.

## 3.3.0 - 2026-12-04

### Added

- `custom-elements.json` ([Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest)) in the package, generated from the JSDoc of the components, and the `customElements` field in `package.json`.

### Changed

- `--dile-editor-code-bakground-color` is renamed to `--dile-editor-code-background-color`. The old name is still read as a fallback.

## 3.2.0 - 2026-12-03

### Added

- Draft autosave: `draft-key` (or `draft`, for a key generated from the page path and the field `name`), `draft-max-age` and `hide-draft-prompt` attributes, the `clearDraft()`, `hasDraft()`, `restoreDraft()` and `discardDraft()` methods and the `dile-editor-draft-found`, `dile-editor-draft-restored` and `dile-editor-draft-discarded` events.
- The README links the documentation for AI agents (`llms.txt`).

## 3.1.1 - 2026-11-29

No changes of its own: updated dependencies.

## 3.1.0 - 2026-11-29

Frontend validation. Needs `@dile/ui` 3.24.0.

### Added

- `required` property in `dile-editor`. It takes part in `DileForm.validate()` and in the validation of native `<form>` elements.
- The rich text view sets `role="textbox"`, `aria-multiline` and `aria-required`.
