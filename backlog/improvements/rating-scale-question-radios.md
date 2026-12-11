# dile-rating-scale-question: each radio in its own shadow root

## Problem

`packages/ui/components/rating-scale-question/src/DileRatingScaleQuestion.js` renders one `dile-rating-scale-option` per option, and each one (`src/DileRatingScaleOption.js`) has its own `<input type="radio">` in its shadow root, with no `name`. The radios are not a group:

- Arrow keys don't move between options, and every option is a tab stop.
- Screen readers don't announce "1 of 7" and the selected state comes from a CSS class, not from `checked`.
- Selection works through a click on a wrapper `<span>` that dispatches `dile-rating-scale-option-selected`.

## Proposed change

Render the radios as one group: either all the `<input type="radio" name=...>` in the shadow root of `dile-rating-scale-question` (the option element only draws the circle), or `role="radiogroup"` / `role="radio"` with `aria-checked` and roving `tabindex`. Keep the `fieldset` and the `legend` with the `label` that it already has.

## Constraints

- No major needed: `name`, `value`, `element-changed` and the CSS custom properties stay the same. The `@internal` option element can change.
- The `el` getter of the question (the control the browser points to on a validation error) reads the inner input of the first option, and `doSelection()` sets `selected` in each option: update them.
- The options in the middle have no text (`getOptions()` only labels the ends and the neutral one): give every radio an accessible name.
- `disabled` is only checked when the value changes: disable the radios too.
- Update `rating-scale-question.spec.js` (keyboard, roles) and the docs.
