# dile-country-select

Web component for selecting countries with support for multiple languages.

## Installation

```bash
npm install @dile/utils
```

## Usage

```html
<dile-country-select 
  name="country" 
  language="es"
  label="País">
</dile-country-select>
```

## Properties

- **value** (String): The ISO code of the selected country
- **name** (String): The name attribute of the select element
- **label** (String): Label for the field. If not provided, uses default based on language
- **language** (String): Language code ('es' or 'en'). Defaults to 'en'
- **errored** (Boolean): Whether the field has an error
- **message** (String): Error message to display
- **quietOnStart** (Boolean): Suppress validation on load. Defaults to false
- **hideErrorOnInput** (Boolean): Hide error message when user starts typing. Defaults to false
- **searchable** (Boolean): Uses a `dile-combobox` to find the country by typing. Defaults to false
- **multiple** (Boolean): Lets the user choose several countries: `value` is an array of codes. Defaults to false
- **max** (Number): Maximum of countries that the user can choose with `multiple`
- **maxMessage** (String): Message shown when the maximum is reached
- **maxChips** (Number): With `multiple`, countries shown while the field doesn't have the focus, followed by a "+4" chip. With `0`, the number of countries chosen
- **priorityCountries** (String): ISO codes of countries to show first, separated by `|`. Example: 'ES|US|FR'

## Events

- **dile-country-changed**: Emitted when the country selection changes (`country-changed`, its name up to version 3, is still dispatched during 4.x, deprecated)
  - detail: `{ value: 'US' }`

## Supported Languages

- **es**: Spanish
- **en**: English (default)

## Example

```html
<dile-country-select 
  id="countrySelect"
  name="country" 
  language="es"
  label="Seleccione su país"
  priority-countries="ES|MX|AR">
</dile-country-select>

<script>
  const select = document.querySelector('#countrySelect');
  select.addEventListener('dile-country-changed', (e) => {
    console.log('Selected country:', e.detail.value);
  });
</script>
```

In this example, Spain (ES), Mexico (MX), and Argentina (AR) will appear at the top of the list in that order, followed by the rest of the countries sorted alphabetically.

## Styling

You can customize the component using CSS custom properties through the underlying `dile-select` component.
