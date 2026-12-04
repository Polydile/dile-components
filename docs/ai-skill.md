---
layout: layout.html
title: AI Skill
---

# AI Agent Skill

Dile Components ships an [Agent Skill](https://skills.sh/) so AI coding agents (Claude Code and other tools compatible with the open skills format) can install and use this library correctly — picking the right package, importing components the right way, and looking up real component APIs instead of guessing them.

## Install

If your coding agent supports the [skills](https://github.com/vercel-labs/skills) CLI, install it straight from this repository:

```bash
npx skills add Polydile/dile-components
```

This adds the skill to your project so your agent can use it automatically whenever you ask it to build or edit UI with Dile Components.

## What the skill does

- Maps each `@dile/*` package (`ui`, `utils`, `crud`, `validation`, `editor`, `lib`, `iconlib`, `icons` and the standalone `pdf-viewer`, `scanner` and `image-cropper`) to what it's for, so the agent installs only what it actually needs.
- Shows the install → import → use flow for a Dile Components web component.
- Points the agent to [llms.txt](/llms.txt) and the matching Markdown doc page before writing any component-specific code, so props, events and slots come from the real docs instead of being guessed. When the package is installed, it also tells the agent to check the API in its `custom-elements.json`, which matches the installed version (see below).
- Lists the conventions that apply to every component: event names, properties vs attributes in frameworks, icons in `family.name` format and theming.
- Explains how forms work with `DileForm` and the optional frontend validation of `@dile/validation`, and how to set up the CRUD (Axios instance, adapters, resource config) before using its components.

## LLM-friendly docs

The skill only holds the general knowledge and links. The details live in the documentation, so they never get out of sync:

- [llms.txt](/llms.txt) is the index of the whole documentation, with the element, the package and a summary of every page.
- Every documentation page has a Markdown version at `/md/<section>/<page>.md`, with plain Markdown links to the other pages. Use the "Copy Markdown URL" button of a page to get it.

Both are generated from the documentation sources on every build of this site.

## Custom Elements Manifest

Every package with components ships a [Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest) at `node_modules/@dile/<package>/custom-elements.json`, referenced by the `customElements` field of its `package.json`. It is generated from the source and JSDoc of each version before publishing, so it describes exactly the version installed in your project: the description, attributes, properties, methods, events (with their `detail`), slots, CSS custom properties and CSS parts of every element.

- **AI agents** read it to check the API without web access and without mixing it up with a newer version. The skill tells them to.
- **Editors and tools** that understand the format use it for autocompletion and hover docs of the `dile-*` tags and attributes, type checking of templates, Storybook tables and framework type definitions.

Usage guides, examples and the CRUD configuration are only in the docs.

## Source

The skill definition lives in this repository at [`skills/dile-components/SKILL.md`](https://github.com/Polydile/dile-components/blob/master/skills/dile-components/SKILL.md), next to the code it documents, so it stays up to date together with the library.
