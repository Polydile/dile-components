---
title: Combobox
package: '@dile/ui'
element: '&lt;dile-combobox&gt;'
status: experimental
summary: Form field to choose one or several options of a list filtered while typing, with options written as markup that can have icons, descriptions, groups and dividers.
keywords: autocomplete, typeahead, select, dropdown
tags: forms
---

# dile-combobox

Form field to choose one option of a list, or several with `multiple`. The user types in the field, the options of a floating panel are filtered, and choosing one sets the value.

The options are the same elements as in [dile-menu](/components/dile-menu/), so they can have icons, descriptions, groups and dividers.

### Which component to use

- `dile-combobox`: the value is one of the options, and the options are written as rich markup.
- [dile-select-search](/components/dile-select-search/): the value is one of the options too, but they are the plain texts of a native `<select>`.
- [dile-select-ajax-overlay](/components/dile-select-ajax-overlay/): the options come from a search in the server.
- [dile-input-suggestions](/components/dile-input-suggestions/): free text. The value is always what the user types, and the options only help.
- [dile-input-tags](/components/dile-input-tags/): several values that the user can write freely, not only choose.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component. It also registers `dile-menu-item`, `dile-menu-group` and `dile-menu-divider`.

```javascript
import '@dile/ui/components/combobox/combobox.js';
```

Use the component.

```html
<dile-combobox name="country" label="Country" placeholder="Search...">
  <dile-menu-item value="es">Spain</dile-menu-item>
  <dile-menu-item value="fr">France</dile-menu-item>
  <dile-menu-divider></dile-menu-divider>
  <dile-menu-item value="pt" disabled>Portugal</dile-menu-item>
</dile-combobox>
```

Options added, removed or changed later are picked up automatically.

## Options

Each option is a [dile-menu-item](/components/dile-menu/) with a `value`. An option without a `value` removes the current one when it is chosen. `disabled` options are shown, but can't be chosen.

When the option has more content than its name, like a description, set its `label`: it is the text shown in the field when the option is chosen. The search looks in the `label` and in all the content.

```html
<dile-menu-item value="grid" label="Grid">
  <dile-icon icon="lucide.layout-grid"></dile-icon>
  <span>Grid <small>Cards in columns</small></span>
</dile-menu-item>
```

To find an option by other words too, like an abbreviation, a synonym or a code, set its `keywords`, separated by commas. They are searched but not shown.

```html
<dile-menu-item value="gb" keywords="UK, England, Great Britain">United Kingdom</dile-menu-item>
```

Wrap the options in a `dile-menu-group` with a `label` to show a title over them. Its options are indented `0.75rem`, or not at all with `check-mark`: change it with `--dile-menu-group-indent`. While searching, the groups and dividers without matching options are hidden.

> **Note:** The `type`, `checked`, `href`, `target` and `submenu` features of `dile-menu-item` are not supported inside a combobox, and choosing an option doesn't dispatch `dile-menu-item-selected`.

## Multiple selection

With `multiple` the user can choose several options. They are shown as chips in the field, and the panel stays opened to choose more.

```html
<dile-combobox multiple name="countries" label="Countries" value="es,fr">
  <dile-menu-item value="es">Spain</dile-menu-item>
  <dile-menu-item value="fr">France</dile-menu-item>
  <dile-menu-item value="it">Italy</dile-menu-item>
</dile-combobox>
```

- The `value` is an array, in the order in which the options were chosen. The attribute is a comma separated list: if a value has a comma, set the property.
- Assign a new array to change the value. Changing the current one, for example with `push()`, is not detected.
- Choosing a chosen option removes it. So do the button of its chip and, for the last one, the Backspace key in the empty field. To remove another one with the keyboard, move to its chip with the Left key: see [Accessibility](#accessibility).
- A value that no option has, because it was removed or is not loaded yet, has a chip with the value itself. The chip shows the text of the option when it is added.

### Many chosen options

The field grows with the chips up to a maximum height, and then they scroll inside it. Change it with `--dile-combobox-chips-max-height`, or use `none` to let the field grow without a limit.

```css
dile-combobox {
  --dile-combobox-chips-max-height: 5rem;
}
```

For forms where the field has to stay in one line, set `max-chips`. While the field doesn't have the focus, it shows only that number of chips, followed by a chip with the number of the others, like "+4". With `max-chips="0"` it shows a text with the number of chosen options instead of the chips. When the user enters the field, or clicks the summary, all the chips are shown again.

```html
<dile-combobox multiple max-chips="2" name="countries" label="Countries">
  ...
</dile-combobox>
```

Screen readers get all the chosen options in the description of the field, also when only some are shown.

### Select all

Add `select-all` to show a first row in the panel that chooses all the options, or removes them when they are all chosen. While the user searches, it only works with the options found. The row shows how many they are.

- The disabled options are not changed, and neither are the values without an option.
- `dile-combobox-changed` is dispatched once, with all the values.
- With the keyboard, the Down key starts in the first option, and the Up key goes from there to the row.
- The row is hidden when there is only one option, or when choosing them all would exceed `max`.

### Maximum number of options

Set `max` to limit how many options the user can choose. When the maximum is reached, the other options can't be chosen until one is removed, and the panel shows a message that you can change with `max-message`.

```html
<dile-combobox multiple max="3" name="countries" label="Countries">
  ...
</dile-combobox>
```

It only limits the user: a longer `value` set from your app is kept and sent. To check it in the form too, use the `maxLength` rule of the [validation](/validation/declaring-rules/), which counts the items of an array.

## Options from a server

To search the options in a server, use [dile-ajax-combobox](/crud/ajax-combobox/) of `@dile/crud`. To do it with your own requests:

- Listen to `dile-combobox-search`, dispatched when the searched text changes, also to an empty text when the user chooses an option or leaves the field. Wait a little before requesting, as it is dispatched on every keystroke.
- Set `loading` while you wait: the panel shows "Loading..." (change it with `loading-message`) instead of the message without results, and screen readers announce it.
- Replace the `dile-menu-item` elements with the results, and set `filter` to `() => true` so the combobox shows them all.
- Keep, with the `hidden` attribute, the options of the chosen values that are not in the results: the field and the chips take their texts from them.

## Create options

Add `creatable` to let the user add an element that is not in the list, like a new tag or category. While the typed text matches no option or keyword exactly, the panel shows a last row, `Create "text"`. Change its text with `create-message`, where `{text}` is replaced by the typed text.

Choosing the row dispatches `dile-combobox-create` with the text, and doesn't change the value. Your app creates the element, also in a server if it needs to, adds its `dile-menu-item` and sets `value`. So the value is always the one of an option.

```javascript
combobox.addEventListener('dile-combobox-create', (e) => {
  const option = document.createElement('dile-menu-item');
  option.value = e.detail.text;
  option.textContent = e.detail.text;
  combobox.append(option);
  combobox.value = combobox.multiple ? [...combobox.value, option.value] : option.value;
});
```

- The best match is still highlighted while typing. When no option is found, the row is, so Enter creates.
- The row is reached with the arrow keys after the last option.
- With `multiple`, the panel stays opened to search the next one, and the row is hidden when the maximum (`max`) is reached. Without it, the panel closes.
- While a server creates the element, the field shows the previous value. Set `disabled` or show a message if it takes long.

## Style of the chosen option

The chosen option is shown in bold. Change its look with the `--dile-menu-item-selected-*` custom properties, for example with another background color, or add a check mark with `check-mark`. All the options are indented then, to align their texts.

```css
dile-combobox {
  --dile-menu-item-selected-font-weight: normal;
  --dile-menu-item-selected-background-color: #e3f2fd;
}
```

## Filter and value

- The search ignores case and accents. An option is shown when it has all the typed words, in any order and in any part of its text or of its `keywords`: "kingdom united" finds "United Kingdom".
- The words found are highlighted in the text of the options. Change the style with `--dile-combobox-match-background-color` and `--dile-combobox-match-color`. It uses the [CSS Custom Highlight API](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API): browsers without it show the options without the highlight.
- The best match is highlighted while typing, so Enter chooses it: an option or keyword that is exactly the text, then the ones that start with it, then the ones with a word that starts with it. The options keep their order.
- The value is always the one of an option. If the user leaves the field with a text but without choosing an option, the field shows again the text of the current option.
- Emptying the field, or the clear button, removes the value. The clear button is not shown when the field is `required`.
- A `value` that no option has is kept, and the field is shown empty until that option is added. With `multiple`, its chip shows the value.
- All the options are in the page, and filtering a few thousand is fast. For longer lists, or data that is in a server, search in the server and add the options found.

### Custom filter

Set `filter` to a function that decides which options are shown while the user types. It receives the `dile-menu-item` and the typed text, without the spaces of the ends. To ignore case and accents too, use `normalize()`.

```javascript
import { normalize } from '@dile/ui/components/input-suggestions/index.js';

// Only the options that start with the text.
combobox.filter = (option, text) => normalize(option.textContent.trim()).startsWith(normalize(text));
```

The groups, the dividers, the message without results and the highlighted best match work the same.

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `String \| Array` | `undefined` | Value of the chosen option. With `multiple`, an array of values, or a comma separated list as an attribute. |
| `multiple` | `Boolean` | `false` | Lets the user choose several options. See [Multiple selection](#multiple-selection). |
| `max` | `Number` | `undefined` | Maximum number of options that the user can choose with `multiple`. Without it, or with `0`, there is no limit. |
| `maxChips` | `Number` | `undefined` | With `multiple`, the number of chips shown while the field doesn't have the focus, followed by a "+4" chip. With `0`, a text with the number of chosen options. Without it, all the chips. See [Many chosen options](#many-chosen-options). Exposed via `max-chips`. |
| `selectAll` | `Boolean` | `false` | With `multiple`, shows a row to choose or remove all the options. See [Select all](#select-all). Exposed via `select-all`. |
| `name` | `String` | `undefined` | Name of the field, sent in the events and used as the form field name. |
| `label` | `String` | `undefined` | Label shown above the field. |
| `accessibleLabel` | `String` | `undefined` | Accessible name when there is no visible `label`. Exposed via `accessiblelabel`. |
| `placeholder` | `String` | `""` | Placeholder of the field. |
| `required` | `Boolean` | `false` | Shows the required indicator in the label, sets `aria-required` and hides the clear button. |
| `disabled` | `Boolean` | `false` | Disables the field. |
| `readonly` | `Boolean` | `false` | The value is shown and sent, but the user can't change it. |
| `message` | `String` | `undefined` | Help or error message shown below the field. |
| `errored` | `Boolean` | `undefined` | Shows the error style and sets `aria-invalid`. |
| `hideErrorOnInput` | `Boolean` | `undefined` | Clears the error and the message when the user types or chooses an option. Exposed via `hideerroroninput`. |
| `filter` | `Function` | `undefined` | `(option, text) => Boolean`, decides which options are shown while the user types, instead of the default search. Only as a property. See [Custom filter](#custom-filter). |
| `checkMark` | `Boolean` | `false` | Shows a check mark before the chosen option, and the other options reserve its space. Exposed via `check-mark`. |
| `emptyMessage` | `String` | `"No results found"`, translated | Message shown when no option matches the typed text. Exposed via `emptymessage`. |
| `loading` | `Boolean` | `false` | Shows a message in the panel while the options are loaded, instead of the one without results. See [Options from a server](#options-from-a-server). |
| `loadingMessage` | `String` | `"Loading..."`, translated | Message shown while `loading`. Exposed via `loading-message`. |
| `creatable` | `Boolean` | `false` | Shows a row to create an option with the typed text when no option has it. See [Create options](#create-options). |
| `createMessage` | `String` | `'Create "{text}"'`, translated | Text of the row of `creatable`. `{text}` is replaced by the typed text. Exposed via `create-message`. |
| `maxMessage` | `String` | `"You have reached the maximum (3)"`, with `max`, translated | Message shown in the panel when the maximum is reached. Exposed via `max-message`. |
| `clearSelectionLabel` | `String` | `"Clear selection"`, translated | Accessible name of the clear button. Exposed via `clearselectionlabel`. |

The translated texts follow the language of the page: the closest `lang` attribute, `setDefaultLanguage()`, the `lang` of the document, then English.

Read-only JavaScript properties: `options` (the `dile-menu-item` elements), `selectedOption` (the one of the current value, or `undefined`), `selectedOptions` (an array, for `multiple`) and `opened`.

## Methods

- **open()**: Opens the panel with all the options.
- **close()**: Closes the panel.
- **clear()**: Removes the value, or all of them with `multiple`.
- **isEmpty()**: Returns `true` when there is no value.
- **focus()**: Moves the focus to the field, without opening the panel.
- **clearError()**: Clears the error state and the message.

## Form integration

- Inside a native `<form>`, the `value` of the option is sent with the `name` of the field, and nothing when there is no value or the field is disabled. An empty required field blocks the submit, a form reset restores the initial value and a disabled `<fieldset>` disables it. See [DileNativeValidity](/validation/dile-native-validity-mixin/).
- With `multiple`, the form gets one entry per value with the same name, like in a `<select multiple>`: read them with `formData.getAll('countries')`. For PHP, end the name with brackets, like `countries[]`.
- Enter submits the form when the panel is closed, like in a native input.
- In a [DileForm](/mixins/dile-form-mixin/), it works like any other field: `getData()`, `setData()`, `validate()` and the errors use its `name`. With `multiple`, its data is an array: don't add brackets to the name there, because in a `DileForm` they mean several fields. The server errors of one value, like `countries.0`, are shown in the field.

## Events

- **dile-combobox-changed**: Dispatched when the user chooses another option or removes the value, not when `value` is set from outside. Bubbles and is composed. `detail`: `{ name, value, text }`, with the text of the option. With `multiple`, `value` is the array and `text` the texts joined with commas, with the value itself when it has no option.
- **dile-combobox-search**: Dispatched when the text that the user searches changes, also to an empty text when the typed text is discarded or an option is chosen. Bubbles and is composed. `detail`: `{ name, text }`, with the typed text without the spaces of the ends.
- **dile-combobox-create**: With `creatable`, dispatched when the user chooses the row to create an option. The value doesn't change. Bubbles and is composed. `detail`: `{ name, text }`, with the typed text without the spaces of the ends.
- **element-changed**: Dispatched when the value changes after the first render, also from outside. Bubbles and is composed. `detail`: `{ name, value }`.
- **input**: Native event of the inner input, on every keystroke.
- **dile-overlay-opened** and **dile-overlay-closed**: Dispatched when the panel opens and closes. Both bubble and are composed.

```javascript
combobox.addEventListener('dile-combobox-changed', (e) => {
  console.log(e.detail.value, e.detail.text);
});
```

## Slots

- **main slot** (unnamed slot): the `dile-menu-item`, `dile-menu-group` and `dile-menu-divider` elements.

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-combobox-icon-color | Color of the arrow and of the clear button | --dile-input-color or #303030
--dile-combobox-icon-size | Size of the arrow and of the clear button | 20px
--dile-combobox-panel-color | Text color of the panel | --dile-menu-overlay-color or #303030
--dile-combobox-panel-background-color | Background color of the panel | --dile-menu-overlay-background-color or #fff
--dile-combobox-panel-border-radius | Border radius of the panel | --dile-menu-overlay-border-radius or 5px
--dile-combobox-panel-box-shadow | Box shadow of the panel | --dile-menu-overlay-box-shadow or 0 0 20px rgba(102, 102, 102, 0.5)
--dile-combobox-panel-padding | Padding of the panel | 0.25rem 0
--dile-combobox-panel-max-height | Maximum height of the panel before it scrolls | 260px
--dile-combobox-panel-min-width | Minimum width of the panel, which otherwise takes the width of the field | 0px
--dile-combobox-panel-transition | Transition of the panel when it opens and closes | ease 0.2s
--dile-combobox-panel-z-index | `z-index` of the panel | --dile-menu-overlay-z-index or 999
--dile-combobox-empty-padding | Padding of the message without results | 0.5rem 0.75rem
--dile-combobox-max-padding | Padding of the message of the maximum of options | 0.5rem 0.75rem
--dile-combobox-chip-background-color | Background color of the chips of `multiple` | #e5e5e5
--dile-combobox-chip-color | Text and icon color of the chips | #303030
--dile-combobox-chip-border-radius | Border radius of the chips | 3px
--dile-combobox-chip-font-size | Font size of the chips | 0.875em
--dile-combobox-chip-padding | Padding of the chips | 0 6px
--dile-combobox-chip-gap | Space between the chips | 4px
--dile-combobox-match-background-color | Background of the text of the options that matches the search. `transparent` removes it | rgba(102, 170, 255, 0.35)
--dile-combobox-match-color | Color of the text of the options that matches the search | inherit
--dile-combobox-chips-max-height | Maximum height of the chips before they scroll inside the field. `none` removes the limit | 8rem

The field, the label and the message use the same `--dile-input-*` and `--dile-required-indicator-*` custom properties as [dile-input](/components/dile-input/), and the options the `--dile-menu-item-*`, `--dile-menu-group-*` and `--dile-menu-divider-*` ones of [dile-menu](/components/dile-menu/#css-custom-properties). The highlighted option uses the hover colors, and the chosen one the `--dile-menu-item-selected-*` properties.

It exposes the CSS parts `field` (the box with the input, the chips and the buttons), `chip`, `chip-button`, `summary` (the "+4" chip, or the text with the number of chosen options, of `max-chips`), `input`, `clear-button`, `toggle-button`, `panel`, `select-all` (the row to choose all the options), `create` (the row to create an option), `loading` (the message while `loading`), `empty` (the message without results) and `max` (the message of the maximum of options).

## Accessibility

Key | Action
----|-------
Down / Up | Opens the panel, or moves to the next / previous option, wrapping around
Alt + Down / Alt + Up | Opens / closes the panel
Enter | Chooses the highlighted option. With the panel closed, submits the form
Escape | Closes the panel and restores the text of the current option
Tab | Leaves the field without choosing
Backspace | With `multiple` and an empty field, removes the last chosen option
Left | With `multiple` and an empty field, moves to the last chip

Keys in a chip:

Key | Action
----|-------
Left / Right | Moves to the previous / next chip. After the last one, returns to the field
Home / End | Moves to the first chip / returns to the field
Delete / Backspace | Removes the option and moves to the next chip, or to the previous one if it was the last
Enter / Space | Removes the option and returns to the field
Any character | Returns to the field and searches

In right to left languages, Left and Right are swapped.

- It follows the [ARIA combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/): the focus stays in the field while the panel is opened, and the options are announced from there. In browsers without `ariaActiveDescendantElement`, a live region announces the highlighted option.
- The message without results, and the one of the maximum of options, are announced too.
- With `multiple`, the chosen options are the description of the field, and choosing or removing one is announced ("France added"), because not every screen reader reads the change of `aria-selected`. The buttons of the chips are not tab stops, so the field is only one: move to them with the Left key.
- Give the field a name with `label` or `accessibleLabel`.
- Don't put interactive elements, like buttons or links, inside an option.

## dile-combobox demos

### Basic usage

```html:preview
<script type="module">
  import '@dile/ui/components/combobox/combobox.js';
</script>
<dile-combobox label="Country" placeholder="Search...">
  <dile-menu-item value="es">España</dile-menu-item>
  <dile-menu-item value="fr">France</dile-menu-item>
  <dile-menu-item value="it">Italia</dile-menu-item>
  <dile-menu-item value="pt" disabled>Portugal</dile-menu-item>
  <dile-menu-item value="uk">United Kingdom</dile-menu-item>
</dile-combobox>
```

### Groups and initial value

```html:preview
<dile-combobox label="Country" value="ar">
  <dile-menu-group label="Europe">
    <dile-menu-item value="es">España</dile-menu-item>
    <dile-menu-item value="fr">France</dile-menu-item>
  </dile-menu-group>
  <dile-menu-divider></dile-menu-divider>
  <dile-menu-group label="America">
    <dile-menu-item value="ar">Argentina</dile-menu-item>
    <dile-menu-item value="mx">México</dile-menu-item>
  </dile-menu-group>
</dile-combobox>
```

### With check mark

```html:preview
<dile-combobox check-mark label="Country" value="fr">
  <dile-menu-item value="es">España</dile-menu-item>
  <dile-menu-item value="fr">France</dile-menu-item>
  <dile-menu-item value="it">Italia</dile-menu-item>
</dile-combobox>
```

### Multiple

```html:preview
<dile-combobox multiple label="Countries" placeholder="Search..." value="es,fr">
  <dile-menu-item value="es">España</dile-menu-item>
  <dile-menu-item value="fr">France</dile-menu-item>
  <dile-menu-item value="it">Italia</dile-menu-item>
  <dile-menu-item value="pt">Portugal</dile-menu-item>
  <dile-menu-item value="uk">United Kingdom</dile-menu-item>
</dile-combobox>
```

### Multiple with select all

```html:preview
<dile-combobox multiple select-all label="Countries" placeholder="Search..." value="es">
  <dile-menu-item value="es">España</dile-menu-item>
  <dile-menu-item value="fr">France</dile-menu-item>
  <dile-menu-item value="it">Italia</dile-menu-item>
  <dile-menu-item value="pt">Portugal</dile-menu-item>
  <dile-menu-item value="uk">United Kingdom</dile-menu-item>
</dile-combobox>
```

### Multiple with a summary of the chosen options

Leave the field to see only the first two chips.

```html:preview
<dile-combobox multiple max-chips="2" label="Countries" placeholder="Search..." value="es,fr,it,pt">
  <dile-menu-item value="es">España</dile-menu-item>
  <dile-menu-item value="fr">France</dile-menu-item>
  <dile-menu-item value="it">Italia</dile-menu-item>
  <dile-menu-item value="pt">Portugal</dile-menu-item>
  <dile-menu-item value="uk">United Kingdom</dile-menu-item>
</dile-combobox>
```

### Multiple with a maximum

```html:preview
<dile-combobox multiple max="2" label="Choose up to two countries" placeholder="Search..." value="es">
  <dile-menu-item value="es">España</dile-menu-item>
  <dile-menu-item value="fr">France</dile-menu-item>
  <dile-menu-item value="it">Italia</dile-menu-item>
  <dile-menu-item value="pt">Portugal</dile-menu-item>
  <dile-menu-item value="uk">United Kingdom</dile-menu-item>
</dile-combobox>
```

### Keywords

Search "UK", "Holland" or "Deutschland".

```html:preview
<dile-combobox label="Country" placeholder="Search...">
  <dile-menu-item value="de" keywords="Deutschland">Germany</dile-menu-item>
  <dile-menu-item value="nl" keywords="Holland">Netherlands</dile-menu-item>
  <dile-menu-item value="es" keywords="España">Spain</dile-menu-item>
  <dile-menu-item value="gb" keywords="UK, England, Great Britain">United Kingdom</dile-menu-item>
</dile-combobox>
```

### Create options

Type a color that is not in the list.

```html:preview
<dile-combobox id="create-colors" creatable multiple label="Colors" placeholder="Search or create..." value="red">
  <dile-menu-item value="red">Red</dile-menu-item>
  <dile-menu-item value="green">Green</dile-menu-item>
  <dile-menu-item value="blue">Blue</dile-menu-item>
</dile-combobox>
<script type="module">
  const colors = document.getElementById('create-colors');
  colors.addEventListener('dile-combobox-create', (e) => {
    const option = document.createElement('dile-menu-item');
    option.value = e.detail.text.toLowerCase();
    option.textContent = e.detail.text;
    colors.append(option);
    colors.value = [...colors.value, option.value];
  });
</script>
```

### Custom filter

Only the options that start with the typed text: "in" finds "India" but not "Argentina".

```html:preview
<dile-combobox id="starts-with" label="Country" placeholder="Search...">
  <dile-menu-item value="ar">Argentina</dile-menu-item>
  <dile-menu-item value="in">India</dile-menu-item>
  <dile-menu-item value="id">Indonesia</dile-menu-item>
  <dile-menu-item value="it">Italia</dile-menu-item>
</dile-combobox>
<script type="module">
  import { normalize } from '@dile/ui/components/input-suggestions/index.js';
  document.getElementById('starts-with').filter = (option, text) =>
    normalize(option.textContent.trim()).startsWith(normalize(text));
</script>
```

### Icons and descriptions

```html:preview
<script type="module">
  import '@dile/ui/components/icon/icon.js';
  import '@dile/iconlib/lucide-icons/list.js';
  import '@dile/iconlib/lucide-icons/layout-grid.js';
</script>
<style>
  .combobox-description {
    display: block;
    opacity: 0.7;
    font-weight: normal;
  }
</style>
<dile-combobox label="View">
  <dile-menu-item value="list" label="List">
    <dile-icon icon="lucide.list"></dile-icon>
    <span>List <small class="combobox-description">One row per element</small></span>
  </dile-menu-item>
  <dile-menu-item value="grid" label="Grid">
    <dile-icon icon="lucide.layout-grid"></dile-icon>
    <span>Grid <small class="combobox-description">Cards in columns</small></span>
  </dile-menu-item>
</dile-combobox>
```

### In a form

```html:preview
<form id="combobox-form">
  <dile-combobox name="language" label="Language" placeholder="Search..." required>
    <dile-menu-item value="en">English</dile-menu-item>
    <dile-menu-item value="es">Español</dile-menu-item>
    <dile-menu-item value="fr">Français</dile-menu-item>
  </dile-combobox>
  <button>Send</button>
  <button type="reset">Reset</button>
</form>
<p id="combobox-data"></p>
<script type="module">
  const form = document.getElementById('combobox-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('combobox-data').textContent = `language: ${new FormData(form).get('language')}`;
  });
</script>
```

### Styled

```html:preview
<style>
  .styled-combobox {
    --dile-input-border-radius: 2rem;
    --dile-input-padding: 0.5rem 1rem;
    --dile-combobox-panel-background-color: #1e293b;
    --dile-combobox-panel-color: #cbd5e1;
    --dile-combobox-panel-border-radius: 0.8rem;
    --dile-combobox-panel-padding: 0.4rem;
    --dile-menu-item-border-radius: 0.5rem;
    --dile-menu-item-hover-color: #fff;
    --dile-menu-item-hover-background-color: #7b1fa2;
    --dile-menu-item-selected-background-color: #334155;
  }
</style>
<dile-combobox class="styled-combobox" accessibleLabel="Size" value="m">
  <dile-menu-item value="s">Small</dile-menu-item>
  <dile-menu-item value="m">Medium</dile-menu-item>
  <dile-menu-item value="l">Large</dile-menu-item>
</dile-combobox>
```
