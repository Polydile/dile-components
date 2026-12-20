# dile-combobox: more control over the filter

## Context

`_filter()` in `packages/ui/components/combobox/src/DileCombobox.js` shows the options whose `label`, text content or `keywords` contain the typed text, ignoring case and accents. There is no way to change it. The options are `dile-menu-item` elements, and the filter marks them with `data-filtered-out`.

## Improvements

- **Order of the results**: the options keep their order, so with "in" a country that contains it can be highlighted before "India". The same with a keyword that is exactly the text: with "UK", "Ukraine" is highlighted before "United Kingdom". Highlighting first the option that starts with the text would fix most cases without moving the options.
- **Match by words**: "kingdom united" finds nothing. Split the text and ask for all the words.
- **Custom filter**: a `filter` function property, `(option, text) => Boolean`, for everything else.
- **Highlight the matching text** in each option. The options are light DOM of the app, so don't change their content: look at the CSS Custom Highlight API, and check how it works with slotted content and its browser support.
- **Long lists**: every option is a Lit element in the DOM. With about 250 countries, opening and filtering is immediate. Measure with 1,000 or more before thinking about a limit of visible results. For really long lists, searching in the server is better (see `backlog/component-ideas/ajax-combobox.md`).

## References

- `packages/ui/components/combobox/combobox.spec.js` has the tests of the current filter, including groups and dividers.
