# GFM (GitHub Flavored Markdown) extensions for dile-editor, behind an opt-in property

## Context

`dile-editor` (`packages/editor/`) is a Markdown field with a WYSIWYG view built on ProseMirror and a Markdown textarea. The rich view uses the CommonMark schema, parser and serializer of `prosemirror-markdown` (`schema`, `defaultMarkdownParser`, `defaultMarkdownSerializer`), imported in `src/dile-editor-markdown.js`, `src/prosemirror/markdown-commands.js`, `src/prosemirror/input-rules.js`, `src/prosemirror/link-commands.js`, the dialogs and others. `src/prosemirror/markdown-roundtrip.spec.js` pins the current Markdown output.

This item comes from section 4.5 of the `@dile/editor` review, whose other items are done (see commits 303da36c9 to 7c9999eec).

## Problem

GFM syntax is not understood by the rich view. When the content goes through it, it is lost or escaped:

- Strikethrough `~~text~~`: shown with literal tildes, no toolbar option.
- Tables (`| a | b |` + `| --- | --- |`): become a paragraph of text; the table is lost when the content is saved again.
- Task lists (`- [ ] todo` / `- [x] done`): become plain list items with escaped brackets.
- Bare URL autolinks (`https://…` without `< >`): not recognized as links.

## Decision (taken)

GFM support is **opt-in**: the developer who uses the component enables it with a property. Without it, the editor keeps the current CommonMark behaviour and produces exactly the same Markdown as today (the round trip contract does not change, no major version needed).

- Property: a Boolean `gfm` (attribute `gfm`) on `dile-editor`, documented, in the JSDoc (feeds `custom-elements.json`) and in the docs page. If finer control is wanted later, it can grow into a list (e.g. `gfm="strikethrough|tasklists"`), but start with the Boolean unless the implementation shows a real need.
- With `gfm` off, nothing GFM-related is loaded or shown: no new toolbar items, no new input rules, same schema.
- Changing `gfm` after initialization rebuilds the editor state with the other schema (reparse the current `value`).

## Proposal

1. A GFM schema extending the `prosemirror-markdown` schema (new marks / nodes), plus a `MarkdownParser` built on `markdown-it` with the GFM rules it needs (strikethrough is built into markdown-it; task lists need a plugin or a small custom rule) and a `MarkdownSerializer` that writes them back. Keep the CommonMark ones as they are for `gfm` off. Every module that imports `schema` from `prosemirror-markdown` must use the schema of the current editor instead (commands, input rules, dialogs, link commands, toolbar items).
2. Do it in steps, each one a separate change:
   - **Strikethrough**: `strikethrough` mark, toolbar toggle (`aria-pressed`, `label`, shortcut such as `Mod-Shift-x` or `Mod-d`), input rule `~~text~~`, disableable through `disableToolbarItems`.
   - **Task lists**: list items with a checkbox (`checked` attribute), clickable in the rich view, serialized as `- [ ]` / `- [x]`; respect `readonly` / `disabled`.
   - **Autolinks** of bare URLs (markdown-it `linkify`), only if it does not create surprises in existing content.
   - **Tables**: a separate, larger item (probably `prosemirror-tables`): insert table, add/remove rows and columns, Tab navigation, header row, accessible toolbar commands. Write its own backlog item when the first steps are done.
3. Tests: a GFM round trip spec next to `src/prosemirror/markdown-roundtrip.spec.js`, plus a check that the CommonMark round trip is unchanged with `gfm` off; component tests for the property, the toolbar items and the input rules.
4. Docs: `docs/components/dile-editor.md` (the property, a demo with `gfm`, the new toolbar option names and shortcuts) and the demo `demos/editor/dile-editor.html`.
