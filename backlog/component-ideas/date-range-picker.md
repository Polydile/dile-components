# Date range picker

> **Prerequisite (done):** `dile-calendar` (`packages/utils/components/datepicker/src/DileCalendar.js`) is now our own Lit + `Intl` calendar, no longer based on `LionCalendar`, and it already supports range selection: `selection="range"`, the `rangeStart` / `rangeEnd` properties, the `user-selected-range-changed` event (`detail: { start, end }`), the `range-start`, `range-end`, `in-range` and `range-preview` day attributes with their `--dile-calendar-range-*` custom properties, a hover / keyboard preview and a live region that announces the range. See `docs/components/dile-calendar.md`. Build this component on top of it.

## Idea

A form component to select a start date and an end date in a calendar, with optional predefined ranges and validation.

## Problem it solves

The catalog already has a single date picker (`dile-datepicker` in `@dile/utils`), but no specialized control for intervals. Two separate date fields don't give the user a joint view of the range, and every application has to implement the selection and validation rules itself.

## Proposed behavior

- Select the start and the end of the range in a calendar (the range mode of `dile-calendar`).
- Show the selected range clearly, including the interval between both dates.
- Optional quick ranges, like "Today", "Last 7 days" or "This month".
- Limits such as minimum and maximum date, and disabled dates (already in the calendar: `minDate`, `maxDate`, `disableDates`). Decide whether a range may contain days disabled by `disableDates` (the calendar allows it today; only the start and the end must be enabled).
- First day of the week and localized texts (the calendar already has `firstDayOfWeek`, `locale` and `messages`).
- Expose the range as a coherent value (start and end) and notify changes with an event. Decide the text format of the value (for example two dates in the format of the locale joined by a separator, or two hidden ISO values) and how it integrates with `DileForm` (`getValidationError()`, `isEmpty()`), following the frontend validation design in `AGENTS.md`.
- Selecting the end before the start: the calendar already swaps the dates.

## Pending in the calendar

- **Several visible months** (`visibleMonths`): a range picker usually shows two months side by side. The grid is rendered by `renderGrid()` for the month of `centralDate`; supporting several months needs a header per month (or a shared one) and keyboard navigation that crosses months coherently. Not implemented yet.

## Use cases

- Report and dashboard filters by period.
- Bookings and stay planning.
- Searching transactions or activity between dates.

## Scope limits

It should focus on selecting intervals and complement the single date picker, not replace it. Selecting multiple non-contiguous dates and editing complex recurrence rules could stay out of a first version.

## Accessibility

The calendar must be navigable with the keyboard, announce the start, the end and the selected interval, and not rely only on color to show the range (the calendar already does this). The fields or controls must have accessible labels and the disabled limits must be communicated properly.

## Suggested initial scope

A popup calendar with month navigation, start and end selection, minimum and maximum limits, localization and an event with both dates. Quick ranges can be optional.
