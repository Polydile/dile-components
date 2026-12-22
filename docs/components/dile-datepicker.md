---
title: Datepicker
package: '@dile/utils'
element: '&lt;dile-datepicker&gt;'
status: stable
summary: Localized date input with an integrated calendar, touch-friendly month and year wheels, and keyboard-accessible navigation.
keywords: date, calendar, date input
tags: forms
---

# dile-datepicker

Web Component to create an input date form element with a datepicker, based on the [dile-calendar](/components/dile-calendar/) component and the [dile-input-icon](/components/dile-input-icon) element. To select a start and an end date, use [dile-date-range-picker](/components/dile-date-range-picker/).

## Installation

```bash
npm i @dile/utils @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/utils/components/datepicker/datepicker.js';
```

Use the component.

```html
<dile-datepicker name="date" label="date"></dile-datepicker>
```

## Localization

The component is localized automatically to the lang declared on the HTML tag, or to `en-GB` when the page has none:

```html
<html lang="es">
```

To use another language in a single datepicker, set its `locale` property. It changes the calendar (month and weekday names) and the format of the text value: with `locale="es-ES"` the value is written and read as `DD/MM/YYYY`.

```html
<dile-datepicker label="Fecha" locale="es-ES"></dile-datepicker>
```

The text value is a numeric date in the order of the locale, with 2-digit days and months and 4-digit years (years before 1000 are padded with zeros, like `05/03/0850`). When reading typed dates:

- Any separator but letters and digits is accepted (`5/3/2024`, `5-3-2024`, `5.3.2024`).
- Years with 1 or 2 digits are read as 2000-2049 (under 50) or 1950-1999 (50 and over): `5/3/24` is 2024 and `5/3/75` is 1975.
- Years with 3 or 4 digits are read as they are: `05/03/0850` is year 850.
- `YYYY-MM-DD` values are always accepted.

The texts of the calendar for assistive technologies (navigation buttons, unavailable days) can be changed with `calendarMessages`, as described in [dile-calendar](/components/dile-calendar/#localization).

## Format of the value

By default `value` is the text shown in the field, so it depends on the locale. Set `valueFormat="iso"` to get the same date always as `YYYY-MM-DD`, the format that most APIs expect. The user still sees and types the date in the format of the locale.

```html:preview
<script type="module">
  import '@dile/utils/components/datepicker/datepicker.js';
  const isoDatepicker = document.getElementById('isoDatepicker');
  const isoOutput = document.getElementById('isoDatepickerValue');
  const showIsoValue = () => { isoOutput.textContent = isoDatepicker.value; };
  isoDatepicker.addEventListener('element-changed', showIsoValue);
  showIsoValue();
</script>
<dile-datepicker id="isoDatepicker" name="hired_at" label="Start date" valueFormat="iso" value="2026-12-25"></dile-datepicker>
<p>Value: <code id="isoDatepickerValue"></code></p>
```

With `valueFormat="iso"`:

- The ISO date is used everywhere the value is: the `value` property, the `element-changed` event, the data of a native form and `getData()` of a [DileForm](/mixins/dile-form-mixin/).
- The value can be set as `YYYY-MM-DD`, with a time after it that is ignored (`2026-12-25T00:00:00.000000Z`, without changing the day because of the time zone), or in the format of the locale.
- A text that is not a valid date stays in `value` as it was typed, so the [validation](#validating-typed-dates) reports it instead of sending an empty date.
- When the field loses the focus, a valid date is shown in the format of the locale, also without `validateDate`.

`dile-datetimepicker` has its own format, with the time, and ignores this property.

## Choosing the date only in the calendar

Add the `calendarOnly` attribute when the date must not be typed, so nobody can write it in a wrong format. The field looks like the one of [dile-date-range-picker](/components/dile-date-range-picker/): a button with the calendar icon inside, and a click anywhere on it opens the calendar.

```html:preview
<dile-datepicker label="Delivery date" name="delivery" calendarOnly></dile-datepicker>
```

With `calendarOnly`:

- The calendar has a button at the bottom to clear the date. It is not shown when the field is empty or `required`.
- The field is validated like the normal one (`required`, `minDate`, `maxDate`, `disableDates`), in native forms and in a [DileForm](/mixins/dile-form-mixin/). `validateDate` only checks the date when the user chooses or clears it.
- With `readonly` the field can get the focus and its value is sent, but the calendar doesn't open. With `disabled`, neither.
- The calendar opens under the field, aligned to its start, unless you set `horizontalAlign` or `verticalAlign`.
- `icon`, `addonStart` and `addonEnd` work as usual. `tooltip`, `iconLabel` and `onIconClick` have no effect, and `dile-input-icon-clicked` is not dispatched, because there is no icon button.
- `dile-enter-pressed` is not dispatched: Enter opens the calendar.

The texts are in English, Spanish, Catalan, French or German, depending on the language of the field. Change them with `placeholder` or with the `messages` property:

```javascript
datepicker.messages = {
  placeholder: 'Choose a day',
  dialogLabel: 'Delivery calendar',
  clear: 'Remove the date',
};
```

`dile-datetimepicker` also has this property.

## Limiting the selectable dates

Use `minDate` and `maxDate` to set the first and last dates that can be selected in the calendar. Days outside the range are disabled, the navigation arrows stop at the limits, the calendar opens on an allowed month, and the month and year columns only offer allowed values.

```html
<dile-datepicker label="Booking date" minDate="2026-01-01" maxDate="2026-12-31"></dile-datepicker>
```

To disable other dates, assign a function to `disableDates` from JavaScript. It receives each `Date` and returns `true` when that day can't be selected:

```javascript
// No weekends
datepicker.disableDates = (date) => date.getDay() === 0 || date.getDay() === 6;
```

> **Note:** these limits apply to the calendar. To also check the dates typed by hand, enable `validateDate` (see the next section).

## Validating typed dates

Add the `validateDate` attribute to check the text written by hand when the input loses the focus:

```html
<dile-datepicker label="Booking date" validateDate minDate="2026-01-01" maxDate="2026-12-31"></dile-datepicker>
```

- The text must be a date in the format of the locale (or `YYYY-MM-DD`), and it must respect `minDate`, `maxDate` and `disableDates`.
- An invalid value shows an error message (in English, Spanish, Catalan, French or German, depending on `locale` or, without it, the [language of the form](/validation/messages/#language-of-the-messages) or the page) and marks the field as invalid for native forms (`checkValidity()` returns `false`). The native validity is set even without `validateDate`: `validateDate` only shows the error. Any previous `message` is restored when the value becomes valid.
- A valid value is rewritten in the format of the locale, for example `5/3/2024` becomes `05/03/2024`. The `dile-datetimepicker` validates the date of its value but doesn't rewrite it.
- An empty value is valid: make the field required with the `required` attribute (checked by [DileForm validation](/mixins/dile-form-mixin/#validation)).
- Inside a `DileForm`, `validate()` of the form checks the date with `getValidationError()` even without `validateDate`, so an invalid date blocks the form. `validateDate` only adds the check on blur.

Customize the texts with `validationMessages`. `{date}` is replaced by the limit date and `{example}` by an example date:

```javascript
datepicker.validationMessages = {
  invalid: 'Use the format {example}',
  beforeMin: 'Choose {date} or a later date',
  afterMax: 'Choose {date} or an earlier date',
  disabled: 'We are closed that day',
};
```

Inside a `DileForm`, the texts can also go in the `validationMessages` of the form, by field and reason, with the rest of the messages of the form. The property of the datepicker wins over them:

```javascript
form.validationMessages = {
  'date.beforeMin': 'The date cannot be older than 15 days.',
  'date.afterMax': 'The date cannot be later than today.',
};
```

These form messages are used in the validation of the form (`validate()` and live validation). The check on blur of `validateDate` uses only the texts of the datepicker.

## Choosing month and year

Select the month or the year shown in the calendar header to replace the days with two scrolling columns, one for the month and one for the year, built with [dile-wheel-picker](/components/dile-wheel-picker/). The value that stays in the central band is applied to the calendar as you scroll, so it is easy to jump to dates far in the past, like dates of birth, also on touch devices.

Select the small check button below the columns, select the header again, or press **Enter** or **Escape**, to go back to the days. Escape only closes the month and year columns; the calendar stays open. The previous/next arrows keep working while the columns are shown.

The year column shows 100 years before and after the current year by default. Use `minYear` and `maxYear` to change that range. It is always limited by `minDate` / `maxDate` and always includes the year being displayed.

`minYear` and `maxYear` only change the years offered in the year column: they don't disable days, stop the navigation arrows or validate typed dates. To limit the dates that can be selected, use `minDate` and `maxDate`.

## Properties

This component extends [dile-input-icon](/components/dile-input-icon) and has all dile-input-icon / dile-input properties. 

In addition, the datepicker has this extra properties:

- **firstDayOfWeek**: the first day of the week. 0 is sunday, 1 is monday.
- **calendarOnly**: when present, the date can't be typed, only chosen in the calendar (see [Choosing the date only in the calendar](#choosing-the-date-only-in-the-calendar)). Default: `false`.
- **messages**: object to override the texts of the field with `calendarOnly` (`placeholder`, `dialogLabel`, `clear`). Default: `{}`.
- **horizontalAlign**: the horizontal position of the overlay. When it is not set, it is "under_right", or "under_left" with `calendarOnly` (for other available properties consult the [dile-menu-overlay](/components/dile-menu-overlay) component)
- **verticalAlign**: the vertical position of the overlay. When it is not set, it is "center", or "bottom" with `calendarOnly` (see [dile-menu-overlay](/components/dile-menu-overlay) component)
- **moveTop**: position distance to top (see [dile-menu-overlay](/components/dile-menu-overlay) component)
- **moveLeft**: position distance to left (see [dile-menu-overlay](/components/dile-menu-overlay) component)
- **minYear**: first year of the year column in the month and year selection. It doesn't limit the selectable dates (use `minDate`). Default: current year - 100.
- **maxYear**: last year of the year column in the month and year selection. It doesn't limit the selectable dates (use `maxDate`). Default: current year + 100.
- **weekdayHeaderNotation**: notation of the weekday names in the calendar header: `"long"` (Thursday), `"short"` (Thu) or `"narrow"` (T). `"narrow"` is useful on narrow screens. Default: `"short"`.
- **locale**: language of this datepicker (for example `"es-ES"`), used by the calendar and to write and read the text value. Default: the language of the page: the closest `lang` attribute (or a `DileForm` with `language`), [`setDefaultLanguage()`](/validation/messages/#language-of-the-messages) of `@dile/ui`, the `lang` of the document, or `en-GB` when there is none. The language in use is in the `resolvedLocale` getter. Up to version 3 only the `lang` of the document was read.
- **valueFormat**: format of `value`: `"locale"` (the text shown in the field) or `"iso"` (`YYYY-MM-DD`, see [Format of the value](#format-of-the-value)). Default: `"locale"`.
- **minDate**: first selectable date. Accepts a `Date` object or a `"YYYY-MM-DD"` string (read as a local date). Default: no limit (internally January 1 of year 1).
- **maxDate**: last selectable date. Same formats as `minDate`. Default: no limit.
- **validateDate**: when present, validates the typed date on blur, shows an error message and rewrites valid dates in the format of the locale. Default: `false`.
- **validationMessages**: object to override the validation texts (`invalid`, `beforeMin`, `afterMax`, `disabled`). Default: `{}`.
- **calendarMessages**: object to override the texts of the calendar (see [dile-calendar](/components/dile-calendar/#localization)). Default: `{}`.
- **disableDates**: function `(date) => boolean` that returns `true` for the days that can't be selected. Only settable from JavaScript.

The inner [`dile-calendar`](/components/dile-calendar/) also has a **monthYearAcceptLabel** property (default `"OK"`) with the accessible label of the check button that closes the month and year columns.

## Methods

- **openDatepicker()**: Opens the datepicker overlay programmatically.
- **closeDatepicker()**: Closes the datepicker overlay programmatically.
- **close()**: Closes the datepicker overlay. Also used internally when pressing the Esc key.
- **validate()**: validates the current value, showing or removing the error message. Returns `true` when the value is valid.
- **getValidationError({ messages })**: returns the error message of the current value, or `''` when it is valid (an empty value is valid). It doesn't change the component state and works without `validateDate`. `messages` (by reason) are the texts of the form, used before the default ones. Used by [DileForm validation](/mixins/dile-form-mixin/#validation).
- **getDateValidation(value)**: checks a value (the current one by default) without changing the component. Returns `{ valid, reason, date }`, where `reason` is `invalid`, `beforeMin`, `afterMax` or `disabled`.
- **syncCalendarWithValue()**: Marks the date of the current value in the calendar and shows its month (today when the value is empty or invalid). It runs automatically every time the calendar opens.

The inner `dile-calendar` also offers **openMonthYearPicker(column)** (`'month'` or `'year'`), **closeMonthYearPicker()** and **goToDate(date)**, which shows the month of a date or of the nearest enabled date.

## Events

- **element-changed**: Dispatched when the value changes (typed or selected in the calendar). Inherited from [dile-input](/components/dile-input/). The detail object contains the `name` of the field and the new `value`.
- **dile-enter-pressed**: Dispatched when the user presses Enter in the input (not with `calendarOnly`). Inherited from [dile-input](/components/dile-input/). It does not bubble and has no `detail`. Up to version 3 it was `enter-pressed`: the old name is still dispatched during 4.x (deprecated) and will be removed in the next major version.
- **dile-input-icon-clicked**: Dispatched when the calendar icon button is clicked (not with `calendarOnly`). Inherited from [dile-input-icon](/components/dile-input-icon/). The detail object contains the `icon` and the current text `value`.

## Opening the calendar

When the calendar opens, it shows the month of the current value and marks that day as selected. The value can be a date in the format of the current locale (the one the datepicker writes) or a `YYYY-MM-DD` string. With an empty or invalid value, the calendar shows today, or the nearest date allowed by `minDate`, `maxDate` and `disableDates`.

## Keyboard Support

With `calendarOnly`, **Enter**, **Space**, **Arrow Down** and **Arrow Up** open the calendar from the field.

When the calendar opens, the focus moves to the selected day (or today), so the days can be navigated right away: the arrow keys move by day and week, Page Up / Page Down change the month (with **Alt** or **Shift**, the year), Home / End go to the first and last day of the week, and **Enter** or **Space** selects the day. Only the focused day is in the tab order. When the calendar closes with the focus inside it, the focus returns to the element that had it before opening, or to the calendar button.

The datepicker automatically closes when the user presses the **Esc** key while the calendar overlay is open. When the month and year columns are shown, the first **Esc** only goes back to the days.

In the month and year columns, use the arrow keys, Page Up / Page Down and Home / End to change the value, and **Enter** to go back to the days.

## CSS Custom Properties

For dile-datepicker:

Is possible to use the most of the custom properties documented on [dile-input-icon](/components/dile-input-icon) and [dile-menu-overlay](/components/dile-menu-overlay).

Custom property | Description | Default
----------------|-------------|---------
--dile-datepicker-font-size | Font size for the calendar | 0.9rem
--dile-datepicker-trigger-color | Color for the icon | --dile-on-background-color or #303030
--dile-datepicker-trigger-size | Size for the icon | 20px
--dile-datepicker-trigger-background-color | Background color for the trigger button | transparent
--dile-datepicker-trigger-hover-background-color | Hover background color for the trigger button | rgba(0, 0, 0, 0.05)
--dile-datepicker-trigger-disabled-color | Color for the icon on disabled state | #ccc
--dile-datepicker-clear-color | Color of the clear button shown with `calendarOnly` | --dile-link-color or #2563eb
--dile-datepicker-clear-font-size | Font size of that clear button | 0.85rem
--dile-calendar-panel-background-color | Background of the panel with the calendar, the same wherever it is opened (see [Dark mode](/components/dile-calendar/#dark-mode)) | --dile-menu-overlay-background-color or #fff
--dile-calendar-panel-text-color | Text color of the panel: names of the weekdays and texts without a color of their own | --dile-menu-overlay-color or #303030
--dile-datepicker-width | calendar width | Depends on the window size (responsive) from 280px to 350px

For the dile-calendar component. `dile-datepicker` doesn't read them itself, but its calendar inherits them, so you can also set them on the `dile-datepicker` element:

Custom property | Description | Default
----------------|-------------|---------
--dile-calendar-day-background-color | Common days background | rgba(90, 90, 90, 0.08)
--dile-calendar-day-text-color | Common days text color | #303030
--dile-calendar-day-border-radius | Days border radius | 2px
--dile-calendar-day-hover-border-color | Border color of the hovered day | green
--dile-calendar-day-focus-border-color | Color of the outline of the focused day, drawn outside the day so it is not confused with the ring of today | blue
--dile-calendar-today-background-color | Background of today. Today is marked with a ring, not with a fill | --dile-calendar-day-background-color or rgba(90, 90, 90, 0.08)
--dile-calendar-today-border-color | Color of the ring of today, inside the day | --dile-primary-color or #2563eb
--dile-calendar-today-border-width | Width of the ring of today | 2px
--dile-calendar-today-font-weight | Font weight of the number of today | bold
--dile-calendar-selected-background-color | Background of the selected day | --dile-primary-color or #2563eb
--dile-calendar-selected-text-color | Text color of the selected day | --dile-on-primary-color or #fff
--dile-calendar-selected-font-weight | Font weight of the number of the selected day | bold
--dile-calendar-selected-today-border-color | Ring of today when it is also the selected day (or the start or end of a range), drawn inside the fill | --dile-calendar-selected-text-color (--dile-calendar-range-edge-text-color in a range) or #fff
--dile-calendar-disabled-day-background-color | Background of the days that can't be selected | #fff
--dile-calendar-disabled-day-text-color | Text color of the days that can't be selected | #eee
--dile-calendar-out-day-text-color | Color customization for days that aren't in the current month | #777
--dile-calendar-nav-buttons-color | Color for the links to previous/next month and year | #303030
--dile-calendar-day-size | Size of the calendar day square | Depends on the window size (responsive) from 28px to 36px 
--dile-calendar-navigation-justify-content | Alignment of the year and month navigation groups | space-between
--dile-calendar-navigation-text-size | Year and month navigation font size when window size is more than 400px | 1.1rem
--dile-calendar-wheel-item-height | Row height of the month and year columns | 36px
--dile-calendar-wheel-font-size | Font size of the month and year columns | 1.1rem
--dile-calendar-month-year-accept-color | Color of the check button below the month and year columns | --dile-calendar-nav-buttons-color or #303030
--dile-calendar-month-year-accept-border-color | Border color of that check button | The button color at 35% opacity
--dile-calendar-wheel-text-color | Color of the not selected values in the month and year columns | --dile-calendar-day-text-color at 60% opacity
--dile-calendar-wheel-selected-text-color | Color of the selected values in the month and year columns | --dile-calendar-day-text-color or #303030
--dile-calendar-wheel-band-background-color | Background of the selection band in the month and year columns | --dile-calendar-day-background-color or rgba(90, 90, 90, 0.08)

## Datepicker demos

## Datepicker with custom trigger background & hover

```html:preview
<script type="module">
  import '@dile/utils/components/datepicker/datepicker.js';
</script>
<style>
  .custom-trigger-bg {
    --dile-datepicker-trigger-color: #4338ca;
    --dile-datepicker-trigger-background-color: #e0e7ff;
    --dile-datepicker-trigger-hover-background-color: #c7d2fe;
    --dile-input-icon-border-radius: 8px;
  }
</style>
<dile-datepicker name="datepicker_custom_bg" id="datepicker_custom_bg" class="custom-trigger-bg" label="Booking Date"></dile-datepicker>
```

## Styled datepicker appears on bottom

```html:preview
<style>
  .styled {
    --dile-input-label-color: #6d3d6c;
    --dile-input-label-font-weight: bold;
    --dile-input-border-radius: 0;
    --dile-input-border-color: #6d3d6c;
    --dile-input-border-width: 2px;
    --dile-input-label-margin-bottom: 0.5rem;
    --dile-input-line-height: 2.5rem;
    --dile-input-background-color: #ffc;
    --dile-input-color: #963;
    --dile-menu-overlay-background-color: rgb(143, 143, 34);
    --dile-menu-overlay-color: #fff;
    --dile-datepicker-trigger-color: #6d3d6c;
    --dile-calendar-day-background-color: rgb(130, 79, 12);
    --dile-calendar-today-border-color: rgb(233, 47, 223);
    --dile-calendar-day-text-color: #fff;
    --dile-calendar-day-border-radius: 7px;
    --dile-calendar-nav-buttons-color: #fff;
    --dile-datepicker-trigger-size: 50px;
  }
  html.dark-theme .styled {
    --dile-input-label-color: #d9a5d8;
  }
</style>
<dile-datepicker name="datepicker2" id="datepicker2" class="styled" label="Event date" verticalAlign="bottom">Styled datepicker</dile-datepicker>
```

## Monday as first day

```html:preview
<dile-datepicker firstDayOfWeek="1" name="datepicker3" id="datepicker3" label="Event date">Styled datepicker</dile-datepicker>
```

## Limited dates

Only the dates of 2026 can be selected, and weekends are disabled. With `validateDate`, a date typed by hand outside these limits shows an error when leaving the field.

```html:preview
<script type="module">
  const datepicker = document.getElementById('limitedDatepicker');
  datepicker.disableDates = (date) => date.getDay() === 0 || date.getDay() === 6;
</script>
<dile-datepicker id="limitedDatepicker" label="Working day of 2026" minDate="2026-01-01" maxDate="2026-12-31" validateDate></dile-datepicker>
```

## Another language and narrow weekdays

```html:preview
<dile-datepicker label="Fecha de nacimiento" locale="es-ES" firstDayOfWeek="1" weekdayHeaderNotation="narrow"></dile-datepicker>
```

## Date of birth

Click the year in the calendar header and scroll the year column to the desired year. Only dates from January 1, 1900 to today can be selected: `minDate` is set in the markup and `maxDate` is set to today from JavaScript, so the limit doesn't get outdated. `minYear="1900"` is also needed because, by default, the year column only goes back 100 years.

```html:preview
<script type="module">
  document.getElementById('birthdateDatepicker').maxDate = new Date();
</script>
<dile-datepicker id="birthdateDatepicker" name="birthdate" label="Date of birth" minDate="1900-01-01" minYear="1900" validateDate></dile-datepicker>
```

## Validation of typed dates

This field has `validateDate` and only accepts dates between 01/01/2000 and 12/31/2030. Type a date and leave the field to validate it: try `abc`, `12/31/1999`, `01/01/2031` or `3/5/2024` (valid, rewritten as `03/05/2024`). The format depends on the page language.

```html:preview
<dile-datepicker
  label="Validated date"
  message="Type a date and leave the field (Tab)"
  minDate="2000-01-01"
  maxDate="2030-12-31"
  validateDate
></dile-datepicker>
```

## Disabled datepicker

```html:preview
<dile-datepicker label="Date" name="disabelddatepicker" disabled id="disabelddatepicker">Disabled datepicker</dile-datepicker>
```
