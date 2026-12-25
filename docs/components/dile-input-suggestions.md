---
title: Input Suggestions
package: '@dile/ui'
element: '&lt;dile-input-suggestions&gt;'
status: stable
summary: Free text field that shows suggestions while typing (editable combobox). The value is always the typed text; choosing a suggestion emits the whole object.
tags: forms
---

# dile-input-suggestions

Free text field with a list of suggestions that appears while the user types. It follows the WAI-ARIA APG editable combobox ("list autocomplete") pattern: the value of the field is **always the typed text**, and choosing a suggestion copies its text into the field and emits `dile-input-suggestions-selected` with the whole object, so you decide what to do with it.

Use it when the user can type anything but you want to help with known values (product names, cities, previous concepts...). If the user must choose one of the values, use [dile-select-search](/components/dile-select-search/) or [dile-select-ajax-overlay](/components/dile-select-ajax-overlay/) instead.

The suggestions list is a [dile-select-overlay](/components/dile-select-overlay/) anchored to the field, so it shares its keyboard behavior, styles and CSS parts.

There is an Ajax variant, [dile-ajax-input-suggestions](/crud/ajax-input-suggestions/), in `@dile/crud`.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/input-suggestions/input-suggestions.js';
```

Use the component, giving it the suggestions as an array of objects. They are filtered by `displayProperty`, ignoring case and accents.

```html
<dile-input-suggestions
  name="concept"
  label="Concept"
  .suggestions=${[{ id: 1, name: 'Web hosting' }, { id: 2, name: 'Domain name' }]}
></dile-input-suggestions>
```

`suggestions` can also be a function `(keyword) => array | Promise<array>` that decides what to return for the typed text.

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `name` | `String` | `undefined` | Name of the field, used by the forms and in the events. It is a form-associated element. |
| `value` | `String` | `""` | The typed text. |
| `label` | `String` | `undefined` | Text of the visible label. |
| `accessibleLabel` | `String` | `undefined` | Accessible name when there is no visible `label`. Without both, `placeholder` is used. Exposed via `accessiblelabel`. |
| `placeholder` | `String` | `""` | Text displayed when the field is empty. |
| `disabled` | `Boolean` | `false` | Disables the field and the suggestions. |
| `required` | `Boolean` | `undefined` | Shows the required indicator in the label and sets `aria-required="true"`. See [Required fields](/components/dile-input/#required-fields). |
| `errored` | `Boolean` | `false` | Shows the field and the message with the error style. |
| `message` | `String` | `""` | Feedback or error message, displayed below the field. |
| `hideErrorOnInput` | `Boolean` | `undefined` | Clears the error when the user types or chooses a suggestion. Exposed via `hideerroroninput`. |
| `suggestions` | `Array \| Function` | `[]` | Array of objects, or function `(keyword) => array \| Promise<array>` that returns the suggestions for the typed text. |
| `displayProperty` | `String` | `"name"` | Property of the suggested object copied into the field. Exposed via `displayproperty`. |
| `getOptionText` | `Function` | `undefined` | `(item) => string`: text of each suggestion in the list. It is also its accessible name. Set it as a property. |
| `minLength` | `Number` | `2` | Minimum number of characters to show suggestions. Exposed via `minlength`. |
| `delay` | `Number` | `300` | Milliseconds to wait after the last keystroke. |
| `optionRenderer` | `Function` | `undefined` | `(item, index) => TemplateResult \| string`: template of each suggestion. It receives the original object. Set it as a property. |
| `optionParts` | `String` | `undefined` | Names of extra parts used inside `optionRenderer`, separated by spaces or commas. They are re-exported to style them with `::part()`. Exposed via `optionparts`. |
| `resultsAnnouncement` | `Function` | English text | `(count) => string`: text announced to screen readers when the suggestions appear. By default, `"N suggestions available"`. Set it as a property. |
| `opened` | `Boolean` | — | Read only. Whether the list of suggestions is open. |

## Methods

Method | Parameters | Description
-------|------------|------------
`focus(options)` | `options: FocusOptions` (optional) | Moves the focus to the text field.
`set(value)` | `value: string` | Sets the text of the field. `null` and `undefined` become an empty string.
`clear()` | *none* | Empties the field and the suggestions.
`clearError()` | *none* | Removes the error state and the message.

It also takes part in the validation of native forms, with `checkValidity()`, `reportValidity()` and `setCustomValidity()`. See [DileNativeValidity](/validation/dile-native-validity-mixin/).

## Events

Event | Detail | Description
------|--------|------------
`element-changed` | `{ name, value }` | Dispatched when the text changes. Bubbles.
`dile-input-suggestions-selected` | `{ name, item }` | Dispatched when a suggestion is chosen, after the `element-changed` of the new text. `item` is the whole object of the suggestion. Bubbles.

## Slots

- **prefix slot**: content inside the field border, before the text (e.g. an icon).
- **suffix slot**: content inside the field border, after the text (e.g. an icon button).

Give an accessible name to interactive content (like an icon button), and hide decorative icons from screen readers with `aria-hidden="true"`.

```html
<dile-input-suggestions name="concept" label="Concept">
  <span slot="prefix" aria-hidden="true"><dile-lucide-icon-tag></dile-lucide-icon-tag></span>
  <button type="button" slot="suffix" aria-label="Search in the catalog" @click=${this.openCatalog}>
    <dile-lucide-icon-search></dile-lucide-icon-search>
  </button>
</dile-input-suggestions>
```

## CSS Custom Properties

The field uses the usual `--dile-input-*` custom properties and the list the `--dile-select-overlay-*` ones. Besides:

Custom property | Description | Default
----------------|-------------|---------
--dile-input-suggestions-min-width | Minimum width of the suggestions list when the field is narrower | 16rem
--dile-input-suggestions-margin-bottom | Bottom margin of the component | 10px

## CSS Parts

Part | Element
-----|--------
option | Each suggestion of the list
option-highlighted | The highlighted suggestion
option-selected | The selected suggestion
option-content | The content of each suggestion

The names set in `optionParts` are exposed too.

## Accessibility

The field is a `role="combobox"`, and the number of suggestions and the highlighted one are announced to screen readers.

Key | Action
----|-------
`ArrowDown` / `ArrowUp` | Move through the suggestions.
`Home` / `End` | Go to the first or the last suggestion.
`Enter` | Chooses the suggestion highlighted with the keyboard. Without one, the typed text stays and the list closes.
`Escape` | Closes the list without changing the text.

Only suggestions highlighted with the keyboard are chosen with Enter, never the one under the mouse pointer.

## Extending dile-input-suggestions

`DileInputSuggestionsBase` (exported from `@dile/ui/components/input-suggestions/index.js`) holds the behavior. Subclasses implement `loadData()`, which gets the suggestions for `this.keyword` and calls `this.setResults(data, requestId)`. It also offers extension points, used by [dile-input-tags](/components/dile-input-tags/): `renderBeforeField()`, `renderFieldEnd()`, `filterResults(data)`, `onEnterWithoutSuggestion(e)` and `selectItem(item)`.

## dile-input-suggestions demos

### Basic usage

```html:preview
<script type="module">
  import '@dile/ui/components/input-suggestions/input-suggestions.js';
  const field = document.getElementById('suggestionsDemo');
  field.suggestions = [
    { id: 1, name: 'Web hosting' },
    { id: 2, name: 'Domain name' },
    { id: 3, name: 'Domain renewal' },
    { id: 4, name: 'Maintenance' },
  ];
  field.addEventListener('dile-input-suggestions-selected', (e) => {
    document.getElementById('suggestionsDemoOutput').textContent = JSON.stringify(e.detail.item);
  });
</script>
<dile-input-suggestions id="suggestionsDemo" name="concept" label="Concept" minLength="1" delay="100"></dile-input-suggestions>
<p>Chosen suggestion: <span id="suggestionsDemoOutput">-</span></p>
```
