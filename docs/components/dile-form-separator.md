---
title: Form Separator
package: '@dile/ui'
element: '&lt;dile-form-separator&gt;'
status: stable
summary: Form section separator component with optional label. Customizable appearance with CSS properties for form organization.
tags: forms
---

# dile-form-separator

Web Component to create a customizable separator in forms, allowing for an optional label and style adjustments.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the `dile-form-separator` component.

```javascript
import '@dile/ui/components/form-separator/form-separator.js';
```

Use the component.

```html
<dile-form-separator label="Section Title"></dile-form-separator>
```

### Properties

- **label**: String, the text label displayed below the separator line. If not provided, no label is shown.

### Attributes

- **removeline**: When set, removes the separator line.

### CSS Custom Properties

You can customize it using CSS Custom Properties.

Custom property | Description | Default
----------------|-------------|---------
--dile-form-separator-color | Color of the separator line | --dile-secondary-dark-color or #888
--dile-form-separator-text-color | Color of the separator label text | --dile-secondary-dark-color or #888
--dile-form-separator-font-weight | Font weight of the separator label text | 300
--dile-form-separator-font-size | Font size of the separator label text | 1.1rem
--dile-form-separator-margin | Form separator margin | 1.5rem 0.2rem 1rem

## dile-form-separator demos

### Default separator

```html:preview
<script type="module">
  import '@dile/ui/components/form-separator/form-separator.js';
</script>
<dile-form-separator label="Personal Information"></dile-form-separator>
```

### Separator without label

```html:preview
<dile-form-separator></dile-form-separator>
```

### Separator without line

```html:preview
<dile-form-separator label="No Line" removeline></dile-form-separator>
```

### Styled separator

```html:preview
<style>
  .styled {
    --dile-secondary-dark-color: #8b0000;
    --dile-form-separator-font-weight: 700;
    --dile-form-separator-font-size: 1.3rem;
  }
  html.dark-theme .styled {
    --dile-form-separator-color: #cb4444;
    --dile-form-separator-text-color: #fcc;
  }
</style>
<dile-form-separator class="styled" label="Styled Separator"></dile-form-separator>
```