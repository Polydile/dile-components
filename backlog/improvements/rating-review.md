# dile-rating: bugs and improvements

## Context

`dile-rating` lives in `packages/ui/components/rating/`: `src/DileRating.js` (the rating) and `src/DileStar.js` (`dile-star`, marked `@internal`, one star rendered with `dile-icon` and the `starIcon` / `starHalfIcon` / `starBorderIcon` icons of `@dile/icons`). Tests: `rating.spec.js` and `star.spec.js`. Docs: `docs/components/dile-rating.md`. Demo: `demos/ui/dile-rating.html`. Update the tests, docs, demo and JSDoc (custom elements manifest) together with any change. In @dile/ui 4.0 `disableChanges` was renamed to `readonly` (reflected); none of the bugs below were fixed then.

This review was made by reading the code; the bugs were not reproduced in a browser.

## Bugs

1. **All stars flash full on first render.** `_starValues` starts as `[1,1,1,1,1]` and is only recomputed in `updated()` through `setTimeout(() => this.updateStarValues(), 100)`. For about 100 ms the component shows 5 full stars (e.g. `value="2"` shows 5 orange stars, then 2). It also adds an extra render on each change and makes the visible stars hard to assert in tests. Fix: compute the star fills in `render()` (or `willUpdate`) from `value` / `_temporalValue`, no timeout, and drop `_starValues` as state.
2. **Hover changes the color in read-only mode.** `starEnter()` sets `_temporalValue` even with `readonly`. With `value=0` and `readonly`, hovering removes the `undefined` class and the stars turn from grey to orange. Fix: ignore `starEnter` when `readonly`.
3. **Values out of range are not handled.** `value="7"`, negative values, `NaN` (non-numeric attribute) or `null` (attribute removed; Lit's Number converter returns `null`) do not get the `undefined` class and render empty stars in the active color. Fix: clamp to `0..max` and treat `null` / `NaN` as `0`.
4. **Rounding does not match the docs.** The docs say values round to the nearest empty / half / full star, but `DileStar` uses `halfBreak = 0.25` and `completeBreak = 0.6`, so `2.65` shows 3 stars instead of 2.5. Either use symmetric thresholds (0.25 / 0.75) or document the real behavior.
5. **Hover preview gets stuck on touch devices.** Tapping emulates `mouseenter` but `mouseleave` never fires, so `_mouseInside` stays `true` and the stars keep showing `_temporalValue` even if `value` later changes programmatically.
6. **Docs errors** (`docs/components/dile-rating.md`): copy-paste sentence "using the same dile-button CSS Custom Properties"; typos "wich", "posibility"; duplicated id `rating2` in two previews; summary says "1-5" although `0` (undefined) is valid.
7. **Demo** (`demos/ui/dile-rating.html`): listens for `dile-rating-selected` on the read-only rating, where it never fires.

## Improvements

### High priority

- **Accessibility** (none today: no keyboard, no focus, no roles or labels):
  - Interactive: `role="slider"` (or a `radiogroup`) with `aria-valuenow` / `aria-valuemin` / `aria-valuemax` / `aria-valuetext`, `tabindex="0"`, arrow keys to change the value, Home / End, a visible `:focus-visible` style, and a way to set an accessible label.
  - Read-only: `role="img"` with an `aria-label` like "3 of 5" (translatable through the i18n of `@dile/ui`).
- **Form field support**, like `dile-rating-scale-question`: `DileEmitChange`, `DileNativeValidity`, `formAssociated`, `name`, `required`, `errored` / `message`, and `isEmpty()` returning `true` for `0`. Respect the frontend validation design in `AGENTS.md` (no imports of `@dile/validation`; fields report, the form shows errors). Keep `dile-rating-selected` for backward compatibility.
- **Tests of the visible output**: star fills for integer and float values, hover preview, `readonly` (no events, no color change on hover), keyboard. Bug 1 must be fixed first.

### Medium priority

- `max` property instead of a fixed 5 stars.
- `allowClear`: clicking the selected star again resets to `0`. Today a rating cannot be removed once set.
- Optional half-star selection (left half of a star selects `n - 0.5`).
- `reflect: true` on `value` so it can be used in CSS selectors.
- The event is `dile-rating-selected`, where the form fields of the library use `-changed`. With form field support, dispatch `element-changed` (through `DileEmitChange`) and keep `dile-rating-selected`.

### Low priority

- Use `pointerenter` / `pointerleave` instead of mouse events so touch and mouse behave the same (related to bug 5).
- `DileStar` default `value` is `0.4` (a half star); default to `0`.
- `--dile-rating-hover-color` to tell the hover preview apart from the saved value.
