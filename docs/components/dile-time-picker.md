---
title: Time Picker
package: '@dile/ui'
element: '&lt;dile-time-picker&gt;'
status: stable
summary: Time field with free typing and a wheel picker overlay. Supports seconds, minute steps, min/max ranges, 12-hour notation and validation.
tags: forms
---

# dile-time-picker

Web Component to enter a time of day. The time can be typed in a single text field (it is understood in many formats and normalized on blur) or chosen in an overlay with [dile-wheel-picker](/components/dile-wheel-picker/) wheels, opened from the clock icon. It is a form-associated element, compatible with `FormData`, with optional validation.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/time-picker/time-picker.js';
```

Use the component.

```html
<dile-time-picker label="Start time" name="start"></dile-time-picker>
```

## Value format

The `value` is always in 24-hour notation, like the native `<input type="time">`: `"HH:mm"`, or `"HH:mm:ss"` with `showSeconds`. An empty field has an empty value (`""`).

The user can write the time in many ways. When the text is a valid time, the value is updated while typing and the text of the field is rewritten in the format of the component on blur or when pressing Enter:

| Typed | Value |
| :--- | :--- |
| `9`, `9h`, `21h` | `09:00`, `09:00`, `21:00` |
| `930`, `0930`, `9:30`, `9.30`, `9h30` | `09:30` |
| `9:30 pm`, `9pm`, `12am` | `21:30`, `21:00`, `00:00` |
| `93015` (with `showSeconds`) | `09:30:15` |

When the text is not a valid time, the value keeps the typed text. Use `validateTime` to show an error in that case.

## Picker behaviour

- The wheels show the time of the value or, when the field is empty, the current time (with the minutes rounded down to `minuteStep`).
- Moving the wheels doesn't change the value. The time is written in the field when it is accepted with the check button or the Enter key.
- Escape or a click outside closes the picker without changes.
- With `min`/`max`, the times out of the range are disabled in the wheels, and the selection moves to the nearest valid time.

## Choosing the time only in the picker

Add the `pickerOnly` attribute when the time must not be typed. The field is a button with the clock icon inside, and a click anywhere on it opens the picker. It looks like [dile-datepicker](/components/dile-datepicker/#choosing-the-date-only-in-the-calendar) with `calendarOnly`.

```html
<dile-time-picker label="Pick-up time" name="pickup" pickerOnly></dile-time-picker>
```

With `pickerOnly`:

- The picker has a button at the bottom to clear the time. It is not shown when the field is empty or `required`.
- The field is validated like the normal one (`required`, `min`, `max`), in native forms and in a [DileForm](/mixins/dile-form-mixin/). `validateTime` only checks the time when the user chooses or clears it.
- With `readonly` the field can get the focus and its value is sent, but the picker doesn't open. With `disabled`, neither.
- The picker opens under the field, aligned to its start, unless you set `horizontalAlign` or `verticalAlign`.
- `icon`, `addonStart` and `addonEnd` work as usual. `tooltip`, `iconLabel` and `onIconClick` have no effect, and `dile-input-icon-clicked` is not dispatched, because there is no icon button.
- `dile-enter-pressed` is not dispatched: Enter opens the picker.

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `String` | `""` | Time in `HH:mm` format (`HH:mm:ss` with `showSeconds`). |
| `name` | `String` | `""` | Name of the field, used in `FormData` and in the `element-changed` event. |
| `label` | `String` | `""` | Label displayed above the field. |
| `placeholder` | `String` | `""` | Placeholder of the text field, e.g. `"hh:mm"`. With `pickerOnly`, the default is "Select a time", translated. |
| `pickerOnly` | `Boolean` | `false` | The time can't be typed, only chosen in the picker (see [Choosing the time only in the picker](#choosing-the-time-only-in-the-picker)). |
| `clearLabel` | `String` | `"Clear"`, translated | Text of the clear button shown with `pickerOnly`. |
| `showSeconds` | `Boolean` | `false` | Shows the seconds wheel and uses the `HH:mm:ss` format. |
| `minuteStep` | `Number` | `1` | Step between the values of the minutes wheel (5, 15, 30...). A value out of the step is still shown in the wheel and accepted. |
| `secondStep` | `Number` | `1` | Step between the values of the seconds wheel. |
| `min` | `String` | `""` | Earliest valid time (`"HH:mm"` or `"HH:mm:ss"`). |
| `max` | `String` | `""` | Latest valid time. When `max` is earlier than `min`, the range goes through midnight (e.g. `min="22:00" max="02:00"`). |
| `hourCycle` | `String` | `"24"` | `"12"` shows the time in the field and in the wheels with the AM/PM notation. The value stays in 24-hour notation. |
| `amLabel` | `String` | `"AM"` | AM mark for the 12-hour notation. It is also accepted when typing. |
| `pmLabel` | `String` | `"PM"` | PM mark for the 12-hour notation. It is also accepted when typing. |
| `showNow` | `Boolean` | `false` | Shows a button in the picker to choose the current time directly. It is disabled when the current time is out of the range. |
| `nowLabel` | `String` | `"Now"`, translated | Text of the now button. |
| `acceptLabel` | `String` | `"Accept time"`, translated | Accessible name of the accept button. |
| `iconLabel` | `String` | `"Choose time"`, translated | Accessible name of the button that opens the picker. |
| `icon` | `String` | `"lucide.clock"` | Icon of the trigger button, in `"family.name"` format (see [dile-iconlib](/icons/dile-iconlib/)). |
| `validateTime` | `Boolean` | `false` | Validates the value on blur and when a time is accepted: invalid times and times out of the `min`/`max` range show an error message. In native forms the field is invalid with those values even without `validateTime`. An empty value is valid. |
| `validationMessages` | `Object` | `{}` | Custom validation messages, by reason: `invalid`, `beforeMin`, `afterMax`, `outOfRange` (range through midnight). They can use the `{min}`, `{max}` and `{example}` placeholders. |
| `language` | `String` | page language | Language of the default texts (en, es), of the default validation messages (en, es, ca, fr, de) and of the accessible names of the wheels. Without it, they use the [language of the form](/validation/messages/#language-of-the-messages), the closest `lang` attribute or the page. Up to version 3 it was `locale`: `locale` still works during 4.x (deprecated) and will be removed in the next major version. |
| `horizontalAlign` | `String` | - | Horizontal position of the overlay (see [dile-menu-overlay](/components/dile-menu-overlay/)). When it is not set, it is `"under_right"`, or `"under_left"` with `pickerOnly`. |
| `verticalAlign` | `String` | - | Vertical position of the overlay. When it is not set, it is `"center"`, or `"bottom"` with `pickerOnly`. |
| `moveTop` | `Number` | `0` | Vertical offset of the overlay, in pixels. |
| `moveLeft` | `Number` | `0` | Horizontal offset of the overlay, in pixels. |
| `opened` | `Boolean` | `false` | Read-only state: `true` while the picker is opened. |
| `disabled` | `Boolean` | `false` | Disables the field and the picker. |
| `required` | `Boolean` | `false` | The label shows the required indicator and the text field gets `aria-required="true"`. See [Required fields](/components/dile-input/#required-fields). |
| `readonly` | `Boolean` | `false` | The field can't be edited and the picker can't be opened. |
| `message` | `String` | `""` | Help or error message displayed below the field. |
| `errored` | `Boolean` | `false` | Displays the field in error state. |
| `hideErrorOnInput` | `Boolean` | `false` | Clears the error when the user changes the value. |
| `focusOnStart` | `Boolean` | `false` | Focuses the field when the component is rendered. |

The component extends [dile-input-icon](/components/dile-input-icon/), so the rest of the `dile-input` properties (`accessibleLabel`, `selectOnFocus`, `tooltip`...) are also available.

## Methods

- **open()**: Opens the picker.
- **close()**: Closes the picker without changing the value.
- **validate()**: Validates the current value, showing or removing the error message. Returns `true` when the value is valid.
- **getValidationError({ messages })**: Returns the error message of the current value, or `''` when it is valid (an empty value is valid). It doesn't change the component state and works without `validateTime`. `messages` (by reason) are the texts of the form (`'time.beforeMin'` in its `validationMessages`), used before the default ones; the `validationMessages` property of the time picker wins over them. Used by [DileForm validation](/mixins/dile-form-mixin/#validation).
- **getTimeValidation()**: Checks the current value without changing the component state. Returns `{ valid, reason, time }`.
- **focus()**: Focuses the field.
- **clearError()**: Clears the error state and removes the message.

## Events

- **element-changed**: Dispatched when the value changes. The `detail` contains the `name` and `value` of the element. The wheels inside the picker don't dispatch events out of the component: only an accepted time changes the value.

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-time-picker-width | Width of the overlay | max-content
--dile-time-picker-max-width | Maximum width of the overlay | 360px
--dile-time-picker-panel-padding | Padding of the picker panel | 0.75rem
--dile-time-picker-panel-background-color | Background of the picker panel, the same wherever it is opened | --dile-menu-overlay-background-color or #fff
--dile-time-picker-text-color | Text color of the picker | --dile-on-background-color or #303030
--dile-time-picker-wheel-width | Width of each wheel | 4rem
--dile-time-picker-meridiem-wheel-width | Width of the AM/PM wheel | 4.5rem
--dile-time-picker-wheel-item-height | Height of the wheel items | 36px
--dile-time-picker-wheel-font-size | Font size of the wheels | 1.1rem
--dile-time-picker-wheel-text-color | Color of the not selected items | 55% of the text color
--dile-time-picker-wheel-selected-text-color | Color of the selected item | --dile-time-picker-text-color
--dile-time-picker-wheel-band-background-color | Background of the selection band | rgba(90, 90, 90, 0.08)
--dile-time-picker-now-hover-background-color | Background of the now button on hover | rgba(90, 90, 90, 0.08)
--dile-time-picker-now-border-color | Border color of the now button | 35% of currentColor
--dile-time-picker-now-border-radius | Border radius of the now button | 15px
--dile-time-picker-accept-icon-size | Size of the accept icon | 24px
--dile-time-picker-accept-icon-color | Color of the accept icon | --dile-on-primary-color or #fff
--dile-time-picker-accept-icon-background-color | Background of the accept icon | --dile-primary-color or #2563eb
--dile-time-picker-focus-ring-color | Focus ring of the picker buttons | --dile-primary-color or #2563eb
--dile-time-picker-trigger-color | Color of the clock icon | --dile-on-background-color or #303030
--dile-time-picker-trigger-size | Size of the clock icon | 20px
--dile-time-picker-trigger-background-color | Background of the trigger button | transparent
--dile-time-picker-trigger-hover-background-color | Background of the trigger button on hover | rgba(0, 0, 0, 0.05)
--dile-time-picker-trigger-disabled-color | Color of the clock icon when disabled | #ccc
--dile-time-picker-clear-color | Color of the clear button shown with `pickerOnly` | --dile-link-color or #2563eb
--dile-time-picker-clear-font-size | Font size of that clear button | 0.85rem

The text field accepts the [dile-input](/components/dile-input/) custom properties (`--dile-input-border-color`, `--dile-input-label-color`, `--dile-input-message-error-color`...). The overlay accepts the [dile-menu-overlay](/components/dile-menu-overlay/) ones (`--dile-menu-overlay-background-color`...).

## Accessibility

- The trigger button has an accessible name (`iconLabel`) and exposes `aria-expanded`.
- When the picker opens, the focus moves to the hours wheel. Tab moves between the wheels and the buttons, the arrow keys, Page Up/Down, Home and End change the value of each wheel, Enter accepts the time and Escape closes the picker, returning the focus to where it was.
- Alt + Arrow Down in the text field opens the picker.
- With `pickerOnly`, Enter, Space, Arrow Down and Arrow Up open the picker from the field.
- The wheels are named with the localized names of the fields (hour, minute, second, AM/PM).
- With `validateTime`, the error message is linked to the field with `aria-describedby` and the field gets `aria-invalid="true"`.

## dile-time-picker demos

### Basic usage

```html:preview
<script type="module">
  import '@dile/ui/components/time-picker/time-picker.js';
</script>
<dile-time-picker label="Time" placeholder="hh:mm"></dile-time-picker>
```

### Initial value, seconds and minute step

```html:preview
<div style="display: flex; gap: 1.5rem; flex-wrap: wrap;">
  <dile-time-picker label="Meeting (every 15 minutes)" value="10:30" minuteStep="15"></dile-time-picker>
  <dile-time-picker label="Lap time" value="00:01:30" showSeconds></dile-time-picker>
</div>
```

### 12-hour notation and now button

```html:preview
<div style="display: flex; gap: 1.5rem; flex-wrap: wrap;">
  <dile-time-picker label="Pick-up time" value="18:45" hourCycle="12" showNow></dile-time-picker>
  <dile-time-picker label="Hora de recogida" hourCycle="12" amLabel="a. m." pmLabel="p. m." language="es" showNow></dile-time-picker>
</div>
```

### Without typing

```html:preview
<div style="display: flex; gap: 1.5rem; flex-wrap: wrap;">
  <dile-time-picker label="Pick-up time" pickerOnly></dile-time-picker>
  <dile-time-picker label="Meeting (required)" value="10:30" minuteStep="15" pickerOnly required></dile-time-picker>
</div>
```

### Range and validation

```html:preview
<div style="display: flex; gap: 1.5rem; flex-wrap: wrap;">
  <dile-time-picker label="Opening hours (09:00 - 18:00)" min="09:00" max="18:00" minuteStep="30" validateTime></dile-time-picker>
  <dile-time-picker label="Night shift (22:00 - 06:00)" min="22:00" max="06:00" validateTime></dile-time-picker>
</div>
```

### Listening to changes

```html:preview
<script type="module">
  import { LitElement, html } from 'lit';

  class TimePickerChangedDemo extends LitElement {
    static properties = { value: { type: String } };
    render() {
      return html`
        <dile-time-picker
          label="Alarm"
          name="alarm"
          @element-changed=${(e) => this.value = e.detail.value}
        ></dile-time-picker>
        <p>Value: ${this.value || '(empty)'}</p>
      `;
    }
  }
  customElements.define('time-picker-changed-demo', TimePickerChangedDemo);
</script>
<time-picker-changed-demo></time-picker-changed-demo>
```

### Error message

```html:preview
<dile-time-picker
  label="Finish time"
  value="03:30"
  errored
  message="This is an error message"
  hideErrorOnInput
></dile-time-picker>
```

### Styled

```html:preview
<style>
  .styled-time-picker {
    --dile-input-border-color: #36c;
    --dile-input-label-color: #36c;
    --dile-time-picker-trigger-color: #36c;
    --dile-time-picker-wheel-band-background-color: rgba(51, 102, 204, 0.12);
    --dile-time-picker-wheel-selected-text-color: #36c;
    --dile-time-picker-accept-icon-background-color: #36c;
  }
  html.dark-theme .styled-time-picker {
    --dile-input-border-color: #8ab4ff;
    --dile-input-label-color: #8ab4ff;
    --dile-time-picker-trigger-color: #8ab4ff;
    --dile-time-picker-wheel-selected-text-color: #8ab4ff;
  }
</style>
<dile-time-picker class="styled-time-picker" label="Styled time picker" value="08:00"></dile-time-picker>
```
