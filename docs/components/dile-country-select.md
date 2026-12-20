---
title: Country Select
package: '@dile/utils'
element: '&lt;dile-country-select&gt;'
status: stable
summary: Country selection field with a pre-configured list in English and Spanish, priority countries for quick access and optional search by typing.
tags: forms
---

# dile-country-select

Web Component for selecting countries with support for multiple languages, based on [dile-select](/components/dile-select) element.

Provides a pre-configured country list in Spanish and English with the ability to set priority countries at the top of the list for quick access. With `searchable`, the user can type to find the country.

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

Add `searchable` to find the country by typing. The field is then a [dile-combobox](/components/dile-combobox/) instead of a `dile-select`: the search ignores case and accents, and Enter chooses the first match.

```html
<dile-country-select name="country" searchable></dile-country-select>
```

Without `searchable`, the field is a native select, which opens the system picker on mobile devices.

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
- The label text (País / Country)
- The placeholder text (Selecciona un país / Select a country)
- The country names displayed in the list

## Properties

- **value**: The ISO code of the selected country
- **name**: The name attribute of the select element
- **label**: Custom label for the field. If not provided, uses default based on language
- **language**: Language code ('es' or 'en'). When not set, it is resolved from the page: the closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English.
- **required**: Boolean, the label shows the required indicator and the select gets `aria-required="true"`. See [Required fields](/components/dile-input/#required-fields)
- **errored**: Boolean to indicate error state
- **message**: Error message to display
- **quietOnStart**: Suppress validation on load. Defaults to false
- **hideErrorOnInput**: Hide error message when user starts typing. Defaults to false
- **searchable**: Boolean, uses a `dile-combobox` to find the country by typing. Defaults to false. See [Search](#search)
- **priorityCountries**: ISO codes of countries to show first, separated by `|`. Example: 'ES|US|FR'

## Form integration

The component is a form-associated element: inside a native `<form>` the ISO code is sent with its `name`, an empty required field blocks the submit and a form reset restores the initial value. See [DileNativeValidity](/validation/dile-native-validity-mixin/).

## Events

- **dile-country-changed**: Fired when the country selection changes: when the user selects a country, when `value` is set by code, and with the initial value on the first render (unless `quietOnStart` or `searchable` are set). Up to version 3 it was `country-changed`: the old name is still dispatched during 4.x (deprecated) and will be removed in the next major version.
  - `event.detail.value`: The ISO code of the selected country
- **element-changed**: Dispatched by the inner field when its value changes. It bubbles and is composed, so it is heard on `dile-country-select`.
  - `event.detail.name`: The `name` of the field
  - `event.detail.value`: The ISO code of the selected country

## CSS Custom Properties

This component inherits most custom properties from [dile-select](/components/dile-select). You can customize the styling using standard dile-select CSS custom properties.

With `searchable`, it uses the ones of [dile-combobox](/components/dile-combobox/#css-custom-properties). The `--dile-input-*` properties work in both.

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

Countries are identified by their ISO 3166-1 alpha-2 code.

## Notes

- When using `priority-countries`, a visual separator is displayed between priority countries and the rest
- The component validates the ISO codes provided in `priority-countries` and silently ignores invalid ones
- The country list is alphabetically sorted, except when `priority-countries` is specified
