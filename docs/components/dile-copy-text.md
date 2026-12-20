---
title: Copy Text
package: '@dile/ui'
element: '&lt;dile-copy-text&gt;'
status: stable
summary: Clickable component for copying text to clipboard with visual feedback. Supports customizable feedback text and duration display.
tags: utils
---

# dile-copy-text

Web Component that provides a clickable text (a native button, so it works with the keyboard) to copy text to the clipboard with visual feedback.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component

```javascript
import '@dile/ui/components/copy-text/copy-text.js';
```

Use the component

```html
<dile-copy-text content="Text to copy">
  Click to copy
</dile-copy-text>
```

## Slots

This component has one slot.

- **main slot** (unnamed slot): for the clickable text content.

## Properties

- **content**: Text to copy to clipboard, string (required).
- **feedbackText**: Text shown in the feedback message, string. Default: `'Copied!'`, translated to the language of the component.
- **copiedDuration**: Duration of the feedback message in milliseconds, number. Default: `1000`.
- **hideIcon**: Hide the icon in the feedback message even if one is defined, boolean. Default: `false`.

## Events

- **dile-text-copied**: Custom event dispatched when text is successfully copied. Contains the copied text in `event.detail.text`.

```javascript
element.addEventListener('dile-text-copied', (e) => {
  console.log('Copied:', e.detail.text);
});
```

### CSS Custom Properties

You can customize it using CSS Custom Properties.

Custom property | Description | Default
----------------|-------------|---------
--dile-copy-text-color | Text color | inherit
--dile-copy-text-text-decoration | Text decoration | none
--dile-copy-text-hover-color | Text color on hover | #0066cc
--dile-copy-text-hover-text-decoration | Text decoration on hover | underline
--dile-copy-text-focus-outline | Focus outline | 2px solid #0066cc
--dile-copy-text-transition-duration | Animation duration | 0.3s

## dile-copy-text demos

### Basic usage

```html:preview
<script type="module">
  import '@dile/ui/components/copy-text/copy-text.js';
</script>
<dile-copy-text content="Hello, World!">
  Click to copy
</dile-copy-text>
```

### Copy email address

```html:preview
<style>
  dile-copy-text {
    --dile-copy-text-color: #0066cc;
    --dile-copy-text-hover-color: #004499;
  }
  html.dark-theme dile-copy-text {
    --dile-copy-text-color: #6cb6ff;
    --dile-copy-text-hover-color: #a5d3ff;
  }
</style>
<dile-copy-text content="contact@example.com">
  <dile-button>Copy contact@example.com</dile-button>
</dile-copy-text>
```

### With custom feedback text

```html:preview
<dile-copy-text content="Custom text" feedbackText="✅ Copied to clipboard!">
  Copy this
</dile-copy-text>
```

### Without icon feedback

```html:preview
<dile-copy-text content="No icon feedback" hideIcon>
  Copy without icon
</dile-copy-text>
```

### Styled variant

```html:preview
<style>
  .styled-copy {
    --dile-copy-text-color: #28a745;
    --dile-copy-text-hover-color: #1e7e34;
    --dile-copy-text-hover-text-decoration: none;
    --dile-copy-text-transition-duration: 0.15s;
    font-weight: 500;
  }
  html.dark-theme .styled-copy {
    --dile-copy-text-color: #5fd37a;
    --dile-copy-text-hover-color: #9be7ad;
  }
</style>
<dile-copy-text content="Copy this styled text" class="styled-copy">
  🎯 Copy styled
</dile-copy-text>
```
