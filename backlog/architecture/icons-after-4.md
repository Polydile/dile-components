# Icons: pending work after @dile/ui 4.0

## Context

In @dile/ui 4.0 (December 2026) the `icon` properties were unified: every component takes a Lit template or a `"family.name"` string of `@dile/iconlib`. Templates stay supported for good: they are a type union, not an alias, and allow custom SVGs, logos and `<img>`.

Done since then:

- **Icon loader**: `setIconLoader()` (`@dile/iconlib/icon-loader.js`) and `createUrlIconLoader()` (`@dile/iconlib/url-icon-loader.js`), documented in `docs/icons/dile-iconlib.md`. Automatic loading must not be the default inside iconlib: with bundlers, an `import()` built from a variable creates a chunk per icon, over ~25,000 icons.
- **Internals**: `ui`, `crud`, `editor` and `lib` no longer import `@dile/icons`. The few icons without the same drawing in iconlib are local templates, in `packages/ui/lib/icons/icons.js` and `packages/editor/src/icons.js`.

## Pending work

### 1. Next major versions

- Drop `@dile/icons` from the `dependencies` of `@dile/ui` (5.0), `@dile/crud`, `@dile/editor` and `@dile/lib`. The components don't import it, but removing it can break the apps that use it without installing it. Some specs still use it for template icons: move it to the dev dependencies of the root.
- Before that (no major needed), stop using it in the docs and the demos, which still teach it: `grep -rlE "from ['\"]@dile/icons" docs demos --exclude-dir=_site`. Use `"family.name"` strings and keep one example with an inline Lit template. `docs/icons/material-icons-legacy.md` stays until the package is retired.
- Deprecate `@dile/icons` on npm.

### 2. Optional, to evaluate later

Two independent ideas. Neither is needed now: the icon loader already removes much of the work of importing icons by hand.

#### A build plugin that adds the imports

Today an icon needs its name and its import:

```js
import '@dile/iconlib/lucide-icons/house.js';

html`<dile-icon icon="lucide.house"></dile-icon>`
```

With the plugin (a separate package, like unplugin-icons) only `icon="lucide.house"` is written: at build time it scans the templates and the HTML for `icon="family.name"` and adds the imports.

| | Icon loader (done) | Build plugin (idea) |
|---|---|---|
| When it acts | In the browser, when the icon is shown | At build time |
| Visible effect | The icon can take a moment to appear | Shown from the start |
| Needs a bundler | No | Yes |
| Dynamic names (`icon=${item.icon}`) | Yes, if the loader can import them | No: the name is not written in the code |

Because of the last row, apps with icon names that come from data still need the loader or manual imports.

**Worth it if** there are apps built with a bundler that write many fixed icons.

#### iconlib 3.0: a data registry (major of iconlib)

Today each icon is a custom element: `house.js` defines a class and registers `<dile-lucide-icon-house>`. There are ~25,000 modules like that, although an app only loads the ones it imports. The idea is that each module only has the drawing, and one element renders them all:

```js
// Now: a class and a tag per icon
class DileIconlibHouse extends DileBaseIcon { /* ... */ }
customElements.define('dile-lucide-icon-house', DileIconlibHouse);

// 3.0: only the data
registerIcon('lucide.house', '<svg>...</svg>');
```

- Pros: somewhat smaller modules, and fewer elements in the page (no element inside another for each icon).
- Cons: tags like `<dile-lucide-icon-house>` would disappear, unless a compatibility layer keeps them. That is why it needs a major version. `icon="lucide.house"` would not change.

**Worth it if** a real weight or performance problem is measured: with a few dozen icons per app the gain would be small.
