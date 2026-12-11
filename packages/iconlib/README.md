# Icon libraries as Web Components

@dile/iconlib provides Web Components wrappers for popular icon libraries like [Lucide Icons](https://lucide.dev) or [FontAwesome](https://fontawesome.com/).


This package allows you to use icons as standard HTML elements without framework dependencies or build tools.

Full documentation available at [Dile components icons](https://dile-components.com/icons/).

## Features

- Framework-agnostic: Works in any JavaScript environment.
- Tree-shakable: Import only needed icons to minimize bundle size.
- Customizable: Control size, color, and other styles via CSS custom properties.
- Shadow DOM support: Encapsulated styles prevent conflicts.

## Usage

Import and use icons directly in HTML or templates.

```html
<script type="module" src="https://unpkg.com/@dile/iconlib/lucide-icons/bird.js"></script>

<dile-lucide-icon-bird></dile-lucide-icon-bird>
```

Configure styles with CSS custom properties like `--dile-icon-size` and `--dile-icon-color`.

You can also use the icon libraries together with other frontend tools like Vite, importing the components with the package name:

```javascript
import '@dile/iconlib/lucide-icons/bird.js';
```

To use `icon="family.name"` without importing each icon, register an [icon loader](https://dile-components.com/icons/dile-iconlib/#loading-the-icons-automatically):

```javascript
import { setIconLoader } from '@dile/iconlib/icon-loader.js';
import { createUrlIconLoader } from '@dile/iconlib/url-icon-loader.js';

setIconLoader(createUrlIconLoader('https://cdn.jsdelivr.net/npm/@dile/iconlib@2/'));
```

## Customization

Icons support attributes:

- `rounded`: adds a rounded background area around the SVG, turning the icon into a button-like appearance.

## Demo

Live examples and API details on the [documentation page](https://dile-components.com/icons/).

## Docs for AI agents

- [llms.txt](https://dile-components.com/llms.txt): index of the whole documentation, with the element, the package and a summary of every page.
- [dile-iconlib](https://dile-components.com/md/icons/dile-iconlib.md): this package's docs as Markdown (the universal icon element; the Icon libraries section of `llms.txt` links to every family).
- Every docs page has a Markdown version at `https://dile-components.com/md/<section>/<page>.md`.
- `custom-elements.json` ([Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest)), included in this package: the API of every element in the installed version (attributes, properties, events, slots, CSS custom properties), for agents and editor tooling.
- Agent Skill for coding agents: `npx skills add Polydile/dile-components` ([more information](https://dile-components.com/ai-skill/)).
