# dile-calendar and dile-date-range-picker: several visible months

## Problem

`dile-date-range-picker` (`packages/utils/components/datepicker/src/DileDateRangePicker.js`)
shows one month at a time, because `dile-calendar` (`src/DileCalendar.js`) only renders one.
Range pickers usually show two months side by side, so a range that crosses the end of a
month (a stay from 28 March to 4 April) can be seen and selected without navigating.

## Proposal

Add a `visibleMonths` property (default `1`) to `dile-calendar`, and pass it from
`dile-date-range-picker` (and optionally from `dile-datepicker`).

## Constraints and notes

- The grid is rendered by `renderGrid()` for the month of `centralDate`. Several months need
  one grid per month, with a header per month (or one shared navigation with a title per grid).
- Only one day of all the grids may be in the tab order (`tabindex="0"`). The arrow keys,
  Page Up / Page Down and Home / End must cross from one grid to the next coherently, and
  the visible window must move only when the focused day leaves it.
- The previous / next arrows move the window by one month. The month and year layer
  (`__renderMonthYearLayer()`) sets the first visible month.
- The range attributes (`range-start`, `in-range`...), the hover / keyboard preview and the
  live region must keep working across the grids. Days of the next / previous month shown
  as filler in a grid must not duplicate the selection marks of the grid that owns them.
- Responsive: on narrow screens two months don't fit in the popup
  (`--dile-date-range-picker-width`), so the picker could fall back to one month with a
  media query or a `ResizeObserver`.
- Update `docs/components/dile-calendar.md`, `docs/components/dile-date-range-picker.md`,
  the demos and `calendar.spec.js` / `date-range-picker.spec.js`.
