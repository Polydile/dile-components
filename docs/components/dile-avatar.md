---
title: Avatar
package: '@dile/ui'
element: '&lt;dile-avatar&gt;'
status: stable
summary: User avatar component displaying images, one or two initials, an iconlib icon or a default icon. Highly customizable with CSS variables for sizing and colors.
---

# dile-avatar

This is a web component to create a user avatar interface that can be configured on diferent ways. In order of preference:

- User image file
- Initials of the name (one or two letters)
- An icon of [@dile/iconlib](/icons/dile-iconlib/), set in the `icon` property
- Default avatar icon

So, when an image is provided, the component uses the image. If not, the initial letter is used. If neither an image nor an initial is provided, the avatar shows the `icon`, or the default user icon when there is no `icon`. If the image fails to load, the avatar falls back to the initial or the icon.

## Installation
```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component:

```javascript
import '@dile/ui/components/avatar/avatar.js';
```

Use the component:

```html
<dile-avatar src="./images/user.jpg"></dile-avatar>
```

## Properties

- **src**: the route of the user image file. If it fails to load, the initial or the icon is shown instead.
- **initial**: User name (or its initials). The avatar displays its first letter, or two letters when `letters` is `2`.
- **letters**: Number of letters displayed from `initial`: `1` (default) or `2`. With `2`, the letters are the first letter of the first and the last word (`"Ana María López"` → `AL`), or the first two letters when `initial` is a single word (`"Ana"` → `AN`). The font size is reduced to fit them (see `--dile-avatar-two-letters-font-size`).
- **icon**: Icon shown when there is no image nor initial, in the [dile-iconlib](/icons/dile-iconlib/) `"family.name"` format (e.g. `"lucide.user"`). The glyph must be imported separately. When empty, the default user icon is shown.
- **alt**: Accessible name of the avatar (e.g. the user name).
- **darkIcon**: Boolean (attribute `darkicon`, reflected). Draws the default user icon and the `icon` in dark (`#303030`) instead of white.

### Icons

The `icon` attribute works like in [dile-iconlib](/icons/dile-iconlib/): a string with the `"family.name"` format, so you can use any icon of the `lucide`, `material`, `fontawesome`, `phosphor`, `tabler` and `remixicon` families. Import the glyph of the icon you use:

```javascript
import '@dile/iconlib/lucide-icons/user-round.js';
```

```html
<dile-avatar icon="lucide.user-round"></dile-avatar>
```

To find the name of an icon, search the [Icon Catalog](/icons/icon-catalog/).

## CSS Custom Properties

You can customize the avatar using these CSS Custom Properties.

Custom property | Description | Default
----------------|-------------|---------
--dile-avatar-size | The size of the avatar | 36px
--dile-avatar-border-radius | Border radius of the avatar (use `0` or `8px` for a square avatar) | --dile-avatar-size (a circle)
--dile-avatar-background-color | Background color for the avatar | --dile-secondary-color or #ddd
--dile-avatar-color | Color for the initial letter | --dile-on-secondary-color or #888
--dile-avatar-font-family | Font family for the initial letter | Arial, sans-serif
--dile-avatar-font-size | Font size for the initial letter | Calculated as size - 14px
--dile-avatar-two-letters-font-size | Font size of the initials when `letters` is `2` | 42% of --dile-avatar-size (15px with the default size)
--dile-avatar-font-size-subtract | Length to subtract from the avatar size to calculate the font size (it needs a unit, e.g. `10px`) | 14px
--dile-avatar-icon-color | Color of the default user icon and the `icon` | #fff (#303030 with `darkicon`)
--dile-avatar-icon-size | Size of the `icon` (the default user icon always fills the avatar) | 60% of --dile-avatar-size
--dile-avatar-object-fit | How the image fits the avatar | cover


## dile-avatar demos

### Avatar configured with an image

```html:preview
<dile-avatar src="/images/random-user.jpg"></dile-avatar>
```

### Avatar configured with an initial letter

```html:preview
<dile-avatar initial="julian"></dile-avatar>
```

### Avatar with two letters

```html:preview
<dile-avatar initial="Ana María López" letters="2"></dile-avatar>
<dile-avatar initial="Miguel" letters="2"></dile-avatar>
<dile-avatar initial="Laura Gómez" letters="2" style="--dile-avatar-size: 56px;"></dile-avatar>
```

### Avatar without configuration

```html:preview
<dile-avatar></dile-avatar>
```

### Avatar with an iconlib icon

```html:preview
<script type="module">
  import '@dile/iconlib/lucide-icons/user-round.js';
  import '@dile/iconlib/material-icons/face.js';
  import '@dile/iconlib/phosphor-icons/robot-bold.js';
</script>
<dile-avatar icon="lucide.user-round"></dile-avatar>
<dile-avatar icon="material.face" darkicon></dile-avatar>
<dile-avatar icon="phosphor.robot-bold" style="--dile-avatar-icon-color: #936; --dile-avatar-icon-size: 26px;"></dile-avatar>
```

### Image that fails to load

When the image can't be loaded, the avatar shows the initial (or the icon) instead.

```html:preview
<dile-avatar src="/images/not-found.jpg" initial="Laura" alt="Laura"></dile-avatar>
```

### Square avatar

```html:preview
<dile-avatar src="/images/random-user.jpg" alt="User" style="--dile-avatar-size: 48px; --dile-avatar-border-radius: 8px;"></dile-avatar>
```

### Styled avatars

```html:preview
<style>
  #avatar {
    --dile-avatar-background-color: #936;
    --dile-avatar-color: #fff;
    --dile-avatar-size: 48px;
  }
</style>
<dile-avatar initial="M" id="avatar"></dile-avatar>

<style>
  #avatar2 {
    --dile-avatar-size: 48px;
    --dile-avatar-background-color: #eee;
  }
</style>
<dile-avatar src="/images/logo-polydile.png" id="avatar2"></dile-avatar>

<style>
  #avatar3 {
    --dile-avatar-size: 48px;
    --dile-avatar-background-color: #bef;
  }
</style>
<dile-avatar id="avatar3"></dile-avatar>
```