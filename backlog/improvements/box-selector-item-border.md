# dile-box-selector-item: the border disappears with a theme

## Problem

`packages/ui/components/box-selector/src/DileBoxSelectorItem.js` (styles) has:

```css
border: var(--dile-primary-dark-color, 1px solid #ccc);
```

`--dile-primary-dark-color` is a color in every theme. When a theme defines it, the declaration becomes `border: #1a4c7a`, which has no width or style, so there is no border at all. It only looks right when the variable is not set.

## Proposed change

Use a dedicated custom property with a full border as default, e.g. `border: var(--dile-box-selector-item-border, 1px solid var(--dile-primary-dark-color, #ccc));`. Check the selected state too.

## Constraints

Bug fix, a patch is enough. Document the new custom property in `docs/components/dile-box-selector.md` and in the JSDoc (`@cssprop`), and add a spec that checks the computed border with `--dile-primary-dark-color` set.
