---
title: Segmented Control
package: '@dile/ui'
element: '&lt;dile-segmented-control&gt;'
status: stable
summary: Group of joined buttons to choose one of a few options, with icons, a sliding background and native form support. For view switches, periods or short choices in forms.
tags: forms
---

# dile-segmented-control

Web Component to choose one of a few options that are always visible, like the view of a list or the period of a report. The background of the selected option slides to the new one.

There are two components in this package:

- `dile-segmented-control`: the control, which is also a form field.
- `dile-segment`: each one of its options.

Use it for two to five options with short texts. For more options, or longer texts, use [dile-radio-group](/components/dile-radio-group/) or [dile-select](/components/dile-select/), and to navigate between sections, [dile-tabs](/components/dile-tabs/).

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component. It also registers `dile-segment`.

```javascript
import '@dile/ui/components/segmented-control/segmented-control.js';
```

Use the component.

```html
<dile-segmented-control name="period" label="Period" value="week">
  <dile-segment value="day">Day</dile-segment>
  <dile-segment value="week">Week</dile-segment>
  <dile-segment value="month">Month</dile-segment>
</dile-segmented-control>
```

## Properties

### dile-segmented-control

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `String` | `undefined` | Value of the selected option. Without a value, or with one that no option has, none is selected. |
| `name` | `String` | `undefined` | Name of the field, sent in the events and used as the form field name. |
| `label` | `String` | `undefined` | Label shown above the options. It is also the accessible name of the group. |
| `accessibleLabel` | `String` | `undefined` | Accessible name when there is no visible `label`. Exposed via `accessiblelabel`. |
| `iconOnly` | `Boolean` | `false` | Shows only the icons of the options that have one. Exposed via `icon-only`. |
| `fullWidth` | `Boolean` | `false` | The control takes all the available width, with options of the same size. Exposed via `full-width`. |
| `required` | `Boolean` | `false` | Shows the required indicator in the label and sets `aria-required`. |
| `disabled` | `Boolean` | `false` | Disables the control and all its options. |
| `message` | `String` | `undefined` | Help or error message shown below the options. |
| `errored` | `Boolean` | `undefined` | Shows the message with the error style and sets `aria-invalid`. |
| `hideErrorOnInput` | `Boolean` | `undefined` | Clears the error and the message when the user selects an option. Exposed via `hideerroroninput`. |

### dile-segment

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `String` | `""` | Value of the option. |
| `icon` | `String` or Lit template | `""` | Icon before the text: a `"family.name"` string of [dile-iconlib](/icons/dile-iconlib/), whose module you have to import, or a Lit template. |
| `disabled` | `Boolean` | `false` | Disables only this option. |
| `selected` | `Boolean` | `false` | Whether the option is selected. The control sets it: to select an option, change the `value` of the control. |

## Methods

- **clear()**: Removes the selection.
- **isEmpty()**: Returns `true` when there is no value.
- **focus()**: Moves the focus to the selected option, or to the first one.
- **clearError()**: Clears the error state and the message.

## Form integration

- Inside a native `<form>`, its value is sent with its `name`, nothing when no option is selected. An empty required control blocks the submit, a form reset restores the initial value and a disabled `<fieldset>` disables it. See [DileNativeValidity](/validation/dile-native-validity-mixin/).
- In a [DileForm](/mixins/dile-form-mixin/), it works like any other field: `getData()`, `setData()`, `validate()` and the errors use its `name`.

## Events

- **dile-segmented-control-changed**: Dispatched when the user selects another option, not when `value` is set from outside. Bubbles and is composed. `detail`: `{ name, value }`.
- **element-changed**: Dispatched when the value changes after the first render, also from outside. Bubbles and is composed. `detail`: `{ name, value }`.

```javascript
control.addEventListener('dile-segmented-control-changed', (e) => {
  console.log('New value:', e.detail.value);
});
```

## Slots

- **main slot** of `dile-segmented-control`: the `dile-segment` elements.
- **main slot** of `dile-segment`: the text of the option. Write it also when you only want to show the icon, with `icon-only` in the control: it is the accessible name of the option.

## CSS Custom Properties

Set them in `dile-segmented-control`, also the ones of the options.

Custom property | Description | Default
----------------|-------------|---------
--dile-segmented-control-background-color | Background color of the control | 8% of --dile-on-background-color
--dile-segmented-control-border | Border of the control | none
--dile-segmented-control-border-radius | Border radius of the control | 0.6rem
--dile-segmented-control-padding | Space between the edge of the control and the options | 0.25rem
--dile-segmented-control-gap | Space between the options | 0
--dile-segmented-control-option-padding | Padding of the options | 0.4rem 0.8rem
--dile-segmented-control-option-border-radius | Border radius of the options | 0.35rem
--dile-segmented-control-font-size | Font size of the options | 0.9rem
--dile-segmented-control-font-weight | Font weight of the options | bold
--dile-segmented-control-icon-size | Size of the icons | 1.2em
--dile-segmented-control-icon-separation | Space between the icon and the text | 0.4em
--dile-segmented-control-text-color | Text and icon color of the options | --dile-on-background-color or #303030
--dile-segmented-control-selected-text-color | Text and icon color of the selected option | --dile-on-primary-color or #fff
--dile-segmented-control-selected-background-color | Background color of the selected option | --dile-primary-color or #7BB93D
--dile-segmented-control-selected-box-shadow | Box shadow of the selected option | 0 1px 2px rgba(0, 0, 0, 0.2)
--dile-segmented-control-focus-color | Color of the keyboard focus ring | --dile-on-background-color or #303030
--dile-segmented-control-disabled-opacity | Opacity of the disabled options, or of the disabled control | 0.4
--dile-segmented-control-transition-duration | Duration of the change between options. `0s` removes the animation | 0.25s

The label, the required indicator and the message use the same `--dile-input-label-*`, `--dile-required-indicator-*` and `--dile-input-message-*` custom properties as [dile-input](/components/dile-input/).

## Accessibility

- It is a `radiogroup` with one `radio` per option. Give it a name with `label` or `accessibleLabel`.
- It has only one tab stop. The arrow keys, Home and End change the selection, skipping the disabled options.
- With the reduced motion setting of the system, the selection changes without animation.

## dile-segmented-control demos

### Default

```html:preview
<script type="module">
  import '@dile/ui/components/segmented-control/segmented-control.js';
</script>
<dile-segmented-control accessibleLabel="Period" value="week">
  <dile-segment value="day">Day</dile-segment>
  <dile-segment value="week">Week</dile-segment>
  <dile-segment value="month">Month</dile-segment>
</dile-segmented-control>
```

### With icons

```html:preview
<script type="module">
  import '@dile/iconlib/lucide-icons/list.js';
  import '@dile/iconlib/lucide-icons/layout-grid.js';
</script>
<div style="display: flex; gap: 1.5rem; flex-wrap: wrap;">
  <dile-segmented-control accessibleLabel="View" value="list">
    <dile-segment value="list" icon="lucide.list">List</dile-segment>
    <dile-segment value="grid" icon="lucide.layout-grid">Grid</dile-segment>
  </dile-segmented-control>
  <dile-segmented-control icon-only accessibleLabel="View" value="grid">
    <dile-segment value="list" icon="lucide.list">List</dile-segment>
    <dile-segment value="grid" icon="lucide.layout-grid">Grid</dile-segment>
  </dile-segmented-control>
</div>
```

### Full width, with a disabled option

```html:preview
<dile-segmented-control full-width accessibleLabel="Size" value="s">
  <dile-segment value="s">Small</dile-segment>
  <dile-segment value="m" disabled>Medium</dile-segment>
  <dile-segment value="l">Large</dile-segment>
</dile-segmented-control>
```

### In a form

```html:preview
<form id="segmented-form">
  <p>
    <dile-segmented-control name="priority" label="Priority" required>
      <dile-segment value="low">Low</dile-segment>
      <dile-segment value="normal">Normal</dile-segment>
      <dile-segment value="high">High</dile-segment>
    </dile-segmented-control>
  </p>
  <button>Send</button>
  <button type="reset">Reset</button>
</form>
<p id="segmented-data"></p>
<script type="module">
  const form = document.getElementById('segmented-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('segmented-data').textContent = `priority: ${new FormData(form).get('priority')}`;
  });
</script>
```

### Styled

```html:preview
<style>
  .styled {
    --dile-segmented-control-background-color: #1e293b;
    --dile-segmented-control-text-color: #cbd5e1;
    --dile-segmented-control-selected-background-color: #f8fafc;
    --dile-segmented-control-selected-text-color: #0f172a;
    --dile-segmented-control-border-radius: 2rem;
    --dile-segmented-control-option-border-radius: 2rem;
    --dile-segmented-control-transition-duration: 0.4s;
  }
</style>
<dile-segmented-control class="styled" accessibleLabel="Billing" value="month">
  <dile-segment value="month">Monthly</dile-segment>
  <dile-segment value="year">Yearly</dile-segment>
</dile-segmented-control>
```
