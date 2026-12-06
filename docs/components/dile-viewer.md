---
title: Viewer
package: '@dile/viewer'
element: '&lt;dile-viewer&gt;'
status: experimental
summary: File viewer that detects the type of the file and shows PDFs, images or text files with the matching viewer, loading each viewer only when needed.
tags: media
---

# dile-viewer

Web Component to show files of several types with a single element. It detects the type of the file at `src` and renders the matching viewer of the package, all with the same interface and look:

| Type | Viewer | Files |
|---|---|---|
| `pdf` | [dile-pdf-viewer](/components/dile-pdf-viewer/) | PDF |
| `image` | [dile-image-viewer](/components/dile-image-viewer/) | PNG, JPG, GIF, WebP, AVIF, SVG, BMP, ICO |
| `text` | [dile-text-viewer](/components/dile-text-viewer/) | TXT, MD, CSV, JSON, XML, YAML, logs, source code (highlighted)... |

Each viewer is imported the first time it is needed, so PDF.js is only downloaded when a PDF is shown.

## Installation

```bash
npm i @dile/viewer
```

## Usage

Import the component:

```javascript
import '@dile/viewer/viewer.js';
```

Use the component:

```html
<dile-viewer src="/files/report.pdf"></dile-viewer>
```

## Type detection

The type is taken from, in this order:

1. The `type` property, when it is set.
2. The extension of `src`, ignoring the query string and the hash, or the MIME type of a `data:` URL.
3. The extension of `filename`, useful for URLs like `/download/42`.
4. Only when neither `src` nor `filename` have an extension: the `Content-Type` of the file, with a `HEAD` request (a `GET` for `blob:` URLs).

When the type is not supported (for example a `.zip` file), the viewer shows a notice and a download button. While the type of a new `src` is detected, the previous file stays visible, so the viewer never receives a file of another type.

The functions `detectViewerType(url)`, `viewerTypeFromMime(mime)` and `fileExtension(url)` are exported by `@dile/viewer` (`index.js`) in case you need the same detection in your app.

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `src` | `String` | `""` | URL of the file. Changing it detects the type again and loads the new file. |
| `type` | `String` | `""` | `"pdf"`, `"image"` or `"text"`. Empty to detect it. |
| `filename` | `String` | `""` | File name used to download the file. Its extension is also used to detect the type. |
| `page` | `Number` | `undefined` | Page of a PDF, passed to `dile-pdf-viewer`. |
| `scale` | `Number` | `undefined` | Zoom level, passed to the inner viewer. When not set, each viewer uses its own default. |
| `fit` | `String` | `undefined` | Fit of a PDF page: `"width"`, `"page"` or empty. Passed to `dile-pdf-viewer`. |
| `alt` | `String` | `""` | Alternative text of an image, passed to `dile-image-viewer`. |
| `syntax` | `String` | `""` | Language to highlight a text file, passed to `dile-text-viewer`, which detects it from the extension when it is empty. See [syntax highlighting](/components/dile-text-viewer/#syntax-highlighting). |
| `language` | `String` | `"en"` | Interface language: `"en"` or `"es"`. |
| `hideDownload` | `Boolean` | `false` | Does not render the download button. Exposed via `hide-download`. |
| `hideFullscreen` | `Boolean` | `false` | Does not render the full screen button. Exposed via `hide-fullscreen`. |
| `hideCopy` | `Boolean` | `false` | Does not render the copy button (and disables the **C** key). Exposed via `hide-copy`. |
| `hideShare` | `Boolean` | `false` | Does not render the share button. Exposed via `hide-share`. |
| `disablePan` | `Boolean` | `false` | Disables dragging the content with the mouse. Exposed via `disable-pan`. |
| `resolvedType` | `String` | `null` | Type of the file shown: `"pdf"`, `"image"`, `"text"`, `""` when it is not supported, or `null` before the first detection ends (read only). |
| `viewer` | `HTMLElement` | `null` | The inner viewer element (read only getter). Use it to call its methods: `el.viewer.zoomIn()`, `el.viewer.download()`, `el.viewer.copy()`... |

## Copy and share

Every inner viewer has a copy button (also the **C** key) and a share button, to send what is shown to a chat, a mail or another app. The clipboard of the browsers only accepts text and images, so each viewer copies what it can:

| Viewer | Copy | Share |
|---|---|---|
| PDF | The current page, as a PNG image | The PDF file |
| Image | The image as PNG, rotated as shown, at its natural size | The image file |
| Text | The text, as plain text | The text file |

The copy button is only rendered when the browser can write to the clipboard (secure pages; in an iframe, with `allow="clipboard-write"`), and the share button when it can share the file with the [Web Share API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) (mobile browsers and Safari; desktop Chrome and Edge depending on the operating system; not desktop Firefox). See [Copy and share in dile-pdf-viewer](/components/dile-pdf-viewer/#copy-and-share) for the details.

## Methods

- **detectType()**: Detects the type of `src`, imports its viewer and renders it. Called automatically when `src`, `type` or `filename` change. Returns a promise with the type.

## Events

- **dile-viewer-type-detected**: The type of `src` is known, before the viewer is rendered. `detail`: `{ type }` (`""` when it is not supported).

The events of the inner viewer (`dile-pdf-viewer-opened`, `dile-image-viewer-rotated`, `dile-text-viewer-error`...) bubble and are composed, so you can listen to them on `dile-viewer`.

## CSS Custom Properties

Set the generic `--dile-viewer-*` properties on `dile-viewer` to style any inner viewer. The specific properties (`--dile-pdf-viewer-*`, `--dile-image-viewer-*`, `--dile-text-viewer-*`) are inherited too, and take precedence for their viewer.

Custom property | Description | Default
----------------|-------------|---------
--dile-viewer-toolbar-background | Toolbar background | --dile-gray-very-light-color or #f4f4f4
--dile-viewer-toolbar-padding | Toolbar padding | 0
--dile-viewer-toolbar-border-radius | Border radius of the viewer | 0
--dile-viewer-border-color | Border color of the toolbar and canvas area | #ddd
--dile-viewer-color | Toolbar text color | --dile-on-gray-very-light-color or #303030
--dile-viewer-icon-color | Icon color | --dile-on-gray-very-light-color or #303030
--dile-viewer-canvas-background | Background of the canvas area | #525659
--dile-viewer-canvas-max-height | Maximum height of the canvas area | none
--dile-viewer-error-color | Text color of the error notice (also the notice of an unsupported file), centered in the canvas area | #fff
--dile-viewer-error-border-color | Border color of the error notice box | #ff8a80
--dile-viewer-error-background | Background of the error notice box | rgba(0, 0, 0, 0.25)

## dile-viewer demos

### Switching Files

```html:preview
<script type="module">
  import '@dile/viewer/viewer.js';
</script>
<div id="viewer-switch-buttons" style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem;">
  <dile-button data-src="/pdf/crud-docs.pdf">PDF</dile-button>
  <dile-button data-src="/images/viewer-landscape.svg">Image</dile-button>
  <dile-button data-src="/files/viewer-sample.md">Text</dile-button>
  <dile-button data-src="/files/viewer-sample.py">Python</dile-button>
</div>
<dile-viewer
  id="viewer-switch"
  src="/pdf/crud-docs.pdf"
  style="--dile-viewer-canvas-max-height: 450px;">
</dile-viewer>
<script type="module">
  const viewer = document.getElementById('viewer-switch');
  document.querySelectorAll('#viewer-switch-buttons [data-src]').forEach((button) => {
    button.addEventListener('click', () => { viewer.src = button.dataset.src; });
  });
</script>
```

### PDF Fitted to the Width

```html:preview
<dile-viewer src="/pdf/crud-docs.pdf" fit="width"></dile-viewer>
```

### Styled

```html:preview
<style>
  .styled-viewer {
    --dile-viewer-toolbar-background: #c7fad5;
    --dile-viewer-toolbar-border-radius: 0.5rem;
    --dile-viewer-border-color: #2c3e50;
    --dile-viewer-icon-color: #0c57a2;
    --dile-viewer-color: #0c57a2;
    --dile-viewer-canvas-background: #34495e;
  }
</style>
<dile-viewer class="styled-viewer" src="/images/viewer-landscape.svg" alt="Mountains and a lake"></dile-viewer>
```

### Unsupported File

```html:preview
<dile-viewer src="/files/archive.zip" language="es"></dile-viewer>
```
