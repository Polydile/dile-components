---
title: Modal
package: '@dile/ui'
element: '&lt;dile-modal&gt;'
status: stable
summary: Dialog box component with customizable appearance and behavior. Supports blocking mode, close icon, and programmatic open/close control.
tags: feedback
---

# dile-modal

This is a Web Component to implement a dialog box or modal box.

It is built on the native `<dialog>` element, opened with `showModal()`. So the modal box is painted in the browser top layer, over the rest of the page whatever its `z-index` or the `transform` and `overflow` of its ancestors, and the rest of the page is inert while it is opened.

## Install

```bash
npm install @dile/ui
```

## Usage

### Import the component

```javascript
import '@dile/ui/components/modal/modal.js';
```

## Use the component

Whatever you place inside the ```<dile-modal>``` tag will be the content displayed when the modal box opens.

```html
<dile-modal id="myModal">
  <p>
    Lorem, ipsum dolor sit...
  </p>
</dile-modal> 
```

When needed, you may use the ```open()``` method to open the modal box interface, and ```close()``` to close it. 

```javascript
document.getElementById("myModal").open();
```

Another possibility in order to open or close the modal box is to set the boolean ```opened``` property or attribute. It behaves exactly like ```open()``` and ```close()```: the opacity animation runs and the ```dile-modal-closed``` event is dispatched.

## Properties

- **opened**: Boolean property used to change the modal state, false is closed / true means open. It is reflected to the `opened` attribute.
- **showCloseIcon**: Boolean property to tell the modal box you want a close icon to be displayed. It is a round button at the top right corner, with a background on hover and a focus ring when it is reached with the keyboard.
- **blocking**: Boolean property to configure the modal box as a blocking interface. If true the modal box blocks the screen. That is, when you click in the background layer, the modal box does not close. The Esc key still closes it.
- **label**: String with the accessible name of the modal box, announced by screen readers when it opens.
- **closeLabel**: String with the accessible label of the close icon button. Defaults to `Close`.

## Accessibility

The modal box is a native modal `<dialog>`, named by the `label` property. The close icon is a native button, so it can be used with the keyboard.

While the modal box is opened, the rest of the page is inert: it cannot be clicked, the focus cannot leave the modal box (Tab cycles inside it) and screen readers do not reach it.

When the modal opens, the focus moves into it (unless an element of the content took the focus, for example with the `autofocus` attribute) and when it closes the focus returns to the element that had it before.

Escape closes the topmost modal box. If an element of the content handles Escape itself (a menu, a select...), it calls `preventDefault()` on the `keydown` event and the modal box stays opened.

## Methods

- **open**: Use it to open the modal box
- **close**: Use it to close the modal box. The dialog is closed right away (the page is no longer inert and the focus returns), and the fade-out animation runs after it, without capturing pointer events. Browsers that cannot keep a closed dialog in the top layer during the animation (without support for the `overlay` transition) show the fade-out in the normal layer, with `--dile-modal-z-index`.

## Events

- **dile-modal-opened**: Dispatched when the modal box becomes opened, by calling the open() method or by setting the `opened` property or attribute to true.
- **dile-modal-closed**: Dispatched when the modal box becomes closed on any reason: by calling the close() method, by setting the `opened` property or attribute to false, by a click in the background modal, Esc key pressed or by a click on the close icon.
- **dile-modal-background-closed**: Dispatched when the modal box is closed because the user clicks in the background layer.

While any modal box is opened, the page scroll is locked. It is restored when the last modal box closes.

When several modal boxes are opened at the same time, the Esc key only closes the topmost one (the last opened).

## Other overlays over a modal box

The top layer is ordered by opening time, and the elements outside an opened modal dialog are inert. That has some consequences:

- Overlays placed inside the modal box content (selects, menus, popovers, tooltips) work as usual.
- `dile-toast`, `dile-toast-persistent` and `dile-message` use the Popover API: they are shown over the opened modal boxes, also the ones opened before the modal box (the modal box raises them when it opens). While a modal box is opened they are visible, but their close icons cannot be clicked until it closes.
- `dile-spinner-modal` is a modal dialog too: when it becomes active over an opened modal box, it blocks it.
- Other elements outside the modal box are painted under it, whatever their `z-index`.

## Style customization

You can customize the modal box interface by using the CSS custom properties bellow.

Custom property | Description | Default
----------------|-------------|---------
--dile-modal-width | Content layer width | 280px
--dile-modal-min-width | Content layer min width | 250px
--dile-modal-max-width | Content layer max width. The default leaves a margin on small screens | calc(100vw - 2rem)
--dile-modal-height | Content layer height | auto
--dile-modal-min-height | Content layer min height | auto
--dile-modal-max-height | Content layer max height | 90vh
--dile-modal-border-radius | Content layer border radius | 14px
--dile-modal-content-background-color | Content layer background color | #fff
--dile-modal-content-text-color | Content text color | #303030
--dile-modal-content-padding | Content layer padding | 1em
--dile-modal-content-shadow-displacement | Content layer shadow vertical offset | 10px
--dile-modal-content-shadow-blur | Content layer shadow blur | 30px
--dile-modal-content-shadow-color | Content layer shadow color | rgba(0, 0, 0, 0.35)
--dile-modal-content-box-shadow | Whole box-shadow of the content layer. Takes precedence over the three shadow properties above | (unset)
--dile-modal-background-color | Modal layer background color | rgba(30,30,30, 0.8)
--dile-modal-backdrop-filter | backdrop-filter of the modal layer, applied to the page behind it, e.g. `blur(4px)` | none
--dile-modal-z-index | Deprecated. Modal layer z-index, only used during the fade-out in browsers that cannot keep the closing dialog in the top layer | 100
--dile-modal-content-z-index | Deprecated. No effect: the content is inside the dialog, in the top layer | 101
--dile-modal-close-icon-color | Close icon color | #888
--dile-modal-close-icon-hover-color | Close icon color on hover | --dile-modal-close-icon-color if set, then #303030
--dile-modal-close-icon-size | Close icon size | 20px
--dile-modal-close-button-size | Width and height of the round close button | 32px
--dile-modal-close-button-hover-background-color | Close button background on hover | rgba(0, 0, 0, 0.07)
--dile-modal-close-button-focus-color | Close button focus ring color | --dile-primary-color, then #2962FF
--dile-modal-animation-duration | Duration of the opacity and scale animation | 0.3s
--dile-modal-content-start-scale | Scale of the content when the opening animation starts and the closing one ends. `1` removes the effect. Not applied with `prefers-reduced-motion` | 0.96
--dile-modal-close-icon-top | Top position applied to the close button | 8px
--dile-modal-close-icon-right | Right position applied to the close button | 8px
--dile-modal-close-icon-cursor | Cursor style for the close icon | pointer
--dile-modal-extra-top-separation-when-icon | Extra separation for the content layer on the top, when the close icon is visible | 10px

## CSS Parts

Part | Element
-----|--------
dialog | The native `<dialog>` element: the full-screen background layer
content | The content box
close-button | The round close button, shown with `showCloseIcon`

## dile-modal demos

### Default modal box

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class MyComponent extends LitElement {
  
  render() {
    return html`
      <dile-modal class="modalbox" id="elmodal1">
        <h2>I am dile-modal</h2>
        <p><b>Click outside to close the modal box</b></p>
        <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Minima aut ipsa laborum deserunt, fuga culpa hic quod, dolor nostrum consectetur laudantium dignissimos accusantium et repellendus illum quis aliquam earum ab!</p>
        <p>Pariatur vero impedit repudiandae labore mod!</p>
      </dile-modal>
      <button id="open">Show default modal box</button>
    `
  }
  firstUpdated() {
    this.shadowRoot.getElementById('open').addEventListener('click', () => {
      this.shadowRoot.getElementById('elmodal1').open();
    });
  }
}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```

### Styled modal with close icon

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class SecondComponent extends LitElement {
  static get styles() {
    return css`
      .myModalCustomized {
        font-family: 'Trebuchet MS', 'Lucida Sans Unicode', 'Lucida Grande', 'Lucida Sans', Arial, sans-serif;
        --dile-modal-border-radius: 0;
        --dile-modal-content-background-color: #303030;
        --dile-modal-width: 200px;
        --dile-modal-min-width: 100px;
        --dile-modal-content-shadow-color: #ddd;
        --dile-modal-background-color: #fff;
        --dile-modal-animation-duration: 1s;
        --dile-modal-close-icon-right: 5px;
        --dile-modal-close-icon-color: yellow;
        color: #fff;
      }
      .myModalCustomized p {
        color: #f66;
        font-size: 0.9em;
        margin: 10px 0;
        text-transform: uppercase;
      }
    `
  }
  render() {
    return html`
      <dile-modal id="elmodal2" class="myModalCustomized" showCloseIcon>
        <p>Hi dile-modal!</p>
        <div>It is posible to close the modal box with the close icon</div>
      </dile-modal>
      <button id="open">Open styled modal</button>
    `
  }
  firstUpdated() {
    this.shadowRoot.getElementById('open').addEventListener('click', () => {
      this.shadowRoot.getElementById('elmodal2').open();
    });
  }
}
customElements.define('second-component', SecondComponent);
</script>
<second-component></second-component>
```

### Blocking modal box

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class ThirdComponent extends LitElement {
  static get styles() {
    return css`
      dile-modal {
        --dile-modal-border-radius: 3px;
        --dile-modal-close-icon-right: 10px;
        --dile-modal-close-icon-top: 10px;
        --dile-modal-close-icon-color: red;
        --dile-modal-background-color: rgba(230,230,230, 0.6);
        --dile-modal-content-shadow-displacement: 0;
        --dile-modal-content-shadow-blur: 24px;
        --dile-modal-content-shadow-color: rgba(130,130,130, 0.6);
      }
      h2 {
        margin-top: 0;
      }
    `
  }
  render() {
    return html`
      <dile-modal class="modalbox" id="elmodal4" showCloseIcon blocking>
        <h2>Blocking</h2>
        <p>Even if you click outside, the modal does not close</p>
        <p>Pariatur vero impedit repudiandae labore mod!</p>
      </dile-modal>
      <button id="open">Open blocking modal</button>
    `
  }
  firstUpdated() {
    this.shadowRoot.getElementById('open').addEventListener('click', () => {
      this.shadowRoot.getElementById('elmodal4').open();
    });
  }
}
customElements.define('third-component', ThirdComponent);
</script>
<third-component></third-component>
```