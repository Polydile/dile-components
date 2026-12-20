---
title: Card Slide
package: '@dile/ui'
element: '&lt;dile-card-slide&gt;'
status: stable
summary: Collapsible card component with smooth slide-down and slide-up animation. Extends dile-card with toggle behavior and chevron icon.
tags: layout
---

# dile-card-slide

Web Component to create a collapsible Card with a slide-down/slide-up animation. It extends `dile-card` and adds toggle behaviour via a clickable title with a chevron icon.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component

```javascript
import '@dile/ui/components/card/card-slide.js';
```

Use the component

```html
<dile-card-slide heading="Click to expand" shadow-md>
  <div>This content slides in and out when the title is clicked.</div>
  <div slot="footer">
    <a href="#">Footer action</a>
  </div>
</dile-card-slide>
```

## Slots

This component has two slots, inherited from `dile-card`.

- **main slot** (unnamed slot): card main content.
- **footer slot**: card footer (also collapses with the main content).

Unlike `dile-card`, it does not render the `title` slot nor the top icon: the title always comes from the `heading` property, and the `icon` property is the toggle indicator (use `decorativeIcon` for an icon next to the title).

## Properties

- **heading**: Card title, string. The title acts as the toggle trigger and is required for the chevron to appear. Up to version 3 it was `title`: renamed because `title` is also the native attribute of the tooltip.
- **opened**: Boolean. Controls whether the card is expanded. Default: `false`.
- **icon**: The icon displayed as the toggle indicator: a `"family.name"` string of [dile-iconlib](/icons/dile-iconlib/) (e.g. `icon="material.close"`; import its module, e.g. `@dile/iconlib/material-icons/close.js`), or a Lit template set as a property (`.icon=${closeIcon}`, e.g. an icon of `@dile/icons`). Default: `"material.arrow-drop-down"`.
- **decorativeIcon**: String. Optional decorative icon on the left side of the title, in the `dile-iconlib` format `family.name` (e.g., `"lucide.star"`, `"material.settings"`). The decorative icon does not rotate when the card opens or closes. Default: `undefined` (no decorative icon).

## Methods

- **open()**: Expands the card.
- **close()**: Collapses the card.
- **toggle()**: Switches between expanded and collapsed states.

## Shadow attributes

Inherited from `dile-card`.

- **shadow-sm**: Small shadow.
- **shadow-md**: Medium shadow.
- **shadow-lg**: Large shadow.
- **shadow-xl**: Extra large shadow.
- **shadow-2xl**: Extra Extra large shadow.
- **shadow-none**: Without shadow.

## Form validation

When a form with the [DileForm mixin](/mixins/dile-form-mixin/#fields-inside-collapsed-containers) shows an error in a field inside a closed card, or moves the focus to it, the card opens itself (it listens to the `dile-reveal` event).

## CSS Custom Properties

Inherits all custom properties from `dile-card`, plus the following:

Custom property | Description | Default
----------------|-------------|---------
--dile-card-slide-decorative-icon-color | Decorative icon color | --dile-primary-dark-color or #303030
--dile-card-slide-decorative-icon-size | Decorative icon size | 24px
--dile-card-slide-icon-color | Chevron icon color | --dile-primary-color or #303030
--dile-card-slide-icon-size | Chevron icon size | 32px
--dile-card-slide-title-padding-bottom | Padding below the title when collapsed | --dile-card-padding-y or 1rem
--dile-card-slide-main-padding-top | Padding top of the main content area | --dile-card-padding-y or 1rem

All `--dile-card-*` custom properties from `dile-card` are also available.

## dile-card-slide demos

### Basic slide card

```html:preview
<script type="module">
  import '@dile/ui/components/card/card-slide.js';
</script>
<style>
  dile-card-slide {
    margin: 1.2rem;
  }
</style>
<dile-card-slide heading="Click me to expand">
  This is the card body. It slides in and out smoothly when the title is clicked.
</dile-card-slide>
```

### Opened by default

```html:preview
<style>
  dile-card-slide {
    margin: 1.2rem;
  }
</style>
<dile-card-slide heading="I start opened" opened>
  This card starts in the expanded state. Click the title to collapse it.
</dile-card-slide>
```

### Slide card with footer

```html:preview
<style>
  dile-card-slide {
    margin: 1.2rem;
  }
</style>
<dile-card-slide heading="Card with footer" shadow-md>
  Main content of the card with a footer section below.
  <div slot="footer">
    <a href="#">Footer action</a>
  </div>
</dile-card-slide>
```

### Styled slide card

```html:preview
<style>
  dile-card-slide {
    margin: 1.2rem;
  }
  .styled-slide {
    --dile-card-border: 2px solid #add;
    --dile-card-border-radius: 20px;
    --dile-card-background-color: #f4f4f4;
    --dile-card-title-font-weight: 700;
    --dile-card-title-color: rgb(106, 34, 148);
    --dile-card-footer-border-separator: 2px solid #add;
    --dile-card-footer-background-color: #eff;
    --dile-card-slide-icon-color: rgb(106, 34, 148);
  }
  html.dark-theme .styled-slide {
    --dile-card-border: 2px solid #477;
    --dile-card-background-color: #233;
    --dile-card-title-color: #d5a5f8;
    --dile-card-footer-border-separator: 2px solid #477;
    --dile-card-footer-background-color: #344;
    --dile-card-slide-icon-color: #d5a5f8;
  }
</style>
<dile-card-slide heading="Styled collapsible card" class="styled-slide">
  Customized appearance using CSS custom properties.
  <span slot="footer">Footer content</span>
</dile-card-slide>
```

### Custom icon

```html:preview
<style>
  dile-card-slide {
    margin: 1.2rem;
  }
</style>
<script type="module">
  import { arrowRightIcon } from '@dile/icons';
  document.querySelector('#custom-icon-demo').icon = arrowRightIcon;
</script>
<dile-card-slide id="custom-icon-demo" heading="Card with a custom icon">
  This card uses a custom icon from <code>@dile/icons</code> instead of the default chevron.
</dile-card-slide>
```

### Programmatic control

```html:preview
<style>
  dile-card-slide {
    margin: 1.2rem;
  }
  .controls {
    display: flex;
    gap: 0.5rem;
    margin: 1rem 1.2rem;
  }
</style>
<div class="controls">
  <button onclick="document.getElementById('prog-card').open()">Open</button>
  <button onclick="document.getElementById('prog-card').close()">Close</button>
</div>
<dile-card-slide id="prog-card" heading="Programmatically controlled card" shadow-lg>
  This card is controlled by the buttons above via <code>open()</code> and <code>close()</code> methods.
</dile-card-slide>
```

### Decorative icon (left side)

The decorative icon is optional and displays on the left side of the title using the `dile-iconlib` format `family.name`. It does not rotate when the card opens or closes.

```html:preview
<script type="module">
  import '@dile/iconlib/dile-iconlib.js';
  import '@dile/iconlib/lucide-icons/star.js';
  import '@dile/iconlib/lucide-icons/heart.js';
  import '@dile/iconlib/material-icons/settings.js';
</script>
<style>
  dile-card-slide {
    margin: 1.2rem;
  }
  .red-icon {
    --dile-card-slide-decorative-icon-color: #e74c3c;
  }
  .large-icon {
    --dile-card-slide-decorative-icon-size: 28px;
  }
</style>
<dile-card-slide heading="Card with decorative star" decorativeIcon="lucide.star">
  This card has a decorative star icon on the left side that stays in place when opening/closing.
</dile-card-slide>
<dile-card-slide heading="Red heart" decorativeIcon="lucide.heart" class="red-icon">
  This card has a red heart icon with custom color styling.
</dile-card-slide>
<dile-card-slide heading="Settings" decorativeIcon="material.settings" class="large-icon">
  This card uses a Material icon with custom size.
</dile-card-slide>
```
