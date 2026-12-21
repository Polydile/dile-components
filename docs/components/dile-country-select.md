---
title: Country Select
package: '@dile/utils'
element: '&lt;dile-country-select&gt;'
status: stable
summary: Country selection field with a pre-configured list in English and Spanish, priority countries for quick access, optional search by typing and multiple selection.
tags: forms
---

# dile-country-select

Web Component for selecting countries with support for multiple languages, based on [dile-select](/components/dile-select) element.

Provides a pre-configured country list in Spanish and English with the ability to set priority countries at the top of the list for quick access. With `searchable`, the user can type to find the country, and with `multiple`, choose several.

## Installation

```bash
npm i @dile/utils @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/utils/components/country-select/country-select.js';
```

Use the component.

```html
<dile-country-select name="country" language="es"></dile-country-select>
```

## Search

Add `searchable` to find the country by typing. The field is then a [dile-combobox](/components/dile-combobox/) instead of a `dile-select`: the search ignores case and accents, and Enter chooses the best match. Some countries are found by other names too: in Spanish, "Birmania" finds "Myanmar".

```html
<dile-country-select name="country" searchable></dile-country-select>
```

Without `searchable`, the field is a native select, which opens the system picker on mobile devices.

## Multiple selection

With `multiple` the user can choose several countries, shown as chips in the field. It always uses a [dile-combobox](/components/dile-combobox/#multiple-selection), so the user can type to find the countries and `searchable` is not needed.

```html
<dile-country-select name="countries" multiple max="3" value="ES,FR"></dile-country-select>
```

- The `value` is an array of codes, also in the events. The attribute is a comma separated list. Assign a new array to change it: changing the current one is not detected.
- `max` limits how many countries the user can choose, and `max-message` changes the message shown when the limit is reached.
- `max-chips` keeps the field in one line: while it doesn't have the focus, it shows only that number of countries and a "+4" chip with the others, or with `0`, the number of countries chosen. See [dile-combobox](/components/dile-combobox/#many-chosen-options).
- A native `<form>` gets one entry per country with the same name, like in a `<select multiple>`: read them with `formData.getAll('countries')`. In a [DileForm](/mixins/dile-form-mixin/) the data is an array.
- As with `searchable`, phones don't show their native picker, the custom properties of `dile-select` have no effect and the initial value dispatches no event.

## Localization

The component supports multiple languages through the `language` property:

```html
<!-- Spanish -->
<dile-country-select language="es"></dile-country-select>

<!-- English -->
<dile-country-select language="en"></dile-country-select>
```

Without `language`, the component uses the language of the page: the closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English.

The language property controls:
- The label text (País / Country, in plural with `multiple`)
- The placeholder text (Selecciona un país / Select a country, in plural with `multiple`)
- The country names displayed in the list

## Properties

- **value**: The ISO code of the selected country. With `multiple`, an array of codes, or a comma separated list as an attribute
- **name**: The name attribute of the select element
- **label**: Custom label for the field. If not provided, uses default based on language
- **language**: Language code ('es' or 'en'). When not set, it is resolved from the page: the closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English.
- **required**: Boolean, the label shows the required indicator and the select gets `aria-required="true"`. See [Required fields](/components/dile-input/#required-fields)
- **errored**: Boolean to indicate error state
- **message**: Error message to display
- **quietOnStart**: Suppress validation on load. Defaults to false
- **hideErrorOnInput**: Hide error message when user starts typing. Defaults to false
- **searchable**: Boolean, uses a `dile-combobox` to find the country by typing. Defaults to false. See [Search](#search)
- **multiple**: Boolean, lets the user choose several countries. Defaults to false. See [Multiple selection](#multiple-selection)
- **max**: Number, maximum of countries that the user can choose with `multiple`. Without it, there is no limit
- **maxMessage**: Message shown when the maximum is reached. By default, a text in the current language. Exposed via `max-message`
- **maxChips**: Number, with `multiple`, the number of countries shown while the field doesn't have the focus, followed by a "+4" chip. With `0`, the number of countries chosen. Without it, all of them. Exposed via `max-chips`
- **priorityCountries**: ISO codes of countries to show first, separated by `|`. Example: 'ES|US|FR'

## Form integration

The component is a form-associated element: inside a native `<form>` the ISO code is sent with its `name`, an empty required field blocks the submit and a form reset restores the initial value. See [DileNativeValidity](/validation/dile-native-validity-mixin/).

## Events

- **dile-country-changed**: Fired when the country selection changes: when the user selects a country, when `value` is set by code, and with the initial value on the first render (unless `quietOnStart`, `searchable` or `multiple` are set). Up to version 3 it was `country-changed`: the old name is still dispatched during 4.x (deprecated) and will be removed in the next major version.
  - `event.detail.value`: The ISO code of the selected country, or the array of codes with `multiple`
- **element-changed**: Dispatched by the inner field when its value changes. It bubbles and is composed, so it is heard on `dile-country-select`.
  - `event.detail.name`: The `name` of the field
  - `event.detail.value`: The ISO code of the selected country, or the array of codes with `multiple`

## CSS Custom Properties

This component inherits most custom properties from [dile-select](/components/dile-select). You can customize the styling using standard dile-select CSS custom properties.

With `searchable` or `multiple`, it uses the ones of [dile-combobox](/components/dile-combobox/#css-custom-properties). The `--dile-input-*` properties work in both.

## Examples

### Basic usage (English)

```html:preview
<script type="module">
  import '@dile/utils/components/country-select/country-select.js';
</script>
<dile-country-select name="country" language="en"></dile-country-select>
```

### With search

```html:preview
<dile-country-select searchable name="country" language="en" priority-countries="US|GB|FR"></dile-country-select>
```

### Multiple

```html:preview
<dile-country-select multiple name="countries" language="en" value="ES,FR" priority-countries="US|GB|FR"></dile-country-select>
```

### Spanish version

```html:preview
<dile-country-select name="country" language="es"></dile-country-select>
```

### With custom label

```html:preview
<dile-country-select 
  name="country" 
  language="en"
  label="Choose your location">
</dile-country-select>
```

### With priority countries

```html:preview
<dile-country-select 
  name="country"
  language="en"
  priority-countries="US|GB|FR">
</dile-country-select>
```

In this example, United States (US), United Kingdom (GB), and France (FR) appear at the top of the list in that order, followed by a separator and the remaining countries.

### With default value

```html:preview
<dile-country-select 
  name="country"
  language="en"
  value="US">
</dile-country-select>
```

### With error state

```html:preview
<dile-country-select 
  name="country"
  language="en"
  errored
  message="Please select a country">
</dile-country-select>
```

### JavaScript integration

```javascript
const countrySelect = document.querySelector('dile-country-select');

// Listen for country changes
countrySelect.addEventListener('dile-country-changed', (e) => {
  console.log('Selected country:', e.detail.value);
});

// Set value programmatically
countrySelect.value = 'ES';

// Check selected value
console.log(countrySelect.value);
```

## Supported Countries

The component includes a comprehensive list of countries in both Spanish and English:

- **Spanish version**: more than 240 countries and territories with Spanish names
- **English version**: more than 240 countries and territories with English names

Countries are identified by their ISO 3166-1 alpha-2 code, and each code is only once in the list.

## Notes

- When using `priority-countries`, a visual separator is displayed between priority countries and the rest
- The component validates the ISO codes provided in `priority-countries` and silently ignores invalid ones
- The country list is alphabetically sorted, except when `priority-countries` is specified
