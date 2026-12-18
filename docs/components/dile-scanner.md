---
title: Scanner
package: '@dile/scanner'
element: '&lt;dile-scanner&gt;'
status: experimental
summary: Document scanner that runs in the browser. Detects the document edges, corrects the perspective and returns a multipage PDF or JPEG images.
tags: media, pdf
---

# dile-scanner

Web Component to scan documents in the browser, with no backend. The user takes photos or chooses images, the component detects the edges of the document, lets the user adjust the corners with a touch-friendly editor, straightens the perspective and compresses each page to JPEG. With `multipage` the user can also rotate, reorder, adjust again and remove pages.

When the user saves, the component returns a PDF (built in the browser with jsPDF) or the JPEG images through an event. **It does not upload anything**: sending the files is up to your application.

Edge detection and perspective correction are powered by [scanic](https://www.npmjs.com/package/scanic) (Canny in Rust/WASM, with an optional neural detector).

## Installation

```bash
npm i @dile/scanner @dile/ui @dile/iconlib
```

It is a separate package so `@dile/ui` users don't install scanic or jsPDF. Both are loaded with dynamic `import()`, so bundlers like Vite put them in separate chunks (scanic ~43 KB gzip, jsPDF ~129 KB gzip) that are only downloaded when the scanner is opened or the PDF is built.

> **Note:** The [ML detector](#ml-detector) is optional and off by default. The package also installs its files (`scanic-ml`, 3.5 MB in `node_modules`) so you can serve your own copy if you enable it, but they never reach your users unless you use `ml-detector`: they are not part of your JavaScript bundle and the browser does not download them.

## Usage

Import the component.

```javascript
import '@dile/scanner/scanner.js';
```

Use the component and open it from your code.

```html
<dile-scanner
  multipage
  max-bytes="5242880"
></dile-scanner>
```

```javascript
const scanner = document.querySelector('dile-scanner');
scanner.addEventListener('dile-document-scanned', (e) => upload(e.detail.file));
scanner.open();
```

### Workflow

1. **Capture**: the user chooses one or more images (several at once with `multipage`). On touch devices (`pointer: coarse`) there is also a "Take photo" button that opens the rear camera. Selected images are processed in a queue: each one goes through the adjustment before the next one.
2. **Adjust**: the user drags the corners to the edges of the document. "Reset" restores the detected corners and "Use full image" keeps the whole photo.
3. **Pages**: the user reviews the pages and saves. With `multipage` the pages are cards in a horizontal list (swipe on a phone, where the next card peeks out; several side by side on wider screens). Each card shows "Page 2 of 3" between the arrows that move it before or after, and the Rotate, Crop and Delete actions. Below, a bar shows the size of the document against `max-bytes`, and the save button shows the number of pages. Without `multipage`, a new image replaces the current page.

Photos are reduced to 3000 px on their longest side when read (iOS limits the area of a canvas and current phone cameras go well beyond it) and the EXIF orientation is applied. HEIC images work in browsers that can decode them (Safari).

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `multipage` | `Boolean` | `false` | Allows several pages in the same document. Without it, a new image replaces the current page. |
| `output` | `String` | `"pdf"` | `"pdf"`: a single PDF with every page (also with one page). `"images"`: one JPEG per page, always as an array. The format never depends on the number of pages. |
| `maxBytes` | `Number` | `0` | Maximum size in bytes of the result; `0` means no limit. Exposed via `max-bytes`. |
| `maxSide` | `Number` | `2000` | Longest side in pixels of each scanned page. Exposed via `max-side`. |
| `quality` | `Number` | `0.8` | JPEG quality of each page, from `0` to `1`. |
| `filename` | `String` | `""` | File name without extension. Empty: `labels.filenamePrefix` plus date and time (`scan-2026-10-19-1530.pdf`), and with `output="images"` each page that comes from a chosen image keeps its name (see [File names](#file-names)). |
| `labels` | `Object` | `{}` | Partial object merged over the default texts of the language; its texts win (see [Labels](#labels)). Usually set as a property; the `labels` attribute also accepts a JSON string. |
| `language` | `String` | — | Language of the default texts (`"en"`, `"es"`) and locale of the sizes. When it is not set, it is resolved from the page (see [Language](#language)). |
| `mlDetector` | `Boolean` | `false` | Detects the edges with scanic's neural detector (see [ML detector](#ml-detector)). Exposed via `ml-detector`. |
| `mlAssetsUrl` | `String` | `""` | Base URL of a self-hosted copy of the `scanic-ml` files. Empty: they are downloaded from jsDelivr. A relative URL is resolved against the page. Exposed via `ml-assets-url`. |
| `mlMaxWait` | `Number` | `5000` | Maximum time in milliseconds a photo waits for the ML detector while it downloads (`0`: no limit). After it, the classical detector is used for that photo and the download goes on (see [Slow connections](#ml-slow-connections)). Exposed via `ml-max-wait`. |
| `mlFastConnectionOnly` | `Boolean` | `false` | Does not download the ML detector when the browser reports a slow connection, unless it is already cached (see [Slow connections](#ml-slow-connections)). Exposed via `ml-fast-connection-only`. |

### Size limit

When `max-bytes` is set, the pages step shows the current size ("1.2 MB of 5 MB") and, with `multipage`, the add buttons are disabled once the limit is reached. If the result exceeds the limit when saving, the pages are encoded again in up to three smaller steps (1600 px / 0.7, 1400 px / 0.6 and 1200 px / 0.5) before showing an error. Lowering only the quality is not enough in Safari, so each step also reduces the size.

### PDF output

Each PDF page takes the proportions of its image at 170 ppi: a full-width A4 scanned at 2000 px prints at roughly A4 size, while a receipt stays narrow. jsPDF embeds the JPEG files as they are (DCTDecode), without compressing them again, so the PDF weighs about the same as the sum of its pages.

### File names {#file-names}

With one page the file is `<name>.jpg` / `<name>.pdf`; with several, the pages are `<name>-1.jpg`, `<name>-2.jpg`... where `<name>` is `filename` or, when it is empty, the prefix and the date.

With `output="images"` and no `filename`, each page that comes from a chosen image (with "Choose image" or passed to `open(files)`) keeps the name of that image with the `.jpg` extension: `electricity bill.png` gives `electricity bill.jpg`. Repeated names get `-2`, `-3`... Camera photos have no useful name (`image.jpg` on iOS), so they keep the numbered name. The PDF output always uses `filename` or the prefix and the date.

## Methods

- **open(files)**: Opens the scanner with an empty document. `files` is optional: an array or `FileList` of images. With it, the capture step is skipped and each image goes through the corner adjustment, one after another, as if the user had chosen them with "Choose image" (only the first one without `multipage`). Cancelling the adjustment of an image skips it. Useful to straighten images the user already selected somewhere else, such as a file input or a drop zone. It returns a promise resolved when the scanner is opened. It can be called right after creating the element: before its first render it waits for it.
- **close()**: Closes the scanner discarding the pages, without asking. Dispatches `dile-document-scan-cancelled` when the scanner was opened. Called while `open()` waits for the first render, it cancels the opening.

The `resolvedLanguage` getter returns the two-letter code of the language of the texts (see [Language](#language)).

## Events

Both events bubble and are composed.

- **dile-document-scanned**: Dispatched when the user saves. The scanner closes afterwards.
  - With `output="pdf"`: `detail` is `{ file, pages }`, where `file` is the PDF (`File`).
  - With `output="images"`: `detail` is `{ files, pages }`, where `files` is a `File[]` with one JPEG per page.
  - In both cases `pages` contains the JPEG of each page (`File[]`).
- **dile-document-scan-cancelled**: Dispatched when the scanner is closed without saving (Cancel button, Esc key or `close()`). No `detail`. When there are scanned pages, the Esc key and the Android back button ask for confirmation first, and the event is dispatched only if the user discards the document. The Cancel button and `close()` don't ask.

The internal `dile-modal-opened` and `dile-modal-closed` events of the modal are stopped inside the component.

```javascript
scanner.addEventListener('dile-document-scanned', async (e) => {
  const body = new FormData();
  body.append('document', e.detail.file);
  await fetch('/api/documents', { method: 'POST', body });
});
```

## Language {#language}

The default texts are bundled in English and Spanish. The language is the `language` property or, when it is not set, the one of the page: the closest `lang` attribute (also across shadow roots), the default language set with `setDefaultLanguage()` of `@dile/ui` (`@dile/ui/lib/language/language.js`), the `lang` of the document, then English. Other languages fall back to English. On a page with `<html lang="es">` the scanner is in Spanish; set `language="en"` to keep it in English.

```html
<dile-scanner language="es"></dile-scanner>
```

The language also sets the locale of the sizes ("1,5 MB" in Spanish) and the default prefix of the file names (`scan` in English, `escaneo` in Spanish).

The texts of each language are in the `SCANNER_TEXTS` object. Add a language, or change a default text for the whole app, by adding or editing an entry (missing keys fall back to English):

```javascript
import { SCANNER_TEXTS } from '@dile/scanner';

SCANNER_TEXTS.fr = { title: 'Numériser un document', cancel: 'Annuler' };
```

## Labels {#labels}

The component has more than 30 texts, so instead of a property per text there is a single `labels` object. Pass only the texts you want to change; they win over the texts of the language, and the rest keep the texts of the language.

```javascript
scanner.labels = {
  title: 'Escanear documento',
  chooseImage: 'Elegir imagen',
  confirm: 'Guardar documento',
};
```

The English texts are exported as `DEFAULT_LABELS` (the same object as `SCANNER_TEXTS.en`), which is useful as a reference to translate them all:

```javascript
import { DEFAULT_LABELS } from '@dile/scanner';
```

Available keys: `title`, `captureHint`, `takePhoto`, `chooseImage`, `addPhoto`, `addImage`, `retakePhoto`, `replaceImage`, `adjustHint`, `notDetected`, `reset`, `useFullImage`, `accept`, `cancel`, `confirm`, `page`, `pageOf`, `pageScanned`, `pagesScanned`, `documentSize`, `rotate`, `adjust`, `moveBefore`, `moveAfter`, `remove`, `processing`, `readError`, `processError`, `sizeLimitReached`, `tooBig`, `sizeOf`, `filenamePrefix`, `discardTitle`, `discardText`, `discard`, `keepScanning`, `topLeftCorner`, `topRightCorner`, `bottomRightCorner`, `bottomLeftCorner`.

The `title` is also the accessible name of the dialog. The corner labels are used as the `aria-label` of the editor handles. With `multipage`, the subtitle is the number of pages followed by `pageScanned` or `pagesScanned` ("3 pages scanned"; without `multipage` it is only announced to screen readers), each card shows `page`, the number, `pageOf` and the total ("Page 2 of 3"), and the save button adds the number of pages to `confirm` ("Save document (3)").

## ML detector {#ml-detector}

With `ml-detector`, the edges are detected first with scanic's neural detector and, when it finds nothing or fails (no network, missing files), with the classical one. It goes first, not as a retry, because on hard photos (cluttered or light backgrounds, low contrast, strong perspective) the classical detector does not always fail: it can return a wrong shape, like a line of text, as if it were the document.

The ML detector is **optional and off by default**. Its weight depends on whether you use it:

- **Without `ml-detector`** (default): your users download nothing of the ML detector. Its code is in separate chunks of scanic that are never requested.
- **With `ml-detector`**: the browser downloads about 2.2 MB the first time the scanner is opened. The download starts in the background when `open()` is called, so the detector is usually ready when the first photo arrives. If the photo comes first, its detection waits for the download up to `ml-max-wait` (5 seconds by default) and then uses the classical detector (see [Slow connections](#ml-slow-connections)).
- **In `node_modules`**: 3.5 MB always, because `@dile/scanner` installs `scanic-ml` as a dependency so you can self-host the files. It is only disk space in your project.
- **In your build**: nothing, unless you add the [Vite plugin](#self-hosting-the-ml-files-with-vite), which copies the 3.5 MB of files to the output folder (not to your JavaScript bundle).

The files take 3.5 MB uncompressed and about 2.2 MB to download when the server compresses them with gzip (jsDelivr does):

File | Content | Size | Gzip
-----|---------|------|-----
`doccornernet_lean.ort` | Model (it barely compresses) | 1.93 MB | 1.67 MB
`ort-wasm-simd-threaded.wasm` | ONNX runtime | 1.52 MB | 0.54 MB
`ort-wasm-simd-threaded.mjs` | Runtime loader | 20 KB | 8 KB
Total | | 3.47 MB | 2.22 MB

By default they come from jsDelivr (`scanic-ml@0.2.0`, the version scanic 1.7.1 expects). `@dile/scanner` also installs that exact version of `scanic-ml` as a dependency, so you can serve your own copy, always compatible with the scanic version of the component. That avoids depending on the CDN: intranets, privacy, Content Security Policy or availability.

### Self-hosting the ML files with Vite {#self-hosting-the-ml-files-with-vite}

Add the `scannerMlAssets()` plugin. It serves the files in the dev server and copies them to the build, with their original names, in a folder that includes the `scanic-ml` version (`dile-scanner-ml/0.2.0/`):

```javascript
// vite.config.js
import { defineConfig } from 'vite';
import { scannerMlAssets } from '@dile/scanner/vite-plugin.js';

export default defineConfig({
  plugins: [scannerMlAssets()],
});
```

Then point the component to that folder. The plugin provides the virtual module `virtual:dile-scanner-ml`, which exports its URL (including Vite's `base`), so you don't have to write the version:

```javascript
import { mlAssetsUrl } from 'virtual:dile-scanner-ml';

const scanner = document.querySelector('dile-scanner');
scanner.mlDetector = true;
scanner.mlAssetsUrl = mlAssetsUrl; // "/dile-scanner-ml/0.2.0/"
```

With a relative `base` (`base: './'`) the exported URL is relative too (`./dile-scanner-ml/0.2.0/`) and it is resolved against the URL of the page when the files are loaded, so it works in the pages of the folder where the app is deployed. In a single page application with nested routes (`/app/documents/3`), use an absolute `base`, or add a `<base href="/app/">` to the page.

The version in the folder means that updating `@dile/scanner` to a release with another `scanic-ml` changes the URL of the files. That way no cache (HTTP or a [PWA service worker](#pwa)) ever mixes the model of one version with the runtime of another.

The module also exports `mlAssetsVersion` (`"0.2.0"`). In `vite.config.js` you can get the version with `mlAssetsVersion()` and the file names with `ML_ASSET_FILES`, both exported by `@dile/scanner/vite-plugin.js`.

The folder can be changed with `scannerMlAssets({ path: 'assets/ml' })`. With a fixed path you can write it in the HTML (`ml-assets-url="/assets/ml/"`), but you lose the version in the URL. The plugin adds the files (3.5 MB uncompressed) to the build output, but browsers only download them when the ML detector is used. Only add the plugin if you use `ml-detector`.

### Self-hosting the ML files without Vite

Copy the three files from the `scanic-ml` package installed with `@dile/scanner` to a public folder of your site, keeping their names, and use that folder as `ml-assets-url`. Include the `scanic-ml` version in the folder name, for the same reason as the Vite plugin:

```bash
mkdir -p public/dile-scanner-ml/0.2.0
cp node_modules/scanic-ml/dist/* public/dile-scanner-ml/0.2.0/
```

```html
<dile-scanner ml-detector ml-assets-url="/dile-scanner-ml/0.2.0/"></dile-scanner>
```

If npm installed it nested, the files are in `node_modules/@dile/scanner/node_modules/scanic-ml/dist/`.

The server must send the `.mjs` file with a JavaScript content type (`text/javascript`); `application/wasm` for the `.wasm` file is recommended.

> **Note:** Whatever the way you serve them, enable gzip or brotli compression for these files (many servers don't compress `.wasm` or unknown extensions like `.ort` by default). Without it, the first use of the ML detector downloads 3.5 MB instead of about 2.2 MB.

> **Note:** When building with Vite you will see the warning `new URL("ort.wasm.min.mjs", import.meta.url) doesn't exist at build time`. It is harmless: it comes from scanic's ML loader, which resolves that path at runtime.

### Slow connections {#ml-slow-connections}

Downloading 2.2 MB takes about a second on a fast connection, but from 10 to 45 seconds on a mobile 3G. Two properties keep the user from waiting for it:

- **`ml-max-wait`** (milliseconds, `5000` by default): the longest time a photo waits for the ML detector. When it is not ready by then, that photo uses the classical detector and the user can go on (adjusting the corners if needed). The download is not cancelled: it goes on in the background, so later photos use the ML detector as soon as it is ready and, in a [PWA](#pwa), it stays cached for the next time. `0` waits with no limit.
- **`ml-fast-connection-only`**: when the browser reports a slow connection (`effectiveType` `slow-2g`, `2g` or `3g`) or the user enabled data saving (`saveData`), the ML files are not downloaded and the classical detector is used. If they are already in the Cache Storage (for example cached by the [service worker of a PWA](#pwa)) they are used anyway, because nothing has to be downloaded. The decision is taken again each time the scanner opens.

```html
<dile-scanner ml-detector ml-fast-connection-only ml-max-wait="3000"></dile-scanner>
```

> **Note:** The connection is read from the [Network Information API](https://developer.mozilla.org/en-US/docs/Web/API/Network_Information_API) (`navigator.connection`), which only Chromium browsers support (Chrome, Edge, Samsung Internet, Chrome for Android). In Safari (including every browser on iOS) and Firefox the connection is unknown, so `ml-fast-connection-only` does not skip the download there: `ml-max-wait` is what protects those users.

> **Note:** Only the Cache Storage can be checked, not the HTTP cache of the browser. Without a service worker that caches the files, `ml-fast-connection-only` skips the ML detector on every slow connection, even if the browser downloaded the files before.

## Using it in a PWA {#pwa}

In a PWA you can keep the ML files in the user's device so they are downloaded only once: the first time the scanner is opened, not when the app is installed. Every request of the ML detector (the model and the `.wasm` file with `fetch()`, the `.mjs` file with `import()`) goes through the service worker, so a runtime caching rule is enough.

Example with [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) and the [Vite plugin](#self-hosting-the-ml-files-with-vite):

```javascript
// vite.config.js
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { scannerMlAssets } from '@dile/scanner/vite-plugin.js';

export default defineConfig({
  plugins: [
    scannerMlAssets(),
    VitePWA({
      workbox: {
        // Not precached: they would be downloaded when installing the app.
        globIgnores: ['**/dile-scanner-ml/**'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/dile-scanner-ml/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'dile-scanner-ml',
              cacheableResponse: { statuses: [200] },
              // Keeps only the 3 files of the current version.
              expiration: { maxEntries: 3 },
            },
          },
        ],
      },
    }),
  ],
});
```

- **Don't precache them.** Each file is under 2 MiB, the default size limit of Workbox precaching, so if your `globPatterns` match `.wasm` or `.ort` files the app would download 3.5 MB when it is installed. `globIgnores` avoids it. The default patterns (`js,css,html`) don't match them.
- **Versions.** The files keep their names between `scanic-ml` versions, but the folder of the Vite plugin includes the version. After an update the new files have new URLs and `maxEntries: 3` removes the old ones from the cache. Without it, a `CacheFirst` rule with fixed URLs would keep serving the old model next to a new runtime.
- **Offline.** If the user opens the scanner for the first time without network, the ML detector fails and the classical one is used, with no error. The ML files are downloaded again the next time the scanner is opened.
- **The rest of the scanner.** The JavaScript chunks of scanic and jsPDF (about 43 KB and 129 KB with gzip) are regular chunks of your build, so the default `globPatterns` precache them and the scanner also works offline. If your app does not precache its chunks (empty `globPatterns`, only runtime caching), they are cached by your runtime rule for JavaScript the first time the scanner is used, and the scanner works offline only after that. In that case `globIgnores` is not needed either.
- **Slow connections.** The cache is what makes `ml-fast-connection-only` useful in a PWA: the first download needs a good connection, but after it the ML detector is used on any connection. See [Slow connections](#ml-slow-connections).
- **Storage.** Browsers can evict the cache when the device is low on space. To make it less likely you can ask for persistent storage with `navigator.storage.persist()`.
- With files served from jsDelivr (no `ml-assets-url`) the rule needs the jsDelivr URL instead. Self-hosting them is recommended in a PWA.

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-scanner-accent-color | Color of the corner handles and the document edges | --dile-primary-color or #6366f1
--dile-scanner-mask-color | Mask over the area outside the document in the editor | rgba(15, 23, 42, 0.45)
--dile-scanner-editor-height | Height of the corner editor | min(62dvh, 640px)
--dile-scanner-editor-background-color | Background of the corner editor | #1e1e1e
--dile-scanner-modal-width | Width of the modal | min(96vw, 900px)
--dile-scanner-modal-max-height | Maximum height of the modal | 92dvh
--dile-scanner-modal-border-radius | Border radius of the modal | 15px
--dile-scanner-secondary-button-color | Background color of the secondary buttons (Cancel, Reset...) | A gray mixed from the theme colors
--dile-scanner-secondary-button-text-color | Text and icon color of the secondary buttons | --dile-on-background-color or #303030
--dile-scanner-outline-button-color | Border and text color of the outlined buttons (add photo, add image) | --dile-on-background-color or #303030
--dile-scanner-muted-text-color | Color of the subtitle and the size value | A gray mixed from the theme colors
--dile-scanner-page-width | Width of each page card in the multipage list | min(78%, 250px)
--dile-scanner-page-background-color | Background of the page cards | --dile-background-color or #fff
--dile-scanner-page-border-color | Border of the page cards | A gray mixed from the theme colors
--dile-scanner-page-image-background-color | Background around the page image | A gray mixed from the theme colors
--dile-scanner-page-header-background-color | Background of the card header ("Page 2 of 3") | A gray mixed from the theme colors
--dile-scanner-move-button-color | Background of the arrows that move a page | #5f6368
--dile-scanner-page-action-color | Color of the Rotate and Crop actions | --dile-on-background-color or #303030
--dile-scanner-remove-button-color | Color of the Delete action | --dile-alert-error-color or #c00
--dile-scanner-size-track-color | Track of the size bar | A gray mixed from the theme colors
--dile-scanner-size-bar-color | Fill of the size bar (the error color when the limit is reached) | --dile-scanner-accent-color or --dile-on-background-color

On screens up to 600 px wide the modal takes the whole screen. The buttons are [dile-button](/components/dile-button/) elements, so they also follow its custom properties. The secondary and outlined buttons set their own text color (and keep their colors on hover), so they stay readable whatever `--dile-on-primary-color` the theme uses.

**Light and dark themes:** the grays of the scanner (cards, card headers, secondary buttons, size bar track, muted texts) are mixed with `color-mix()` from `--dile-background-color` and `--dile-on-background-color`, so the scanner follows a dark theme that redefines those two variables, with no extra configuration. The size bar is a [dile-progress-bar](/components/dile-progress-bar/).

## Accessibility

- The scanner is a modal dialog, named with the `title` text: the rest of the page is inert and the focus stays inside while it is opened.
- A live region (`role="status"`) tells screen readers when an image is being processed (`processing`), what to do when the corner editor is ready (`adjustHint`, or `notDetected` when no document was found) and how many pages there are after adding or removing one ("3 pages scanned").
- Errors are announced as alerts (`role="alert"`).
- The corner handles have an `aria-label` with their position (`topLeftCorner`...).

All these texts follow the [language](#language) of the scanner and can be changed with [`labels`](#labels).

## Tips

- **Testing on a phone**: don't use Vite's dev server. When the camera opens, the browser goes to the background, Vite's websocket is cut and Vite reloads the page in the middle of the scan. Use a build instead (`vite build` + `vite preview --host`) and, for HTTPS, a tunnel.

## dile-scanner demos

### Basic usage

A single page document returned as a PDF.

```html:preview
<script type="module">
  import { LitElement, html } from 'lit';
  import '@dile/scanner/scanner.js';

  class ScannerDemo extends LitElement {
    static properties = {
      multipage: { type: Boolean },
      output: { type: String },
      maxBytes: { type: Number, attribute: 'max-bytes' },
      mlDetector: { type: Boolean, attribute: 'ml-detector' },
      mlAssetsUrl: { type: String, attribute: 'ml-assets-url' },
      result: { type: Array, state: true },
      cancelled: { type: Boolean, state: true },
    };

    constructor() {
      super();
      this.multipage = false;
      this.output = 'pdf';
      this.maxBytes = 0;
      this.mlDetector = false;
      this.mlAssetsUrl = '';
      this.result = [];
      this.cancelled = false;
    }

    render() {
      return html`
        <dile-button @click=${this.open}>Scan document</dile-button>
        <dile-scanner
          ?multipage=${this.multipage}
          output=${this.output}
          max-bytes=${this.maxBytes}
          ?ml-detector=${this.mlDetector}
          ml-assets-url=${this.mlAssetsUrl}
          @dile-document-scanned=${this.scanned}
          @dile-document-scan-cancelled=${() => (this.cancelled = true)}
        ></dile-scanner>
        ${this.cancelled ? html`<p>Scan cancelled.</p>` : ''}
        <ul>
          ${this.result.map((file) => html`
            <li><a href=${URL.createObjectURL(file)} target="_blank">${file.name}</a> (${Math.round(file.size / 1024)} KB)</li>
          `)}
        </ul>
      `;
    }

    open() {
      this.cancelled = false;
      this.shadowRoot.querySelector('dile-scanner').open();
    }

    scanned(e) {
      this.result = e.detail.file ? [e.detail.file] : e.detail.files;
    }
  }
  customElements.define('scanner-demo', ScannerDemo);
</script>
<scanner-demo></scanner-demo>
```

### Multipage with size limit

Add several pages, rotate, reorder, adjust and remove them. The result can't exceed 2 MB.

```html:preview
<scanner-demo multipage max-bytes="2097152"></scanner-demo>
```

### JPEG images output

Returns one JPEG file per page instead of a PDF.

```html:preview
<scanner-demo multipage output="images"></scanner-demo>
```

### Images chosen outside the scanner

`open(files)` takes images selected somewhere else (here, a file input) straight to the corner adjustment. With `output="images"` each result keeps the name of its image.

```html:preview
<input type="file" id="outsideImages" accept="image/*" multiple>
<dile-scanner id="outsideScanner" multipage output="images"></dile-scanner>
<ul id="outsideResult"></ul>
<script type="module">
  const scanner = document.getElementById('outsideScanner');
  document.getElementById('outsideImages').addEventListener('change', (e) => {
    scanner.open(e.target.files);
    e.target.value = '';
  });
  scanner.addEventListener('dile-document-scanned', (e) => {
    document.getElementById('outsideResult').innerHTML = e.detail.files
      .map((file) => `<li>${file.name} (${Math.round(file.size / 1024)} KB)</li>`)
      .join('');
  });
</script>
```

### ML detector

Detects the edges with the neural detector. The ML files are served from this site with the `scannerMlAssets()` Vite plugin and are only downloaded when the scanner is opened for the first time.

```html:preview
<scanner-demo id="mlScannerDemo" ml-detector></scanner-demo>
<script type="module">
  import { mlAssetsUrl } from 'virtual:dile-scanner-ml';
  document.getElementById('mlScannerDemo').mlAssetsUrl = mlAssetsUrl;
</script>
```

### Language

The scanner follows the `lang` of the page. Here the `lang="es"` of a container puts it in Spanish.

```html:preview
<div lang="es">
  <dile-button id="openScannerLang">Escanear documento</dile-button>
  <dile-scanner id="scannerLang" multipage max-bytes="5242880"></dile-scanner>
</div>
<script type="module">
  document.getElementById('openScannerLang')
    .addEventListener('click', () => document.getElementById('scannerLang').open());
</script>
```

### Custom labels

The `labels` win over the texts of the language.

```html:preview
<dile-button id="openScannerEs">Scan invoice</dile-button>
<dile-scanner id="scannerEs"></dile-scanner>
<script type="module">
  const scanner = document.getElementById('scannerEs');
  scanner.labels = {
    title: 'Scan invoice',
    captureHint: 'Take a photo of the invoice or choose an image of it.',
    confirm: 'Attach invoice',
    filenamePrefix: 'invoice',
  };
  document.getElementById('openScannerEs').addEventListener('click', () => scanner.open());
</script>
```

### Styled

```html:preview
<style>
  .styled-scanner {
    --dile-scanner-accent-color: #e67e22;
    --dile-scanner-mask-color: rgba(230, 126, 34, 0.25);
    --dile-scanner-editor-background-color: #2c3e50;
    --dile-scanner-modal-width: min(96vw, 700px);
    --dile-scanner-modal-border-radius: 4px;
    --dile-scanner-secondary-button-color: #d5dbdb;
    --dile-scanner-secondary-button-text-color: #2c3e50;
  }
</style>
<dile-button id="openStyledScanner">Scan document</dile-button>
<dile-scanner id="styledScanner" class="styled-scanner"></dile-scanner>
<script type="module">
  document.getElementById('openStyledScanner')
    .addEventListener('click', () => document.getElementById('styledScanner').open());
</script>
```
