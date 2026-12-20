# dile-country-select: searchable by default

`dile-country-select` (`packages/utils/components/country-select/`) has a `searchable` property that replaces its inner `dile-select` with a `dile-combobox`. It is opt-in, confirmed by the user, because changing it for everybody breaks things:

- Phones lose the native picker.
- The CSS custom properties of `dile-select` stop having effect.
- In searchable mode the initial value dispatches no event.

For the next major version of `@dile/utils`, consider making it the default, when `dile-combobox` is stable (its docs page says experimental) and its manual checks are done (`backlog/accessibility/combobox-manual-checks.md`). It would need a way to keep the current select, and an entry in the changelog as a breaking change.
