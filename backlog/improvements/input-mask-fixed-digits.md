# dile-input-mask: digits and letters as fixed text of the mask

## Problem

A mask with fixed digits, like a phone prefix, corrupts the value. With `mask="+34 000 000"`:

- Typing `612` gives `value = "342314"` and shows `+34 342 314`, instead of `612` and `+34 612`.
- With `value="612345"`, Backspace at the end gives `346123` instead of `61234`.

The component rebuilds the value from the text of the input with `getCleanValue()` (`packages/ui/components/input/src/MaskPattern.js`), which keeps every letter and digit, also the ones the mask added. Fixed letters have the same problem in masks that accept letters.

Besides, `A`, `a`, `X`, `x` and `0` can't be fixed text, because they are positions and there is no way to escape them (`Ext 000`, `+30 000`).

## Proposal

1. Remove the fixed text by its position: compare the text of the input with the previous `maskedValue` (or walk the mask) to know which characters were added by the mask, in `_input()` and `restoreCursorPosition()` of `src/DileInputMask.js`. A pasted text can come with the prefix or without it: decide and document.
2. Allow escaping a character of the mask, e.g. `\0` or `\A` (the usual syntax of other mask libraries).

## Constraints

- `value` never includes the fixed text, like today.
- Keep the current behavior of Backspace on separators (see the "deleting separators" tests of `input-mask.spec.js`) and the filter of letters in masks of digits.
- Leave `dile-input-number-mask` as it is: it has the same problem, but it is deprecated.
- Tests with real keys (`userEvent.keyboard`): typing, deleting in the middle, pasting with and without the prefix. Update `docs/components/dile-input-mask.md` (Mask Syntax, and the note about fixed letters in the migration section).
