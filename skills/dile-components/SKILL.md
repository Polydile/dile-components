---
name: dile-components
description: Use when building or modifying UI with the Dile Components library (@dile/ui, @dile/crud, @dile/editor, @dile/utils, @dile/lib, @dile/iconlib, @dile/icons) — a framework-agnostic, Lit-based web component catalog. Trigger when installing/importing dile-* custom elements, using tags like <dile-input>, <dile-modal>, <dile-table>, building CRUD screens, adding a WYSIWYG/Markdown editor, using icon components, or theming with Dile's CSS custom properties.
---

# Dile Components

Dile Components (`@dile/*`) is a catalog of framework-agnostic web components built with [Lit](https://lit.dev). They work as plain custom elements in any project — vanilla JS, React, Vue, Angular, etc. — as long as the build tool resolves npm bare imports (Vite, Webpack, Rollup, web-dev-server...).

## Package map

Pick only the package(s) that contain what you need — don't install all of them.

| Package | Use for |
|---|---|
| `@dile/ui` | General UI components: inputs, modals, tables, buttons, etc. |
| `@dile/crud` | Generic, configurable CRUD screens/components |
| `@dile/editor` | WYSIWYG / Markdown rich text editor (ProseMirror-based) |
| `@dile/utils` | General-purpose utility components |
| `@dile/lib` | Mixins/helpers for building apps (state, routing, feedback) |
| `@dile/iconlib` | Icon catalogs (Lucide, Font Awesome, Material...) as custom elements |
| `@dile/icons` | Subset of Material Icons as Lit templates |
| `@dile/validation` | Optional frontend validation rules for Dile forms (`DileFormValidation` mixin) |

## Quick start

1. Install only the package(s) you need:
   ```bash
   npm install @dile/ui
   ```
2. Import the specific component file (ESM, bare specifier):
   ```javascript
   import '@dile/ui/components/input/input.js';
   ```
3. Use it as an HTML tag:
   ```html
   <dile-input name="name" label="Name" value="John"></dile-input>
   ```
4. Customize appearance through the component's CSS custom properties (see theming reference below) instead of reaching into its shadow DOM.

## Always check the real API before using a component

Component names, props, events, and import paths differ per component and change between versions — don't guess them from memory. Look them up first:

- **Index of all docs (llms.txt)**: https://dile-components.com/llms.txt — a machine-readable index linking to every component/mixin/CRUD/lib/icon doc page as plain markdown.
- **Fetch a specific doc page directly** once you know its section, e.g.:
  - `https://dile-components.com/md/components/<component>.md`
  - `https://dile-components.com/md/crud/<page>.md`
  - `https://dile-components.com/md/lib/<page>.md`
  - `https://dile-components.com/md/mixins/<page>.md`
  - `https://dile-components.com/md/icons/<page>.md`
- **Human docs site**: https://dile-components.com/
- **Theming / CSS custom properties**: https://dile-components.com/theming/
- **Live demo sources**: https://github.com/Polydile/dile-components/tree/master/demos

Workflow: fetch `llms.txt` first to find the right doc link for the component/feature you need, then fetch that specific `.md` page for exact props, events, slots, and usage examples.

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

## Notes

- All packages are MIT-licensed and published under the `@dile` npm scope.
- Packages are versioned independently — check each package's `package.json` for the current version.
- Repository: https://github.com/Polydile/dile-components
