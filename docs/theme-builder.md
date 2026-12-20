---
layout: layout.html
title: Theme Builder
tags: theming
---

# Theme Builder

Use this tool to build your own color theme for the Dile components: pick a color for each CSS Custom Property, see it previewed live, and download the resulting CSS to use on your own site.

Everything runs in your browser — nothing is uploaded anywhere, and your choices are saved locally so you won't lose them if you reload the page.

<dile-theme-builder></dile-theme-builder>

## Form fields, panels and calendar in dark themes

The form fields, the dropdown panels and the calendar are white by default, whatever your palette is. In a dark theme, the file also sets their custom properties, like `--dile-input-background-color`, `--dile-input-disabled-background-color`, `--dile-menu-overlay-background-color` or the `--dile-calendar-*` ones: in `:root.dark-theme` when you use a light and a dark theme, and in `:root` when its background color is darker than its text color, also with only one theme. The panels are a bit lighter than the page, with a thin edge, to set them apart from it. All of them are calculated from the colors of your palette, so you don't have to choose them, and you can change any of them in the file. See how they look in **Components preview**, or in the dark theme of this site, which uses the same properties.

If you downloaded your theme before this was added, load your palette and download it again.

## What to do with the downloaded file

Paste the contents of the downloaded `theme.css` into your own stylesheet, loaded after the default Dile Components styles, so your custom `:root` values override the defaults. See [Theming](/theming/) for more details on how these CSS Custom Properties are used across components.
