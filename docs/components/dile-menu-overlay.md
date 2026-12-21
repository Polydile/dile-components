---
title: Menu Overlay
package: '@dile/ui'
element: '&lt;dile-menu-overlay&gt;'
status: stable
summary: Overlay menu component with trigger and content slots. Closes on outside clicks and manages multiple menus on same page.
tags: menu
---

# dile-menu-overlay

Web Component to implement a menu user interface, displayed in a overlay layer with a smooth show / hide animation.

- When the user opens the menu, the component close other menus previously opened in the page. A menu opened inside another one doesn't close its parent, and `allowMultiple` takes a menu out of this behaviour.
- The menu closes when the user do click in other parts of the document, or presses the Escape key. `disableCloseOnClickOutside` keeps it opened on outside clicks.

All the options of this component are opt-in: their defaults keep the classic menu behaviour. For a menu of actions or options with arrow key navigation, place a [dile-menu](/components/dile-menu/) in the `content` slot. To show rich content (text, forms, actions) next to a trigger, use [dile-popover](/components/dile-popover/), a preset of this component with defaults for that use.

## Install

```bash
npm install @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/menu-overlay/menu-overlay.js';
```

Use the component.

This component needs a special markup to create the menú, defined as slots:

- The **trigger** element: the element that the user need to clik on to open the menu.
- The **content** element: the menu content

To define this elements, you need to use the slot attribute, like in this code:

```html
<dile-menu-overlay>
  <span slot="trigger">Click to open</span>
  <div slot="content">
    <p>Select one:</p>
    <ul>
      <li>Item 1</li>
      <li>Item 2</li>
      <li>Item 3</li>
    </ul>
  </div>
</dile-menu-overlay>
```

That's all!!

## Properties

The component offers several properties to configure the way it works.

- **closeOnClickInside**: Bolean property. When is set to true, the menu interface closes when user click inside it.
- **horizontalAlign**: String property to set the horizontal position of the menu. Valid values are "left", "right" or "center", "under_left", "under_right". With "left" and "right", the menu flips to the other side of the trigger when there is no room. Default to "under_left".
- **verticalAlign**: String property to set the vertical position of the menu. Valid values are "bottom", "center" or "top". With "bottom" and "top", the menu flips to the other side of the trigger when there is no room. Default to "bottom".
- **moveTop**: Number of pixels to modify the default vertical position of the overlay. Accepts positive (move down) an negative (move up) values. Default 0.
- **moveLeft**: Number of pixels to modify the default horizontal position of the overlay. Accepts positive (move right) an negative (move left) values. Default 0.
- **opened**: Boolean, reflected to the `opened` attribute. It is `true` while the overlay is opened (or opening) and stays in sync with `open()`, `close()`, `toggle()`, Escape and click outside. Set it to open or close the overlay; an `opened` attribute in the initial markup opens it after the first render. Default `false`. A control outside the overlay that sets `opened` is also a click outside: the click that opens the overlay doesn't close it, but setting `opened = true` on an already opened overlay changes nothing and the click closes it. Call `stopPropagation()` in that control's click handler, or use `disableCloseOnClickOutside`. Avoid a single outside button that toggles `opened` together with `closeOnFocusOut`: the focus moving to the button closes the overlay before the click, so the toggle reopens it.
- **disableCloseOnClickOutside**: Boolean. When set, a click outside the overlay doesn't close it. Escape, `close()` and the trigger still do. Default `false`.
- **allowMultiple**: Boolean. Takes the overlay out of the exclusivity: opening it doesn't close other overlays, and opening other overlays doesn't close it. A click outside still closes it, so combine it with `disableCloseOnClickOutside` to keep several overlays opened while the user clicks their triggers. Default `false`.
- **triggerAria**: Boolean. Sets ARIA attributes on the slotted trigger element: `aria-expanded` in sync with the state, `aria-haspopup` when `panelRole` (or, without it, the role of the content element) is `menu`, `listbox`, `tree`, `grid` or `dialog`, and `aria-controls` when the content element has an `id`. Removing the option removes those attributes. Default `false`, so consumers that set their own ARIA are not affected.
- **panelRole**: String. Role of the overlay panel, like `dialog` for content with controls. Empty for no role. Default `""`.
- **panelLabel**: String. Accessible name of the panel (`aria-label`). Default `""`.
- **focusOnOpen**: String. Where the focus goes when the overlay is ready: `none` (it stays where it was), `first` (first focusable element of the content, entering shadow roots, or the panel if there is none) or `panel` (the panel itself). With `first` or `panel` the panel gets `tabindex="-1"`. Default `"none"`.
- **closeOnFocusOut**: Boolean. Closes the overlay when the focus moves to an element outside the component (the trigger is inside). By default, leaving the panel with Tab keeps it opened. Default `false`.
- **arrow**: Boolean. Shows an arrow on the edge of the panel, pointing to the centre of the trigger, so it is clear which trigger the panel belongs to when several triggers sit close together. It follows the panel when it flips to the other side of the trigger (no room below) and when it is moved to fit in the viewport, and it never leaves the straight part of the panel edge. With `verticalAlign="top"` and `horizontalAlign` `left` / `right`, where the panel touches the trigger by default, it adds 10px between them to make room for the arrow (with `bottom` there are 10px already). It is hidden when the panel is not in front of the trigger, like a panel placed diagonally (`horizontalAlign="right"` with `verticalAlign="bottom"`). A negative `moveTop` / `moveLeft` that brings the panel closer than the arrow size makes it overlap the trigger. Default `false`.


## Methods

- **open()**: Use it to open the menu overlay box
- **close()**: Use it to close the menu overlay box
- **toggle()**: Toggles the menu-overlay box
- **closeAll()**: Close all the elements of this type
- **closeOthers()**: Close the other items of this type (distinct to this), except the ones that contain this overlay and the ones with `allowMultiple`.

## Custom events

- **dile-overlay-opened**: dispatched when the overlay opens. Up to version 3 it was `overlay-opened`: the old name is still dispatched during 4.x (deprecated) and will be removed in the next major version.
- **dile-overlay-closed**: dispatched when the overlay closes. Up to version 3 it was `overlay-closed`: the old name is still dispatched during 4.x (deprecated) and will be removed in the next major version.
- **dile-overlay-ready**: dispatched when the opening delay has finished and the content can receive the focus. Use it to move the focus into the menu, instead of `dile-overlay-opened`, which is dispatched before the content is displayed. Up to version 3 it was `overlay-ready`: the old name is still dispatched during 4.x (deprecated) and will be removed in the next major version.

## Style customization

You can customize the menu box interface by using the CSS custom properties bellow.

Custom property | Description | Default
----------------|-------------|---------
--dile-menu-overlay-background-color | menu overlay layer background color | #fff
--dile-menu-overlay-color | Overlay text color | #303030
--dile-menu-overlay-z-index | menu overlay layer z-index | 999
--dile-menu-overlay-width | Menu overlay layer width | 280px
--dile-menu-overlay-max-width | Menu overlay layer max width | 300px
--dile-menu-overlay-max-height | Menu overlay layer max height (the content scrolls) | calc(100vh - 20px)
--dile-menu-overlay-border-radius | Menu overlay layer border radius | 5px
--dile-menu-overlay-box-shadow | Menu overlay box shadow | 0 0 20px rgba(102, 102, 102, 0.5)
--dile-menu-overlay-padding | Menu layer padding | 1px
--dile-menu-overlay-transition | Open / Close transition coniguration | ease 0.5s
--dile-menu-overlay-arrow-size | Height of the arrow (`arrow`); its base is twice as wide | 8px
--dile-menu-overlay-arrow-color | Arrow color | --dile-menu-overlay-background-color or #fff
--dile-menu-overlay-arrow-filter | CSS `filter` of the arrow, to outline it on backgrounds of its own color. Set `none` to remove it | A 1px `drop-shadow()` cast away from the panel

The arrow is also exposed as the `arrow` CSS part (`dile-menu-overlay::part(arrow)`).

## Accessibility

- **Escape** closes the opened menu, wherever the focus is.
- **Focus return**: when the menu closes for any reason (Escape, `close()`, a click inside with `closeOnClickInside`...) while the focus is inside it, the focus returns to the element that had it before opening, or to the trigger. When the user clicks elsewhere, the focus stays there. Inside a modal or a drawer, the first Escape only closes the menu. When the focus is inside the menu, its content can handle Escape first: if it calls `preventDefault()` on the `keydown` event, the menu stays opened.
- While the menu is closed, its content is `inert`, so it is out of the tab sequence, also during the closing animation.
- **Tab order**: the panel comes right after the trigger, so Tab goes from the trigger into the content and then to the next element of the page, although the panel is positioned elsewhere. Leaving the panel with Tab keeps it opened, unless `closeOnFocusOut` is set.
- By default the component doesn't add semantics to your trigger. To be able to open the menu with the keyboard, use a focusable element, like a `<button>`. Set `triggerAria` to let the component manage `aria-expanded`, `aria-haspopup` and `aria-controls` on it, or add them yourself.
- `panelRole` and `panelLabel` give the panel a role and an accessible name. The overlay is never modal: there is no focus trap.

## dile-menu-overlay demos

### Default menu overlay

```html:preview
<style>
  dile-menu-overlay .content {
    background-color: #f5f5f5;
    color: #303030;
    padding: 1rem;
  }
  .trigger {
    cursor: pointer;
  }
</style>
<dile-menu-overlay horizontalAlign="under">
  <span slot="trigger" class="trigger">Open under</span>
  <div slot="content" class="content">
    <p>Select one:</p>
    <ul>
      <li>Item 1</li>
      <li>Item 2</li>
      <li>Item 3</li>
    </ul>
  </div>
</dile-menu-overlay>
```

### Keyboard accessible trigger

With a `<button>` as the trigger, you can open the menu with the keyboard, move through its links with Tab and close it with Escape.

```html:preview
<dile-menu-overlay>
  <button slot="trigger" type="button">Open with the keyboard</button>
  <div slot="content" class="content">
    <ul>
      <li><a href="#keyboard-accessible-trigger">Item 1</a></li>
      <li><a href="#keyboard-accessible-trigger">Item 2</a></li>
    </ul>
  </div>
</dile-menu-overlay>
```

### Vertical align to center and horizontalAlign to left 

```html:preview
<div style="display: flex; justify-content: flex-end;">
  <dile-menu-overlay horizontalAlign="left" verticalAlign="center" moveLeft="10">
    <span slot="trigger" class="trigger">Open Left</span>
    <div slot="content" class="content">
      <p>Select one:</p>
      <ul>
        <li>Item 1</li>
        <li>Item 2</li>
        <li>Item 3</li>
      </ul>
    </div>
  </dile-menu-overlay>
</div>
```

### Styled menu

This menu is configured to close the interface when user clicks inside the menu.

```html:preview
<style>
.styled {
  --dile-menu-overlay-color: #69f;
  --dile-menu-overlay-border-radius: 0;
  --dile-menu-overlay-background-color: #303030;
  --dile-menu-overlay-width: 200px;
  --dile-menu-overlay-box-shadow: 2px 2px 16px rgb(77, 22, 77);
  --dile-menu-overlay-transition: ease 1s;
}
dile-menu-overlay .content2 {
    background-color: #303030;
    color: #fff;
    padding: 1rem;
  }
</style>
<dile-menu-overlay closeOnClickInside class="styled" verticalAlign="top">
  <span slot="trigger" class="trigger">Click to open styled</span>
  <div slot="content" class="content2">
    <p>Select one:</p>
    <ul>
      <li>Item 1</li>
      <li>Item 2</li>
      <li>Item 3</li>
    </ul>
  </div>
</dile-menu-overlay>
```

### Arrow pointing to the trigger

With `arrow`, each panel shows which button opened it. The last menu is next to the right edge: its panel is moved to fit in the page and the arrow stays in front of the trigger.

```html:preview
<style>
  .arrow-menus {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    --dile-menu-overlay-width: 200px;
  }
  .arrow-menus .arrow-content {
    padding: 0.75rem 1rem;
  }
  .dark-arrow {
    --dile-menu-overlay-background-color: #303030;
    --dile-menu-overlay-color: #fff;
    --dile-menu-overlay-arrow-size: 12px;
  }
</style>
<div class="arrow-menus">
  <dile-menu-overlay arrow horizontalAlign="center">
    <button slot="trigger" type="button">Edit</button>
    <div slot="content" class="arrow-content">Actions of the Edit button.</div>
  </dile-menu-overlay>
  <dile-menu-overlay arrow horizontalAlign="center">
    <button slot="trigger" type="button">View</button>
    <div slot="content" class="arrow-content">Actions of the View button.</div>
  </dile-menu-overlay>
  <dile-menu-overlay arrow horizontalAlign="center" verticalAlign="top">
    <button slot="trigger" type="button">Above</button>
    <div slot="content" class="arrow-content">Opened above its trigger.</div>
  </dile-menu-overlay>
  <dile-menu-overlay arrow class="dark-arrow">
    <button slot="trigger" type="button">Styled arrow</button>
    <div slot="content" class="arrow-content">Dark panel and a bigger arrow.</div>
  </dile-menu-overlay>
</div>
<div style="display: flex; justify-content: flex-end; margin-top: 1rem; --dile-menu-overlay-width: 200px;">
  <dile-menu-overlay arrow horizontalAlign="center">
    <button slot="trigger" type="button">Near the edge</button>
    <div slot="content" style="padding: 0.75rem 1rem;">The panel fits in the page.</div>
  </dile-menu-overlay>
</div>
```

### Declarative state and options

The two buttons outside the menu control it by setting its `opened` property. The menu keeps opened on outside clicks (`disableCloseOnClickOutside`), so those buttons don't close it by accident. It also moves the focus to its first link and manages the ARIA of its trigger.

```html:preview
<dile-menu-overlay id="optionsMenu" disableCloseOnClickOutside focusOnOpen="first" triggerAria panelRole="menu" panelLabel="Options">
  <button slot="trigger" type="button">Options</button>
  <div slot="content" id="optionsMenuContent" class="content">
    <ul>
      <li><a href="#declarative-state-and-options">Item 1</a></li>
      <li><a href="#declarative-state-and-options">Item 2</a></li>
    </ul>
  </div>
</dile-menu-overlay>
<button type="button" onclick="document.getElementById('optionsMenu').opened = true">Set opened = true</button>
<button type="button" onclick="document.getElementById('optionsMenu').opened = false">Set opened = false</button>
```

