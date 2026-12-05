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

### 4.1 Markdown input rules

`prosemirror-example-setup` is already a dependency, but only `buildKeymap` is used. Typing `# `, `* `, `1. `, `> ` or ```` ``` ```` does nothing in the rich view. Add `buildInputRules(schema)` (or our own rules from `prosemirror-inputrules`), plus mark rules for `**bold**`, `*italic*` and `` `code` ``. Probably the biggest UX gain for a Markdown editor.

### 4.2 Missing toolbar commands for nodes the schema already supports

The `prosemirror-markdown` schema has `blockquote`, `horizontal_rule` and `hard_break`, and `prosemirror-schema-list` exports `sinkListItem` (imported in `markdown-commands.js` but unused). Add toolbar items, all disableable through `disableToolbarItems`: blockquote, horizontal rule, indent list item (sink), and keep `lift`. Also h5/h6 in the block selector (disabled by default if too long?). Add Tab / Shift-Tab in lists (sink / lift) — today only `Mod-[` / `Mod-]`.

### 4.3 Insert a link with no selection, edit an existing link

`ToolbarLink.checkActive` disables the button when the selection is empty, and the dialog `title` field sets the link `title` attribute, not its text. Allow inserting a link at the cursor (add a "Text" field used when the selection is empty) and, when the cursor is inside a link, open the dialog filled with its `href`/`title` to edit it (today only "remove link" is offered). Consider a URL sanitizer (reject `javascript:`) since the Markdown is often rendered elsewhere.

### 4.4 Paste and drop

- Pasting Markdown text in the rich view inserts it as literal text. Add a `clipboardTextParser` that parses plain text as Markdown (maybe behind an option).
- Pasting/dropping image files does nothing. Add an opt-in upload hook: a cancelable `dile-editor-image-upload` event or an `imageUploader` function property `(file) => Promise<url>`; the editor inserts the image with the returned URL. Same hook could be used by the image dialog (file input).
- Add `dropCursor()` and `gapCursor()` plugins (from `prosemirror-dropcursor` / `prosemirror-gapcursor`, already transitive deps of `prosemirror-example-setup`) to place the cursor around images and rules.

### 4.5 GFM extensions (later)

The parser is plain CommonMark (`defaultMarkdownParser`): strikethrough, tables and task lists are lost or escaped. Evaluate a custom schema + `MarkdownParser` with markdown-it plugins, starting with strikethrough (small) and leaving tables for a separate item. This changes the round trip contract tested in `src/prosemirror/markdown-roundtrip.spec.js`, so it must be opt-in or a major version.

---

## 5. Architecture and performance

### 5.1 Markdown serialized on every transaction

`dispatchTransaction` serializes the whole document and dispatches `dile-editor-change` for every transaction, including selection changes; `DileEditor.updateValue` then writes the textarea. On long documents every cursor move costs a full serialization. Serialize only when `transaction.docChanged` (and maybe debounce the textarea sync, which is hidden anyway while in design view). The `editorMarkdown` getter used by `isValueExternalyUpdated` also serializes on every `value` update: cache the last serialized value instead.

### 5.2 Toolbar created outside Lit

`menuPlugin` creates `dile-editor-toolbar` with `document.createElement` and inserts it next to `view.dom`, and recomputes all items in `update()` by reassigning arrays. Render the toolbar from `dile-editor-markdown`'s template (it already renders in light DOM) and pass the `EditorView` to it; the plugin only needs to notify state changes. Today `dile-editor-markdown.updated()` forwards `language`, `_menuConfig` and `additionalCommands` to the toolbar by hand, and `updateToolbarVisibility()` toggles its `hidden` attribute when the editor is disabled / readonly; with the toolbar in the template they are plain bindings, and the `parentElement.querySelector` lookup disappears.

### 5.3 Dependencies

- Depending on `prosemirror-example-setup` pulls `prosemirror-menu` and other packages we do not use. Depend directly on `prosemirror-inputrules`, `prosemirror-dropcursor`, `prosemirror-gapcursor` and copy the small keymap we need, or keep the package but use more of it (4.1, 4.4). Decide one way.
- `prosemirror-model` is not imported today; if 4.x needs it, add it as a direct dependency.

### 5.4 Naming and cleanup

- `toolbar-item.js`: `ToolbarImage` is created with `command: linkCommand`, which is never used; commented code in `ToolbarImage.checkActive` and `doLinkCommand`.
- `README.md`: title says `@dile/dile-editor` and "Docs an demos".
- `DileEditorImageDialog` is public (documented for custom `ToolbarImage` commands) while `DileEditorLinkDialog` is `@internal`; make both consistent.

### 5.5 Languages

Only `en` and `es`. Other localized components support at least `ca`, `fr` and `de` (see `dile-date-range-picker`). Add them once the new keys of 2.1 exist, and make `translationService.importLanguage` fall back to English for unknown languages instead of throwing.

---

## 6. Tests and docs to add with the changes

- Component tests for: input rules (4.1). (Toolbar keyboard use, dialogs, `disabled` / `readonly`, placeholder, sizing and theme tests were added with sections 2 and 3.)
- Docs page: document the new toolbar option names and the image upload hook. Add the input rules (4.1) and new commands (4.2) to the "Keyboard and accessibility" section, which already has the shortcuts table.

## Suggested order

1. ~~Toolbar accessibility 2.1–2.3~~ (done).
2. ~~`disabled` / `readonly` / `placeholder` and theme tokens (3.x)~~ (done).
3. Input rules and missing commands (4.1, 4.2), performance fix 5.1. New `ToolbarItem`s need a `label` translation key, a `shortcut` when they have one, and `mark` when they toggle a mark.
4. Toolbar refactor 5.2 (also move the link / image dialogs out of the toolbar items), link editing and paste/upload (4.3, 4.4).
5. GFM extensions (4.5) as a separate, versioned decision.
