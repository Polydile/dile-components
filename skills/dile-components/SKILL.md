---
name: dile-components
description: Use when building or modifying UI with the Dile Components library (@dile/ui, @dile/crud, @dile/validation, @dile/editor, @dile/utils, @dile/lib, @dile/iconlib, @dile/icons, @dile/pdf-viewer, @dile/scanner, @dile/image-cropper) — a framework-agnostic, Lit-based web component catalog. Trigger when installing/importing dile-* custom elements, using tags like <dile-input>, <dile-modal>, <dile-crud>, building CRUD screens against a REST API, validating Dile forms, adding a WYSIWYG/Markdown editor, using icon components, or theming with Dile's CSS custom properties.
---

# Dile Components

Dile Components (`@dile/*`) is a catalog of framework-agnostic web components built with [Lit](https://lit.dev). They work as plain custom elements in any project — vanilla JS, Lit, React, Vue, Angular, etc. — as long as the build tool resolves npm bare imports (Vite, Webpack, Rollup, web-dev-server...).

## Package map

Pick only the package(s) that contain what you need — don't install all of them.

| Package | Use for |
|---|---|
| `@dile/ui` | General UI components: inputs, buttons, modals, tables, menus, feedback, form mixins |
| `@dile/utils` | Utility components: date pickers, phone input, country select, QR code... |
| `@dile/crud` | Generic, configurable CRUD screens and Ajax components for REST APIs |
| `@dile/validation` | Optional frontend validation rules for Dile forms (`DileFormValidation` mixin) |
| `@dile/editor` | WYSIWYG / Markdown rich text editor (ProseMirror-based) |
| `@dile/lib` | App building blocks: Redux Toolkit state, routing, feedback (toasts, loading) |
| `@dile/iconlib` | Icon catalogs (Lucide, Material, Font Awesome, Phosphor, Tabler, Remix Icon) as custom elements |
| `@dile/icons` | Legacy subset of Material Icons as Lit templates |
| `@dile/pdf-viewer`, `@dile/scanner`, `@dile/image-cropper` | Standalone heavy components: PDF viewer, document scanner, image cropper |

`llms.txt` lists the package of every component: several components with a generic name live in `@dile/utils` or a standalone package, not in `@dile/ui`.

## Quick start

1. Install only the package(s) you need:
   ```bash
   npm install @dile/ui
   ```
2. Import the specific component file (ESM, bare specifier). The import registers the custom element; importing the same file twice is harmless:
   ```javascript
   import '@dile/ui/components/input/input.js';
   ```
3. Use it as an HTML tag:
   ```html
   <dile-input name="name" label="Name" value="John"></dile-input>
   ```
4. Customize appearance through the component's CSS custom properties instead of reaching into its shadow DOM.

## Always check the real API before using a component

Component names, props, events, and import paths differ per component and change between versions — don't guess them from memory. Look them up first:

1. Fetch **https://dile-components.com/llms.txt**. It is the index of all the docs, grouped like the site, and each entry has the element, the npm package and a one-line summary. Use it to choose the component.
2. Fetch the `.md` page of that entry (`https://dile-components.com/md/<section>/<page>.md`) for the exact import path, properties, events, methods, slots, CSS custom properties and examples.
3. Read the general guides once per task when they apply:
   - https://dile-components.com/md/general/how-to-use.md (packages, install, import, bundlers)
   - https://dile-components.com/md/general/theming.md (shared CSS custom properties, light/dark themes)
   - https://dile-components.com/md/general/colors.md (color tokens)

Pages marked `experimental` in `llms.txt` may still change; the ones under "Deprecated" must not be used in new code.

**Versions**: the docs describe the latest published version. If the project pins an older version, or you have no web access, the installed source is the truth: read `node_modules/@dile/<package>/` (components live in `components/<name>/`, with the class in `src/` and the registration file next to it). Check the installed version in `node_modules/@dile/<package>/package.json`. Recent versions also ship `node_modules/@dile/<package>/custom-elements.json` (the `customElements` field of its `package.json`), a [Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest) generated from that version's source: search it by `tagName` for the class, its attributes and properties (with types and defaults), events and public methods. Skip the members marked `"privacy": "private"`. It doesn't list slots or CSS custom properties yet, and most events have no description of their `detail`: take those from the docs page or the source.

Live demo sources: https://github.com/Polydile/dile-components/tree/master/demos

## Things that apply to every component

- **Events**: the names are not uniform (`element-changed`, `dile-selected-changed`, `ajax-success`...). Take them from the "Events" section of the component page; never assume a native `change`/`input` event.
- **Properties vs attributes**: they are Lit components. Strings, numbers and booleans can go as attributes; arrays, objects and functions must be set as JS properties (Lit `.prop=${value}`, a property assignment in vanilla JS, a property binding in your framework).
- **Icons**: components that accept an icon name use the `family.name` format of `dile-iconlib` (`lucide.house`, `tabler.heart-filled`). The icon module itself is not loaded for you: import it too (`import '@dile/iconlib/lucide-icons/house.js';`). See https://dile-components.com/md/icons/dile-iconlib.md and the icon catalog page to find names.
- **Theming**: set the shared tokens (`--dile-primary-color`, `--dile-on-primary-color`, `--dile-background-color`...) on `:root`, and each component's own variables only when needed. See the theming guide above.

## Forms and validation

Forms are custom elements with the `DileForm` mixin (`@dile/ui/mixins/form`): `getData()`, `setData()`, `showErrors()` and `validate()`. The `@dile/crud` components (`dile-ajax-form`, `dile-crud-insert`, `dile-crud-update`, `dile-crud-actions`, `dile-steps-form`) use those methods, so any `DileForm` works with them.

- **Without extra packages**, `validate()` checks the `required` attribute and the field's own validation (an impossible date, an incomplete mask...). Inside a plain `<form>`, the fields also take part in native constraint validation.
- **With `@dile/validation`**, add `DileFormValidation(DileForm(LitElement))` and a `static validations` schema (`email|maxLength:250`, conditional rules with `when`, rules that depend on other fields, custom rules with `registerRule`). Fields are validated when they lose focus, and the CRUD components validate before sending.
- **Spanish and banking rules** are opt-in: `import '@dile/validation/rules/spain.js'` (`spanishFiscalId`, `spanishPostalCode`) and `import '@dile/validation/rules/banking.js'` (`iban`, `iban:sepa`, `bic`, `sepaMandateReference`). Check whether a rule exists there before writing a custom one. For an IBAN with `dile-input-mask`, set `minChars` (IBANs have variable length).
- **The server stays the authority**: client errors and server errors have the same shape (`{ field: message }`) and are shown the same way.

Read before writing a form with validation:

- https://dile-components.com/md/mixins/dile-form-mixin.md (Validation, help texts, hidden fields)
- https://dile-components.com/md/validation/getting-started.md (validation layers, `validate()`, errors shape)
- https://dile-components.com/md/validation/declaring-rules.md (rule syntax, schemas, conditional rules with `when`)
- https://dile-components.com/md/validation/rules-reference.md (built-in, file, Spanish and banking rules)
- https://dile-components.com/md/validation/live-validation.md (validation modes, debounce, dependencies)
- https://dile-components.com/md/validation/messages.md (messages and languages)
- https://dile-components.com/md/validation/custom-rules.md (`registerRule`, local, inline and async rules)
- https://dile-components.com/md/validation/custom-fields.md (validation contract for your own fields)
- https://dile-components.com/md/validation/dile-native-validity-mixin.md (plain HTML forms)
- https://dile-components.com/md/crud/resource-config.md (`validation` of the CRUD resources)
- https://dile-components.com/md/crud/steps-form.md (validation of each step in a wizard)

## CRUD screens

`@dile/crud` builds admin screens against a REST API with declarative components. It depends on configuration more than any other package, so set it up before writing components:

1. **HTTP client**: every component uses an Axios instance. Configure the base URL, auth headers, credentials... once: https://dile-components.com/md/crud/axios-configuration.md
2. **API shape**: if the API responses or request bodies don't match the defaults, write a response adapter / request adapter instead of patching components: https://dile-components.com/md/crud/response-adapter.md and https://dile-components.com/md/crud/request-adapter.md
3. **Resource config**: the advanced components (`dile-crud`, `dile-crud-single`, `dile-crud-list`...) take one configuration object per resource (endpoint, templates, filters, actions, labels, validation): https://dile-components.com/md/crud/resource-config.md and https://dile-components.com/md/crud/actions-configuration.md
4. **Pick the component**: `dile-crud` for a full screen (list + insert + update + delete), `dile-crud-single` for one record with its actions, or the individual pieces (`dile-ajax`, `dile-ajax-form`, `dile-crud-list`, `dile-crud-insert`, `dile-ajax-switch`, uploaders, relation components). The CRUD section of `llms.txt` lists them all.

Start with https://dile-components.com/md/crud/general-information.md. The Dile CLI can scaffold the resource config and the components of an entity: https://dile-components.com/md/cli/index.md

## Notes

- All packages are MIT-licensed and published under the `@dile` npm scope.
- Packages are versioned independently — check each package's `package.json` for the current version.
- Repository: https://github.com/Polydile/dile-components
