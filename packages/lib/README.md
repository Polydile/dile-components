# @dile/lib

Components, mixins and helpers to build complete applications with Dile Components: state management with Redux Toolkit, routing and user feedback (toasts, loading and modal messages).

```bash
npm install @dile/lib @dile/ui @dile/iconlib @reduxjs/toolkit
```

Import each piece from its entry point (`@dile/lib/state.js`, `@dile/lib/redux.js`, `@dile/lib/app-modal-feedback.js`...) so the app loads only what it uses: see [Import paths](https://dile-components.com/lib/#import-paths).

Full documentation at [dile-components.com/lib](https://dile-components.com/lib/).

## Docs for AI agents

- [llms.txt](https://dile-components.com/llms.txt): index of the whole documentation, with the element, the package and a summary of every page.
- [@dile/lib introduction](https://dile-components.com/md/lib/index.md): this package's docs as Markdown (the App utilities section of `llms.txt` links to the state, routing and component guides).
- Every docs page has a Markdown version at `https://dile-components.com/md/<section>/<page>.md`.
- `custom-elements.json` ([Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest)), included in this package: the API of every element in the installed version (attributes, properties, events, slots, CSS custom properties), for agents and editor tooling.
- Agent Skill for coding agents: `npx skills add Polydile/dile-components` ([more information](https://dile-components.com/ai-skill/)).
