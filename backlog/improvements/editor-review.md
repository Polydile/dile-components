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

Resolved: toolbar items are `<button>`s with translated names, shortcut tooltips, `aria-pressed` (marks) and `aria-disabled`; `role="toolbar"` with roving tabindex; `ToolbarItem` `label` / `shortcut` / `mark` options; link and image dialogs with labels, focus on open, Enter / Escape, focus back to the editor and no empty URL; default `aria-label`, `aria-invalid` and `aria-describedby` on both views. The dialogs are now one per editor, rendered by the toolbar (5.2).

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

Resolved: the Markdown is serialized and `dile-editor-change` dispatched only when the document changes (selection changes still update the toolbar), with the last serialization cached for `editorMarkdown`; `dile-editor-toolbar` is rendered by `dile-editor-markdown`'s template with plain bindings (the plugin only notifies view updates) and renders one shared link dialog and one image dialog, opened next to their button (`dialogTemplate` still opens the item's own dialog); `prosemirror-example-setup` replaced by `src/prosemirror/keymap.js`; cleanup (`ToolbarImage` / `ToolbarLink` without `command`, README, both dialogs `@internal`); `ca`, `fr` and `de` translations, unknown languages fall back to English. Not done: debouncing the hidden textarea sync, as its cost is a string assignment, not a serialization.

---

## 6. Tests and docs to add with the changes

- Done with sections 2–4: toolbar keyboard use, dialogs, `disabled` / `readonly`, placeholder, sizing, theme, input rules, new commands, links, paste and image upload tests (`src/dile-editor-markdown-editing.spec.js`, `src/url-utils.test.js`), and their docs.
- Done with section 5: `src/dile-editor-markdown-architecture.spec.js` (change events and serialization cache, toolbar bindings, shared dialogs and custom `dialogTemplate`, keymap, languages) and the docs.
- Add tests and docs with 4.5 when it is done.

## Suggested order

1. ~~Toolbar accessibility 2.1–2.3~~ (done).
2. ~~`disabled` / `readonly` / `placeholder` and theme tokens (3.x)~~ (done).
3. ~~Input rules, missing commands, link editing and paste/upload (4.1–4.4)~~ (done). New `ToolbarItem`s need a `label` translation key, a `shortcut` when they have one, and `mark` when they toggle a mark.
4. ~~Performance fix 5.1 and toolbar refactor 5.2, dependencies, cleanup and languages (5.x)~~ (done).
5. GFM extensions (4.5) as a separate, versioned decision.
