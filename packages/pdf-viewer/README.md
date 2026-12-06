# @dile/pdf-viewer (deprecated)

This package was renamed to [`@dile/viewer`](https://www.npmjs.com/package/@dile/viewer), which also includes `dile-image-viewer`, `dile-text-viewer` and `dile-viewer`.

`@dile/pdf-viewer` only re-exports `@dile/viewer`, so the existing imports keep working:

- `@dile/pdf-viewer` → `@dile/viewer`
- `@dile/pdf-viewer/pdf-viewer.js` → `@dile/viewer/pdf-viewer.js`
- `@dile/pdf-viewer/src/DilePdfViewer.js` → `@dile/viewer/src/DilePdfViewer.js`

To migrate, install the new package and change the imports:

```bash
npm uninstall @dile/pdf-viewer
npm i @dile/viewer
```

```javascript
import '@dile/viewer/pdf-viewer.js';
```

The element, its attributes, events and CSS custom properties do not change. Docs: [dile-pdf-viewer](https://dile-components.com/components/dile-pdf-viewer/).
