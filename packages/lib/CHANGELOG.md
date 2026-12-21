# Changelog of @dile/lib

Notable changes of the package. Older versions are only recorded in the git history.

## 2.0.3 - 2026-12-21

### Fixes

- `DileAppFeedback`: a new toast component (e.g. the one of another layout) no longer shows again the last message of the store. It only shows the messages dispatched while it is connected, also after disconnecting and connecting again. The same text dispatched twice still opens two toasts.
- `DileAppModalFeedback`: a new modal component no longer opens the modal that the store keeps as opened (`modalOpened`). It only opens for the `modalMessage` dispatched while it is connected.

## 2.0.2 - 2026-12-11

### Changed

- `FEEDBACK_ICONS` uses `"material.name"` strings of `@dile/iconlib` instead of templates of `@dile/icons`, with the same look. `@dile/iconlib` is now a peer dependency, as it already was of `@dile/ui` 4.

## 2.0.1 - 2026-12-10

### Fixes

- `DileAppRouter`: all the navigations run in order now, not only the ones of `goToUrl()`: also the initial page load, the back and forward buttons and the clicks on links. Before, a `goToUrl()` called while the initial route was still loading (e.g. to redirect the user from `/` to another page) could finish first, and the initial route replaced its page under the URL of the other. An `enter()` callback must not wait for `this._routes.goto()`, which now waits for the navigation in progress: redirect with `goToUrl()`.
- `DileAppRouter`: a `goToUrl()` called synchronously by the `enter()` of the initial route was lost. Now it redirects.

## 2.0.0 - 2026-12-07

Major version (2.0.0), for `@dile/ui` 4.

### New: entry points

Each piece of the package has its own entry point, so importing one doesn't load the rest: `@dile/lib/redux.js`, `state.js`, `feedback.js`, `navigate.js`, `router.js`, `router-link.js`, `app-feedback.js`, `app-loading.js`, `app-modal-feedback.js` and `auth-guard.js`. Before, `import { DileState } from '@dile/lib'` also loaded Redux Toolkit, `@lit-labs/router` and registered `dile-toast`, `dile-modal`, `dile-button`, `dile-icon` and the spinners. `@dile/lib` still exports everything, and `package.json` now declares `"sideEffects": false` (and `"type": "module"`), so bundlers drop the modules you don't use. Without a bundler, use the entry points.

```js
// Before
import { DileState, feedbackSlice } from '@dile/lib';
// Now
import { DileState } from '@dile/lib/state.js';
import { feedbackSlice } from '@dile/lib/redux.js';
```

### Fixes

- `dile-router-link`: clicks with a modifier key (Ctrl, Cmd, Shift, Alt) are left to the browser, so the link opens in a new tab or window. Before, they navigated inside the app.
- `DileAppRouter`: `goToUrl()` with a query string or a hash (`/games?page=2`) found no route: the route is now matched with the pathname, and the query and the hash stay in the location. The navigations no longer wait 100 ms and run in order: when a navigation with a slow `enter()` (a lazy import) was followed by another, the slow one could finish last and show its page under the URL of the other.
- `DileAuthGuard`: it redirected a guest on every change of the store (and twice when connected), pushing the same URL to the history several times. Now it redirects once. When the user logs out while the content is shown, it hides it and redirects.

### Upgrading from 1.x

#### `@reduxjs/toolkit` is a peer dependency

`@reduxjs/toolkit` is no longer in `dependencies`, but in `peerDependencies`: your project installs it, so the store you create with `configureStore()` and the slices of `@dile/lib` use the same copy. Before, the app imported `configureStore` from a copy it got through `@dile/lib`, or installed its own and could end up with two. Add it to your project if it is not there yet (npm 7+ and pnpm install peers automatically, Yarn doesn't):

```bash
npm i @reduxjs/toolkit
```

#### `dile-router-link`: `title` is now `pageTitle`

The `title` property of `DileRouterLink` was also the native `title` attribute of HTML, so the browser showed it as a tooltip over the link. It is renamed to `pageTitle` (like the `pageTitle` of `DileAuthGuard`), in the attribute and in the property. The `detail` of `dile-router-link-clicked` also changes: `{ href, title, name }` is now `{ href, pageTitle, name }`.

| Before | Now |
|---|---|
| `<dile-router-link href="/games" title="Games">` | `<dile-router-link href="/games" pageTitle="Games">` |
| `.title=${...}` | `.pageTitle=${...}` |
| `e.detail.title` in `dile-router-link-clicked` | `e.detail.pageTitle` |

A `title` left on the link is not an error: it becomes a plain native `title` (a tooltip) and the document title doesn't change after navigating.

#### The close button of the feedback modal follows the language of the page

The close button of `DileAppModalFeedback` always said "Close" by default. Now, when the message has no `label`, it shows the `modal.close` text of `@dile/ui` in the language of the page: the closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English. **On a page with `<html lang="es">`, it says "Cerrar".** Pass a `label` to keep a fixed text.

- `modalFeedback(msg, label, icon, items)` of `DileFeedback`: `label` has no default value any more (it was `"Close"`). To set an icon and keep the translated text, pass `undefined` as the label: `this.modalFeedback('Check the data', undefined, 'warning')`.
- `modalMessage()` of the `feedback` slice: the default `label` of `state.feedback.modalMessage` is `null` (it was `"Close"`).

#### The store keeps the name of the modal icon

`modalFeedback()` stored the icon in `state.feedback.modalMessage.icon` as a Lit template (and its class in `iconClass`), which is not serializable data. Now the state keeps the name you pass: `'info'`, `'warning'`, `'success'` or `'error'`, and `DileAppModalFeedback` turns it into the icon. `iconClass` is no longer set by `modalFeedback()`: it stays `null` unless you set it, as a class that wins over the one of the icon.

- Nothing changes if you only use `modalFeedback()` and `DileAppModalFeedback`.
- If your code reads `state.feedback.modalMessage.icon` (a custom modal, or an override of `modalElement`), it gets a string now: turn it into the icon with `resolveFeedbackIcon(icon, iconClass)` of `@dile/lib/app-modal-feedback.js`.
- `store.dispatch(modalMessage({ icon: 'success' }))`, as the docs showed, now shows the icon (before, it was passed to `dile-icon` as a string and nothing was drawn).
- New: the icon can also be a `"family.name"` string of `@dile/iconlib` (`this.modalFeedback('New message', undefined, 'lucide.bell')`; import `@dile/iconlib/lucide-icons/bell.js`).
