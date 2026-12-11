---
layout: layout.html
title: Iconlib
tags: 'universal icons'
---

# Universal Icon Web Component

The `dile-iconlib` Custom Element provides a single, flexible way to display an icon from **any** of the supported icon libraries — Lucide, Material, FontAwesome, Phosphor, Tabler or Remix Icon — using one tag and a compound `icon` attribute, following the Web Components standard.

The `icon` attribute value follows the `<family>.<name>` format, where `family` is one of `lucide`, `material`, `fontawesome`, `phosphor`, `tabler` or `remixicon`:

```html
<dile-iconlib icon="lucide.house"></dile-iconlib>
<dile-iconlib icon="material.receipt"></dile-iconlib>
<dile-iconlib icon="fontawesome.microsoft"></dile-iconlib>
<dile-iconlib icon="phosphor.house-bold"></dile-iconlib>
<dile-iconlib icon="tabler.heart-filled"></dile-iconlib>
<dile-iconlib icon="remixicon.heart-line"></dile-iconlib>
```

Using the tags above will render the following icons:

```html:preview
<script type="module">
  import '@dile/iconlib/lucide-icons/house.js';
  import '@dile/iconlib/material-icons/receipt.js';
  import '@dile/iconlib/fontawesome-icons/microsoft.js';
  import '@dile/iconlib/phosphor-icons/house-bold.js';
  import '@dile/iconlib/tabler-icons/heart-filled.js';
  import '@dile/iconlib/remixicon-icons/heart-line.js';
  import '@dile/iconlib/dile-iconlib.js';
</script>
<dile-iconlib icon="lucide.house"></dile-iconlib>
<dile-iconlib icon="material.receipt"></dile-iconlib>
<dile-iconlib icon="fontawesome.microsoft"></dile-iconlib>
<dile-iconlib icon="phosphor.house-bold"></dile-iconlib>
<dile-iconlib icon="tabler.heart-filled"></dile-iconlib>
<dile-iconlib icon="remixicon.heart-line"></dile-iconlib>
```

## Installation

```bash
npm install @dile/iconlib
```

## Usage

Import the `dile-iconlib` component and the specific icon modules you plan to use, from whichever families you need:

```javascript
import '@dile/iconlib/dile-iconlib.js';
import '@dile/iconlib/lucide-icons/house.js';       // Lucide icon
import '@dile/iconlib/material-icons/receipt.js';         // Material icon
import '@dile/iconlib/fontawesome-icons/microsoft.js'; // FontAwesome icon
```

Set the `icon` attribute to the compound `family.name` string:

```html
<dile-iconlib icon="lucide.house"></dile-iconlib>
<dile-iconlib icon="material.receipt"></dile-iconlib>
<dile-iconlib icon="fontawesome.microsoft"></dile-iconlib>
```

This enables dynamic icon switching via data-bound strings — including switching between icon *libraries*, not just icon names — ideal for lists or conditional rendering that mixes icon sets.

## Loading the icons automatically

Importing each icon by hand is the default, so your app only has the icons it uses. To skip those imports, register an icon loader once in your app. It receives the family and the name of every icon rendered without its module, in `dile-iconlib`, `dile-icon-badge`, the family elements and any Dile component with an `icon` property, and it imports the module:

```javascript
import { setIconLoader } from '@dile/iconlib/icon-loader.js';

setIconLoader((family, name) => /* import the module of the icon */);
```

The space of the icon is kept empty while it loads. Icons already imported don't go through the loader, and if it doesn't load one, the console names the module to import. `setIconLoader(null)` removes the loader.

### Without a bundler, or from a CDN

`createUrlIconLoader()` imports each icon by its URL. Use it with a CDN or with a folder of your site that has the files of `@dile/iconlib`:

```javascript
import { setIconLoader } from '@dile/iconlib/icon-loader.js';
import { createUrlIconLoader } from '@dile/iconlib/url-icon-loader.js';

setIconLoader(createUrlIconLoader('https://cdn.jsdelivr.net/npm/@dile/iconlib@2/'));
```

### With any bundler

List the icons that can appear. Each one goes to its own file, loaded only when it is shown:

```javascript
const icons = {
  'lucide.house': () => import('@dile/iconlib/lucide-icons/house.js'),
  'material.receipt': () => import('@dile/iconlib/material-icons/receipt.js'),
};

setIconLoader((family, name) => icons[`${family}.${name}`]?.());
```

### With Vite

`import.meta.glob` writes that list for you:

```javascript
const icons = import.meta.glob('/node_modules/@dile/iconlib/lucide-icons/{house,heart,user}.js');

setIconLoader((family, name) => icons[`/node_modules/@dile/iconlib/${family}-icons/${name}.js`]?.());
```

> Avoid a whole family (`lucide-icons/*.js`), or an `import()` with a variable path: the bundler creates a file for each one of its thousands of icons.

## Attributes

- **icon**: String combining the family and the icon name as `family.name`, e.g. `"lucide.house"`, `"material.receipt"`, `"fontawesome.microsoft"`, `"phosphor.house-bold"`, `"tabler.heart-filled"`, `"remixicon.heart-line"`. Supported families: `lucide`, `material`, `fontawesome`, `phosphor`, `tabler`, `remixicon`. For Phosphor, the weight (`bold`, `duotone`, `fill`, `light`, `thin`) is part of the name suffix; a bare name like `phosphor.house` uses the regular weight. For Tabler, the `-filled` suffix selects the filled variant; a bare name like `tabler.heart` uses the outline variant. For Remix Icon, most names carry a `-line`/`-fill` suffix (e.g. `remixicon.heart-line`); a small set of utility icons have no suffix at all. If the family isn't recognized, a warning is logged to the console and nothing is rendered; if `icon` is omitted, a default icon (`lucide.dot`) is shown. If the module of the icon hasn't been imported and there is no [icon loader](#loading-the-icons-automatically), its space is kept empty and the console names the module to import (once per icon); the icon appears as soon as the module is loaded. The `icon` attribute and the `icon` property both update the element.
- **rounded**: Boolean attribute for a button-like, circular background.

> To find the specific name of each icon, search the [Icon Catalog](../icon-catalog/), or check the [Lucide icons](../lucide-icons/), [Material icons](../material-icons/), [FontAwesome icons](../fontawesome-icons/), [Phosphor icons](../phosphor-icons/), [Tabler icons](../tabler-icons/) or [Remix Icon icons](../remixicon-icons/) web components pages.

## Styling and Features

This component inherits all styling options and CSS custom properties from the underlying family-specific icon components documented in [Lucide Icons](../lucide-icons/), [Material Icons](../material-icons/), [FontAwesome Icons](../fontawesome-icons/), [Phosphor Icons](../phosphor-icons/), [Tabler Icons](../tabler-icons/) and [Remix Icon](../remixicon-icons/) Web Components.

- Use `--dile-icon-size`, `--dile-icon-color`, etc., for customization.
- Add `rounded` for button-like appearance, combined with `--dile-icon-rounded-background-color` and `--dile-icon-rounded-padding`.

## Examples

### Mixed libraries, styled

```html:preview
<script type="module">
  import '@dile/iconlib/lucide-icons/dribbble.js';
  import '@dile/iconlib/material-icons/star.js';
  import '@dile/iconlib/fontawesome-icons/airbnb.js';
</script>
<style>
  .styled {
    --dile-icon-color: orange;
    --dile-icon-size: 32px;
  }
  .styled2 {
    --dile-icon-color: #37b;
    --dile-icon-size: 48px;
  }
</style>
<div style="display: flex; gap: 1rem; align-items: center;">
  <dile-iconlib icon="lucide.dribbble" class="styled"></dile-iconlib>
  <dile-iconlib icon="material.star" class="styled2"></dile-iconlib>
  <dile-iconlib icon="fontawesome.airbnb" class="styled"></dile-iconlib>
</div>
```

### Rounded Icons

```html:preview
<script type="module">
  import '@dile/iconlib/lucide-icons/bird.js';
  import '@dile/iconlib/material-icons/favorite.js';
</script>
<style>
  .regular {
    --dile-icon-rounded-background-color: #eee;
    --dile-icon-rounded-padding: 0.5rem;
  }
  .regular:hover {
    --dile-icon-rounded-background-color: #ddd;
  }
  .featured {
    --dile-icon-rounded-background-color: #bd0a61;
    --dile-icon-rounded-padding: 0.75rem;
    --dile-icon-color: #fff;
  }
  .featured:hover {
    --dile-icon-rounded-background-color: #8d0031;
    --dile-icon-color: #fda;
  }
</style>
<div style="display: flex; gap: 1rem; align-items: center;">
  <dile-iconlib icon="lucide.bird" rounded class="regular"></dile-iconlib>
  <dile-iconlib icon="material.favorite" rounded class="featured"></dile-iconlib>
</div>
```

## Family-specific components

`dile-iconlib` is an additional, convenience component. The original per-family components (`dile-lucide-icon`, `dile-material-icon`, `dile-fontawesome-icon`, `dile-phosphor-icon`, `dile-tabler-icon`, `dile-remixicon-icon`) remain available and unchanged — see [Lucide Generic](../lucide-icon/), [Material Generic](../material-icon/), [FontAwesome Generic](../fontawesome-icon/), [Phosphor Generic](../phosphor-icon/), [Tabler Generic](../tabler-icon/) and [Remix Icon Generic](../remixicon-icon/).
