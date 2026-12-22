---
layout: layout.html
title: Colors
---

# Colors

On this page you will find the CSS Custom Properties used to create the color theme for the Dile components catalog.

You can overwrite any of these CSS Custom Properties in your own CSS style declarations to customize the theme of the components on your websites and applications.

If you'd rather pick your colors visually and preview them live on real components, try the [Theme Builder](/theme-builder/) tool.

## Main colors

These are the main color custom properties of the default theme for the Dile components.

Custom property | Default | Color
----------------|-------------|---------
--dile-background-color | #ffffff | [[color:#ffffff]]
--dile-on-background-color | #303030 | [[color:#303030]]
--dile-primary-color | #f3f3ae | [[color:#f3f3ae]]
--dile-on-primary-color | #303030 | [[color:#303030]]
--dile-secondary-color | #27a744 | [[color:#27a744]]
--dile-on-secondary-color | #ffffff | [[color:#ffffff]]
--dile-tertiary-color | #2789a7 | [[color:#2789a7]]
--dile-on-tertiary-color | #ffffff | [[color:#ffffff]]
--dile-neutral-color | #f4f4f4 | [[color:#f4f4f4]]
--dile-on-neutral-color | #303030 | [[color:#303030]]
--dile-alert-error-color | #cf3535 | [[color:#cf3535]]
--dile-alert-success-color | #00900f | [[color:#00900f]]
--dile-alert-warning-color | #d7b740 | [[color:#d7b740]]
--dile-alert-neutral-color | #2889a7 | [[color:#2889a7]]
--dile-on-alert-color | #ffffff | [[color:#ffffff]]
--dile-danger-color | #e34a1b | [[color:#e34a1b]]
--dile-on-danger-color | #ffffff | [[color:#ffffff]]
--dile-link-color | #3399ff | [[color:#3399ff]]
--dile-gray-very-light-color | #f5f5f5 | [[color:#f5f5f5]]
--dile-on-gray-very-light-color | #303030 | [[color:#303030]]

## Color variations

Sometimes we may use color variations on the components. Each main color has a `light` and a `dark` variation, with their `on-*` text colors.

`light` and `dark` are roles, not literal shades: `light` is the variation closer to the page background, for soft backgrounds like hovers or selected items, and `dark` is the one further from it, for accents with more contrast. That is why a dark theme inverts them: as its background is dark, its `light` variation is darker than the base color and its `dark` variation is lighter. This way the contrasts are the same in the light and in the dark theme, and a component that uses `--dile-primary-dark-color` for an accent keeps it visible in both. The [Theme Builder](/theme-builder/) calculates them this way.

These are the values of the light theme:

Custom property | Default | Color
----------------|-------------|---------
--dile-primary-light-color | #fafadf | [[color:#fafadf]]
--dile-on-primary-light-color | #303030 | [[color:#303030]]
--dile-primary-dark-color | #d7d353 | [[color:#d7d353]]
--dile-on-primary-dark-color | #303030 | [[color:#303030]]
--dile-secondary-light-color | #beed8e | [[color:#beed8e]]
--dile-on-secondary-light-color | #303030 | [[color:#303030]]
--dile-secondary-dark-color | #43842e | [[color:#43842e]]
--dile-on-secondary-dark-color | #ffffff | [[color:#ffffff]]
--dile-tertiary-light-color | #85d4f0 | [[color:#85d4f0]]
--dile-on-tertiary-light-color | #303030 | [[color:#303030]]
--dile-tertiary-dark-color | #125462 | [[color:#125462]]
--dile-on-tertiary-dark-color | #ffffff | [[color:#ffffff]]
--dile-gray-dark-color | #555555 | [[color:#555555]]
--dile-on-gray-dark-color | #ffffff | [[color:#ffffff]]

And these are the values of the dark theme of this site, in `:root.dark-theme`:

Custom property | Dark theme | Color
----------------|-------------|---------
--dile-primary-light-color | #123333 | [[color:#123333]]
--dile-on-primary-light-color | #ffffff | [[color:#ffffff]]
--dile-primary-dark-color | #638e8d | [[color:#638e8d]]
--dile-on-primary-dark-color | #1e1e1e | [[color:#1e1e1e]]
--dile-secondary-light-color | #345677 | [[color:#345677]]
--dile-on-secondary-light-color | #ffffff | [[color:#ffffff]]
--dile-secondary-dark-color | #8fbae4 | [[color:#8fbae4]]
--dile-on-secondary-dark-color | #1e1e1e | [[color:#1e1e1e]]
--dile-tertiary-light-color | #532c7b | [[color:#532c7b]]
--dile-on-tertiary-light-color | #ffffff | [[color:#ffffff]]
--dile-tertiary-dark-color | #b685e9 | [[color:#b685e9]]
--dile-on-tertiary-dark-color | #1e1e1e | [[color:#1e1e1e]]
--dile-gray-dark-color | #cccccc | [[color:#cccccc]]
--dile-on-gray-dark-color | #1e1e1e | [[color:#1e1e1e]]
