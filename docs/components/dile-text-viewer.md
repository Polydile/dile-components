---
title: Text Viewer
package: '@dile/viewer'
element: '&lt;dile-text-viewer&gt;'
status: experimental
summary: Viewer of text files (plain text, Markdown, CSV, JSON, logs, code) with font zoom, full screen and download, with the same look as dile-pdf-viewer.
tags: media
---

# dile-text-viewer

Web Component to view text files as they are: plain text, Markdown, CSV, JSON, logs, configuration files or source code. It does not render Markdown or HTML. It has the same interface and look as [dile-pdf-viewer](/components/dile-pdf-viewer/) and [dile-image-viewer](/components/dile-image-viewer/). To show several types of files with a single element, use [dile-viewer](/components/dile-viewer/).

## Installation

```bash
npm i @dile/viewer
```

## Usage

Import the component:

```javascript
import '@dile/viewer/text-viewer.js';
```

Use the component:

```html
<dile-text-viewer src="notes.md"></dile-text-viewer>
```

The file at `src` must be on the same origin or served with CORS enabled. Long lines wrap.

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `src` | `String` | `""` | URL of the file. Changing it loads the new file. |
| `filename` | `String` | `""` | File name used to download the file. When empty, the name in `src` is used. |
| `scale` | `Number` | `1` | Zoom of the font size. Range: `0.5` to `3`, in steps of `0.1`. |
| `text` | `String` | `null` | Text of the loaded file (read only). |
| `loading` | `Boolean` | `true` | Whether the file is being loaded (read only). |
| `errorMessage` | `String` | `""` | Error message when the file fails to load (read only). |
| `language` | `String` | `"en"` | Interface language: `"en"` or `"es"`. |
| `hideDownload` | `Boolean` | `false` | Does not render the download button. Exposed via `hide-download`. |
| `hideFullscreen` | `Boolean` | `false` | Does not render the full screen button. Exposed via `hide-fullscreen`. |
| `disablePan` | `Boolean` | `false` | Disables dragging the text with the mouse when it does not fit. Exposed via `disable-pan`. |

## Methods

- **zoomIn()**: Increases `scale` by `0.1`, up to `3`.
- **zoomOut()**: Decreases `scale` by `0.1`, down to `0.5`.
- **toggleFullscreen()**: Enters full screen with the component, or leaves it. Returns a promise.
- **download()**: Downloads the loaded text. Dispatches `dile-text-viewer-download-requested` before and `dile-text-viewer-downloaded` after. Returns a promise.
- **loadDocument()**: Loads the file at `src`. Called automatically on the first render and when `src` changes; call it to reload the same `src`. Returns a promise.
- **getZoomText()**: Returns the text of the zoom level in the current language.

## Events

- **dile-text-viewer-opened**: The file is loaded. `detail`: `{ length }`, the number of characters.
- **dile-text-viewer-error**: The file failed to load (also with an HTTP error status). `detail`: `{ error }`.
- **dile-text-viewer-download-requested**: A download starts.
- **dile-text-viewer-downloaded**: The download link was clicked.
- **dile-text-viewer-fullscreen-changed**: The component entered or left full screen. `detail`: `{ fullscreen }`.
- **dile-text-viewer-scrolled**: The user scrolled the canvas area.

All the events bubble and are composed.

## Keyboard Navigation

| Shortcut | Action |
|---|---|
| **+** or **=** | Zoom in |
| **-** | Zoom out |
| **Arrow keys** | Scroll the text |
| **Page Up** / **Page Down**, **Shift + Space** / **Space** | Scroll one page |
| **Home** / **End** | Go to the start / end of the text |
| **F** | Enter or leave full screen |

The scroll shortcuts only apply when the text does not fit in the canvas area (set `--dile-text-viewer-canvas-max-height`); otherwise the keys scroll the page as usual. The shortcuts are active only when the component has focus or the mouse is over it.

## CSS Custom Properties

The frame properties fall back to the generic `--dile-viewer-*` property of the same name, shared by all the viewers of the package, and then to the default.

Custom property | Description | Default
----------------|-------------|---------
--dile-text-viewer-toolbar-background | Toolbar background | --dile-gray-very-light-color or #f4f4f4
--dile-text-viewer-toolbar-padding | Toolbar padding | 0
--dile-text-viewer-toolbar-border-radius | Border radius of the viewer | 0
--dile-text-viewer-border-color | Border color of the toolbar and canvas area | #ddd
--dile-text-viewer-color | Toolbar text color | --dile-on-gray-very-light-color or #303030
--dile-text-viewer-icon-color | Icon color | --dile-on-gray-very-light-color or #303030
--dile-text-viewer-canvas-background | Background of the canvas area | #525659
--dile-text-viewer-canvas-max-height | Maximum height of the canvas area | none
--dile-text-viewer-error-color | Text color of the error notice, centered in the canvas area | #fff
--dile-text-viewer-error-border-color | Border color of the error notice box | #ff8a80
--dile-text-viewer-error-background | Background of the error notice box | rgba(0, 0, 0, 0.25)
--dile-text-viewer-page-background | Background of the page | #fff
--dile-text-viewer-page-color | Text color | #222
--dile-text-viewer-page-max-width | Maximum width of the page | 60rem
--dile-text-viewer-font-family | Font of the text | monospace
--dile-text-viewer-font-size | Font size at `scale` `1` | 0.875rem

## dile-text-viewer demos

### Basic Text Viewer

```html:preview
<script type="module">
  import '@dile/viewer/text-viewer.js';
</script>
<dile-text-viewer src="/files/viewer-sample.md"></dile-text-viewer>
```

### Limited Height and Custom Font

```html:preview
<dile-text-viewer
  src="/files/viewer-sample.md"
  style="--dile-text-viewer-canvas-max-height: 250px; --dile-text-viewer-font-family: Georgia, serif; --dile-text-viewer-font-size: 1rem;">
</dile-text-viewer>
```
