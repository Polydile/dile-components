---
title: QR Code
package: '@dile/utils'
element: '&lt;dile-qr-code&gt;'
status: experimental
summary: Lightweight Web Component to generate and render customizable QR codes on HTML5 Canvas using qr-creator.
tags: utils
---

# dile-qr-code

Web Component to generate responsive and customizable QR codes rendered directly on an HTML5 `<canvas>` element. Powered by the lightweight `qr-creator` library, it offers full control over size, fill and background colors, module corner roundness, error correction levels, and accessibility labels.

## Installation

```bash
npm i @dile/utils @dile/ui @dile/iconlib
```

## Usage

Import the component in your JavaScript module:

```js
import '@dile/utils/components/qr-code/qr-code.js';
```

Use it in your HTML:

```html
<dile-qr-code value="https://dile-components.com"></dile-qr-code>
```

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `String` | `""` | The payload, text or URL encoded in the QR code. If empty, the canvas is cleaned silently. |
| `size` | `Number` | `128` | Width and height of the canvas in pixels. |
| `fill` | `String` | `"#000000"` | Fill color of the QR code modules (hex, rgb, etc.). |
| `background` | `String` | `"#ffffff"` | Background color of the canvas. Use `"transparent"` for a transparent background. |
| `radius` | `Number` | `0` | Corner roundness of the modules (from `0` for square blocks up to `0.5` for maximum rounding). |
| `errorCorrection` | `String` | `"M"` | Error correction level (`"L"`, `"M"`, `"Q"`, `"H"`). When `logo` is set, it is raised to `"H"` to ensure scannability, unless it is `"Q"`, which is kept. Exposed via `error-correction`. |
| `label` | `String` | `""` | Accessibility text for the canvas `aria-label`. If not provided, it falls back to the `value`. |
| `logo` | `String` | `""` | Image URL or data URI of the logo to embed in the center of the QR code. Square images (1:1 aspect ratio) are expected to avoid visual distortion. |
| `logoSize` | `Number` | `0` | Size of the logo in pixels. If 0, dynamically calculates a safe proportion (~22% of QR size, capped at 28%). Exposed via `logo-size`. |
| `logoRadius` | `Number` | `4` | Corner radius for the badge background drawn behind the logo. Exposed via `logo-radius`. |
| `logoBackground` | `String` | `""` | Background color for the badge behind the logo. Defaults to `background` (or `#ffffff`). Exposed via `logo-background`. |
| `logoPadding` | `Number` | `4` | Padding in pixels around the logo inside its protective badge. Exposed via `logo-padding`. |

## CSS Encapsulation

The component uses Shadow DOM with default block styles:

```css
:host {
  display: inline-block;
}
canvas {
  display: block;
  max-width: 100%;
  height: auto;
}
```

## Methods

- **download(filename)**: Downloads the QR code as a PNG image. The `filename` parameter is optional and defaults to `"qr-code.png"`. Dispatches a `dile-qr-code-downloaded` event when the download completes.
- **copy()**: Copies the QR code as a PNG image to the clipboard. This allows you to paste the QR code directly into any application that accepts images (Figma, Photoshop, Word, email clients, etc.). Dispatches a `dile-qr-code-copied` event on success or `dile-qr-code-copy-error` on failure. Returns a Promise.

## Events

All events bubble and are composed.

- **dile-qr-code-logo-loaded**: Dispatched when the `logo` has been drawn over the QR code. No `detail`.
- **dile-qr-code-logo-error**: Dispatched when the `logo` image fails to load. The `detail` is `{ error }`, the error event of the image.
- **dile-qr-code-downloaded**: Dispatched when `download()` has started the download. The `detail` is `{ filename }`.
- **dile-qr-code-copied**: Dispatched when `copy()` has copied the image to the clipboard. No `detail`.
- **dile-qr-code-copy-error**: Dispatched when `copy()` fails. The `detail` is `{ error }`, the error message.

## Examples

### Basic Usage

```html:preview
<script type="module">
  import '@dile/utils/components/qr-code/qr-code.js';
</script>
<dile-qr-code value="https://dile-components.com"></dile-qr-code>
```

### Different Sizes

```html:preview
<div style="display: flex; gap: 1.5rem; align-items: center;">
  <dile-qr-code value="https://dile-components.com" size="80"></dile-qr-code>
  <dile-qr-code value="https://dile-components.com" size="128"></dile-qr-code>
  <dile-qr-code value="https://dile-components.com" size="180"></dile-qr-code>
</div>
```

### Custom Colors & Rounded Modules

You can customize the fill color, background color, and corner radius (`0` to `0.5`):

```html:preview
<div style="display: flex; gap: 1.5rem; align-items: center; flex-wrap: wrap;">
  <dile-qr-code
    value="https://dile-components.com"
    fill="#0284c7"
    background="#e0f2fe"
    radius="0.4"
    size="130"
  ></dile-qr-code>

  <dile-qr-code
    value="mailto:contact@example.com"
    fill="#059669"
    background="#d1fae5"
    radius="0.5"
    size="130"
  ></dile-qr-code>

  <dile-qr-code
    value="tel:+123456789"
    fill="#e11d48"
    background="#ffe4e6"
    radius="0.25"
    size="130"
  ></dile-qr-code>
</div>
```

### Transparent Background

Setting `background="transparent"` lets the underlying surface show through the QR code:

```html:preview
<div style="padding: 1.5rem; background: repeating-conic-gradient(#e5e7eb 0% 25%, #ffffff 0% 50%) 50% / 20px 20px; display: inline-block; border-radius: 8px;">
  <dile-qr-code
    value="https://dile-components.com"
    fill="#4338ca"
    background="transparent"
    radius="0.3"
    size="140"
  ></dile-qr-code>
</div>
```

### Error Correction Levels

Four levels of Reed-Solomon error correction are supported:
- **L**: Low (~7% recovery)
- **M**: Medium (~15% recovery, default)
- **Q**: Quartile (~25% recovery)
- **H**: High (~30% recovery)

```html:preview
<div style="display: flex; gap: 1.5rem; align-items: center; flex-wrap: wrap;">
  <dile-qr-code value="https://dile-components.com" error-correction="L" size="110"></dile-qr-code>
  <dile-qr-code value="https://dile-components.com" error-correction="M" size="110"></dile-qr-code>
  <dile-qr-code value="https://dile-components.com" error-correction="Q" size="110"></dile-qr-code>
  <dile-qr-code value="https://dile-components.com" error-correction="H" size="110"></dile-qr-code>
</div>
```

### Accessibility Label

Use the `label` property to provide a screen-reader friendly description when the encoded value is a cryptic URL or token:

```html:preview
<dile-qr-code
  value="https://example.com/pay/tx_99812938120"
  label="QR code to complete checkout transaction"
  size="140"
></dile-qr-code>
```

### Embedded Company Logo

Embed a brand logo or icon into the center of the QR code. The component automatically raises error correction to `H` level (an explicit `Q` is kept), centers the image, and renders a protective badge background behind it:

> **Square logos recommended:** The component draws the logo inside a centered square bounding area (`1:1` aspect ratio). To avoid visual stretching or deformation, use square images or brand icon marks (isotipos). If your company logo is rectangular, place it centered on a square canvas with transparent padding before passing it.

```html:preview
<div style="display: flex; gap: 2rem; align-items: center; flex-wrap: wrap;">
  <dile-qr-code
    value="https://dile-components.com"
    logo="/images/logo-polydile.png"
    radius="0.3"
    logo-radius="8"
    logo-padding="4"
    size="160"
  ></dile-qr-code>

  <dile-qr-code
    value="https://dile-components.com"
    logo="/images/loto.png"
    fill="#eb2585ff"
    radius="0.4"
    logo-radius="99"
    logo-padding="6"
    size="160"
  ></dile-qr-code>
</div>
```

### Downloading the QR Code

Use the `download()` method to allow users to save the QR code as a PNG image:

```html:preview
<script type="module">
  import { LitElement, html } from 'lit';
  import '@dile/utils/components/qr-code/qr-code.js';

  class DownloadQrDemo extends LitElement {
    render() {
      return html`
        <div style="display: flex; flex-direction: column; gap: 1rem; align-items: flex-start;">
          <dile-qr-code
            id="qrCode"
            value="https://dile-components.com"
            size="160"
            radius="0.3"
          ></dile-qr-code>
          <button
            style="padding: 0.5rem 1rem; background: #7BB93D; color: #303030; border: none; border-radius: 4px; cursor: pointer;"
            @click=${() => this.downloadQR()}
          >
            Download as PNG
          </button>
          <button
            style="padding: 0.5rem 1rem; background: #0284c7; color: white; border: none; border-radius: 4px; cursor: pointer;"
            @click=${() => this.downloadWithCustomName()}
          >
            Download with Custom Name
          </button>
        </div>
      `;
    }

    downloadQR() {
      const qrCode = this.renderRoot.getElementById('qrCode');
      if (qrCode) {
        qrCode.download();
      }
    }

    downloadWithCustomName() {
      const qrCode = this.renderRoot.getElementById('qrCode');
      if (qrCode) {
        qrCode.download('my-qr-code.png');
      }
    }
  }
  customElements.define('download-qr-demo', DownloadQrDemo);
</script>
<download-qr-demo></download-qr-demo>
```

### Copying QR Code to Clipboard

Use the `copy()` method to copy the QR code as an image to the clipboard. This allows users to paste the QR code directly into any application (Figma, Photoshop, Word, email clients, etc.):

```html:preview
<script type="module">
  import { LitElement, html } from 'lit';
  import '@dile/utils/components/qr-code/qr-code.js';

  class CopyQrDemo extends LitElement {
    static properties = { copied: { type: Boolean } };

    constructor() {
      super();
      this.copied = false;
    }

    render() {
      return html`
        <div style="display: flex; flex-direction: column; gap: 1rem; align-items: flex-start;">
          <dile-qr-code
            id="qrCode"
            value="https://dile-components.com"
            size="160"
            radius="0.3"
          ></dile-qr-code>
          <button
            style="padding: 0.5rem 1rem; background: ${this.copied ? '#059669' : '#2563eb'}; color: white; border: none; border-radius: 4px; cursor: pointer; transition: background 0.3s;"
            @click=${() => this.copyQR()}
          >
            ${this.copied ? '✓ Copied to Clipboard' : '📋 Copy to Clipboard'}
          </button>
        </div>
      `;
    }

    async copyQR() {
      const qrCode = this.renderRoot.getElementById('qrCode');
      if (qrCode) {
        await qrCode.copy();
        this.copied = true;
        setTimeout(() => {
          this.copied = false;
        }, 2000);
      }
    }
  }
  customElements.define('copy-qr-demo', CopyQrDemo);
</script>
<copy-qr-demo></copy-qr-demo>
```
