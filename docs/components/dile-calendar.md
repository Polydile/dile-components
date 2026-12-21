---
title: Calendar
package: '@dile/utils'
element: '&lt;dile-calendar&gt;'
status: stable
summary: Localized, keyboard-accessible month calendar to select a single date or a range of dates, with date limits, disabled days and month and year wheels.
tags: forms
---

# dile-calendar

Web Component that shows a month calendar to select a date or a range of dates. It is the calendar used inside [dile-datepicker](/components/dile-datepicker/), [dile-datetimepicker](/components/dile-datetimepicker/) and [dile-date-range-picker](/components/dile-date-range-picker/), and it can also be used on its own, for example inline in a page or in a custom picker.

The names of the months and days and the texts for assistive technologies come from the `Intl` API of the browser, so the calendar has no external dependencies.

## Installation

```bash
npm i @dile/utils @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/utils/components/datepicker/calendar.js';
```

Use the component.

```html
<dile-calendar></dile-calendar>
```

Listen to the selection of the user:

```javascript
calendar.addEventListener('dile-calendar-date-selected', (e) => {
  console.log(e.detail.selectedDate); // Date
});
```

## Range selection

With `selection="range"` the calendar selects a range of dates (for a form field with a popup calendar and quick ranges, use [dile-date-range-picker](/components/dile-date-range-picker/)):

- The first click (or **Enter** / **Space**) sets the start of the range and the second one sets the end. If the second day is before the first one, the dates are swapped. A third click starts a new range.
- While the end is being chosen, the days between the start and the day under the pointer (or the focused day) are shown as a preview.
- The start and the end have their own shape (rounded on their outer side) and bold text, so the range doesn't depend only on color. The days get the `range-start`, `range-end`, `in-range` and `range-preview` attributes.
- Each day of the selected range says for assistive technologies whether it is the start, the end or inside the range, and a live region announces the selection, for example "Selected range: 3–10 March 2024".
- The days disabled by `disableDates` can be inside a range, but they can't be its start or end.

```html
<dile-calendar selection="range"></dile-calendar>
```

```javascript
calendar.addEventListener('dile-calendar-range-selected', (e) => {
  const { start, end } = e.detail; // end is null until the second day is chosen
});
```

## Several months and outside days

By default the calendar shows one month, including the last days of the previous month and the first ones of the next month (the outside days) to fill the weeks. Two options change that:

- `hideOutsideDays` leaves those cells empty, so the grid only shows the days of its month. The empty cells are hidden from assistive technologies, and the focus never lands on them: moving with the keyboard to a day of another month shows that month.
- `visibleMonths` shows several consecutive months side by side, each one with its title. The outside days are always hidden with more than one month, so no day is shown twice.

```html
<dile-calendar visibleMonths="2" selection="range"></dile-calendar>
<dile-calendar hideOutsideDays></dile-calendar>
```

With several months:

- Only one day of all the grids is in the tab order. The arrow keys, **Page Up** / **Page Down** and **Home** / **End** move from one month to the next one, and the visible months only change when the focused day leaves them.
- The previous / next month buttons move the months one by one (the year buttons, twelve months), and they are disabled when the next month would be completely out of `minDate` / `maxDate`. The header shows the first visible month, and the month and year columns change it.
- `goToDate(date)` shows the month of the date as the first one. The calendar doesn't show months completely after `maxDate` or before `minDate` when it can avoid it: with `maxDate` in March and two months, it shows February and March.
- The range selection, its preview and its announcements work across the months.
- The calendar doesn't decide the number of months by the screen width: give it room, or let [dile-date-range-picker](/components/dile-date-range-picker/#two-months) do it.

## Localization

The calendar uses its `locale` property or, without it, the language of the page: the closest `lang` attribute (or a `DileForm` with `language`), [`setDefaultLanguage()`](/validation/messages/#language-of-the-messages) of `@dile/ui`, the `lang` of the document, or `en-GB` when there is none. The language in use is in the `resolvedLocale` getter. The built-in texts (navigation buttons, unavailable days, range announcements) are available in English, Spanish, Catalan, French, German, Italian, Dutch, Polish, Romanian, Bulgarian, Czech, Hungarian, Russian, Slovak, Turkish, Ukrainian and Chinese. Change any of them with the `messages` property:

```javascript
calendar.messages = {
  defaultDisabledDate: 'We are closed that day.',
  rangeSelected: 'Your stay: {range}.',
};
```

The keys are `nextMonth`, `previousMonth`, `nextFullYear`, `previousFullYear`, `defaultDisabledDate`, `beforeDisabledDate`, `afterDisabledDate` (`{date}` is the limit date), `rangeStart`, `rangeEnd`, `inRange`, `rangeStartSelected` (`{date}`) and `rangeSelected` (`{range}`).

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `selection` | `String` | `"single"` | `"single"` to select one date, `"range"` to select a range of dates. |
| `selectedDate` | `Date` | `undefined` | Selected date in single mode. Only settable from JavaScript. |
| `rangeStart` | `Date` | `null` | Start of the range in range mode. Only settable from JavaScript. |
| `rangeEnd` | `Date` | `null` | End of the range in range mode (`null` while it is being chosen). Only settable from JavaScript. |
| `centralDate` | `Date` | today | Day that has the focus and whose month is shown. Without one of its own, the calendar starts on the selected date. It is always moved to an enabled date when the limits change. |
| `minDate` | `Date` | January 1 of year 1 | First selectable date. Empty or invalid values go back to the default. |
| `maxDate` | `Date` | no limit | Last selectable date. |
| `disableDates` | `Function` | `() => false` | `(date) => boolean`, returns `true` for the days that can't be selected. |
| `firstDayOfWeek` | `Number` | `0` | First day of the week: `0` is Sunday, `1` is Monday... |
| `weekdayHeaderNotation` | `String` | `"short"` | Weekday names in the header: `"long"`, `"short"` or `"narrow"`. |
| `locale` | `String` | Language of the page or `en-GB` | Language of the calendar, for example `"es-ES"`. |
| `minYear` | `Number` | current year - 100 | First year of the year column of the month and year selection. |
| `maxYear` | `Number` | current year + 100 | Last year of the year column. |
| `monthYearAcceptLabel` | `String` | `"OK"` | Accessible label of the check button that closes the month and year columns. |
| `messages` | `Object` | `{}` | Texts that replace the built-in ones (see Localization). |
| `visibleMonths` | `Number` | `1` | Number of consecutive months shown side by side (1 to 12). With more than one, the outside days are hidden. |
| `hideOutsideDays` | `Boolean` | `false` | Leaves empty the cells of the days of the previous and next months. |

## Methods

- **goToNextMonth()**, **goToPreviousMonth()**, **goToNextYear()**, **goToPreviousYear()**: show another month, keeping the day when possible and never going out of `minDate` / `maxDate`.
- **goToDate(date)**: shows the month of the date (today by default), or of the nearest enabled date. With several visible months, that month is the first one.
- **focusDate(date)**: shows the date and moves the focus to it.
- **focusCentralDate()**: moves the focus to the `centralDate`.
- **focusSelectedDate()**: moves the focus to the selected date (the start of the range in range mode).
- **initCentralDate()**: goes back to the selected date, or to the initial date, and focuses it.
- **isEnabledDate(date)**: returns `true` when the day can be selected.
- **findNearestEnabledDate(date)**, **findNextEnabledDate(date)**, **findPreviousEnabledDate(date)**: search an enabled date up to 750 days around the date. When there is none, they return the date moved inside `minDate` / `maxDate`.
- **openMonthYearPicker(column)**: shows the month and year columns and focuses `'month'` or `'year'` (default).
- **closeMonthYearPicker()**: goes back to the days.

The getters `monthYearPickerOpened`, `focusedDate` (the focused day, or `null`) and `visibleMonthDates` (the first day of each visible month) are read-only.

### Customizing the days

Subclasses can override **renderDayContent(day)** to add marks to the days (holidays, events...), or **renderDay(day)** to change the whole cell. `day` has the `date`, `dayNumber` and the flags `today`, `selected`, `disabled`, `currentMonth`, `previousMonth`, `nextMonth` (relative to the month of its grid), `hidden` (an outside day that is not shown), `rangeStart`, `rangeEnd`, `inRange` and `rangePreview`. `createDay(date, monthDate)` receives the month of the grid, and **renderMonthGrid(monthDate, index, withTitle)** renders the grid of each month.

```javascript
import { html } from 'lit';
import { DileCalendar } from '@dile/utils/components/datepicker/index.js';

class HolidayCalendar extends DileCalendar {
  renderDayContent(day) {
    return html`${super.renderDayContent(day)}${isHoliday(day.date) ? html`<span class="holiday">•</span>` : ''}`;
  }
}
```

## Events

- **dile-calendar-date-selected**: single mode. Dispatched when the user selects a day (not when `selectedDate` is set from code). `detail`: `{ selectedDate }`. Up to version 3 it was `user-selected-date-changed`: the old name is still dispatched during 4.x (deprecated) and will be removed in the next major version.
- **dile-calendar-range-selected**: range mode. Dispatched when the user selects the start or the end of the range. `detail`: `{ start, end }`, where `end` is `null` after the first day. Up to version 3 it was `user-selected-range-changed`: the old name is still dispatched during 4.x (deprecated) and will be removed in the next major version.

## CSS Custom Properties

The calendar has the `--dile-calendar-*` custom properties listed in [dile-datepicker](/components/dile-datepicker/#css-custom-properties). In addition, for the range mode:

Custom property | Description | Default
----------------|-------------|---------
--dile-calendar-range-background-color | Background of the days inside the range | --dile-primary-color at 18% or #2563eb at 18%
--dile-calendar-range-edge-background-color | Background of the start and end days | --dile-primary-color or #2563eb
--dile-calendar-range-edge-text-color | Text color of the start and end days | --dile-on-primary-color or #fff
--dile-calendar-range-edge-border-radius | Radius of the outer side of the start and end days | 50%
--dile-calendar-range-preview-background-color | Background of the days of the preview | --dile-primary-color at 10% or #2563eb at 10%
--dile-calendar-months-gap | Space between the months when several are visible | 1rem
--dile-calendar-month-title-font-size | Font size of the title of each month when several are visible | 0.95em

### Dark mode

The calendar can be shown in dark mode only with custom properties. Set the background and the text color of each kind of day together, so they always match. Today is marked with a ring inside the day, the selected day with a fill, and the focused day with an outline outside it: give the ring, the focus and the hover border different colors, so they are not confused. The panel of `dile-datepicker`, `dile-datetimepicker` and `dile-date-range-picker` takes its colors from [dile-menu-overlay](/components/dile-menu-overlay/), which can be different in each place: for example, inside the filters of [dile-crud](/crud/crud-component/) it has the ones of `--dile-crud-menu-background-color` and `--dile-crud-menu-color`. Set `--dile-calendar-panel-background-color` and `--dile-calendar-panel-text-color`, and the panel is the same everywhere.

```css
.dark-theme {
  --dile-calendar-panel-background-color: #1f2937;
  --dile-calendar-panel-text-color: #e5e7eb;
  --dile-calendar-day-background-color: rgba(255, 255, 255, 0.06);
  --dile-calendar-day-text-color: #f3f4f6;
  --dile-calendar-day-hover-border-color: #9ca3af;
  --dile-calendar-day-focus-border-color: #fbbf24;
  --dile-calendar-today-border-color: #93c5fd;
  --dile-calendar-selected-background-color: #93c5fd;
  --dile-calendar-selected-text-color: #0b1220;
  --dile-calendar-out-day-text-color: #f3f4f6;
  --dile-calendar-disabled-day-background-color: transparent;
  --dile-calendar-disabled-day-text-color: #7f8a9b;
  --dile-calendar-nav-buttons-color: #e5e7eb;
  --dile-calendar-range-background-color: rgba(147, 197, 253, 0.22);
  --dile-calendar-range-edge-background-color: #93c5fd;
  --dile-calendar-range-edge-text-color: #0b1220;
  --dile-calendar-range-preview-background-color: rgba(147, 197, 253, 0.12);
  --dile-datepicker-clear-color: #93c5fd;
  --dile-date-range-picker-clear-color: #93c5fd;
}
```

The [Theme Builder](/theme-builder/) adds these properties to your dark theme, calculated from your palette.

`dile-calendar` has no panel: when you use it on its own, set the background and the text color in its container. The days of the previous and next months are shown at 60% opacity, so they need a lighter color than the one you want to see.

## Accessibility

- The days are a `role="grid"` with a single focusable day (`tabindex="0"`). The arrow keys move by day and week, **Page Up** / **Page Down** change the month (with **Alt** or **Shift**, the year), **Home** / **End** go to the first and last day of the week, and **Enter** / **Space** select the day. The focus never goes out of `minDate` / `maxDate`.
- Each day has a hidden text with the full date and, when it can't be selected, the reason.
- The selected day, and the days of the selected range, have `aria-pressed="true"`; today has `aria-current="date"`.
- In the month and year columns, **Enter** or **Escape** go back to the days. Escape only closes the columns (its event doesn't propagate), so a datepicker that contains the calendar stays open.

## dile-calendar demos

### Single date

```html:preview
<script type="module">
  import '@dile/utils/components/datepicker/calendar.js';
  const calendar = document.getElementById('singleCalendar');
  calendar.addEventListener('dile-calendar-date-selected', (e) => {
    document.getElementById('singleCalendarResult').textContent = e.detail.selectedDate.toDateString();
  });
</script>
<dile-calendar id="singleCalendar" firstDayOfWeek="1" style="max-width: 340px;"></dile-calendar>
<p>Selected: <span id="singleCalendarResult">none</span></p>
```

### Today and the selected day

Today has a ring and its number in bold; the selected day is filled. When today is also the selected day, it has both: the fill and a ring inside it.

```html:preview
<script type="module">
  const inTwoDays = new Date();
  inTwoDays.setDate(inTwoDays.getDate() + 2);
  document.getElementById('todayAndSelected').selectedDate = inTwoDays;
  document.getElementById('todaySelected').selectedDate = new Date();
</script>
<div style="display: flex; gap: 1.5rem; flex-wrap: wrap;">
  <dile-calendar id="todayAndSelected" firstDayOfWeek="1" style="max-width: 340px;"></dile-calendar>
  <dile-calendar id="todaySelected" firstDayOfWeek="1" style="max-width: 340px;"></dile-calendar>
</div>
```

### Range of dates

From today, with Sundays disabled.

```html:preview
<script type="module">
  const calendar = document.getElementById('rangeCalendar');
  calendar.minDate = new Date();
  calendar.disableDates = (date) => date.getDay() === 0;
  calendar.addEventListener('dile-calendar-range-selected', (e) => {
    const { start, end } = e.detail;
    document.getElementById('rangeCalendarResult').textContent = end
      ? `${start.toDateString()} - ${end.toDateString()}`
      : `${start.toDateString()} - choose the end date`;
  });
</script>
<dile-calendar id="rangeCalendar" selection="range" firstDayOfWeek="1" style="max-width: 340px;"></dile-calendar>
<p>Range: <span id="rangeCalendarResult">none</span></p>
```

### Two months

```html:preview
<dile-calendar selection="range" visibleMonths="2" firstDayOfWeek="1" style="max-width: 640px;"></dile-calendar>
```

### Without outside days

```html:preview
<dile-calendar hideOutsideDays firstDayOfWeek="1" style="max-width: 340px;"></dile-calendar>
```

### Dark

```html:preview
<style>
  .dark-calendar {
    max-width: 340px;
    border-radius: 5px;
    background-color: #1f2937;
    color: #e5e7eb;
    --dile-calendar-day-background-color: rgba(255, 255, 255, 0.06);
    --dile-calendar-day-text-color: #f3f4f6;
    --dile-calendar-day-hover-border-color: #9ca3af;
    --dile-calendar-day-focus-border-color: #fbbf24;
    --dile-calendar-today-border-color: #93c5fd;
    --dile-calendar-selected-background-color: #93c5fd;
    --dile-calendar-selected-text-color: #0b1220;
    --dile-calendar-out-day-text-color: #f3f4f6;
    --dile-calendar-disabled-day-background-color: transparent;
    --dile-calendar-disabled-day-text-color: #7f8a9b;
    --dile-calendar-nav-buttons-color: #e5e7eb;
  }
</style>
<div class="dark-calendar">
  <dile-calendar id="darkCalendar" firstDayOfWeek="1"></dile-calendar>
</div>
<script type="module">
  const darkCalendar = document.getElementById('darkCalendar');
  darkCalendar.disableDates = (date) => date.getDay() === 0;
</script>
```

### Styled range in another language

```html:preview
<style>
  .styled-range {
    max-width: 340px;
    --dile-calendar-range-edge-background-color: #6d3d6c;
    --dile-calendar-range-background-color: #ead7e9;
    --dile-calendar-range-edge-border-radius: 8px;
  }
</style>
<dile-calendar class="styled-range" selection="range" locale="es-ES" firstDayOfWeek="1" weekdayHeaderNotation="narrow"></dile-calendar>
```
