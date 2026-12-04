# @dile/image-cropper

Web Component to crop images in the browser, powered by [Cropper.js v2](https://fengyuanchen.github.io/cropperjs/).

Cropper.js is lazy loaded: it is only downloaded the first time a `dile-image-cropper` has an image to display.

## Installation

```bash
npm i @dile/image-cropper
```

## Usage

```javascript
import '@dile/image-cropper/image-cropper.js';
```

```html
<dile-image-cropper src="photo.jpg" aspectRatio="1" outputWidth="256" outputHeight="256" round></dile-image-cropper>
```

```javascript
const file = await document.querySelector('dile-image-cropper').getFile();
```

Full documentation at [dile-components.com](https://dile-components.com/components/dile-image-cropper/).

## Docs for AI agents

- [llms.txt](https://dile-components.com/llms.txt): index of the whole documentation, with the element, the package and a summary of every page.
- [dile-image-cropper](https://dile-components.com/md/components/dile-image-cropper.md): this package's docs as Markdown.
- Every docs page has a Markdown version at `https://dile-components.com/md/<section>/<page>.md`.
- `custom-elements.json` ([Custom Elements Manifest](https://github.com/webcomponents/custom-elements-manifest)), included in this package: the API of every element in the installed version (attributes, properties, events, slots, CSS custom properties), for agents and editor tooling.
- Agent Skill for coding agents: `npx skills add Polydile/dile-components` ([more information](https://dile-components.com/ai-skill/)).
