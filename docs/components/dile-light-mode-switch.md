---
title: Light Mode Switch
package: '@dile/ui'
element: '&lt;dile-light-mode-switch&gt;'
status: stable
summary: Light and dark theme toggle component with synchronization support. Updates HTML element class for theme switching functionality.
keywords: dark mode, theme, night
tags: utils
---

# dile-light-mode-switch

Web Component to toggle between light and dark themes using a switch and an icon. It allows dynamically changing the theme by toggling a class on the `<html>` element.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/light-mode-switch/light-mode-switch.js';
```

Use the component.

```html
<dile-light-mode-switch></dile-light-mode-switch>
```

### Properties

- **darkMode**: Boolean. Indicates whether the dark mode is active. When `true`, the `darkModeClass` is added to the root HTML element.
- **syncName**: String. This property is used to synchronize multiple `dile-light-mode-switch` elements that may exist on the same page. Elements that should be synchronized must have an identical, non-null string value assigned to this property.
- **darkModeClass**: String. The class name to be toggled on `document.documentElement`. Default: `"dark-theme"`.
- **accessibleLabel**: String. Accessible name of the switch for screen readers. Defaults to `"Dark mode"`, translated to the language of the component. Exposed via `accessiblelabel`.

> At the time of component initialization, it first reads the state stored in `localStorage` under the key `dile_light_mode_switch_state` (`"dark"` or `"light"`, saved every time `darkMode` changes). If there is no stored state, it looks for the class defined by the `darkModeClass` property to set the value of the boolean property `darkMode`. If it finds the class on the `<html>` tag, it will initialize `darkMode` as `true`; if it does not find it, then `darkMode` will be initialized as `false`.

### Methods

The component also provides a method to controls the component state programmatically.

- **toggle()**: Toggles the mode.

### Custom Events

- **dile-light-mode-changed**: this event is dispatched when the theme state has changed, and also on the first render with the initial state. The detail object contains a `darkMode` boolean property with the current component value and the `syncName` of the switch.

### Accessibility

The focusable control is the inner [dile-switch](/components/dile-switch/), with `role="switch"`. It is on when the dark mode is active, so screen readers announce "Dark mode" and its on/off state. If you change `accessibleLabel`, use a name that makes sense with that state: describe the dark mode, not the action.

### CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-light-mode-switch-light-state-color | Switch knob color in light mode | #303030
--dile-light-mode-switch-dark-state-color | Switch knob color in dark mode | #e5e5e5
--dile-light-mode-switch-light-state-bar-color | Switch bar color in light mode | #dddddd
--dile-light-mode-switch-dark-state-bar-color | Switch bar color in dark mode | #6c6c6c
--dile-light-mode-switch-light-state-icon-color | Icon color in light mode | #303030
--dile-light-mode-switch-dark-state-icon-color | Icon color in dark mode | #e5e5e5
--dile-light-mode-switch-light-state-focus-color | Border color when the element has the focus in light mode | #3d91e5
--dile-light-mode-switch-dark-state-focus-color | Border color when the element has the focus in light mode | #ff9

## dile-light-mode-switch demos

### Default usage

```html:preview
<script type="module">
  import '@dile/ui/components/light-mode-switch/light-mode-switch.js';
</script>

<dile-light-mode-switch></dile-light-mode-switch>
```


### Styled switch

```html:preview
<style>
  .styled {
    --dile-light-mode-switch-light-state-color: #555;
    --dile-light-mode-switch-dark-state-color: #fff;
    --dile-light-mode-switch-light-state-bar-color: #bbb;
    --dile-light-mode-switch-dark-state-bar-color: #369;
    --dile-light-mode-switch-light-state-icon-color: #666;
    --dile-light-mode-switch-dark-state-icon-color: #eee;
  }
</style>

<dile-light-mode-switch class="styled"></dile-light-mode-switch>
```
