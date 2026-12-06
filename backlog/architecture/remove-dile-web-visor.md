# Remove the deprecated dile-web-visor

## Context

`dile-web-visor` (`packages/ui/components/web-visor/src/DileWebVisor.js`, registered by `packages/ui/components/web-visor/web-visor.js`) was deprecated on 2026-12-06. It was an experimental component, never used in production, and it was replaced by `dile-web-viewer` in `@dile/viewer` (`packages/viewer/src/DileWebViewer.js`).

Its docs page (`docs/components/dile-web-visor.md`) is kept with `status: deprecated` and a notice pointing to `dile-web-viewer`. It logs a one-time `console.warn` when the first instance is connected.

Why it was deprecated:

- The iframe has no `sandbox`, `referrerpolicy` or `allow`, so the embedded page can open popups, show dialogs, start downloads, etc.
- `url` is not validated: a `javascript:` URL coming from user data runs code with the origin of the app (XSS).
- It does not follow the conventions of the viewers of `@dile/viewer` (toolbar, i18n, events, styles with `--dile-viewer-*`).
- The `title` property shadows `HTMLElement.title`, so a native tooltip is shown over the whole component.

## What to do

In the next major version of `@dile/ui`:

1. Delete the folder `packages/ui/components/web-visor/` (component, registration file, `index.js` and `web-visor.spec.js`).
2. Delete `demos/ui/dile-web-visor.html` and its entry in `demos/index.html`.
3. Delete `docs/components/dile-web-visor.md`.
4. Check that `@dile/icons` imports used only by it (`cropIcon`...) are still used elsewhere; nothing else needs to change.
5. Mention the removal in the release notes, pointing to `dile-web-viewer` (`@dile/viewer`).
6. Delete this backlog file.
