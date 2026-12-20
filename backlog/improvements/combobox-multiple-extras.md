# dile-combobox: pending items of the multiple mode

## Context

`dile-combobox` has a `multiple` property (`packages/ui/components/combobox/src/DileCombobox.js`): the value is an array, the chosen options are chips inside the field, and native forms get one entry per value. These items were left out of the first version. They are independent of each other.

## Summary of the chosen options

The chips scroll inside the field from a maximum height (`--dile-combobox-chips-max-height`). For forms where the field has to stay in one line, an optional summary such as "3 selected", or "+4" after the first chips, while the field doesn't have the focus. It needs texts in `packages/ui/lib/language/texts.js`.

## Announcement of the added options

Removing an option from its chip or with Backspace is announced in the live region. Choosing one in the panel relies on the change of `aria-selected`. Check with screen readers whether that is enough (see `backlog/accessibility/combobox-manual-checks.md`).

## Multiple country select

Add `multiple` to `dile-country-select` (`packages/utils/components/country-select/src/DileCountrySelect.js`). Decided with the user: `multiple` alone is enough, without `searchable`. The inner `dile-select` only takes one value, so `multiple` uses the inner `dile-combobox` by itself, and `multiple searchable` is the same as `multiple`. The user can always type to search then: explain it in the docs, don't add a mode without the text field.

- **Value**: an array with `multiple`, and a string without it, like in `dile-combobox` (the attribute, a comma separated list). The same for `detail.value` of `dile-country-changed` and the deprecated `country-changed`.
- **Forms**: `updated()` sends one value with `setFormValue()`. With `multiple`, send one entry per country with the `name`, also when the `name` changes, and copy the array for the initial value that the reset restores. Check `required`, `isEmpty()` and `DileForm`.
- **`max`** and `maxMessage`: pass them to the combobox.
- **Repeated codes**: `countriesData.js` has several names with the same code, so the chip of the second one would show the name of the first. In Spanish: `MM` (Birmania, Myanmar), `VA` (Ciudad del Vaticano, Vaticano), `CD` (Congo Democrático, República Democrática del Congo), `DJ` (Djibouti, Yibuti), `TC` (Islas Caicos, Islas Turcas y Caicos), `ZA` (República Sudafricana, Sudáfrica) and `SX` (San Martín, Sint Maarten). In English: `SX` (Saint Martin, Sint Maarten). They are synonyms or old names, not regions, which have their own code (Gibraltar is `GI`). Decided with the user:
  - One option per code, with the current name. The other name is still useful to find the country, so make it a search word, with the `keywords` property of `dile-menu-item`: "Birmania" finds "Myanmar". `@dile/utils` then needs the version of `@dile/ui` that has it (after 4.14.0) as its minimum peer dependency.
  - Without search (`dile-select`), show both names when the other one is well known: "Myanmar (Birmania)".
  - `SX` is only Sint Maarten. Saint Martin, the French part, is another territory: give it its own code, `MF`.
  - Don't just delete the second names: `dile-phone-prefix-select` uses the same list, and `getPhonePrefixCountries()` (`phone-prefix-select/src/phonePrefixesData.js`) already groups them by code, with the first name shown and the others as search `aliases`. Move them to an explicit `aliases` field in `countriesData.js`, and make both components read it. The name shown there can change too ("Birmania" to "Myanmar"), and `MF` needs its prefix, `+590`.
  - Values already saved as `SX` for Saint Martin can't be told apart from Sint Maarten: mention it in the changelog. The other codes don't change.
- **Docs**: as with `searchable`, phones don't show the native picker, the custom properties of `dile-select` have no effect and the initial value dispatches no event.
