---
title: Image Viewer
package: '@dile/viewer'
element: '&lt;dile-image-viewer&gt;'
status: experimental
summary: Image viewer with zoom, fit to view, rotation, drag to pan, full screen and download, with the same toolbar and look as dile-pdf-viewer.
tags: media
---

# dile-image-viewer

Web Component to view images with zoom, rotation, full screen and download. It has the same interface and look as [dile-pdf-viewer](/components/dile-pdf-viewer/), and it is in the same package. To show PDFs, images or text files with a single element, use [dile-viewer](/components/dile-viewer/).

## Installation

```bash
npm i @dile/viewer @dile/ui @dile/iconlib
```

The package depends on PDF.js, but `dile-image-viewer` does not import it: only `dile-pdf-viewer` does.

## Usage

Import the component:

```javascript
import '@dile/viewer/image-viewer.js';
```

Use the component:

```html
<dile-image-viewer src="photo.jpg" alt="Description of the photo"></dile-image-viewer>
```

Any image format the browser can show is supported (PNG, JPG, GIF, WebP, AVIF, SVG...).

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `src` | `String` | `""` | URL of the image. Changing it loads the new image; empty, the viewer shows nothing. |
| `alt` | `String` | `""` | Alternative text of the image, for assistive technologies. |
| `filename` | `String` | `""` | File name used to download the image. When empty, the name in `src` is used. |
| `scale` | `Number` | `1` | Zoom level, relative to the size that fits the image in the viewer: at `1` the whole image is visible. Range: `0.25` to `5`, in steps of `0.25`. |
| `rotation` | `Number` | `0` | Rotation in degrees, clockwise: `0`, `90`, `180` or `270`. |
| `naturalWidth` | `Number` | `0` | Width of the loaded image in pixels (read only). |
| `naturalHeight` | `Number` | `0` | Height of the loaded image in pixels (read only). |
| `loading` | `Boolean` | `true` | Whether the image is being loaded (read only). |
| `errorMessage` | `String` | `""` | Error message when the image fails to load (read only). |
| `language` | `String` | `"en"` | Interface language: `"en"` or `"es"`. |
| `hideDownload` | `Boolean` | `false` | Does not render the download button. Exposed via `hide-download`. The `download()` method still works. |
| `hideFullscreen` | `Boolean` | `false` | Does not render the full screen button. Exposed via `hide-fullscreen`. |
| `hideCopy` | `Boolean` | `false` | Does not render the copy button and disables the **C** key. Exposed via `hide-copy`. The `copy()` method still works. |
| `hideShare` | `Boolean` | `false` | Does not render the share button. Exposed via `hide-share`. The `share()` method still works. |
| `disablePan` | `Boolean` | `false` | Disables dragging the image with the mouse. Exposed via `disable-pan`. |

### Fit to view

At `scale` `1` the image fits the width of the viewer, never bigger than its natural size, so small images are not enlarged. When the canvas area has a maximum height (`--dile-image-viewer-canvas-max-height`), or in full screen, the image fits that height too. The image is fitted again when the viewer changes its size or the image is rotated.

### Copy and share

The toolbar has a copy button and a share button, to send the image to a chat, a mail or another app:

- **Copy** (or the **C** key) puts the image on the clipboard as PNG, at its natural size (not the zoom) and with the current rotation. Any format is converted to PNG, the only image format the clipboard accepts.
- **Share** opens the share sheet of the system with the original image file (the name in `filename` or `src`), without the rotation.

Both fetch the image again, so a cross-origin image needs CORS: without it, copying dispatches `dile-image-viewer-copy-error` and the share button is not rendered.

Browser support:

- Copying needs the [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/write), only available in secure pages (HTTPS or `localhost`) and, inside an iframe, with `allow="clipboard-write"`. The copy button is not rendered when it is not available.
- Sharing files needs the [Web Share API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share): mobile browsers and Safari support it, desktop Chrome and Edge depend on the operating system and desktop Firefox does not. The share button is only rendered after the load, when the browser can share the file.

## Methods

- **zoomIn()**: Increases `scale` by `0.25`, up to `5`.
- **zoomOut()**: Decreases `scale` by `0.25`, down to `0.25`.
- **fitToView()**: Sets `scale` to `1`.
- **rotateLeft()**: Rotates the image 90 degrees counterclockwise and dispatches `dile-image-viewer-rotated`.
- **rotateRight()**: Rotates the image 90 degrees clockwise and dispatches `dile-image-viewer-rotated`.
- **toggleFullscreen()**: Enters full screen with the component, or leaves it. Returns a promise.
- **download()**: Downloads the image. Dispatches `dile-image-viewer-download-requested` before and `dile-image-viewer-downloaded` after. Returns a promise. The image is fetched again: when that fails (a cross-origin image without CORS), the browser opens the image instead.
- **copy()**: Copies the image to the clipboard as PNG, rotated as shown. Call it from a click or a key press. Returns a promise that resolves with `true` when copied and `false` when it failed.
- **share()**: Shares the image file through the Web Share API. Call it from a click or a key press. Returns a promise that resolves with `true` when shared and `false` when it was cancelled or failed.
- **getPngBlob()**: Returns a promise of the image as a PNG `Blob`, at its natural size and rotated: what `copy()` puts on the clipboard. Rejects when the image cannot be read (cross-origin without CORS).
- **loadDocument()**: Loads the image at `src`. Called automatically on the first render and when `src` changes; call it to reload the same `src`. Returns a promise.
- **getZoomText()**: Returns the text of the zoom level ("Zoom level: 125%") in the current language.

## Events

- **dile-image-viewer-opened**: The image is loaded. `detail`: `{ naturalWidth, naturalHeight }`.
- **dile-image-viewer-error**: The image failed to load. `detail`: `{ error }`.
- **dile-image-viewer-rotated**: The image was rotated through the toolbar, the keyboard or the rotation methods. `detail`: `{ rotation }`.
- **dile-image-viewer-copied**: The image was copied to the clipboard. `detail`: `{ type: "image/png" }`.
- **dile-image-viewer-copy-error**: Copying failed. `detail`: `{ error }`.
- **dile-image-viewer-shared**: The file was shared. `detail`: `{ file }`.
- **dile-image-viewer-share-error**: Sharing failed (not when the user cancels the share sheet). `detail`: `{ error }`.
- **dile-image-viewer-download-requested**: A download starts.
- **dile-image-viewer-downloaded**: The download link was clicked.
- **dile-image-viewer-fullscreen-changed**: The component entered or left full screen. `detail`: `{ fullscreen }`.
- **dile-image-viewer-scrolled**: The user scrolled the canvas area.

All the events bubble and are composed.

## Keyboard Navigation

| Shortcut | Action |
|---|---|
| **+** or **=** | Zoom in |
| **-** | Zoom out |
| **0** | Fit to view |
| **R** | Rotate right |
| **Shift + R** | Rotate left |
| **Arrow keys** | Move the image when it does not fit |
| **F** | Enter or leave full screen |
| **C** | Copy the image |

The shortcuts are active only when the component has focus or the mouse is over it, and they are ignored in `input`, `textarea` and `select` elements and with **Ctrl**, **Cmd** or **Alt** pressed (so **Ctrl + +** is still the zoom of the browser).

## CSS Custom Properties

Each property falls back to the generic `--dile-viewer-*` property of the same name (for example `--dile-viewer-border-color`), shared by all the viewers of the package, and then to the default.

Custom property | Description | Default
----------------|-------------|---------
--dile-image-viewer-toolbar-background | Toolbar background | --dile-gray-very-light-color or #f4f4f4
--dile-image-viewer-toolbar-padding | Toolbar padding | 0
--dile-image-viewer-toolbar-border-radius | Border radius of the viewer | 0
--dile-image-viewer-border-color | Border color of the toolbar and canvas area | #ddd
--dile-image-viewer-color | Zoom info text color | --dile-on-gray-very-light-color or #303030
--dile-image-viewer-icon-color | Icon color | --dile-on-gray-very-light-color or #303030
--dile-image-viewer-canvas-background | Background of the canvas area | #525659
--dile-image-viewer-canvas-max-height | Maximum height of the canvas area. With a value, the image fits that height too | none
--dile-image-viewer-error-color | Text color of the error notice, centered in the canvas area | #fff
--dile-image-viewer-error-border-color | Border color of the error notice box | #ff8a80
--dile-image-viewer-error-background | Background of the error notice box | rgba(0, 0, 0, 0.25)
--dile-image-viewer-image-background | Background behind the image, visible in transparent images | light gray checkerboard

## dile-image-viewer demos

### Basic Image Viewer

Zoom in and drag the image to move it, or rotate it.

```html:preview
<script type="module">
  import '@dile/viewer/image-viewer.js';
</script>
<dile-image-viewer
  src="/images/viewer-landscape.svg"
  alt="Mountains and a lake at sunset">
</dile-image-viewer>
```

### Limited Height

```html:preview
<dile-image-viewer
  src="/images/croco-cool.png"
  alt="Dile Components crocodile"
  style="--dile-image-viewer-canvas-max-height: 300px;">
</dile-image-viewer>
```

### Styled, in Spanish, Without Download

```html:preview
<style>
  .styled-image-viewer {
    --dile-image-viewer-toolbar-background: #2c3e50;
    --dile-image-viewer-toolbar-border-radius: 0.5rem;
    --dile-image-viewer-border-color: #34495e;
    --dile-image-viewer-color: #ecf0f1;
    --dile-image-viewer-icon-color: #3498db;
    --dile-image-viewer-canvas-background: #1c2833;
  }
</style>
<dile-image-viewer
  class="styled-image-viewer"
  src="/images/viewer-landscape.svg"
  alt="Montañas y un lago al atardecer"
  language="es"
  hide-download>
</dile-image-viewer>
```
