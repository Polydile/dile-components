# Calendar-only mode for dile-datepicker

## Context

`dile-datepicker` lives in `packages/utils/components/datepicker/` (`src/DileDatepicker.js`), with its test in `datepicker.spec.js`, its docs in `docs/components/dile-datepicker.md` and its demo in `demos/utils/dile-datepicker.html`. It extends `DileInputIcon` (`@dile/ui`): the user can type the date in the input, or choose it in the calendar opened by an icon button placed **outside** the input.

`dile-date-range-picker` (`src/DileDateRangePicker.js`, same folder) already works the other way: the field is a button that looks like an input, with the icon **inside**. Clicking anywhere on it opens the calendar, and nothing can be typed.

## Problem

Typing lets people write dates in formats the app doesn't want. `validateDate` reports them afterwards, but doesn't prevent them.

`readonly` is not the solution. It blocks typing and the calendar button still works, but a readonly field is skipped by the validation (`DileNativeValidity` and `DileForm`), so `required`, `minDate`... would not be checked. The icon also stays outside.

## Proposal

A boolean property in `dile-datepicker`, `false` by default, so nothing changes for the current users. Suggested name: `calendarOnly` (to be decided). When it is set:

- The date can't be typed or pasted, only chosen in the calendar.
- The calendar icon is inside the field, at the end, like in `dile-date-range-picker`. Both fields should look the same side by side.
- A click anywhere on the field opens the calendar, not only on the icon.
- The field is still validated (`required`, `minDate`, `maxDate`, `disableDates`), and works the same in native forms and in a `DileForm`.

## Implementation notes

- Reuse the trigger of `dile-date-range-picker` (`triggerTemplate`, `_onTriggerKeydown()` and the `.trigger` styles): a `<button role="combobox" aria-haspopup="dialog">` that opens with click, Enter, Space, ArrowDown and ArrowUp. Consider extracting it to a shared module instead of copying it.
- `renderIconButton()` wraps only the icon button in the `dile-menu-overlay`. In this mode the overlay has to wrap the whole field, so override the field template, not only the button.
- Code that looks for the native input or for `.input-icon-btn` (`focus()`, the validity anchor, the focus return in `overlayClosedHandler()`, the `for="textField"` of the label) has to work with the new trigger.
- Show the text of `computeValue(value)`, or the placeholder when it is empty. Both formats of `valueFormat` must work.
- Default alignment: the overlay uses `under_right` / `center`, meant for the small icon button. The range picker uses `under_left` / `bottom`, which fits a full-width trigger. Keep the values set by the developer.
- `disabled` and a `<fieldset disabled>` don't open the calendar. Decide what `readonly` does together with this mode: not opening it is the expected behavior.
- `icon`, `tooltip`, `iconLabel`, `addonStart`, `addonEnd` and `dile-input-icon-clicked` come from the base classes. Decide and document which ones apply in this mode.
- `dile-enter-pressed` comes from the input, and here Enter opens the calendar.

### Clearing the date

Today the only way to empty the field is to delete the text, so in this mode an optional date could not be removed once chosen. Add a clear button, like the one in the footer of the range picker (`footerTemplate`, texts in `date-range-messages.js`), hidden when the field is `required`.

## Other components affected

- `dile-datetimepicker` extends `DileDatepicker`, so it inherits the property. Make it work there too, with its own icon and the accept button, or document that it is not supported.
- The `date` filter of the CRUD (`packages/crud/components/ui/src/DileCrudFiltersForm.js`) renders a `dile-datepicker` and commits the value on `focusout` and `dile-enter-pressed`. Optionally, let the filter config enable this mode, checking that the value is committed when a date is chosen or cleared.

Update the tests, the docs pages, the demo, the JSDoc and the `CHANGELOG.md` of `@dile/utils` together with the change.
