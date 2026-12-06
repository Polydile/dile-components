# @dile/viewer

Web Components to view files, all with the same interface (toolbar, zoom, drag to pan, full screen, download, keyboard shortcuts, English and Spanish):

- `dile-pdf-viewer` (`@dile/viewer/pdf-viewer.js`): PDF viewer powered by PDF.js.
- `dile-image-viewer` (`@dile/viewer/image-viewer.js`): image viewer with fit to view and rotation.
- `dile-text-viewer` (`@dile/viewer/text-viewer.js`): viewer of text files (plain text, Markdown, CSV, JSON, code...), with syntax highlighting (highlight.js, loaded on demand). Add languages with `registerSyntax()` from `@dile/viewer/syntax.js`.
- `dile-web-viewer` (`@dile/viewer/web-viewer.js`): viewer of web pages and HTML files in a sandboxed iframe, secure by default (only `http:`, `https:` and `blob:` URLs, no `sandbox` tokens unless you add them).
- `dile-viewer` (`@dile/viewer/viewer.js`): detects the type of the file and shows it with the matching viewer, imported only when needed.

## Docs and demos

Read the docs and find demos on the dile-components site: [dile-pdf-viewer](https://dile-components.com/components/dile-pdf-viewer/), [dile-image-viewer](https://dile-components.com/components/dile-image-viewer/), [dile-text-viewer](https://dile-components.com/components/dile-text-viewer/), [dile-web-viewer](https://dile-components.com/components/dile-web-viewer/) and [dile-viewer](https://dile-components.com/components/dile-viewer/).

## Docs for AI agents

- [llms.txt](https://dile-components.com/llms.txt): index of the whole documentation, with the element, the package and a summary of every page.
- This package's docs as Markdown: [dile-pdf-viewer](https://dile-components.com/md/components/dile-pdf-viewer.md), [dile-image-viewer](https://dile-components.com/md/components/dile-image-viewer.md), [dile-text-viewer](https://dile-components.com/md/components/dile-text-viewer.md), [dile-web-viewer](https://dile-components.com/md/components/dile-web-viewer.md), [dile-viewer](https://dile-components.com/md/components/dile-viewer.md).
- Every docs page has a Markdown version at `https://dile-components.com/md/<section>/<page>.md`.
- `custom-elements.json` ([Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest)), included in this package: the API of every element in the installed version (attributes, properties, events, slots, CSS custom properties), for agents and editor tooling.
- Agent Skill for coding agents: `npx skills add Polydile/dile-components` ([more information](https://dile-components.com/ai-skill/)).
