---
title: Social Icon
package: '@dile/ui'
element: '&lt;dile-social-icon&gt;'
status: stable
summary: "Deprecated: use dile-icon with the brand icons of @dile/iconlib. Social network icon component displaying curated social media icons."
tags: icons
---

# dile-social-icon

Lit-based Web Component that displays icons for the main social networks and communities.

> **Deprecated in version 4.** Use [dile-icon](/components/dile-icon/) with the brand icons of `@dile/iconlib`: see [Migrating to dile-icon](#migrating-to-dile-icon). `dile-social-icon` still works during 4.x and will be removed in the next major version.

## Installation

1) Install the npm package

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component

```javascript
import '@dile/ui/components/social-icon/social-icon.js';
```

Use the web component

```html
<dile-social-icon icon="facebook"></dile-social-icon>
```

The icon property is used to set the icon you want to show. There are icons from the main social networks and services. 

## Icons available

The icon property accepts the social icons listed bellow:

- facebook
- google
- twitter
- pinterest
- linkedin
- youtube
- whatsapp
- instagram
- gmail
- snapchat
- github

![Available icons](/images/social-icons.png "Available icons")

> Note that the name of the icons is always in lowercase.


## Custom styles

You can customize the icon styles using CSS Custom Styles.

Custom property | Description | Default
----------------|-------------|---------
--dile-social-icon-color | Icon color | #888
--dile-social-icon-size | Icon size (this sets width & height to the same value) | 24px

## Migrating to dile-icon

The 11 icons are in `@dile/iconlib`, in the Tabler family, with another drawing. Import each icon you use and replace the component:

```html
<!-- Before -->
<script type="module">
  import '@dile/ui/components/social-icon/social-icon.js';
</script>
<dile-social-icon icon="github"></dile-social-icon>

<!-- Now -->
<script type="module">
  import '@dile/ui/components/icon/icon.js';
  import '@dile/iconlib/tabler-icons/brand-github.js';
</script>
<dile-icon icon="tabler.brand-github"></dile-icon>
```

- The name of each icon is `tabler.brand-<name>`: `tabler.brand-facebook`, `tabler.brand-twitter`, `tabler.brand-linkedin`, `tabler.brand-google`, `tabler.brand-pinterest`, `tabler.brand-youtube`, `tabler.brand-instagram`, `tabler.brand-whatsapp`, `tabler.brand-gmail`, `tabler.brand-snapchat` and `tabler.brand-github`. There is also `tabler.brand-x`.
- The module of each icon is `@dile/iconlib/tabler-icons/brand-<name>.js`.
- `--dile-social-icon-color` is `--dile-icon-color`, and `--dile-social-icon-size` is `--dile-icon-size`. The defaults are the same: `#888` and `24px`.
- The Tabler icons are drawn with lines, not filled shapes. If you prefer filled logos, other families of [dile-iconlib](/icons/dile-iconlib/), like Font Awesome brands or Remix Icon, have them too.
- `dile-social-icon` showed the Facebook icon without `icon`. `dile-icon` shows nothing.




