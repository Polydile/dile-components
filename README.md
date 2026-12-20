# Dile Components

This is the repository for **Dile Components**, a catalog of Custom Elements built with Web Components and Lit.

Find the full documentation and details of the Dile Components catalog at [dile-components.com](https://dile-components.com/)

## Packages in This Repository

### User interface

- [`@dile/ui`](https://dile-components.com/components/): Components for building common user interfaces, such as buttons, dialogs, custom form elements, and more.
- [`@dile/utils`](https://dile-components.com/components/): Utility components that provide helpful functionalities for web development.
- [`@dile/editor`](https://dile-components.com/components/dile-editor/): A Markdown WYSIWYG (What You See Is What You Get) editor for the web.
- [`@dile/viewer`](https://dile-components.com/components/dile-viewer/): Web components to view PDFs, images, text files and web pages, plus `dile-viewer` to show any of them.
- [`@dile/scanner`](https://dile-components.com/components/dile-scanner/): Document scanner with edge detection and PDF output.
- [`@dile/image-cropper`](https://dile-components.com/components/dile-image-cropper/): Web component to crop images in the browser.

### CRUD and forms

- [`@dile/crud`](https://dile-components.com/crud/): Customizable and generic CRUD components.
- [`@dile/validation`](https://dile-components.com/validation/): Optional frontend validation rules for Dile forms.

### Icons

- [`@dile/iconlib`](https://dile-components.com/icons/): Web components for popular icon libraries, such as Lucide, Material, Font Awesome, Phosphor, Tabler and Remix Icon.
- `@dile/icons`: Templates for integrating SVG icons into your components.

### Application development

- [`@dile/lib`](https://dile-components.com/lib/): A library featuring components and classes designed to simplify frontend application development.

To use components from this library, follow the steps below.

## Installation

First, install the package that contains the component you want to use. For example, to use the UI custom elements, install `@dile/ui`:

```bash
npm install @dile/ui @dile/iconlib
```

`@dile/iconlib` provides the icons that the components use. It is a peer dependency of `@dile/ui` and most of the other packages, so that your whole app shares a single copy.

## Component Usage

To use a component from this library, import the specific element you need. For example, to use the button:

```javascript
import '@dile/ui/components/button/button.js';
```

Then, you can use the component in your application like any other HTML element:

```html
<dile-button id="greet">Say hello</dile-button>

<script type="module">
  document.getElementById('greet').addEventListener('click', () => {
    alert('Hello from Dile Components!');
  });
</script>
```

## Theming

The components are styled with CSS custom properties, so you can adapt them to your design. See the [theming guide](https://dile-components.com/theming/), or create your own color theme with the [Theme Builder](https://dile-components.com/theme-builder/).

## Upgrading

If you are coming from an earlier major version, follow the [upgrade guide](https://dile-components.com/upgrading/).

## Complete Documentation

You can find a complete list of custom elements—along with their properties, methods, events, and usage examples—on the [Dile Components website](https://dile-components.com):

<https://dile-components.com>

## Docs for AI agents

- [llms.txt](https://dile-components.com/llms.txt): index of the whole documentation, with the element, the package and a summary of every page.
- Every docs page has a Markdown version at `https://dile-components.com/md/<section>/<page>.md`.
- Every package with components ships a `custom-elements.json` ([Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest)) with the API of the installed version, for agents and editor tooling.
- Agent Skill for coding agents: `npx skills add Polydile/dile-components` ([more information](https://dile-components.com/ai-skill/)). Its source is [`skills/dile-components/SKILL.md`](skills/dile-components/SKILL.md).

## Development

This is a monorepo managed with npm workspaces and Lerna. Clone it and install the dependencies from the root folder:

```bash
npm install
```

Then, use these scripts:

- `npm run dev`: serves the component demos, at <http://localhost:5174>.
- `npm start`: serves the documentation site.
- `npm test`: runs the unit tests.
- `npm run test:components`: runs the component tests in a real browser, with Vitest and Playwright. The first time, install the browser with `npx playwright install chromium`.

## Contributing

If you'd like to contribute by publishing a component to this library, you can find a complete [guide to understanding the component organization](https://dile-components.com/contribute/).

## License

[MIT](LICENSE)
