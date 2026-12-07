# Image alignment in dile-editor (idea under discussion)

> **Status: under discussion, not accepted.** This item records an idea and the analysis done so far. Do not implement it until the open questions below are decided and this note is removed.

## Context

`dile-editor` (`packages/editor/`) is a Markdown field with a WYSIWYG view built on ProseMirror and a Markdown textarea. The rich view uses the CommonMark schema, parser and serializer of `prosemirror-markdown`. The image dialog is `src/dile-editor-image-dialog.js` and the toolbar inserts images in `src/dile-editor-toolbar.js`.

Other rich text editors (for example the Web Awesome Pro one) let the user align an image (left, center, right, float left/right with wrapped text) and add a caption. They store HTML, so they can use classes on a `<figure>`. `dile-editor` stores Markdown, which has no syntax for this.

## Why it does not work today

- CommonMark and GFM images are only `![alt](url "title")`: no alignment, size or caption. The GFM opt-in item (`editor-gfm-extensions.md`) does not cover it either.
- Raw HTML is not an option as it is: `defaultMarkdownParser` of `prosemirror-markdown` builds markdown-it with `{ html: false }`, so an `<img class="...">` written in the textarea is escaped or lost in the rich view.

## Proposal being considered

An opt-in property (like `gfm`), so the Markdown of editors that do not enable it stays exactly as today.

Store the alignment as a class with the attributes syntax:

```markdown
![Photo](img.png){.align-right}
```

- Client: `markdown-it-attrs` (or a small custom rule restricted to `{.align-*}`) in the parser, an `align` attribute on the `image` node of the schema, the serializer writing it back, an alignment selector in the image dialog and CSS for the rich view.
- Server: Laravel renders Markdown with league/commonmark, whose `AttributesExtension` understands the same syntax: `Str::markdown($md, [], [new AttributesExtension()])` gives `<img ... class="align-right">`. Restricting the format to classes keeps both parsers in agreement (they differ in edge cases such as quoted attributes or block attributes).

Main reason for this format: it can be read the same in the browser and in a Laravel backend.

## Open questions

- Is the feature wanted at all, or is it out of scope for a Markdown field?
- Format: `{.align-*}` attributes vs raw HTML (`html: true` plus a whitelist, more portable to read but opens XSS concerns) vs other conventions.
- Portability cost: GitHub and plain CommonMark renderers show `{.align-right}` as literal text.
- Security: both `markdown-it-attrs` and league/commonmark's Attributes extension accept arbitrary attributes (`onclick`, `style`...). The editor should only write and accept `align-*` classes; backends should restrict allowed attributes (check the options of the league/commonmark version in use).
- Set of alignments (left / center / right / float left / float right?) and class names, and who ships the CSS for the rendered output.
- Captions (`<figure>` + `<figcaption>`): not solved by a class. Decide whether to support them (e.g. from the image title) and how, on both client and server.
