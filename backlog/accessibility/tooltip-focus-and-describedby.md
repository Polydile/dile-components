# dile-tooltip: always focusable and text not linked to the trigger

## Problem

`packages/ui/components/tooltip/src/DileTooltip.js` (`render()`) wraps the slotted content in a `<div class="tooltip" tabindex="0">`:

- The wrapper is always a tab stop, even when the slotted content is already focusable (a button, a link). Keyboard users get two tab stops for one control, and the first one does nothing.
- The tooltip text (`<span role="tooltip" id=...>`) is not linked to the trigger with `aria-describedby`, so screen readers don't read it when the trigger gets focus. The id is in the shadow root, so it cannot be referenced from slotted light DOM: it needs `ariaDescribedByElements` (where supported), an `aria-description` on the slotted element, or a visually hidden copy of the text.

## Proposed change

- Only add `tabindex="0"` when the slotted content has no focusable element (check on `slotchange`).
- Link the text to the focused element, as described above, with a fallback for browsers without `ariaDescribedByElements`.
- `dile-chip-tooltip` (`tooltip/src/DileChipTooltip.js`) builds on it: check it too.

## Constraints

No major needed. Update `tooltip.spec.js`, the docs (`docs/components/dile-tooltip.md`) and the JSDoc, which says the trigger is focusable through `tabindex="0"`.
