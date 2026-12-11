# Docs: links to sections don't work

## Problem

The headings of the Markdown pages of `docs/` are rendered without an `id`, so a link such as `/components/dile-calendar/#accessibility` opens the page at the top. The docs, the changelogs and the migration notes have many of these links.

`eleventy.config.cjs` sets up `markdown-it` with `markdown-it-attrs` only. An `id` exists only where it is written by hand (`## Title {#id}`, or in HTML pages).

## Proposal

- Add ids to the headings in `eleventy.config.cjs`: `markdown-it-anchor`, or a small rule of our own. Use the slugs of GitHub, because the existing links were written for them (`#css-custom-properties`, `#migrating-from-dile-input-number-mask`), and keep the ids written by hand. The headings inside `html:preview` demos must not change.
- Give the headings `scroll-margin-top` if the fixed header covers them.
- Optional: a visible link in each heading to copy its URL.
- Afterwards, build the site and check that every internal `#` link has its target, and fix the ones with a wrong slug. Ignore the `href="#..."` of the demos.
