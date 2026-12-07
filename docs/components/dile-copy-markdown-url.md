---
title: Copy Markdown URL
package: '@dile/ui'
element: '&lt;dile-copy-markdown-url&gt;'
status: stable
summary: Component that fetches URL content and provides clickable link to copy to clipboard with visual feedback notification.
tags: utils
---

# dile-copy-markdown-url

Web Component that fetches content from a URL and provides a clickable link to copy the content to the clipboard with visual feedback. Built on top of `dile-copy-text`.

The URL is fetched only on the first click. The fetched content is kept, so later clicks copy it again without a new request (changing `url` afterwards does not fetch the new content). If the fetch fails, the next click tries again.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component

```javascript
import '@dile/ui/components/copy-markdown-url/copy-markdown-url.js';
```

Use the component

```html
<dile-copy-markdown-url url="https://example.com/file.md">
  Click to copy content
</dile-copy-markdown-url>
```

## Slots

This component has one slot.

- **main slot** (unnamed slot): for the clickable text content.

## Properties

- **url**: URL of the content to fetch and copy, string (required).
- **feedbackText**: Text shown in the feedback message, string. Default: `'Copied!'`, translated to the language of the component.
- **copiedDuration**: Duration of the feedback message in milliseconds, number. Default: `1000`.
- **hideIcon**: Hide the icon in the feedback message even if one is defined, boolean. Default: `false`.

## Events

- **dile-text-copied**: Custom event dispatched when text is successfully copied. Inherited from `dile-copy-text`. Contains the copied text in `event.detail.text`.

```javascript
element.addEventListener('dile-text-copied', (e) => {
  console.log('Copied:', e.detail.text);
});
```

- **dile-copy-markdown-url-error**: Custom event dispatched when there is an error fetching the content from the URL.

```javascript
element.addEventListener('dile-copy-markdown-url-error', (e) => {
  console.error('Error:', e.detail.message);
});
```

### CSS Custom Properties

Inherits all CSS custom properties from `dile-copy-text`.

Custom property | Description | Default
----------------|-------------|---------
--dile-copy-text-color | Link text color | inherit
--dile-copy-text-text-decoration | Link text decoration | none
--dile-copy-text-hover-color | Link color on hover | #0066cc
--dile-copy-text-hover-text-decoration | Link text decoration on hover | underline
--dile-copy-text-focus-outline | Link focus outline | 2px solid #0066cc
--dile-copy-text-transition-duration | Animation duration | 0.3s

## dile-copy-markdown-url demos

### Basic usage

```html:preview
<script type="module">
  import '@dile/ui/components/copy-markdown-url/copy-markdown-url.js';
</script>
<dile-copy-markdown-url url="/md/components/dile-copy-text.md">
  Copy README from GitHub
</dile-copy-markdown-url>
```

### With custom feedback text

```html:preview
<dile-copy-markdown-url url="/md/components/dile-copy-text.md" feedbackText="Content copied to clipboard!">
  <dile-button>
  Copy with custom feedback
  </dile-button>
</dile-copy-markdown-url>
```

### Styled variant

```html:preview
<style>
  .styled-copy-markdown {
    --dile-copy-text-color: #28a745;
    --dile-copy-text-hover-color: #1e7e34;
    --dile-copy-text-hover-text-decoration: none;
    --dile-copy-text-transition-duration: 0.15s;
    font-weight: 500;
  }
</style>
<dile-copy-markdown-url url="/md/components/dile-copy-text.md" class="styled-copy-markdown">
  🎯 Copy styled
</dile-copy-markdown-url>
```
