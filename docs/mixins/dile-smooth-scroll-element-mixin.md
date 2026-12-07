---
title: SmoothScrollElement
tags: scroll
element: DileSmoothScrollElement
package: '@dile/utils'
summary: Smoothly scrolls the content of an element with its own scrolling area.
---

# DileSmoothScrollElement

This mixin implements the methods to scroll the content of a element with it's own scrolling section.

The methods included in it are:

- smoothElementScrollTop
- smoothElementScrollBottom
- smoothElementScroll
- smoothElementScrollBy

## Installation

```bash
npm install @dile/utils @dile/ui @dile/iconlib
```

## Usage

```javascript
import { DileSmoothScrollElement } from "@dile/utils/mixins/smooth-scroll/index.js";

class NewComponent  extends DileSmoothScrollElement(LitElement) {

}
```

## Reduced motion

When the user has enabled the **reduce motion** system setting (`prefers-reduced-motion: reduce`), the methods scroll instantly (`behavior: "auto"`) instead of animating.
