---
title: PDF Viewer
package: '@dile/viewer'
element: '&lt;dile-pdf-viewer&gt;'
status: experimental
summary: PDF viewer component with zoom, navigation, and download controls. Built with PDF.js for responsive accessible viewing.
tags: media, pdf
---

# dile-pdf-viewer

Lightweight PDF viewer developed under the Web Components standard and compatible with all frontend stacks.

Custom Element for viewing PDF documents with zoom controls, page navigation, full screen and download functionality. Built with PDF.js, it provides an accessible and responsive PDF viewing experience.

The same package has viewers with the same interface and look for other files: [dile-image-viewer](/components/dile-image-viewer/), [dile-text-viewer](/components/dile-text-viewer/) and [dile-viewer](/components/dile-viewer/), which detects the type of the file and uses the matching viewer. For web pages and HTML files rendered in an isolated iframe, use [dile-web-viewer](/components/dile-web-viewer/).

## Installation

```bash
npm i @dile/viewer @dile/ui @dile/iconlib
```

> **Note:** Up to version 0.3.0 the package was named `@dile/pdf-viewer`. That package is deprecated and gets no new versions: its last version (0.3.1) only re-exports `@dile/viewer`. Install `@dile/viewer` and change the imports from `@dile/pdf-viewer` to `@dile/viewer`.

## Usage

Import the component:

```javascript
import '@dile/viewer/pdf-viewer.js';
```

Use the component:

```html
<dile-pdf-viewer 
  src="document.pdf"
  filename="document.pdf"
></dile-pdf-viewer>
```

### Properties

- **src**: String, URL to the PDF file to display. Changing it to a different URL loads the new document and goes back to page `1` (unless `page` changes at the same time). Empty (the default), the viewer shows nothing: setting it to `""` removes the document shown.
- **filename**: String, name of the PDF file for download. Default: `""`: the name in `src` is used, or `"document.pdf"` for `blob:` and `data:` URLs.
- **page**: Number, current page to display. Default: `1`. Must be between 1 and `numPages`.
- **numPages**: Number (read-only), total number of pages in the PDF document.
- **scale**: Number, zoom level: at `1` the page is drawn at its size in PDF points as CSS pixels. Default: `1.2`. Range: 0.5 to 3. Increments of 0.2. With `fit`, the component sets it to the scale that fits the page (see [Fitting the page](#fitting-the-page)).
- **fit**: String, fits the page to the canvas area: `"width"` (the page fills the width), `"page"` (the whole page is visible) or empty (default: the page is drawn at `scale`). Its value does not change when the user zooms.
- **loading**: Boolean (read-only), indicates if the PDF is being loaded.
- **errorMessage**: String (read-only), error message if PDF loading failed.
- **pdfDocument**: Object (read-only), the PDF.js document (`PDFDocumentProxy`) loaded, or `null`. The component destroys it when `src` changes or the component is removed from the page.
- **language**: String, interface language. Supported: `"en"`, `"es"`. When not set, it is resolved from the page (closest `lang` attribute, `setDefaultLanguage()`, `<html lang>`), falling back to English.
- **hideDownload**: Boolean, attribute `hide-download`. Does not render the download button of the toolbar, for apps that already have their own. The `download()` method still works. Default: `false`.
- **hideFullscreen**: Boolean, attribute `hide-fullscreen`. Does not render the full screen button of the toolbar. It is not rendered either when the browser does not allow full screen. Default: `false`.
- **hideCopy**: Boolean, attribute `hide-copy`. Does not render the copy button and disables the **C** key. The `copy()` method still works. Default: `false`.
- **hideShare**: Boolean, attribute `hide-share`. Does not render the share button. The `share()` method still works. Default: `false`.
- **disablePan**: Boolean, attribute `disable-pan`. Disables moving the page by dragging it with the mouse (see [Moving the page](#moving-the-page)). Default: `false`.

### Methods

- **previousPage()**: Goes to the previous page, if any, and dispatches `dile-pdf-viewer-page-changed`.
- **nextPage()**: Goes to the next page, if any, and dispatches `dile-pdf-viewer-page-changed`.
- **firstPage()**: Goes to the first page and dispatches `dile-pdf-viewer-page-changed`, unless it is already there.
- **lastPage()**: Goes to the last page and dispatches `dile-pdf-viewer-page-changed`, unless it is already there.
- **zoomIn()**: Increases `scale` by `0.2`, up to `3`.
- **zoomOut()**: Decreases `scale` by `0.2`, down to `0.5`.
- **fitToView()**: Fits the page again with the mode in `fit` and keeps it fitted until the next zoom. Does nothing when `fit` is empty.
- **toggleFullscreen()**: Enters full screen with the component, or leaves it. Returns a promise.
- **download()**: Downloads the loaded PDF with the name in `filename`. Dispatches `dile-pdf-viewer-download-requested` before and `dile-pdf-viewer-downloaded` after. Returns a promise.
- **copy()**: Copies the current page to the clipboard as a PNG image (see [Copy and share](#copy-and-share)). Call it from a click or a key press. Returns a promise that resolves with `true` when copied and `false` when it failed.
- **share()**: Shares the PDF file through the Web Share API. Call it from a click or a key press. Returns a promise that resolves with `true` when shared and `false` when it was cancelled or failed.
- **getPagePngBlob(pageNumber)**: Returns a promise of the page (the current `page` by default) rendered as a PNG `Blob`, at twice its size in PDF points: what `copy()` puts on the clipboard.
- **loadDocument()**: Loads the PDF at `src` and renders the current page. It is called automatically on the first render and when `src` changes; call it to reload the same `src`. Returns a promise.
- **renderPage()**: Renders the current `page` at the current `scale` on the canvas, at the resolution of the screen. With `fit`, it first sets `scale` to fit the page. Returns a promise.
- **getPageInfoText()**: Returns the text of the page info (e.g. "Page 2 / 5") in the current language.
- **getZoomText()**: Returns the text of the zoom level (e.g. "Zoom level: 120%") in the current language.

### Events

- **dile-pdf-viewer-opened**: Fired when PDF is successfully loaded. Detail: `{ numPages: number }`
- **dile-pdf-viewer-error**: Fired when PDF fails to load. Detail: `{ error: Error }`
- **dile-pdf-viewer-page-changed**: Fired when page changes. Detail: `{ page: number, numPages: number }`
- **dile-pdf-viewer-copied**: Fired when the current page has been copied to the clipboard. Detail: `{ type: "image/png" }`
- **dile-pdf-viewer-copy-error**: Fired when copying fails. Detail: `{ error }`
- **dile-pdf-viewer-shared**: Fired when the file has been shared. Detail: `{ file: File }`
- **dile-pdf-viewer-share-error**: Fired when sharing fails (not when the user cancels the share sheet). Detail: `{ error }`
- **dile-pdf-viewer-download-requested**: Fired before download begins.
- **dile-pdf-viewer-downloaded**: Fired after download completes.
- **dile-pdf-viewer-fullscreen-changed**: Fired when the component enters or leaves full screen. Detail: `{ fullscreen: boolean }`
- **dile-pdf-viewer-scrolled**: Fired when user scrolls the canvas area.

### Fitting the page

By default the page is drawn at a fixed `scale`, so in a narrow container it overflows and scrolls horizontally. Set `fit` to adapt it to the viewer:

- `fit="width"`: the page fills the width of the canvas area. A taller page scrolls vertically.
- `fit="page"`: the whole page is visible. Its height is limited by `--dile-pdf-viewer-canvas-max-height` (or by the screen in full screen); without a max height it fits the width.

The page is fitted again when the viewer changes size, enters or leaves full screen and changes the page (pages can have different sizes). When the user zooms, the zoom is kept: the fit button of the toolbar, the **0** key or `fitToView()` fit the page again. The fit button is only rendered with `fit`, and it is disabled while the page is fitted.

The page is always drawn at the resolution of the screen (`devicePixelRatio`), so it looks sharp on HiDPI and mobile screens.

### Copy and share

The toolbar has a copy button and a share button, to send what you are seeing to a chat, a mail or another app:

- **Copy** (or the **C** key) puts the current page on the clipboard as a PNG image, at twice its size in PDF points whatever the zoom, so you can paste it in a chat. The clipboard of the browsers only accepts text and images: a PDF file cannot be copied.
- **Share** opens the share sheet of the system with the PDF file (the name in `filename`), to send the real document.

Browser support:

- Copying needs the [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/write), only available in secure pages (HTTPS or `localhost`) and, inside an iframe, with `allow="clipboard-write"`. The copy button is not rendered when it is not available.
- Sharing files needs the [Web Share API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share): mobile browsers and Safari support it, desktop Chrome and Edge depend on the operating system and desktop Firefox does not. The share button is only rendered after the load, when the browser can share the file.

### Moving the page

When the page does not fit in the canvas area, for example after zooming in, you can drag it with the mouse to move the visible part, like the hand tool of an image editor. The cursor changes to a hand while this is possible.

- It only works with the mouse (left button). On touch screens the canvas area scrolls with the finger as usual.
- The scrollbars keep working as usual.
- Zooming in or out keeps the point at the center of the visible area in place, so you can zoom into the part you are looking at.
- Each document opens at the top of the page. With `fit`, the view stays at the top when the viewer changes size, unless the page was scrolled: then the center is kept.
- The canvas area grows with the page by default, so the page only overflows horizontally. Set `--dile-pdf-viewer-canvas-max-height` to limit its height and move the page vertically too.
- Set the `disable-pan` attribute to turn the drag off.

### Keyboard Navigation

| Shortcut | Action |
|---|---|
| **Arrow Left**, **Arrow Up**, **Page Up**, **Shift + Space** | Go to previous page |
| **Arrow Right**, **Arrow Down**, **Page Down**, **Space** | Go to next page |
| **Home** | Go to first page |
| **End** | Go to last page |
| **+** or **=** | Zoom in |
| **-** | Zoom out |
| **0** | Fit the page again (only with `fit`) |
| **F** | Enter or leave full screen |
| **C** | Copy the current page as an image |

- Handled keys call `preventDefault()` so the host page does not scroll (especially with **Space**).
- Keyboard shortcuts are active only when the component has focus or the mouse is over it.
- Shortcuts are ignored when the event originates from an `input`, `textarea` or `select`, and when **Ctrl**, **Cmd** or **Alt** are pressed (so **Ctrl + +** is still the zoom of the browser).
- The canvas area can be focused with the **Tab** key, to use the shortcuts without the mouse.

### Accessibility Features

- Full keyboard navigation with visible focus indicators
- Live regions announce page changes and zoom level updates
- Proper ARIA roles, labels, and descriptions
- Screen reader support for all controls
- High contrast toolbar and canvas for visibility
- Minimum touch target size (44×44 px) for all buttons, also in narrow screens: the ones that do not fit go to a second row

### PDF.js

The viewer uses [PDF.js](https://mozilla.github.io/pdf.js/) (`pdfjs-dist` 6). It is imported the first time a PDF is loaded, so importing the component, or the `index.js` of the package, does not download it.

- The worker of PDF.js is loaded from `pdfjs-dist/build/pdf.worker.min.mjs`. To serve it from another URL, set `GlobalWorkerOptions.workerSrc` of `pdfjs-dist` before the first PDF loads: the component keeps it.
- The document loaded is destroyed when `src` changes and when the component is removed from the page, so PDF.js releases its memory. If the component is added back, it loads the PDF again.

## CSS Custom Properties

You can customize the viewer using these CSS Custom Properties. The component uses a cascade of fallbacks: each property falls back to the generic `--dile-viewer-*` property of the same name (for example `--dile-viewer-border-color`), shared by all the viewers of the package, and then to the design system variables.

| Custom property | Description | Fallback chain |
|---|---|---|
| `--dile-pdf-viewer-toolbar-background` | Toolbar background color | `--dile-gray-very-light-color` → `#f4f4f4` |
| `--dile-pdf-viewer-toolbar-padding` | Toolbar padding | `0` |
| `--dile-pdf-viewer-toolbar-border-radius` | Toolbar border radius | `0` |
| `--dile-pdf-viewer-border-color` | Border color for toolbar and canvas | `#ddd` |
| `--dile-pdf-viewer-color` | Page info text color | `--dile-on-gray-very-light-color` → `#303030` |
| `--dile-pdf-viewer-icon-color` | Icon color | `--dile-on-gray-very-light-color` → `#303030` |
| `--dile-pdf-viewer-canvas-background` | PDF canvas background color | `#525659` |
| `--dile-pdf-viewer-canvas-max-height` | Maximum height of the canvas area. With a value, a taller page scrolls and can be dragged vertically, and `fit="page"` fits the page to that height | `none` |
| `--dile-pdf-viewer-error-color` | Text color of the error notice, centered in the canvas area | `#fff` |
| `--dile-pdf-viewer-error-border-color` | Border color of the error notice box | `#ff8a80` |
| `--dile-pdf-viewer-error-background` | Background of the error notice box | `rgba(0, 0, 0, 0.25)` |

## Important: PDF Accessibility Requirements

The `src` property accepts a URL to the PDF file. The PDF resource must be:
- **Hosted on the same server** as your application, OR
- **Served from a remote server with CORS enabled** to allow cross-origin access

External PDFs without proper CORS headers (like many public PDF services) will fail to load due to browser security restrictions. For best results, store PDF files in your project's assets directory or configure your server to allow CORS requests.

## dile-pdf-viewer demos

### Basic PDF Viewer

```html:preview
<script type="module">
  import '@dile/viewer/pdf-viewer.js';
</script>
<dile-pdf-viewer 
  src="/pdf/crud-docs.pdf"
  filename="crud-docs.pdf">
</dile-pdf-viewer>
```

### Styled PDF Viewer

```html:preview
<style>
  .custom-styled {
    --dile-pdf-viewer-toolbar-background: #2c3e50;
    --dile-pdf-viewer-toolbar-border-radius: 0.5rem;
    --dile-pdf-viewer-border-color: #34495e;
    --dile-pdf-viewer-color: #ecf0f1;
    --dile-pdf-viewer-icon-color: #3498db;
    --dile-pdf-viewer-canvas-background: #1c2833;
  }
</style>
<dile-pdf-viewer 
  class="custom-styled"
  src="/pdf/spinner-icon-docs.pdf"
  filename="spinner-icon-docs.pdf">
</dile-pdf-viewer>
```

### Fit to the Width

The page fills the width of the viewer and adapts when it changes size. Zoom in and press the fit button (or **0**) to fit it again.

```html:preview
<dile-pdf-viewer 
  src="/pdf/crud-docs.pdf"
  filename="crud-docs.pdf"
  fit="width"
  style="--dile-pdf-viewer-canvas-max-height: 500px;">
</dile-pdf-viewer>
```

### Fit the Whole Page

```html:preview
<dile-pdf-viewer 
  src="/pdf/crud-docs.pdf"
  filename="crud-docs.pdf"
  fit="page"
  style="--dile-pdf-viewer-canvas-max-height: 500px;">
</dile-pdf-viewer>
```

### Setting Initial Page

```html:preview
<dile-pdf-viewer 
  src="/pdf/crud-docs.pdf"
  filename="crud-docs.pdf"
  page="2">
</dile-pdf-viewer>
```

### Limited Height to Move the Page

Zoom in and drag the page with the mouse to move the visible part.

```html:preview
<dile-pdf-viewer 
  src="/pdf/crud-docs.pdf"
  filename="crud-docs.pdf"
  scale="2"
  style="--dile-pdf-viewer-canvas-max-height: 400px;">
</dile-pdf-viewer>
```

### Without the Download Button

```html:preview
<dile-pdf-viewer 
  src="/pdf/crud-docs.pdf"
  filename="crud-docs.pdf"
  hide-download>
</dile-pdf-viewer>
```

### Language Support

```html:preview
<dile-pdf-viewer 
  src="/pdf/spinner-icon-docs.pdf"
  filename="spinner-icon-docs.pdf"
  language="es">
</dile-pdf-viewer>
```

### With Event Listeners

```html:preview
<script type="module">
  import '@dile/viewer/pdf-viewer.js';
  
  document.addEventListener('DOMContentLoaded', function() {
    const viewer = document.querySelector('#fdf-events');
    
    viewer.addEventListener('dile-pdf-viewer-opened', (e) => {
      console.log(`PDF loaded with ${e.detail.numPages} pages`);
    });
    
    viewer.addEventListener('dile-pdf-viewer-page-changed', (e) => {
      console.log(`Now viewing page ${e.detail.page} of ${e.detail.numPages}`);
    });
    
    viewer.addEventListener('dile-pdf-viewer-error', (e) => {
      console.error('Failed to load PDF:', e.detail.error);
    });
  });
</script>
<dile-pdf-viewer 
  id="fdf-events"
  src="/pdf/crud-docs.pdf"
  filename="crud-docs.pdf">
</dile-pdf-viewer>
```
