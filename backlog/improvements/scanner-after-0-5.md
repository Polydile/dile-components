# dile-scanner: pending items after 0.5.0

## Context

`dile-scanner` is the only element of `@dile/scanner` (`packages/scanner/`):

- `src/DileScanner.js`: the component (a `dile-modal` of `@dile/ui` with three steps: capture, adjust, pages).
- `src/scanner-engine.js`: the only module that talks to scanic (edge detection, perspective correction, corner editor, ML detector loading).
- `src/image-utils.js`, `src/pdf-builder.js`, `src/corner-editor-styles.js`, `src/default-labels.js` (texts `DEFAULT_LABELS` / `SCANNER_TEXTS`).
- `vite-plugin.js`: `scannerMlAssets()`, serves the `scanic-ml` files and exports their URL in the virtual module `virtual:dile-scanner-ml`.
- Tests: `scanner.spec.js`, `scanner-ml.spec.js`, `scanner-ml-loading.spec.js` (Vitest browser mode, `npx vitest run packages/scanner`), helpers in `test/scanner-test-helpers.js`.
- Docs: `docs/components/dile-scanner.md`. Demo: `demos/scanner/dile-scanner.html`. Changelog: `packages/scanner/CHANGELOG.md`.

These items came out of the review before the 0.5.0 release (the release that moved to `@dile/ui` 4). None of them is breaking. Only the manual check below is left: delete the file when it is done.

## Manual check on iOS Safari: file inputs from the native dialog

Since `@dile/ui` 4, `dile-modal` is a native `<dialog>` opened with `showModal()`, so everything outside it is inert. The scanner's file inputs (`#camerainput`, `#galleryinput`) are siblings of its two `dile-modal` in the shadow root, outside the dialog. The buttons inside the dialog call `input.click()` on them.

This was checked in Chromium with Playwright (again after 0.6.1), and both file choosers open. It was not checked in Safari (iOS and macOS) or Firefox. On a phone, check that "Take photo" opens the camera and "Choose image" opens the gallery (build + `vite preview --host`, see the Tips of the docs page). If a browser blocks it, move the inputs inside `dile-modal` (inside the slotted content).
