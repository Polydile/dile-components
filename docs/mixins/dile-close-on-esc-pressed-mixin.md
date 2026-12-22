---
title: CloseOnEscPressed
tags: effects
element: DileCloseOnEscPressed
package: '@dile/ui'
summary: Closes a custom element automatically when the user presses the Esc key.
keywords: escape, keyboard, dismiss
---

# DileCloseOnEscPressed

Mixin function to create components that close themselves pressing the Esc key

Extending it the component creates keyboard listeners (on `window`, while the component is connected) to react when the user press the Esc key. When that key is detected and the component's `opened` property is true, the component closes by call a close() method on this component.

## Requirements

To properly close the element, the component which extends from this mixin needs to have an `opened` property (the Esc key does nothing while it is false) and a close() method, to implement it's closing behaviour.

## Installation

```bash
npm install @dile/ui @dile/iconlib
```

## Usage

Use the mixin.

```javascript
import { LitElement, html, css } from 'lit';
import { DileCloseOnEscPressed } from '@dile/ui/mixins/close-on-esc-pressed/index.js';

class NewComponent  extends DileCloseOnEscPressed(LitElement) {

}
```



