# Changelog of @dile/viewer

Notable changes of the package (named `@dile/pdf-viewer` up to version 0.3.0). Older versions are only recorded in the git history.

## Unreleased

### Changed

- `@dile/ui` and `@dile/iconlib` are now peer dependencies, no longer in `dependencies`: install them in your project (`npm i @dile/ui @dile/iconlib`), so the app shares one copy and its custom elements are registered once.
- Needs `@dile/ui` 4. The `language` of the viewers has no default value any more (it was `"en"`): when it is not set, it is resolved from the page (closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English). On a page with `<html lang="es">` the interface is now in Spanish. Set `language="en"` to keep it in English.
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

- `@dile/ui` is declared as a dependency. The viewers imported its i18n mixin without declaring it, so installs that did not have `@dile/ui` for another reason failed.
- In full screen, the canvas area did not fill the screen when the page styled the viewer with `display: block` (styles of the page win over `:host`), so a `--dile-*-viewer-canvas-max-height` still seemed to apply. The full screen layout now always applies.
- When a file failed to load before the translations were imported, `errorMessage` was `undefined` and no notice was shown. Now there is always a message, translated when the translations arrive or the language changes.
