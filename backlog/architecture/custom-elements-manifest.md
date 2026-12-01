# Generate a Custom Elements Manifest for the packages

The API of the components (properties, attributes, events, methods, slots, CSS custom properties, CSS parts) only exists in the docs pages (`docs/components/*.md`, `docs/crud/*.md`...), written by hand. AI agents and IDEs read it from `llms.txt` and the `/md/` pages of the site, which describe the latest version, not the version installed in a project.

The [Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest) (`custom-elements.json`) is the standard, machine-readable description of a package's custom elements. Generated from the source, it cannot get out of sync with the code, and it ships inside the npm package, so it always matches the installed version.

## Proposal

- Use `@custom-elements-manifest/analyzer` (it has a Lit plugin, `--litelement`) to generate `custom-elements.json` for each package that defines custom elements: `ui`, `utils`, `crud`, `editor`, `lib`, `iconlib`, `pdf-viewer`, `scanner`, `image-cropper`.
- Add the `"customElements": "custom-elements.json"` field to each `package.json` and make sure the file is published (packages have no `files` field today, so it would be included by default).
- Generate it before publishing (a script run by Lerna, or a `prepublishOnly` per package), not committed by hand.
- Mention it in `skills/dile-components/SKILL.md` (the "Versions" paragraph): `node_modules/@dile/<package>/custom-elements.json` is the API of the installed version.

## Things to check

- Most components are a class in `src/` plus a registration file with `customElements.define` wrapped in `if (!customElements.get(tag))`. Check the analyzer links the tag to the class through that guard.
- Lit reactive properties are declared with `static get properties()`. Events, slots, CSS custom properties and parts need JSDoc tags (`@fires`, `@slot`, `@cssprop`, `@csspart`) in the classes to appear in the manifest. That is the big part of the work; it can be done package by package, starting with `@dile/ui`.
- Test helper elements defined in `*.spec.js` files (`*-test-form`, `wrapped-test-*`...) must be excluded from the analysis.
- Internal elements (`dile-calendar`, `dile-crud-filters-*`, `dile-editor-toolbar-*`...) can be marked as private or left out.

## Done when

- Each package with custom elements publishes a generated `custom-elements.json` referenced from its `package.json`.
- The agent skill mentions it.
- This file is deleted.
