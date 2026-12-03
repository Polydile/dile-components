# Optional arrow for dile-menu-overlay (and dile-popover)

## Problem

`dile-popover` (a preset of `dile-menu-overlay`) has no pointer towards its trigger. It was left out of the first version of the popover because it was not cheap: the overlay flips and clamps its position to the viewport, so the arrow needs the final placement.

## Affected files

- `packages/ui/mixins/overlay/src/DileOverlay.js`: `setOverlayStyleTop()` and `setOverlayStyleLeft()` decide the final position (flip above/below, clamp to the viewport). They should expose the side they picked (e.g. a `_placement` state) and the trigger centre relative to the panel.
- `packages/ui/components/menu-overlay/src/DileMenuOverlay.js`: an opt-in `arrow` option rendering a small element in `#overlay`, placed with the exposed values, with `--dile-menu-overlay-arrow-*` custom properties.
- `packages/ui/components/popover/src/DilePopover.js`: may enable it by default, through configuration only.

## Constraints

- Opt-in, default off: other consumers (`dile-selector-overlay`, time picker, datepickers, CRUD list options, editor dialogs) must not change.
- Update `menu-overlay.spec.js`, `popover.spec.js` and both docs pages.
