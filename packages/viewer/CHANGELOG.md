# Changelog of @dile/viewer

Notable changes of the package (named `@dile/pdf-viewer` up to version 0.3.0). Older versions are only recorded in the git history.

## 1.0.2 - 2026-12-22

- `dile-pdf-viewer`: a document always opens at the top. Before, with `fit` and a maximum height smaller than the page (`--dile-viewer-canvas-max-height`), it opened already scrolled down, with the top of the page hidden, and a new `src` could keep the scroll of the previous document.
- `dile-pdf-viewer`: with `fit`, the view no longer moves when the page changes to one of another size, and it stays at the top when the viewer changes size or enters or leaves full screen while it is not scrolled. The zoom of the user still keeps the center of the view in place.

## 1.0.1 - 2026-12-20

- All the viewers: the buttons of the toolbar that don't fit in a narrow viewer, as on a phone, go to a second row. Before, they overflowed the viewer and could make the page wider than the screen. In `dile-web-viewer`, a long host is still cut with an ellipsis first.

## 1.0.0 - 2026-12-07

First stable version (1.0.0), renamed from `@dile/pdf-viewer`: it needs `@dile/ui` 4 and adds viewers for images, text and web pages, and `dile-viewer`, which picks the viewer for each file.

### Changed

- `@dile/ui` and `@dile/iconlib` are now peer dependencies, no longer in `dependencies`: install them in your project (`npm i @dile/ui @dile/iconlib`), so the app shares one copy and its custom elements are registered once.
- Needs `@dile/ui` 4. The `language` of the viewers has no default value any more (it was `"en"`): when it is not set, it is resolved from the page (closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English). On a page with `<html lang="es">` the interface is now in Spanish. Set `language="en"` to keep it in English.
- PDF.js updated from `pdfjs-dist` 4 to 6 (`^6.5.438`). The `^4.0.0` range allowed the 4.0 and 4.1 versions, affected by CVE-2024-4367 (arbitrary JavaScript execution when opening a malicious PDF). PDF.js 6 needs a modern browser.
- `dile-pdf-viewer` imports PDF.js the first time a PDF is loaded, not when the module is imported: importing `@dile/viewer` (its `index.js`) to use `detectViewerType()` or `DileViewerBase` no longer downloads PDF.js. The worker URL is only set when the app has not set `GlobalWorkerOptions.workerSrc` before.
- An empty `src` shows nothing in every viewer: a viewer without `src` no longer shows the loading notice forever, and setting `src` to `""` removes the file shown (before, the previous file stayed, with copy, share and download active). `loading` is `false` without `src`.
- `dile-pdf-viewer`: `filename` has no default value (it was `"document.pdf"`), as in the other viewers: the download takes the name in `src`, and `"document.pdf"` only for `blob:` and `data:` URLs. `dile-viewer` no longer passes `"document.pdf"` either. Set `filename` to keep a fixed name.
- Internal members renamed with `_`: `isComponentFocused`, `announcer`, `keyHandler` and `handleKeyPress()` of the viewers, and `dispatchPageChanged()` of `dile-pdf-viewer`. They were documented as private.
- `DileViewerBase`: viewers implement `_clearLoaded()`, called when `src` is empty, and can implement `_discardLoaded(result)` (the result of a load dropped because a newer one started) and `_defaultDownloadName()`. `_cancelLoad()` drops the load in progress.
- The package was renamed from `@dile/pdf-viewer` to `@dile/viewer`, as it now has several viewers. `@dile/pdf-viewer` is deprecated on npm: its last version (0.3.1) only re-exports this one, and it is no longer in the repository.

### Added

- `dile-image-viewer`: image viewer with zoom (relative to fit to view), rotation, drag to pan, full screen and download.
- `dile-text-viewer`: viewer of text files with font zoom, full screen and download.
- `dile-text-viewer`: syntax highlighting with highlight.js, imported on demand with each language. `syntax` property (detected from the extension when empty, `"none"` for plain text), `resolvedSyntax`, `--dile-text-viewer-syntax-*` colors and `registerSyntax()` (in `@dile/viewer/syntax.js`) to add languages. `dile-viewer` passes `syntax` to it.
- `dile-web-viewer`: viewer of web pages and HTML files in an iframe, secure by default: only `http:`, `https:` and `blob:` URLs (`javascript:`, `data:`... show an error), always `sandbox` (no tokens by default, `sandbox` property to add them), empty `allow`, `referrer-policy="no-referrer"`. The toolbar shows the host of the page and has zoom (as the browser zoom), full screen, copy URL, share URL and open in a new tab (only for pages of another origin, hidden with `hide-open`). Warns in the console when `allow-scripts allow-same-origin` is used with a page of the same origin. Changing `sandbox`, `allow` or `referrer-policy` reloads the page, so they apply. Download button and `download()` for HTML files of the same origin and `blob:` URLs (hidden with `hide-download`). Exports `resolveWebViewerUrl()` and `WEB_VIEWER_PROTOCOLS`. It replaces the deprecated `dile-web-visor` of `@dile/ui`.
- `dile-viewer`: `render-html` option to render HTML files (`.html`, `.htm`, `.xhtml` or `text/html` content) with `dile-web-viewer` (type `"web"`) instead of showing their source code with `dile-text-viewer`, which is still the default. `sandbox` property, passed to `dile-web-viewer`. `type="web"` renders any URL with it. `isHtmlFile()`, `isHtmlMime()` and `HTML_EXTENSIONS` exported in `index.js`.
- `DileViewerBase`: `_getShareData()` and `_sharedDetail()` hooks, so a viewer can share something else than a file, and `_showDownloadButton()` hook.
- `dile-viewer`: detects the type of a file (extension, `data:` MIME type or `Content-Type`) and shows it with the matching viewer, imported on demand.
- `DileViewerBase`: base class shared by the viewers, exported in `index.js`, with the helpers `detectViewerType()`, `viewerTypeFromMime()` and `fileExtension()`.
- `dile-pdf-viewer`: full screen button (hidden with `hide-fullscreen`), `toggleFullscreen()`, `dile-pdf-viewer-fullscreen-changed` event, `+`/`-` and `F` keyboard shortcuts, focusable canvas area, `getZoomText()`.
- `dile-pdf-viewer`: every CSS custom property falls back to the generic `--dile-viewer-*` one.
- `dile-pdf-viewer`: the live region messages (load, zoom) are translated.
- `hideDownload` property (attribute `hide-download`), to not render the download button of the toolbar when the app has its own. The `download()` method still works.
- `dile-pdf-viewer`: `fit` property (`"width"` or `"page"`) to fit the page to the canvas area, kept when the viewer changes size, enters full screen or changes the page, until the user zooms. Fit button and `0` key (only with `fit`), `fitToView()` method. `dile-viewer` passes `fit` to `dile-pdf-viewer`.
- `dile-pdf-viewer`: the page is drawn at the resolution of the screen (`devicePixelRatio`), so it is sharp on HiDPI screens.
- Copy and share in every viewer. A copy button (`copy()` method, `C` key, hidden with `hide-copy`) puts what is shown on the clipboard: the text in `dile-text-viewer`, the image as PNG (rotated, at its natural size) in `dile-image-viewer` and the current page as a PNG image in `dile-pdf-viewer`. A share button (`share()` method, hidden with `hide-share`) shares the file through the Web Share API. Each button is only rendered when the browser supports it. Events `<prefix>-copied`, `<prefix>-copy-error`, `<prefix>-shared` and `<prefix>-share-error`; `getPngBlob()` in `dile-image-viewer` and `getPagePngBlob()` in `dile-pdf-viewer`. `dile-viewer` passes `hide-copy` and `hide-share` to the inner viewer.
- Error notices (and the unsupported file notice of `dile-viewer`) are centered in the canvas area, in a box styled with `--dile-viewer-error-color`, `--dile-viewer-error-border-color` and `--dile-viewer-error-background` (or the ones of each viewer, like `--dile-pdf-viewer-error-color`).

### Fixed

- `dile-pdf-viewer` released no memory of PDF.js: the documents are now destroyed when `src` changes, when a load is dropped because `src` changed while loading, and when the component is removed from the page (the PDF is loaded again if it is added back).
- Calling `loadDocument()` again with the same `src` while a load was in progress could apply the results of both loads: only the last one is applied.
- In full screen, the canvas area did not fill the screen when the page styled the viewer with `display: block` (styles of the page win over `:host`), so a `--dile-*-viewer-canvas-max-height` still seemed to apply. The full screen layout now always applies.
- When a file failed to load before the translations were imported, `errorMessage` was `undefined` and no notice was shown. Now there is always a message, translated when the translations arrive or the language changes.
