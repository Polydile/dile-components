---
title: Overlay
tags: effects
element: DileOverlay
package: '@dile/ui'
summary: Positions and toggles overlay elements with a smooth open and close animation.
---

# DileOverlay

Mixin to create overlay elements. It has the functionality to position custom elements in various ways, and open or close the elements with a smooth animation.

## Requirements

This mixin need two elements in the web component to make its work:
- Overlay layer, to show / hide some content
- Trigger element, to click and toggle the overlay state

Both elements should be in the shadow DOM of the custom element and need to have this ids:
- #overlay for the overlay layer content
- #trigger for the element to asign the close / hide functions

Also is necessary to asign some styles to the overlay element:

```css
#overlay {
  display: none;
  position: absolute;
  opacity: 0;
}
```

Usually you may also prefer to asign some additional styles, to make a transition between hide / show states:

```css
#overlay {
  display: none;
  position: absolute;
  opacity: 0;
  transition: ease 0.5s;
  transition-property: transform, opacity;
  transform: translateY(-10px);
}
```

To create the smooth animation there is also necessary to create a "opened" CSS class, to asing styles to the open state of the overlay layer.

```css
#overlay.opened {
  opacity: 1;
  transform: translateY(0);
}
```

Of course, you can customize your own styles to create your preferred animations.

## Installation

```bash
npm install @dile/ui @dile/iconlib
```

## Usage

Use the mixin

```javascript
import { LitElement, html, css } from 'lit';
import { DileOverlay } from '@dile/ui/mixins/overlay/index.js';

class NewComponent  extends DileOverlay(LitElement) {

}
```

## Properties

The mixin offers several properties to customize the the way it shows the overlay.

- **horizontalAlign**: String property to set the horizontal position of the menu. Valid values are "under_left", "under_right", "left", "right" or "center". With "left" and "right", the overlay flips to the other side of the trigger when there is no room. Default to "under_left".
- **verticalAlign**: String property to set the vertical position of the menu. Valid values are "bottom", "center" or "top". With "bottom" and "top", the overlay flips to the other side of the trigger when there is no room. Default to "bottom".

In every case the overlay stays at least 10px from the edges of the window. When it is taller than the window, its top edge stays visible: give it a `max-height` and `overflow: auto` so the rest of its content can be reached. It is positioned again on scroll, resize and when its size changes, and an ancestor with a `transform` does not misplace it.
- **moveTop**: Number of pixels to modify the default vertical position of the overlay. Positive values move it down and negative values up, with every `verticalAlign`. Default 0.
- **moveLeft**: Number of pixels to modify the default horizontal position of the overlay. With `horizontalAlign` `right`, positive values move it right (away from the trigger); with `left` and `center`, positive values move it left. It is ignored with `under_left` and `under_right`. Default 0.

## Overlay state

This mixin also includes a "state" property called "_overlayClass". In order to have the opened/closed state in the overlay layer you should assign the property into the class attribute.

```html
<div id="overlay" class="${this._overlayClass}">
  I am the overlay layer
</div>
```

## Methods

- **open()**: Use it to open the menu overlay box
- **close()**: Use it to close the menu overlay box. If it is called while the overlay is still opening (`open()` waits 50ms before adding the `opened` class), the opening is cancelled and the overlay stays closed.
- **toggle()**: Toggles the menu-overlay box
- **closeFromDocumentClick()**: Close requested by a document click from [DileCloseDocumentClick](/mixins/dile-close-document-click-mixin). It is ignored while the overlay is opening, so the click that opens the overlay does not close it when it reaches the document.

If the component also uses DileCloseDocumentClick, `open()` closes the other overlays of the same type with `closeOthers()`, even if they are still opening.

**Important note**: the trigger does not opens the menu by itself. You must call the ```open()``` or ```toggle()``` method to open the menu when you need. The trigger by default is used only for positioning the menu overlay.

For example, you can use the the ```toogle()``` method as a click handler on the trigger.

```html
<span id="trigger" @click=${this.toggle}>This is the trigger</span>
```

## Custom events

- **dile-overlay-opened**: dispatched when the overlay opens. Calling `open()` while the overlay is already opened or opening does not dispatch it again, so every `dile-overlay-opened` is followed by one `dile-overlay-closed`. Up to version 3 it was `overlay-opened`: the old name is still dispatched during 4.x (deprecated) and will be removed in the next major version.
- **dile-overlay-closed**: dispatched when the overlay closes, also when a `close()` cancels an opening in progress. Up to version 3 it was `overlay-closed`: the old name is still dispatched during 4.x (deprecated) and will be removed in the next major version.

## Implementations of DileOverlayMixin

There are some components that implements DileOverlayMixin.

- [dile-toast-persistent](/components/dile-toast-persistent/)
- [dile-menu-overlay](/components/dile-menu-overlay)

