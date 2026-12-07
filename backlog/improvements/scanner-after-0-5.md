# dile-scanner: pending items after 0.5.0

## Context

`dile-scanner` is the only element of `@dile/scanner` (`packages/scanner/`):

- `src/DileScanner.js`: the component (a `dile-modal` of `@dile/ui` with three steps: capture, adjust, pages).
- `src/scanner-engine.js`: the only module that talks to scanic (edge detection, perspective correction, corner editor, ML detector loading).
- `src/image-utils.js`, `src/pdf-builder.js`, `src/corner-editor-styles.js`, `src/default-labels.js` (texts `DEFAULT_LABELS` / `SCANNER_TEXTS`).
- `vite-plugin.js`: `scannerMlAssets()`, serves the `scanic-ml` files and exports their URL in the virtual module `virtual:dile-scanner-ml`.
- Tests: `scanner.spec.js`, `scanner-ml.spec.js`, `scanner-ml-loading.spec.js` (Vitest browser mode, `npx vitest run packages/scanner`), helpers in `test/scanner-test-helpers.js`.
- Docs: `docs/components/dile-scanner.md`. Demo: `demos/scanner/dile-scanner.html`. Changelog: `packages/scanner/CHANGELOG.md`.

These items came out of the review before the 0.5.0 release (the release that moved to `@dile/ui` 4). None of them is breaking. Delete each section when it is solved, and the file when all are.

## 1. A relative `mlAssetsUrl` breaks the ML runtime

`mlOptions()` in `src/scanner-engine.js` passes `mlAssetsUrl` to scanic as `assetBaseUrl`. scanic uses it for two things:

- The model is downloaded with `fetch()`, which resolves a relative URL against the page.
- The URL is also ONNX Runtime's `wasmPaths`. In `node_modules/scanic/dist/scanic-ort.wasm.min.js`, the helper that builds the URL of `ort-wasm-simd-threaded.mjs` calls `new URL(file, prefix)`. With a relative prefix that throws, so it falls back to the plain string `"./dile-scanner-ml/0.2.0/ort-wasm-simd-threaded.mjs"`. `import()` resolves that string against the URL of the scanic chunk (`/assets/...`), not the page.

So with a relative `ml-assets-url` (`ml-assets-url="dile-scanner-ml/0.2.0/"`), or with Vite `base: './'` (then `virtual:dile-scanner-ml` exports `./dile-scanner-ml/0.2.0/`), the runtime is probably not found. The ML detector then fails silently and the classical one is used. This was found by reading the minified code, not reproduced: reproduce it first, with a build using `base: './'`.

Proposal: in `mlOptions()`, pass `new URL(mlAssetsUrl, document.baseURI).href`, as `isMlCached()` already does. Add a spec in `scanner-ml-loading.spec.js` with a relative URL.

## 2. Custom Elements Manifest details

`npm run analyze` (in `packages/scanner`) gives the right public API of `dile-scanner`, but:

- The analyzer emits a spurious module-level `variable key` for `src/scanner-engine.js`, apparently from `const key = mlAssetsUrl` inside `loadMl()`. Rename or inline it and check the manifest again.
- The internal helper modules (`image-utils`, `pdf-builder`, `scanner-engine`, `corner-editor-styles`) appear in the manifest. Only `DileScanner`, `DEFAULT_LABELS` and `SCANNER_TEXTS` are exported in `index.js`. Consider excluding `src/*` helpers in the analyzer config, or leave them if harmless.

## 3. Escape discards every scanned page without asking

`dile-modal` is `blocking`, which only stops closing by clicking the background. Escape and the Android back button still close the scanner, and `_onModalClosed()` discards every page (documented behaviour: `dile-document-scan-cancelled`). With several pages scanned, one key press loses the work.

Options: ask for confirmation when there are pages (e.g. with `dile-confirm` of `@dile/ui`, with texts in `SCANNER_TEXTS`), or make Escape cancel only the adjust step when it is shown. `dile-modal` lets content handle Escape: call `preventDefault()` on the `keydown` and the modal stays open (see `_onKeydown` in `packages/ui/components/modal/src/DileModal.js`). The Android back button arrives as a `cancel` event of the `<dialog>`, which the modal handles itself, so check that case too. Update the docs (Events section) and the spec "dispatches the cancel event when closed with the Esc key".

## 4. Busy state and page count are not announced

In `render()` the `.busy` block (spinner and `labels.processing`) and the `.subtitle` page count ("3 pages scanned") are not live regions. Screen readers don't hear that processing started, ended or that a page was added. Errors are already announced (`role="alert"`).

Proposal: `role="status"` on `.busy`, or a single visually hidden live region that announces "Processing…" and the new page count. Spec: check the role/text of the region.

## 5. Manual check on iOS Safari: file inputs from the native dialog

Since `@dile/ui` 4, `dile-modal` is a native `<dialog>` opened with `showModal()`, so everything outside it is inert. The scanner's file inputs (`#camerainput`, `#galleryinput`) are siblings of `dile-modal` in the shadow root, outside the dialog. The buttons inside the dialog call `input.click()` on them.

This was checked in Chromium with Playwright, and the file chooser opens. It was not checked in Safari (iOS and macOS) or Firefox. On a phone, check that "Take photo" opens the camera and "Choose image" opens the gallery (build + `vite preview --host`, see the Tips of the docs page). If a browser blocks it, move the inputs inside `dile-modal` (inside the slotted content).
