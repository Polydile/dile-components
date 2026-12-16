---
title: Menu
package: '@dile/ui'
element: '&lt;dile-menu&gt;'
status: experimental
summary: Accessible menu of actions, links, checkboxes and radio options with arrow key navigation. Use it inside dile-menu-overlay, in a sidebar or anywhere in the page.
tags: menu
---

# dile-menu

Web Component to create a menu of actions and options, following the [ARIA menu pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/): the menu is a single tab stop and the arrow keys move through its items.

It is only the list, without a floating panel, so it works in any container: as a dropdown inside [dile-menu-overlay](/components/dile-menu-overlay/), in a vertical navigation bar or directly in the page. It is made of three elements: `dile-menu`, `dile-menu-item` and `dile-menu-divider`.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component. It registers the three elements.

```javascript
import '@dile/ui/components/menu/menu.js';
```

Use the component. Give the menu a name with `aria-label`.

```html
<dile-menu aria-label="Edit">
  <dile-menu-item value="undo">Undo</dile-menu-item>
  <dile-menu-item value="redo">Redo</dile-menu-item>
  <dile-menu-divider></dile-menu-divider>
  <dile-menu-item type="checkbox" value="extensions">Extensions</dile-menu-item>
  <dile-menu-item type="checkbox" value="addons" checked>Add ons</dile-menu-item>
  <dile-menu-divider></dile-menu-divider>
  <dile-menu-item type="radio" value="start" checked>Start</dile-menu-item>
  <dile-menu-item type="radio" value="end">End</dile-menu-item>
</dile-menu>
```

### Types of items

- `action` (default): runs something when it is activated, or follows a link when it has `href`.
- `checkbox`: toggles its `checked` state.
- `radio`: is checked alone in its group. Consecutive radio items are a group, delimited by a `dile-menu-divider`, an item of another type or an element with `role="group"`.

When the menu has `checkbox` or `radio` items, all the items reserve the space of the check mark, so their labels are aligned.

> **Note:** The role of each item comes from its `type`. Don't set the `role` attribute of a `dile-menu-item`, it is overwritten.

### Inside dile-menu-overlay

Place the menu in the `content` slot, with these options of the overlay:

```html
<dile-menu-overlay triggerAria focusOnOpen="first" closeOnClickInside closeOnFocusOut>
  <button slot="trigger" type="button">Actions</button>
  <dile-menu slot="content" id="actions" aria-label="Actions">
    <dile-menu-item value="copy">Copy</dile-menu-item>
    <dile-menu-item value="delete">Delete</dile-menu-item>
  </dile-menu>
</dile-menu-overlay>
```

- `triggerAria` sets `aria-expanded`, `aria-haspopup="menu"` and `aria-controls` on the trigger. Leave `panelRole` empty: the menu already has the role.
- `focusOnOpen="first"` moves the focus to the first item.
- `closeOnClickInside` closes the overlay when an item is activated, also with the keyboard, and the focus returns to the trigger. Without it the overlay stays opened, which is useful to change several options in a row.
- `closeOnFocusOut` closes the overlay when the user leaves it with Tab.

### As a vertical navigation

Use `href` in the items and wrap the menu in a `<nav>`. Mark the current page with the standard `aria-current="page"` attribute: the item is highlighted and screen readers announce it. Your app or your router moves the attribute when the page changes.

```html
<nav aria-label="Main">
  <dile-menu aria-label="Main">
    <dile-menu-item href="/" aria-current="page">Home</dile-menu-item>
    <dile-menu-item href="/orders">Orders</dile-menu-item>
  </dile-menu>
</nav>
```

Each item has a native anchor, so the user can open it in a new tab, and the routers that listen to clicks on links can intercept it.

> **Note:** Screen readers announce these items as menu items, not as links, and Tab doesn't stop in each one of them. It is a good fit for web applications. In a content website, where users expect a list of links, a plain `<nav>` with a list of `<a>` is more accessible.

## Properties

`dile-menu` and `dile-menu-divider` have no properties. These are the properties of `dile-menu-item`:

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `type` | `String` | `"action"` | Type of the item: `action`, `checkbox` or `radio`. Reflected. |
| `value` | `String` | `""` | Identifies the item in the `dile-menu-item-selected` event. |
| `checked` | `Boolean` | `false` | Whether a `checkbox` or `radio` item is checked. Reflected. The user's activation unchecks the other radios of the group, but setting it from your code doesn't. |
| `disabled` | `Boolean` | `false` | The item can't be activated. The arrow keys still reach it, so screen readers can announce it. Reflected. |
| `href` | `String` | `undefined` | URL of the item. Only in `action` items. |
| `target` | `String` | `undefined` | `target` of the link, like `_blank`. Only used with `href`. |

## Methods

- **focus()** (`dile-menu`): Moves the focus to the first item, or to the current one if the focus is already in the menu.
- **click()** (`dile-menu-item`): Activates the item, like a click of the user.

## Events

- **dile-menu-item-selected**: Dispatched by the `dile-menu-item` when the user activates it, so it can be listened to in the menu. `detail` contains `{ value, type, checked }`, with the new `checked` state (always `false` in `action` items). It is also dispatched when the user activates a radio that was already checked, and never by disabled items.

```javascript
menu.addEventListener('dile-menu-item-selected', (e) => {
  const { value, type, checked } = e.detail;
  if (type === 'checkbox') {
    saveOption(value, checked);
  }
});
```

Items also dispatch a native `click` when they are activated with the keyboard, so a `click` listener on an item works too.

## Slots

- **main slot** of `dile-menu` (unnamed slot): the items and dividers. Items can be grouped in elements with `role="group"` and `aria-label`.
- **main slot** of `dile-menu-item` (unnamed slot): the label. It can have a [dile-icon](/components/dile-icon/) before the text.

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-menu-padding | Space around the items | 0.25rem 0
--dile-menu-item-color | Text color | inherit
--dile-menu-item-background-color | Background color | transparent
--dile-menu-item-hover-color | Text color on hover and keyboard focus | --dile-menu-item-color
--dile-menu-item-hover-background-color | Background color on hover and keyboard focus | rgba(128, 128, 128, 0.15)
--dile-menu-item-current-color | Text color of the item with `aria-current` | --dile-menu-item-color
--dile-menu-item-current-background-color | Background color of the item with `aria-current` | rgba(128, 128, 128, 0.25)
--dile-menu-item-current-font-weight | Font weight of the item with `aria-current` | bold
--dile-menu-item-disabled-opacity | Opacity of a disabled item | 0.5
--dile-menu-item-padding | Padding of the item | 0.5rem 0.75rem
--dile-menu-item-border-radius | Border radius of the item | 0
--dile-menu-item-font-size | Font size | 0.875rem
--dile-menu-item-gap | Space between the check mark, the icon and the text | 0.5rem
--dile-menu-item-icon-size | Size of the check mark and of the icon in the label | 1.25em
--dile-menu-item-focus-outline | Outline on keyboard focus | 2px solid currentColor
--dile-menu-divider-color | Color of the divider | rgba(128, 128, 128, 0.3)
--dile-menu-divider-margin | Margin of the divider | 0.25rem 0

The space of the check mark is exposed as the `indicator` CSS part of `dile-menu-item`.

## Accessibility

Key | Action
----|-------
Tab | Enters the menu, in its first item, and leaves it
Down / Up | Next / previous item, wrapping around
Home / End | First / last item
Letters | Next item that starts with the typed letters, ignoring accents
Enter / Space | Activates the item

- The menu has the `menu` role, the items `menuitem`, `menuitemcheckbox` (with `aria-checked`) or `menuitemradio` (with `aria-checked`), and the divider `separator`.
- Give every menu a name with `aria-label` or `aria-labelledby`.
- Don't put interactive elements, like buttons or inputs, inside an item.

## dile-menu demos

### Basic usage

```html:preview
<script type="module">
  import '@dile/ui/components/menu/menu.js';
</script>
<dile-menu aria-label="Edit" style="max-width: 260px;">
  <dile-menu-item value="undo">Undo</dile-menu-item>
  <dile-menu-item value="redo">Redo</dile-menu-item>
  <dile-menu-divider></dile-menu-divider>
  <dile-menu-item type="checkbox" value="extensions">Extensions</dile-menu-item>
  <dile-menu-item type="checkbox" value="addons" checked>Add ons</dile-menu-item>
  <dile-menu-divider></dile-menu-divider>
  <dile-menu-item type="radio" value="start" checked>Start</dile-menu-item>
  <dile-menu-item type="radio" value="end">End</dile-menu-item>
</dile-menu>
```

### Dropdown menu with icons

```html:preview
<script type="module">
  import '@dile/ui/components/menu-overlay/menu-overlay.js';
  import '@dile/ui/components/icon/icon.js';
  import '@dile/iconlib/lucide-icons/copy.js';
  import '@dile/iconlib/lucide-icons/trash-2.js';
</script>
<dile-menu-overlay triggerAria focusOnOpen="first" closeOnClickInside closeOnFocusOut>
  <button slot="trigger" type="button">Actions</button>
  <dile-menu slot="content" id="actionsMenu" aria-label="Actions">
    <dile-menu-item value="copy"><dile-icon icon="lucide.copy"></dile-icon>Copy</dile-menu-item>
    <dile-menu-item value="delete"><dile-icon icon="lucide.trash-2"></dile-icon>Delete</dile-menu-item>
  </dile-menu>
</dile-menu-overlay>
```

### Options that keep the dropdown opened

Without `closeOnClickInside`, the app decides when to close the overlay: here the actions close it and the options don't.

```html:preview
<script type="module">
  const overlay = document.getElementById('viewOverlay');
  overlay.addEventListener('dile-menu-item-selected', (e) => {
    if (e.detail.type === 'action') {
      overlay.close();
    }
  });
</script>
<dile-menu-overlay id="viewOverlay" triggerAria focusOnOpen="first" closeOnFocusOut>
  <button slot="trigger" type="button">View</button>
  <dile-menu slot="content" id="viewMenu" aria-label="View">
    <dile-menu-item type="checkbox" value="ruler" checked>Ruler</dile-menu-item>
    <dile-menu-item type="checkbox" value="grid">Grid</dile-menu-item>
    <dile-menu-divider></dile-menu-divider>
    <dile-menu-item value="reset">Reset</dile-menu-item>
  </dile-menu>
</dile-menu-overlay>
```

### Vertical navigation

```html:preview
<style>
  .menu-sidebar {
    width: 220px;
    padding: 0.5rem;
    background-color: #263238;
    color: #eceff1;
    --dile-menu-item-border-radius: 6px;
    --dile-menu-item-current-background-color: #1565c0;
    --dile-menu-item-current-color: #fff;
  }
</style>
<nav class="menu-sidebar" aria-label="Example">
  <dile-menu aria-label="Example">
    <dile-menu-item href="#vertical-navigation" aria-current="page">Home</dile-menu-item>
    <dile-menu-item href="#vertical-navigation">Orders</dile-menu-item>
    <dile-menu-item href="#vertical-navigation">Customers</dile-menu-item>
    <dile-menu-divider></dile-menu-divider>
    <dile-menu-item href="#vertical-navigation">Settings</dile-menu-item>
  </dile-menu>
</nav>
```

### Styled menu

```html:preview
<style>
  .styled-menu {
    max-width: 260px;
    --dile-menu-padding: 0.5rem;
    --dile-menu-item-border-radius: 4px;
    --dile-menu-item-color: #4a148c;
    --dile-menu-item-hover-color: #fff;
    --dile-menu-item-hover-background-color: #7b1fa2;
    --dile-menu-divider-color: #ce93d8;
  }
</style>
<dile-menu class="styled-menu" aria-label="Styled">
  <dile-menu-item value="undo">Undo</dile-menu-item>
  <dile-menu-item value="redo" disabled>Redo (disabled)</dile-menu-item>
  <dile-menu-divider></dile-menu-divider>
  <dile-menu-item type="checkbox" value="addons" checked>Add ons</dile-menu-item>
</dile-menu>
```
