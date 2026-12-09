# dile-rating: improvements

## Context

`dile-rating` lives in `packages/ui/components/rating/`: `src/DileRating.js` (the rating) and `src/DileStar.js` (`dile-star`, marked `@internal`, one star rendered with `dile-icon` and the `starIcon` / `starHalfIcon` / `starBorderIcon` icons of `@dile/icons`). Tests: `rating.spec.js` and `star.spec.js`. Docs: `docs/components/dile-rating.md`. Demo: `demos/ui/dile-rating.html`. Update the tests, docs, demo and JSDoc (custom elements manifest) together with any change. In @dile/ui 4.0 `disableChanges` was renamed to `readonly` (reflected).

The bugs of the original review are fixed: the stars are computed in `render()` from `value` / `_temporalValue` (no timeout), the hover preview is ignored with `readonly` and ends whenever `value` changes, values are clamped to `0..5` (`null` / `NaN` show as `0`), and the rounding thresholds are symmetric by default (0.25 / 0.75) and configurable with `halfThreshold` / `fullThreshold`.

## Improvements

### High priority

- **Accessibility** (none today: no keyboard, no focus, no roles or labels):
  - Interactive: `role="slider"` (or a `radiogroup`) with `aria-valuenow` / `aria-valuemin` / `aria-valuemax` / `aria-valuetext`, `tabindex="0"`, arrow keys to change the value, Home / End, a visible `:focus-visible` style, and a way to set an accessible label.
  - Read-only: `role="img"` with an `aria-label` like "3 of 5" (translatable through the i18n of `@dile/ui`).
- **Form field support**, like `dile-rating-scale-question`: `DileEmitChange`, `DileNativeValidity`, `formAssociated`, `name`, `required`, `errored` / `message`, and `isEmpty()` returning `true` for `0`. Respect the frontend validation design in `AGENTS.md` (no imports of `@dile/validation`; fields report, the form shows errors). Keep `dile-rating-selected` for backward compatibility.
- **Keyboard tests** once keyboard support exists (star fills, hover preview and `readonly` are already covered in `rating.spec.js`).

### Medium priority

- `max` property instead of a fixed 5 stars (the clamp in `normalizeValue()` and the loop in `generateValuesArray()` use 5).
- `allowClear`: clicking the selected star again resets to `0`. Today a rating cannot be removed once set.
- Optional half-star selection (left half of a star selects `n - 0.5`).
- `reflect: true` on `value` so it can be used in CSS selectors.
- The event is `dile-rating-selected`, where the form fields of the library use `-changed`. With form field support, dispatch `element-changed` (through `DileEmitChange`) and keep `dile-rating-selected`.

### Low priority

- Use `pointerenter` / `pointerleave` instead of mouse events so touch and mouse behave the same. Today a tap emulates `mouseenter` without `mouseleave`; the preview no longer gets stuck because it ends when `value` changes, but a tap on the already selected star still leaves `_temporalValue` set.
- `DileStar` default `value` is `0.4` (a half star); default to `0`.
- `--dile-rating-hover-color` to tell the hover preview apart from the saved value.
