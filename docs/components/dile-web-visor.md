---
title: Web visor
package: '@dile/ui'
element: '&lt;dile-web-visor&gt;'
status: deprecated
summary: Deprecated experimental iframe viewer, to be removed in the next major version of @dile/ui. Use dile-web-viewer from @dile/viewer instead.
tags: media
---

# dile-web-visor

The dile-web-visor web component was an experimental iframe viewer with zoom and full screen. It is deprecated and will be removed in the next major version of `@dile/ui`. It logs a warning in the console the first time it is used.

It shows the page without any isolation (no `sandbox`) and does not validate the URL, so a `javascript:` URL coming from user data would run code in your app.

Use [dile-web-viewer](/components/dile-web-viewer/) from `@dile/viewer` instead. It is secure by default (sandboxed iframe, only `http:`, `https:` and `blob:` URLs) and has the same toolbar and interface as the other viewers:

```html
<!-- Before -->
<dile-web-visor title="Example" url="https://example.com"></dile-web-visor>

<!-- After -->
<dile-web-viewer label="Example" src="https://example.com"></dile-web-viewer>
```
