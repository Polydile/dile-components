# dile-editor: pending improvements after @dile/editor 4.0

## Context

`dile-editor` (`packages/editor/`) is a Markdown form field with a rich view (ProseMirror) and a Markdown textarea. Before the 4.0 major (December 2026) it was reviewed against the conventions of @dile/ui 4 (see `packages/ui/CHANGELOG.md`, "Upgrading from 3.x"). The breaking items were done in 4.0: the dialog events renamed to `dile-editor-link-dialog-accept` / `dile-editor-image-dialog-accept` and stopped in the toolbar, the inner `dile-selected-changed` and overlay events stopped, and the misspelled `--dile-editor-code-bakground-color` removed. None of the items below is breaking: do them in 4.x minors or patches. Each one is independent.

Tests: `npx vitest run packages/editor` (component specs, `*.spec.js`) and `node --test packages/editor/src/*.test.js` (helpers). Keep the JSDoc (it feeds `custom-elements.json`, `npm run analyze` in `packages/editor`), `docs/components/dile-editor.md` and `packages/editor/CHANGELOG.md` in sync.

## 1. The image dialog keeps the values of a cancelled use (bug, patch)

`open(view)` in `src/dile-editor-image-dialog.js` only fills the URL and alt fields when the selection is an image node. `close()` does not empty them: only `accept()` does. So after Cancel or Escape, or after opening it on a selected image and cancelling, the next "Insert image" shows the old URL and alt text.

The link dialog (`src/dile-editor-link-dialog.js`) does not have the problem: `open()` always fills its fields from `getLinkDialogContext()`.

Fix: in `open()`, empty `srcInput` and `altInput` when the selection is not an image (also the error state, through `onUrlInput()`, which `openDialog()` already calls). Add a spec in `src/dile-editor-image-dialog.spec.js`: open, type a URL, close, open again with a text selection, the fields are empty.

## 2. Public entry point for the toolbar extension API (minor)

The docs (`docs/components/dile-editor.md`, "Adding Additional Options to the Editor Toolbar", "Custom dialogs" and the demo "Editor with new custom options") and `demos/editor/dile-editor.html` tell users to import internal paths:

- `@dile/editor/src/prosemirror/toolbar-item.js` (`ToolbarItem`, `ToolbarLink`, `ToolbarImage`)
- `@dile/editor/src/prosemirror/markdown-commands.js` (`boldCommand`, `headingCommandCreator`...)
- `@dile/editor/src/dile-editor-image-dialog.js` / `dile-editor-link-dialog.js`

The convention of the library is that apps import public entry points, not `src/` internals. Add the exports to `packages/editor/index.js` (or a new `packages/editor/commands.js` entry) and move the docs and the demo to it. Keep the `src/` paths working: the package has no `exports` map, and adding one would break those imports (that would need a major).

## 3. `icon` of `ToolbarItem` accepts iconlib strings: document it (docs)

`src/prosemirror/toolbar-item.js` (class JSDoc, `icon` option) and the docs ("How to Create New Commands", `icon`) say the icon is "an icon of `@dile/icons`". The toolbar renders it with `<dile-icon .icon=${item.icon}>` (`src/dile-editor-toolbar-item.js`), and since @dile/ui 4 `dile-icon` also accepts a `"family.name"` string of `@dile/iconlib` (`packages/ui/components/icon/src/DileIcon.js`), like `icon: 'lucide.house'` (importing `@dile/iconlib/lucide-icons/house.js`). Document both forms and use a string in one example. Moving the editor's own icons off `@dile/icons` is a separate item: `backlog/architecture/icons-after-4.md`.

## 4. `dialogTemplate` receives an empty language when the editor has none (minor)

Since 4.0, `language` has no default: when it is not set, each component resolves it from the page (`resolvedLanguage` of `DileI18nMixin`). But `src/DileEditor.js` binds `language="${this.language}"` to `dile-editor-markdown`, which passes `.language` to the toolbar (`src/dile-editor-markdown.js`), the toolbar items and the shared dialogs (`src/dile-editor-toolbar.js`). With `language` unset, Lit renders an empty attribute, so they get `""` and resolve the language again by themselves (it works, because the resolution crosses shadow roots). The `dialogTemplate(language)` of a custom item (`src/dile-editor-toolbar-item.js`) gets that `""` too: a custom dialog that uses the value for its own texts gets nothing.

Options: pass `this.resolvedLanguage` to `dialogTemplate`, or document that it can be empty and the dialog should resolve it itself. Check that a later change of `language` on `dile-editor` still reaches the inner elements and the custom dialogs.

## 5. Small parity and robustness items (patch)

- `errored` is not reflected in `dile-editor` (`src/DileEditor.js`, `static get properties()`), while `dile-textarea` of `@dile/ui` reflects it (`packages/ui/components/textarea/src/DileTextarea.js`). Add `reflect: true`, so `dile-editor[errored]` works in CSS like the other fields.
- `focus()` of `dile-editor` (`src/DileEditor.js`) calls `this.editor.focus()` / `this.textarea.focus()`, which throws a TypeError when it is called before the first render. Wait for `updateComplete`, or do nothing when they don't exist yet. It also ignores the `options` argument of `HTMLElement.focus()`: pass it to the textarea.
- `src/DileEditorDraftMixin.js` uses a local custom property `--button-color` in the draft prompt styles. Users can't set it (it is declared on the button itself), so it is harmless, but rename it to a private-looking name like `--_dile-editor-draft-button-color` so it is not mistaken for a public one.
