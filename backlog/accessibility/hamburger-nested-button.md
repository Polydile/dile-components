# dile-hamburger / dile-menu-hamburger: button inside a button

## Problem

- `packages/ui/components/hamburger/src/DileHamburger.js` renders a real `<button aria-label="Open navigation menu">` in its shadow root.
- `packages/ui/components/menu-hamburger/src/DileMenuHamburger.js` puts `role="button"`, `aria-label="Open main menu"`, `aria-expanded`, `aria-controls` and `aria-haspopup` on the `<dile-hamburger>` host.

So the accessibility tree has a button inside a button, and the element that gets the focus (the inner `<button>`) has neither `aria-expanded` nor `aria-controls`: screen readers don't announce whether the menu is open. `aria-controls="drawer"` points to an id in another shadow root, so it doesn't work across the boundary either.

The two labels are fixed English texts: they were not covered by the translation of default texts of @dile/ui 4.0.

## Proposed change

- `dile-hamburger`: add `expanded` (or reuse `active`) to set `aria-expanded` on its inner button, and a `label` property for the `aria-label`, translated by default with `dileText()` (`en` / `es`).
- `dile-menu-hamburger`: drop the ARIA attributes and the role from the host and pass the state and label to `dile-hamburger`.

## Constraints

No major needed. Update the specs, `docs/components/dile-hamburger.md`, `docs/components/dile-menu-hamburger.md` and the JSDoc. The new label adds a key to the i18n texts of `@dile/ui` and a row to the table of translated texts in the docs.
