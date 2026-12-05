# Review of @dile/editor: proposed improvements

## Context

`@dile/editor` (`packages/editor/`) publishes `dile-editor`, a form-associated Markdown field with two views: a WYSIWYG editor built on ProseMirror (`prosemirror-markdown` schema, parser and serializer) and a plain Markdown `<textarea>`. Main files:

- `src/DileEditor.js`: the public element (`DileEditorDraftMixin(DileI18nMixin(DileNativeValidity(DileEmmitChange(LitElement))))`).
- `src/dile-editor-markdown.js`: internal light-DOM element that owns the ProseMirror `EditorView`.
- `src/prosemirror/menu-plugin.js`: ProseMirror plugin that creates `dile-editor-toolbar` by hand and inserts it before `view.dom`.
- `src/dile-editor-toolbar.js`, `src/dile-editor-toolbar-item.js`, `src/prosemirror/menu-items.js`, `src/prosemirror/toolbar-item.js`: toolbar, its items and the `ToolbarItem` classes used by `additionalCommands`.
- `src/dile-editor-link-dialog.js`, `src/dile-editor-image-dialog.js`: link / image dialogs (a `dile-menu-overlay` per toolbar item).
- `src/DileEditorDraftMixin.js` + `src/draft-storage.js`: draft autosave in `localStorage`.
- `src/i18n/en.js`, `src/i18n/es.js`, `src/translationService.js`.

Docs: `docs/components/dile-editor.md`. Demo: `demos/editor/dile-editor.html`. Tests: `packages/editor/editor.spec.js`, `src/*.spec.js`, `src/prosemirror/*.spec.js`, `src/draft-storage.test.js`.

This file collects the findings of a review of the whole package. Each item can be split into its own backlog file when work starts on it. Follow the repo rules for every change: update the JSDoc (it feeds `custom-elements.json`), the docs page, the demo and the component tests in the same change.

---

## 1. Bugs

Resolved: slot content escaping and indentation, `viewSelected` from code, native form reset, label association (`aria-labelledby` on the textarea and the rich editor surface), `language` / `disableToolbarItems` / `additionalCommands` changes after initialization, undo history kept on content updates, untranslated texts (headings, dialog fields).

---

## 2. Toolbar and dialogs accessibility

Resolved: toolbar items are `<button>`s with translated names, shortcut tooltips, `aria-pressed` (marks) and `aria-disabled`; `role="toolbar"` with roving tabindex; `ToolbarItem` `label` / `shortcut` / `mark` options; link and image dialogs with labels, focus on open, Enter / Escape, focus back to the editor and no empty URL; default `aria-label`, `aria-invalid` and `aria-describedby` on both views. Still open from this review: the dialogs are rendered inside their toolbar item (one overlay per item), to revisit with the toolbar refactor (5.2).

---

## 3. Form field parity with the rest of @dile/ui

Resolved: `disabled` (reflected, also from a disabled `<fieldset>` / form through `formDisabledCallback`), `readonly` and `placeholder` on both views (ProseMirror `editable` and a placeholder decoration plugin, `aria-disabled` / `aria-readonly` / `aria-placeholder`, toolbar hidden while not editable); `--dile-editor-min-height` / `--dile-editor-max-height` shared by both views with internal scroll; colors default to the theme tokens, inherited font (`--dile-editor-font-family`), new custom properties for the toolbar border, separator, disabled icons and block selector text, and `::part`s (`label`, `field`, `views-nav`, `toolbar`, `content`, `textarea`). Not done: an option for a vertically resizable textarea.

---

## 4. Editing features

Resolved (4.1–4.4): Markdown input rules (`# `…`###### `, `* ` / `- ` / `+ `, `1. `, `> `, three backticks, `**bold**` / `__bold__`, `*italic*` / `_italic_`, `` `code` ``) that follow the enabled toolbar options (`src/prosemirror/input-rules.js`, reconfigured when the config changes); toolbar items `blockquote`, `horizontal_rule`, `sink` and `h5` / `h6` in the block selector, Tab / Shift-Tab in lists only; link dialog that inserts at the cursor (Text field), edits the link at the cursor and rejects unsafe URLs (`src/url-utils.js`, also in the image dialog); `pasteMarkdown`, `imageUploader` with the cancelable `dile-editor-image-upload` and `dile-editor-image-upload-error` events (paste, drop and a file field in the image dialog), `dropCursor()` and `gapCursor()`. Also `Mod-k` opens the link dialog, the blockquote button (and `Ctrl->`) is a toggle that lifts the selection out of the quote, and the selection stays highlighted while a toolbar dialog is open.

### 4.5 GFM extensions (later)

The parser is plain CommonMark (`defaultMarkdownParser`): strikethrough, tables and task lists are lost or escaped. Evaluate a custom schema + `MarkdownParser` with markdown-it plugins, starting with strikethrough (small) and leaving tables for a separate item. This changes the round trip contract tested in `src/prosemirror/markdown-roundtrip.spec.js`, so it must be opt-in or a major version.

---

## 5. Architecture and performance

### 5.1 Markdown serialized on every transaction

`dispatchTransaction` serializes the whole document and dispatches `dile-editor-change` for every transaction, including selection changes; `DileEditor.updateValue` then writes the textarea. On long documents every cursor move costs a full serialization. Serialize only when `transaction.docChanged` (and maybe debounce the textarea sync, which is hidden anyway while in design view). The `editorMarkdown` getter used by `isValueExternalyUpdated` also serializes on every `value` update: cache the last serialized value instead.

### 5.2 Toolbar created outside Lit

`menuPlugin` creates `dile-editor-toolbar` with `document.createElement` and inserts it next to `view.dom`, and recomputes all items in `update()` by reassigning arrays. Render the toolbar from `dile-editor-markdown`'s template (it already renders in light DOM) and pass the `EditorView` to it; the plugin only needs to notify state changes. Today `dile-editor-markdown.updated()` forwards `language`, `_menuConfig` and `additionalCommands` to the toolbar by hand, and `updateToolbarVisibility()` toggles its `hidden` attribute when the editor is disabled / readonly; with the toolbar in the template they are plain bindings, and the `parentElement.querySelector` lookup disappears.

### 5.3 Dependencies

- `prosemirror-inputrules`, `prosemirror-dropcursor`, `prosemirror-gapcursor` and `prosemirror-model` are now direct dependencies (4.x). `prosemirror-example-setup` is only used for `buildKeymap` and pulls `prosemirror-menu`, which we do not use: copy the small keymap into the package and drop the dependency.

### 5.4 Naming and cleanup

- `toolbar-item.js`: `ToolbarImage` is created with `command: linkCommand`, which is never used; commented code in `ToolbarImage.checkActive` and `doLinkCommand`.
- `README.md`: title says `@dile/dile-editor` and "Docs an demos".
- `DileEditorImageDialog` is public (documented for custom `ToolbarImage` commands) while `DileEditorLinkDialog` is `@internal`; make both consistent.

### 5.5 Languages

Only `en` and `es`. Other localized components support at least `ca`, `fr` and `de` (see `dile-date-range-picker`). Add them once the new keys of 2.1 exist, and make `translationService.importLanguage` fall back to English for unknown languages instead of throwing.

---

## 6. Tests and docs to add with the changes

- Done with sections 2–4: toolbar keyboard use, dialogs, `disabled` / `readonly`, placeholder, sizing, theme, input rules, new commands, links, paste and image upload tests (`src/dile-editor-markdown-editing.spec.js`, `src/url-utils.test.js`), and their docs.
- Add tests and docs with each remaining item (4.5, 5.x).

## Suggested order

1. ~~Toolbar accessibility 2.1–2.3~~ (done).
2. ~~`disabled` / `readonly` / `placeholder` and theme tokens (3.x)~~ (done).
3. ~~Input rules, missing commands, link editing and paste/upload (4.1–4.4)~~ (done). New `ToolbarItem`s need a `label` translation key, a `shortcut` when they have one, and `mark` when they toggle a mark.
4. Performance fix 5.1.
5. Toolbar refactor 5.2 (also move the link / image dialogs out of the toolbar items).
6. GFM extensions (4.5) as a separate, versioned decision.
