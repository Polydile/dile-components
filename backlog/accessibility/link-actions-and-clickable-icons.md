# Actions rendered as `<a href="#">` and clickable icons without keyboard support

## Problem

Several components of `@dile/ui` render actions as `<a href="#">` links instead of `<button>`, or put a `@click` on a bare `dile-icon`. Screen readers announce them as links (or not at all), the clickable icons cannot be reached or activated with the keyboard, and `href="#"` needs `preventDefault()` to avoid scrolling to the top.

Links used as actions (`packages/ui/components/`):

- `confirm/src/DileConfirm.js`: cancel and accept actions (also a `disabled` class while processing, which a `<button disabled>` would replace).
- `confirm-text/src/DileConfirmText.js`: cancel and accept actions.
- `drop-file/src/DileFilePreview.js`: the remove icon of each file.
- `order-switch/src/DileOrderSwitch.js`: the label that toggles the order.
- `copy-text/src/DileCopyText.js` and `slide-show/src/DileSlideShow.js`: already have `role="button"` / `tabindex`, but still an `<a href="#">` with a hand-made keydown handler.

Clickable `dile-icon` with no role, focus or keyboard:

- `message/src/DileMessage.js`: close icon.
- `toast/src/DileToastItem.js`: close icon.
- `modal/src/DileModalHelp.js`: the trigger when `onlyIcon` is set.

## Proposed change

Use a `<button type="button">` (reset its styles so it looks the same) with an accessible name: a translated `aria-label` through `dileText()` for icon-only buttons (see the i18n texts in `packages/ui/lib/`). Keep the same events and the same CSS custom properties.

## Constraints

- No major needed: the public API does not change. Only CSS from outside that targets those `<a>` through `::part` or similar could break, and none of them expose parts today.
- Update the specs (keyboard activation, role), the docs if they mention the markup, and the JSDoc.
