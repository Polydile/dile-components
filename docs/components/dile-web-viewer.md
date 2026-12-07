---
title: Web Viewer
package: '@dile/viewer'
element: '&lt;dile-web-viewer&gt;'
status: experimental
summary: Viewer of web pages and HTML files in an isolated, sandboxed iframe, with zoom, full screen, copy and share URL and open in a new tab, with the same look as dile-pdf-viewer.
tags: media
---

# dile-web-viewer

Web Component to show a web page or an HTML file (a report, a mail template...) inside your app. The page is shown in an iframe that is **isolated by default**, with a toolbar that shows the host of the page and has buttons to zoom, switch to full screen, copy the URL, share it and open the page in a new tab. It has the same interface and look as [dile-pdf-viewer](/components/dile-pdf-viewer/), [dile-image-viewer](/components/dile-image-viewer/) and [dile-text-viewer](/components/dile-text-viewer/).

It replaces `dile-web-visor`, removed from `@dile/ui` in version 4. [dile-viewer](/components/dile-viewer/) uses it to render HTML files when `render-html` is set.

## Installation

```bash
npm i @dile/viewer @dile/ui @dile/iconlib
```

## Usage

Import the component:

```javascript
import '@dile/viewer/web-viewer.js';
```

Use the component:

```html
<dile-web-viewer src="/reports/2026-11.html" label="November report"></dile-web-viewer>
```

`src` can be an `http:`, `https:` or `blob:` URL, absolute or relative to the page.

## Security {#security}

Showing a page in your app has risks, so the component is secure by default and you open only what you need:

- **Only `http:`, `https:` and `blob:` URLs.** Any other one is rejected with an error notice and the `dile-web-viewer-error` event. A `javascript:` URL in an iframe runs code with the origin of your app, so never accept it, even less from user data.
- **Always sandboxed.** The iframe always has the `sandbox` attribute, with the tokens of the `sandbox` property. With the default (no tokens) the page cannot run scripts, submit forms, open popups, show dialogs, start downloads or navigate your app, and it gets a unique origin: it cannot read your cookies or storage, even when it is served from your own server.
- **No delegated features and no referrer.** `allow` is empty (no camera, microphone, clipboard... for the page) and `referrer-policy` is `no-referrer` (the page does not know the URL of your app).
- **Open in a new tab only for other origins.** The button is only rendered for `http:`/`https:` pages of another origin. A page of your origin (or a `blob:` URL) opened in a new tab would run outside the sandbox, with the origin of your app.

### Sandbox tokens

Add tokens to `sandbox` only when the page needs them:

| Page | `sandbox` |
| --- | --- |
| HTML files: reports, mail templates, files uploaded by users | `""` (default) |
| Interactive content of your own origin (charts with JavaScript...) | `"allow-scripts"`: scripts run, but with a unique origin, without access to your app |
| A trusted site of **another** origin that needs JavaScript and its cookies | `"allow-scripts allow-same-origin"` (plus `allow-forms`, `allow-popups`... if needed) |

> **Warning:** never combine `allow-scripts` and `allow-same-origin` with pages of your own origin (including `blob:` URLs): the page could remove its sandbox and access your app, its cookies and its storage. The component logs a warning in the console when it happens. To show HTML uploaded by users with scripts, serve it from another domain.

### Sites that cannot be embedded

Many sites (Google, GitHub, banks, social networks...) do not allow being shown in an iframe, with the `X-Frame-Options` or `Content-Security-Policy: frame-ancestors` headers. The browser then shows an empty or error page and **the component cannot detect it**: `dile-web-viewer-opened` is dispatched anyway. That is why the toolbar has the open in a new tab button. Use the component for your own pages or for sites that allow being embedded.

Your own app may also need to allow the site in its Content Security Policy (`frame-src`).

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `src` | `String` | `""` | URL of the page: `http:`, `https:` or `blob:`, absolute or relative to the page. Changing it loads the new page; empty, the viewer shows nothing. |
| `label` | `String` | `""` | Accessible name of the iframe. For `blob:` URLs it is also the text of the toolbar (otherwise the toolbar shows the host of the page). |
| `sandbox` | `String` | `""` | Tokens of the `sandbox` attribute of the iframe, separated by spaces. See [Sandbox tokens](#sandbox-tokens). Changing it (or `allow`, or `referrerPolicy`) reloads the page, as the browsers only apply them on navigation. |
| `allow` | `String` | `""` | Permissions policy of the iframe (`allow` attribute), e.g. `"fullscreen; clipboard-write"`. |
| `referrerPolicy` | `String` | `"no-referrer"` | Referrer policy of the iframe. Exposed via `referrer-policy`. |
| `scale` | `Number` | `1` | Zoom of the page, as the browser zoom. Range: `0.5` to `2`, in steps of `0.1`. |
| `resolvedUrl` | `String` | `""` | The resolved URL of the page shown (read only). |
| `loading` | `Boolean` | `true` | Whether the page is being loaded (read only). |
| `errorMessage` | `String` | `""` | Error message when `src` is not allowed (read only). |
| `language` | `String` | `"en"` | Interface language: `"en"` or `"es"`. |
| `filename` | `String` | `""` | File name used to download an HTML file. When empty, the name in `src` is used. |
| `hideDownload` | `Boolean` | `false` | Does not render the download button. Exposed via `hide-download`. |
| `hideOpen` | `Boolean` | `false` | Does not render the open in a new tab button. Exposed via `hide-open`. The `openInNewTab()` method still works. |
| `hideFullscreen` | `Boolean` | `false` | Does not render the full screen button. Exposed via `hide-fullscreen`. |
| `hideCopy` | `Boolean` | `false` | Does not render the copy URL button and disables the **C** key. Exposed via `hide-copy`. The `copy()` method still works. |
| `hideShare` | `Boolean` | `false` | Does not render the share button. Exposed via `hide-share`. The `share()` method still works. |

The download button is only rendered for HTML files of the same origin and `blob:` URLs: the browsers do not download files of another origin from a link, they navigate to them.

### Copy and share

- **Copy** (or the **C** key) puts the URL of the page on the clipboard. It needs the [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText) (secure pages); the button is not rendered when it is not available.
- **Share** opens the share sheet of the system with the URL and `label` (or the host) as title. It is only rendered for `http:`/`https:` pages, when the browser supports the [Web Share API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share).

## Methods

- **zoomIn()**: Increases `scale` by `0.1`, up to `2`.
- **zoomOut()**: Decreases `scale` by `0.1`, down to `0.5`.
- **toggleFullscreen()**: Enters full screen with the component, or leaves it. Returns a promise.
- **openInNewTab()**: Opens the page in a new tab, without `opener` and referrer. Only for pages of another origin. Returns `true` when the page was opened.
- **download()**: Downloads the HTML file, only for files of the same origin and `blob:` URLs. Dispatches `dile-web-viewer-download-requested` before and `dile-web-viewer-downloaded` after. Returns a promise.
- **copy()**: Copies the URL to the clipboard. Call it from a click or a key press. Returns a promise that resolves with `true` when copied and `false` when it failed.
- **share()**: Shares the URL through the Web Share API. Call it from a click or a key press. Returns a promise that resolves with `true` when shared and `false` when it was cancelled or failed.
- **loadDocument()**: Loads the page at `src`. Called automatically on the first render and when `src` changes; call it to reload the page. Returns a promise.
- **getZoomText()**: Returns the text of the zoom level in the current language.

## Events

- **dile-web-viewer-opened**: The iframe loaded the page (also when the site refused to be embedded, which cannot be detected). `detail`: `{ url }`, the resolved URL.
- **dile-web-viewer-error**: `src` is not a URL the viewer can show. `detail`: `{ error }`, with `error.code` `"url-not-allowed"`.
- **dile-web-viewer-copied**: The URL was copied to the clipboard. `detail`: `{ type: "text/plain" }`.
- **dile-web-viewer-copy-error**: Copying failed. `detail`: `{ error }`.
- **dile-web-viewer-shared**: The URL was shared. `detail`: `{ url }`.
- **dile-web-viewer-share-error**: Sharing failed (not when the user cancels the share sheet). `detail`: `{ error }`.
- **dile-web-viewer-new-tab-opened**: The page was opened in a new tab. `detail`: `{ url }`.
- **dile-web-viewer-download-requested**: A download starts (HTML files of the same origin and `blob:` URLs).
- **dile-web-viewer-downloaded**: The download link was clicked.
- **dile-web-viewer-fullscreen-changed**: The component entered or left full screen. `detail`: `{ fullscreen }`.

All the events bubble and are composed.

## Keyboard Navigation

| Shortcut | Action |
|---|---|
| **+** or **=** | Zoom in |
| **-** | Zoom out |
| **F** | Enter or leave full screen |
| **C** | Copy the URL |

The shortcuts are active only when the component has focus or the mouse is over it, and not while the focus is inside the page: the keys then go to the page.

## CSS Custom Properties

The frame properties fall back to the generic `--dile-viewer-*` property of the same name, shared by all the viewers of the package, and then to the default.

Custom property | Description | Default
----------------|-------------|---------
--dile-web-viewer-toolbar-background | Toolbar background | --dile-gray-very-light-color or #f4f4f4
--dile-web-viewer-toolbar-padding | Toolbar padding | 0
--dile-web-viewer-toolbar-border-radius | Border radius of the viewer | 0
--dile-web-viewer-border-color | Border color of the toolbar and canvas area | #ddd
--dile-web-viewer-color | Toolbar text color (the host of the page) | --dile-on-gray-very-light-color or #303030
--dile-web-viewer-icon-color | Icon color | --dile-on-gray-very-light-color or #303030
--dile-web-viewer-canvas-background | Background of the canvas area, seen while the page loads | #525659
--dile-web-viewer-canvas-max-height | Maximum height of the canvas area | none
--dile-web-viewer-error-color | Text color of the error notice | #fff
--dile-web-viewer-error-border-color | Border color of the error notice box | #ff8a80
--dile-web-viewer-error-background | Background of the error notice box | rgba(0, 0, 0, 0.25)
--dile-web-viewer-height | Height of the page area (in full screen it fills the screen) | 32rem
--dile-web-viewer-page-background | Background of the iframe, seen when the page has no background | #fff

## dile-web-viewer demos

### HTML File

An HTML file of the same origin, with the default sandbox: the page is shown, but its script does not run.

```html:preview
<script type="module">
  import '@dile/viewer/web-viewer.js';
</script>
<dile-web-viewer src="/files/viewer-sample.html" label="Monthly report"></dile-web-viewer>
```

### Interactive Content

`allow-scripts` runs the script of the page, with a unique origin and no access to the app.

```html:preview
<dile-web-viewer
  src="/files/viewer-sample.html"
  label="Monthly report"
  sandbox="allow-scripts"
  style="--dile-web-viewer-height: 22rem;">
</dile-web-viewer>
```

### External Site

A site of another origin that allows being embedded. The toolbar shows its host and the button to open it in a new tab.

```html:preview
<dile-web-viewer
  src="https://en.wikipedia.org/wiki/Web_Components"
  label="Web Components on Wikipedia">
</dile-web-viewer>
```

### Styled

```html:preview
<style>
  .styled-web-viewer {
    --dile-web-viewer-height: 20rem;
    --dile-viewer-toolbar-background: #12354d;
    --dile-viewer-color: #fff;
    --dile-viewer-icon-color: #fff;
    --dile-viewer-border-color: #12354d;
    --dile-viewer-toolbar-border-radius: 0.5rem;
  }
</style>
<dile-web-viewer class="styled-web-viewer" src="/files/viewer-sample.html" label="Monthly report" language="es"></dile-web-viewer>
```
