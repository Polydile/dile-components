---
title: Selector Box
package: '@dile/ui'
element: '&lt;dile-box-selector&gt;'
status: stable
summary: Specialized selector component with box-based design for selection items. Useful for presenting available actions in flexible interface.
tags: menu
---

# dile-box-selector

The `dile-box-selector` component is a specialized version of the `dile-selector` component, offering a different design for selection items through a box-based interface rather than a list.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/box-selector/box-selector.js';
import '@dile/ui/components/box-selector/box-selector-item.js';
```

Use the component.

```html
<dile-box-selector 
    attrForSelected="name"
    @dile-selected-changed="${this.onActionSelected}"
>
    ${this.actions.map(action => html`
        <dile-box-selector-item 
            label="${action.label}"
            name="${action.name}"
        ></dile-box-selector-item>
    `)}
</dile-box-selector>
```

## CSS custom properties

Set them on `dile-box-selector-item` (or any ancestor).

Custom property | Description | Default
----------------|-------------|--------
--dile-box-selector-item-border | Border of the box (the whole `border` shorthand) | var(--dile-box-selector-item-border-width, 1px) solid var(--dile-primary-dark-color, #ccc)
--dile-box-selector-item-border-width | Border width, when `--dile-box-selector-item-border` is not set | 1px
--dile-box-selector-item-background-color | Background color of the box | var(--dile-primary-color, #fff)
--dile-box-selector-item-color | Text color of the box | var(--dile-on-primary-color, #303030)
--dile-box-selector-item-border-radius | Border radius of the box | 0.5rem
--dile-box-selector-item-padding | Padding of the box | 0.8rem
--dile-box-selector-item-text-align | Text alignment of the label | center
--dile-box-selector-item-font-weight | Font weight of the label | normal

## Not Documented

This component has not been fully documented yet, as it may not provide significant utility on its own. We primarily use it to present available actions for resources in a REST API within the [dile-crud-single component](/crud/crud-single/).

It only customizes the styles for selection items, based on the implementation of the [DileSelectable mixin](/mixins/dile-selectable-mixin/). This component can serve as a good example of how to use that mixin to create your own selection components.