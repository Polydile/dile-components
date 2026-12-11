# Icons: pending work after @dile/ui 4.0

## Context

In @dile/ui 4.0 (December 2026) the `icon` properties were unified: every component takes a Lit template or a `"family.name"` string of `@dile/iconlib`. Templates stay supported for good: they are a type union, not an alias, and allow custom SVGs, logos and `<img>`.

Done since then:

- **Icon loader**: `setIconLoader()` (`@dile/iconlib/icon-loader.js`) and `createUrlIconLoader()` (`@dile/iconlib/url-icon-loader.js`), documented in `docs/icons/dile-iconlib.md`. Automatic loading must not be the default inside iconlib: with bundlers, an `import()` built from a variable creates a chunk per icon, over ~25,000 icons.
- **Internals**: `ui`, `crud`, `editor` and `lib` no longer import `@dile/icons`. The few icons without the same drawing in iconlib are local templates, in `packages/ui/lib/icons/icons.js` and `packages/editor/src/icons.js`.

## Pending work

### 1. Next major versions

- Drop `@dile/icons` from the `dependencies` of `@dile/ui` (5.0), `@dile/crud`, `@dile/editor` and `@dile/lib`. Nothing imports it, but removing it can break the apps that use it without installing it. The specs still use it for template icons: move it to the dev dependencies of the root.
- Deprecate `@dile/icons` on npm.

### 2. Optional, later

- A build plugin (separate package) that scans templates and HTML for `icon="family.name"` and adds the imports, like unplugin-icons: no runtime cost and no flash.
- iconlib 3.0 (a major of iconlib): a data registry (`registerIcon('lucide.timer', svg)` and one renderer) instead of ~25,000 custom element definitions. Lighter modules and a cheaper lookup.
