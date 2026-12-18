# Changelog of @dile/scanner

Notable changes of the package. Older versions are only recorded in the git history.

## 0.7.0 - 2026-12-18

### Changed

- The buttons that move a page before or after have long arrow icons instead of chevrons, which looked like the buttons to see the next page.

### Added

- Screen readers announce when an image is being processed, what to do with the corners when the editor is ready and the number of scanned pages. The texts are the existing `processing`, `adjustHint`, `notDetected`, `pageScanned` and `pagesScanned` labels.

### Fixed

- The ML detector did not work with a relative `ml-assets-url`, nor with the URL of the `scannerMlAssets()` plugin in a Vite build with `base: './'`: the ONNX runtime was not found and the classical detector was used without any warning. Now a relative URL is resolved against the page.
- `custom-elements.json` no longer lists the internal helper modules of the package.

## 0.6.1 - 2026-12-11

### Changed

- Needs `@dile/ui` 4.3.0 or later.

## 0.6.0 - 2026-12-10

### Changed

- With scanned pages, Escape and the Android back button no longer discard them right away: the scanner asks for confirmation. The Cancel button and `close()` work as before. It uses the new `dile-modal-close-request` event of `dile-modal`.

### Added

- Texts of the confirmation, in `labels` and `SCANNER_TEXTS`: `discardTitle`, `discardText`, `discard` and `keepScanning`.

## 0.5.0 - 2026-12-07

### Changed

- `@dile/ui` and `@dile/iconlib` are now peer dependencies, no longer in `dependencies`: install them in your project (`npm i @dile/ui @dile/iconlib`), so the app shares one copy and its custom elements are registered once.
- Needs `@dile/ui` 4. The scanner uses the renamed `--dile-progress-bar-percentage-padding-*` custom properties of `dile-progress-bar` (they were `--dile-progres-bar-*`) and the language resolution of `@dile/ui`.
- The modal of the scanner is the `dile-modal` of `@dile/ui` 4, built on the native `<dialog>` element: it is shown in the top layer, over the rest of the page whatever its `z-index`, the page is inert and the focus stays inside while it is open. Escape (or the Android back button) closes it and dispatches `dile-document-scan-cancelled`, as before.
- The texts follow the language of the page. On a page with `<html lang="es">` (or inside an element with `lang="es"`) the interface is now in Spanish, the sizes use the Spanish number format ("1,5 MB") and the default file names start with `escaneo` instead of `scan`. Set `language="en"` to keep the English texts. `labels` still wins over the texts of the language.
- The internal `dile-modal-opened` event of the modal is stopped inside the component, like `dile-modal-closed`. Listen to the events of the scanner instead.
- `open()` returns a promise, resolved when the scanner is opened.

### Added

- `language` property: language of the default texts (`"en"`, `"es"`). When it is not set (the default), it is resolved from the closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English. The resolved code is in the `resolvedLanguage` getter.
- `SCANNER_TEXTS`, exported in `index.js`: the default texts by language (`en`, `es`). Add a language, or change a default text for the whole app, by adding or editing an entry. `DEFAULT_LABELS` is still exported, as the English table.

### Fixed

- Calling `open()` right after creating the element (before its first render) threw an error. Now it waits for the render. A `close()` called meanwhile cancels the opening, and `close()` does nothing before the first render.
- The dialog of the scanner had no accessible name: it takes the `title` text.
- The test helpers are no longer published in the npm package.
