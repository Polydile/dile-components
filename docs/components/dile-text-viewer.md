---
title: Text Viewer
package: '@dile/viewer'
element: '&lt;dile-text-viewer&gt;'
status: experimental
summary: Viewer of text files (plain text, Markdown, CSV, JSON, logs, source code) with syntax highlighting, font zoom, full screen and download, with the same look as dile-pdf-viewer.
tags: media
---

# dile-text-viewer

Web Component to view text files as they are: plain text, Markdown, CSV, JSON, logs, configuration files or source code, with syntax highlighting. It does not render Markdown or HTML. It has the same interface and look as [dile-pdf-viewer](/components/dile-pdf-viewer/) and [dile-image-viewer](/components/dile-image-viewer/). To show several types of files with a single element, use [dile-viewer](/components/dile-viewer/).

## Installation

```bash
npm i @dile/viewer @dile/ui @dile/iconlib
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

## Syntax highlighting {#syntax-highlighting}

Source code is highlighted with [highlight.js](https://highlightjs.org/). The language is the `syntax` property or, when it is empty, the one of the extension of `filename` or `src`:

| `syntax` | Extensions |
|---|---|
| `bash` | `sh`, `bash`, `zsh` |
| `css` | `css` |
| `javascript` | `js`, `mjs`, `cjs`, `jsx` |
| `json` | `json`, `jsonl` |
| `markdown` | `md`, `markdown` |
| `php` | `php` |
| `python` | `py` |
| `sql` | `sql` |
| `typescript` | `ts`, `tsx`, `mts`, `cts` |
| `xml` | `xml`, `html`, `htm`, `svg`, `xhtml` (with the CSS and JavaScript inside) |
| `yaml` | `yml`, `yaml` |

```html
<dile-text-viewer src="/api/files/42" filename="script.py"></dile-text-viewer>
<dile-text-viewer src="query.txt" syntax="sql"></dile-text-viewer>
<dile-text-viewer src="app.js" syntax="none"></dile-text-viewer>
```

highlight.js and each language are imported the first time they are needed, with an `import()` written in full for each language, so bundlers like Vite or webpack emit every language as a separate file. A plain text file downloads nothing more, and a Python file only downloads the core of highlight.js and Python (about 10 KB gzipped). The text is shown at once and highlighted when the language is ready. Texts longer than `DileTextViewer.maxHighlightLength` characters (500,000) are not highlighted.

### Other languages

Register any other [language of highlight.js](https://github.com/highlightjs/highlight.js/blob/main/SUPPORTED_LANGUAGES.md), or a language of your own, with `registerSyntax(name, loader, { extensions })`. Import it from `@dile/viewer/syntax.js`, which does not import any viewer:

```javascript
import { registerSyntax } from '@dile/viewer/syntax.js';

registerSyntax('rust', () => import('highlight.js/lib/languages/rust'), { extensions: ['rs'] });
registerSyntax('dart', () => import('highlight.js/lib/languages/dart'), { extensions: ['dart'] });
```

The loader is only called the first time a file of that language is shown. The extensions detect the language, and they are also text files for [dile-viewer](/components/dile-viewer/). Registering a built-in name replaces its loader.

`@dile/viewer/syntax.js` also exports `detectSyntax(url)` (the language of a file name), `availableSyntaxes()` (the names of the built-in and registered languages) and `highlightCode(code, syntax)` (a promise of the highlighted HTML, or `null` when the language is not available).

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `src` | `String` | `""` | URL of the file. Changing it loads the new file; empty, the viewer shows nothing. |
| `filename` | `String` | `""` | File name used to download the file. When empty, the name in `src` is used. |
| `scale` | `Number` | `1` | Zoom of the font size. Range: `0.5` to `3`, in steps of `0.1`. |
| `text` | `String` | `null` | Text of the loaded file (read only). |
| `syntax` | `String` | `""` | Language to highlight the text (`"javascript"`, `"python"`...). Empty to detect it from the extension of `filename` or `src`, `"none"` to show plain text. |
| `resolvedSyntax` | `String` | `""` | Language the text is highlighted with, `""` while it is shown as plain text (read only). |
| `loading` | `Boolean` | `true` | Whether the file is being loaded (read only). |
| `errorMessage` | `String` | `""` | Error message when the file fails to load (read only). |
| `language` | `String` | `"en"` | Interface language: `"en"` or `"es"`. |
| `hideDownload` | `Boolean` | `false` | Does not render the download button. Exposed via `hide-download`. |
| `hideFullscreen` | `Boolean` | `false` | Does not render the full screen button. Exposed via `hide-fullscreen`. |
| `hideCopy` | `Boolean` | `false` | Does not render the copy button and disables the **C** key. Exposed via `hide-copy`. The `copy()` method still works. |
| `hideShare` | `Boolean` | `false` | Does not render the share button. Exposed via `hide-share`. The `share()` method still works. |
| `disablePan` | `Boolean` | `false` | Disables dragging the text with the mouse when it does not fit. Exposed via `disable-pan`. |

### Copy and share

The toolbar has a copy button and a share button, to send the file to a chat, a mail or another app:

- **Copy** (or the **C** key) puts the loaded text on the clipboard as plain text, without the highlighting.
- **Share** opens the share sheet of the system with the text file (the name in `filename` or `src`).

Browser support:

- Copying needs the [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/write), only available in secure pages (HTTPS or `localhost`) and, inside an iframe, with `allow="clipboard-write"`. The copy button is not rendered when it is not available.
- Sharing files needs the [Web Share API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share): mobile browsers and Safari support it, desktop Chrome and Edge depend on the operating system and desktop Firefox does not. The share button is only rendered after the load, when the browser can share the file.

## Methods

- **zoomIn()**: Increases `scale` by `0.1`, up to `3`.
- **zoomOut()**: Decreases `scale` by `0.1`, down to `0.5`.
- **toggleFullscreen()**: Enters full screen with the component, or leaves it. Returns a promise.
- **download()**: Downloads the loaded text. Dispatches `dile-text-viewer-download-requested` before and `dile-text-viewer-downloaded` after. Returns a promise.
- **copy()**: Copies the text to the clipboard. Call it from a click or a key press. Returns a promise that resolves with `true` when copied and `false` when it failed.
- **share()**: Shares the file through the Web Share API. Call it from a click or a key press. Returns a promise that resolves with `true` when shared and `false` when it was cancelled or failed.
- **loadDocument()**: Loads the file at `src`. Called automatically on the first render and when `src` changes; call it to reload the same `src`. Returns a promise.
- **getZoomText()**: Returns the text of the zoom level in the current language.

## Events

- **dile-text-viewer-opened**: The file is loaded. `detail`: `{ length }`, the number of characters.
- **dile-text-viewer-error**: The file failed to load (also with an HTTP error status). `detail`: `{ error }`.
- **dile-text-viewer-copied**: The text was copied to the clipboard. `detail`: `{ type: "text/plain" }`.
- **dile-text-viewer-copy-error**: Copying failed. `detail`: `{ error }`.
- **dile-text-viewer-shared**: The file was shared. `detail`: `{ file }`.
- **dile-text-viewer-share-error**: Sharing failed (not when the user cancels the share sheet). `detail`: `{ error }`.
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
| **C** | Copy the text |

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
--dile-text-viewer-syntax-keyword | Keywords | #cf222e
--dile-text-viewer-syntax-type | Types, built-in names, meta (decorators, preprocessor) | #953800
--dile-text-viewer-syntax-string | Strings and regular expressions | #0a3069
--dile-text-viewer-syntax-number | Numbers and literals (`true`, `null`...) | #0550ae
--dile-text-viewer-syntax-comment | Comments | #6e7781
--dile-text-viewer-syntax-title | Function and class names, Markdown headings | #8250df
--dile-text-viewer-syntax-attribute | Attributes, properties, keys and variables | #0550ae
--dile-text-viewer-syntax-tag | HTML/XML tag names and CSS selectors | #116329

## dile-text-viewer demos

### Basic Text Viewer

```html:preview
<script type="module">
  import '@dile/viewer/text-viewer.js';
</script>
<dile-text-viewer src="/files/viewer-sample.md"></dile-text-viewer>
```

### Source Code

The language is detected from the extension of `src`.

```html:preview
<dile-text-viewer src="/files/viewer-sample.py"></dile-text-viewer>
```

### Dark Syntax Theme

```html:preview
<style>
  .dark-code-viewer {
    --dile-text-viewer-canvas-max-height: 300px;
    --dile-text-viewer-page-background: #1e1e2e;
    --dile-text-viewer-page-color: #cdd6f4;
    --dile-text-viewer-syntax-keyword: #cba6f7;
    --dile-text-viewer-syntax-type: #fab387;
    --dile-text-viewer-syntax-string: #a6e3a1;
    --dile-text-viewer-syntax-number: #fab387;
    --dile-text-viewer-syntax-comment: #7f849c;
    --dile-text-viewer-syntax-title: #89b4fa;
    --dile-text-viewer-syntax-attribute: #89dceb;
    --dile-text-viewer-syntax-tag: #f38ba8;
  }
</style>
<dile-text-viewer class="dark-code-viewer" src="/files/viewer-sample.py"></dile-text-viewer>
```

### Limited Height and Custom Font

```html:preview
<dile-text-viewer
  src="/files/viewer-sample.md"
  style="--dile-text-viewer-canvas-max-height: 250px; --dile-text-viewer-font-family: Georgia, serif; --dile-text-viewer-font-size: 1rem;">
</dile-text-viewer>
```
