---
title: Menu
package: '@dile/ui'
element: '&lt;dile-menu&gt;'
status: experimental
summary: Accessible menu of actions, links, checkboxes, radio options and submenus with arrow key navigation. Use it inside dile-menu-overlay, in a sidebar or anywhere in the page.
tags: menu
---

# dile-menu

Web Component to create a menu of actions and options, following the [ARIA menu pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/): the menu is a single tab stop and the arrow keys move through its items.

It is only the list, without a floating panel, so it works in any container: as a dropdown inside [dile-menu-overlay](/components/dile-menu-overlay/), in a vertical navigation bar or directly in the page. It is made of four elements: `dile-menu`, `dile-menu-item`, `dile-menu-group` and `dile-menu-divider`.

The items, groups and dividers are also the options of [dile-combobox](/components/dile-combobox/), a form field to choose one of them.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component. It registers all the elements.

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
- `radio`: is checked alone in its group. Consecutive radio items are a group, delimited by a `dile-menu-divider`, an item of another type or a `dile-menu-group`.

When the menu has `checkbox` or `radio` items, all the items reserve the space of the check mark, so their labels are aligned.

> **Note:** The role of each item comes from its `type`. Don't set the `role` attribute of a `dile-menu-item`, it is overwritten.

### Sections with a title

Wrap the items in a `dile-menu-group` with a `label` to show a title over them. Screen readers announce it as the name of the group.

```html
<dile-menu aria-label="Resize">
  <dile-menu-group label="Halves">
    <dile-menu-item value="left">Left</dile-menu-item>
    <dile-menu-item value="right">Right</dile-menu-item>
  </dile-menu-group>
  <dile-menu-divider></dile-menu-divider>
  <dile-menu-group label="Quarters">
    <dile-menu-item value="top-left">Top left</dile-menu-item>
  </dile-menu-group>
</dile-menu>
```

### Keyboard shortcuts

`shortcut` shows the shortcut of an item after its label. It is only a text: your app has to listen to those keys. Add the standard `aria-keyshortcuts` attribute, so screen readers announce the keys by their names instead of reading the symbols.

```html
<dile-menu-item value="undo" shortcut="⌘Z" aria-keyshortcuts="Meta+Z">Undo</dile-menu-item>
```

### Submenus

Place a `dile-menu` in the `submenu` slot of an item to open more options next to it. Submenus can be nested.

```html
<dile-menu aria-label="Window">
  <dile-menu-item value="minimize">Minimize</dile-menu-item>
  <dile-menu-item>
    Move and resize
    <dile-menu slot="submenu">
      <dile-menu-item value="left">Left</dile-menu-item>
      <dile-menu-item value="right">Right</dile-menu-item>
    </dile-menu>
  </dile-menu-item>
</dile-menu>
```

- It opens with the pointer over the item, a click or tap, Enter, Space or the right arrow key. It is placed at the other side of the item when there is no room.
- The item only opens its submenu: its `type` and `href` are ignored and it doesn't dispatch `dile-menu-item-selected`. The events of the items of the submenu bubble, so you can listen to all of them in the main menu.
- Activating an action closes the submenu. The `checkbox` and `radio` items keep it opened, so the user can change several options in a row. Inside a `dile-menu-overlay` with `closeOnClickInside`, any of them closes the overlay.
- The submenu takes its accessible name from the label of the item, unless it has an `aria-label` or `aria-labelledby`.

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

Properties of `dile-menu-item`:

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `type` | `String` | `"action"` | Type of the item: `action`, `checkbox` or `radio`. Reflected. |
| `value` | `String` | `""` | Identifies the item in the `dile-menu-item-selected` event. |
| `checked` | `Boolean` | `false` | Whether a `checkbox` or `radio` item is checked. Reflected. The user's activation unchecks the other radios of the group, but setting it from your code doesn't. |
| `disabled` | `Boolean` | `false` | The item can't be activated. The arrow keys still reach it, so screen readers can announce it. Reflected. |
| `href` | `String` | `undefined` | URL of the item. Only in `action` items. |
| `target` | `String` | `undefined` | `target` of the link, like `_blank`. Only used with `href`. |
| `shortcut` | `String` | `""` | Keyboard shortcut shown after the label. It doesn't listen to the keys. |
| `label` | `String` | `""` | Text shown in the field of a [dile-combobox](/components/dile-combobox/) when the item is chosen. Only used there. |
| `keywords` | `String` | `""` | Other words that find the item in a [dile-combobox](/components/dile-combobox/), separated by commas. They are not shown. Only used there. |

Properties of `dile-menu-group`:

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `label` | `String` | `""` | Title of the section, and its accessible name. |

`dile-menu` and `dile-menu-divider` have no properties.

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

- **main slot** of `dile-menu` (unnamed slot): the items, groups and dividers.
- **main slot** of `dile-menu-group` (unnamed slot): the items of the section.
- **main slot** of `dile-menu-item` (unnamed slot): the label. It can have a [dile-icon](/components/dile-icon/) before the text.
- **submenu slot** of `dile-menu-item`: a `dile-menu` with more options.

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
--dile-menu-item-selected-color | Text color of the chosen option of a `dile-combobox` | --dile-menu-item-color
--dile-menu-item-selected-background-color | Background color of the chosen option of a `dile-combobox` | --dile-menu-item-background-color or transparent
--dile-menu-item-selected-font-weight | Font weight of the chosen option of a `dile-combobox` | bold
--dile-menu-item-padding | Padding of the item | 0.5rem 0.75rem
--dile-menu-item-border-radius | Border radius of the item | 0
--dile-menu-item-font-size | Font size | 0.875rem
--dile-menu-item-gap | Space between the check mark, the icon and the text | 0.5rem
--dile-menu-item-icon-size | Size of the check mark and of the icon in the label | 1.25em
--dile-menu-item-focus-outline | Outline on keyboard focus | 2px solid currentColor
--dile-menu-item-shortcut-color | Color of the shortcut | inherit
--dile-menu-item-shortcut-opacity | Opacity of the shortcut | 0.7
--dile-menu-item-shortcut-font-size | Font size of the shortcut | 0.9em
--dile-menu-group-label-color | Color of the title of a group | inherit
--dile-menu-group-label-opacity | Opacity of the title of a group | 0.7
--dile-menu-group-label-font-size | Font size of the title of a group | 0.75rem
--dile-menu-group-label-font-weight | Font weight of the title of a group | bold
--dile-menu-group-label-padding | Padding of the title of a group | 0.5rem 0.75rem 0.25rem
--dile-menu-group-indent | Indentation of the items of a group | 0px
--dile-menu-divider-color | Color of the divider | rgba(128, 128, 128, 0.3)
--dile-menu-divider-margin | Margin of the divider | 0.25rem 0
--dile-menu-submenu-color | Text color of the submenu | --dile-menu-overlay-color or #303030
--dile-menu-submenu-background-color | Background color of the submenu | --dile-menu-overlay-background-color or #fff
--dile-menu-submenu-border-radius | Border radius of the submenu | --dile-menu-overlay-border-radius or 5px
--dile-menu-submenu-box-shadow | Box shadow of the submenu | --dile-menu-overlay-box-shadow or 0 0 20px rgba(102, 102, 102, 0.5)
--dile-menu-submenu-min-width | Minimum width of the submenu | 180px
--dile-menu-submenu-z-index | `z-index` of the submenu | 999

`dile-menu-item` exposes the CSS parts `indicator` (space of the check mark), `shortcut`, `submenu-icon` (arrow of an item with a submenu) and `submenu` (floating panel of the submenu). `dile-menu-group` exposes `label` (its title).

## Accessibility

Key | Action
----|-------
Tab | Enters the menu, in its first item, and leaves it
Down / Up | Next / previous item, wrapping around
Home / End | First / last item
Letters | Next item that starts with the typed letters, ignoring accents
Enter / Space | Activates the item, or opens its submenu
Right | Opens the submenu of the item and moves to its first item
Left / Escape | Closes the submenu and returns to its item

In right to left pages, Right and Left swap their actions.

- The menu has the `menu` role, the items `menuitem`, `menuitemcheckbox` (with `aria-checked`) or `menuitemradio` (with `aria-checked`), the groups `group` and the divider `separator`. Items with a submenu have `aria-haspopup` and `aria-expanded`.
- Give every menu a name with `aria-label` or `aria-labelledby`. Submenus have one by default.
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

### Submenus

```html:preview
<dile-menu aria-label="Window" style="max-width: 260px;">
  <dile-menu-item value="minimize">Minimize</dile-menu-item>
  <dile-menu-item>
    Move and resize
    <dile-menu slot="submenu">
      <dile-menu-item value="left">Left</dile-menu-item>
      <dile-menu-item value="right">Right</dile-menu-item>
      <dile-menu-divider></dile-menu-divider>
      <dile-menu-item>
        Quarters
        <dile-menu slot="submenu">
          <dile-menu-item value="top-left">Top left</dile-menu-item>
          <dile-menu-item value="top-right">Top right</dile-menu-item>
        </dile-menu>
      </dile-menu-item>
    </dile-menu>
  </dile-menu-item>
  <dile-menu-divider></dile-menu-divider>
  <dile-menu-item value="front">Bring all to front</dile-menu-item>
</dile-menu>
```

### Sections and shortcuts

```html:preview
<dile-menu aria-label="Resize" style="max-width: 260px;">
  <dile-menu-group label="Halves">
    <dile-menu-item value="left" shortcut="⌃←" aria-keyshortcuts="Control+ArrowLeft">Left</dile-menu-item>
    <dile-menu-item value="right" shortcut="⌃→" aria-keyshortcuts="Control+ArrowRight">Right</dile-menu-item>
  </dile-menu-group>
  <dile-menu-divider></dile-menu-divider>
  <dile-menu-group label="Quarters">
    <dile-menu-item value="top-left">Top left</dile-menu-item>
    <dile-menu-item value="top-right">Top right</dile-menu-item>
  </dile-menu-group>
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
  html.dark-theme .styled-menu {
    --dile-menu-item-color: #e1bee7;
  }
</style>
<dile-menu class="styled-menu" aria-label="Styled">
  <dile-menu-item value="undo">Undo</dile-menu-item>
  <dile-menu-item value="redo" disabled>Redo (disabled)</dile-menu-item>
  <dile-menu-divider></dile-menu-divider>
  <dile-menu-item type="checkbox" value="addons" checked>Add ons</dile-menu-item>
</dile-menu>
```
