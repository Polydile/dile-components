# Changelog of @dile/utils

Notable changes of the package. Older versions are only recorded in the git history.

## 4.6.0 - 2026-12-21

- `dile-calendar`, and so `dile-datepicker` (also with `calendarOnly`), `dile-datetimepicker` and `dile-date-range-picker`: **new look of today and the selected day**, so they are not confused. Today has no fill: it has a ring inside the day, in the primary color, and its number in bold. The selected day is filled with the primary color (`--dile-primary-color`, or `#2563eb`) and its number is white (`--dile-on-primary-color`) and bold; before, it was gray (`#ccc`) and today was a darker gray. When today is also the selected day, or the start or end of a range, it has the fill and a ring inside it. New custom properties: `--dile-calendar-today-border-color`, `--dile-calendar-today-border-width`, `--dile-calendar-today-font-weight`, `--dile-calendar-selected-font-weight` and `--dile-calendar-selected-today-border-color`. To keep the old look, set `--dile-calendar-selected-background-color: #ccc`, `--dile-calendar-selected-text-color: #303030`, `--dile-calendar-today-background-color: rgba(90, 90, 90, 0.2)`, `--dile-calendar-today-border-width: 0px` and both font weights to `normal`.
- `dile-calendar`: the focused day has an outline outside the day, in `--dile-calendar-day-focus-border-color`, instead of a border, so it is not confused with the ring of today.

## 4.5.0 - 2026-12-21

- **Needs `@dile/ui` 4.15.0 or later** for `dile-country-select`. Update both packages.
- `dile-country-select`: new `multiple` property, to choose several countries in a `dile-combobox`. The `value` is an array of codes, and native forms get one entry per country. New `max` and `maxMessage` (`max-message`) properties to limit how many can be chosen, and `maxChips` (`max-chips`) to show only some of them while the field doesn't have the focus.
- `dile-country-select`, `dile-phone-prefix-select`, `dile-input-phone`: each country is only once in the list. In Spanish, Myanmar (before also Birmania), Ciudad del Vaticano, República Democrática del Congo, Yibuti (before also Djibouti), Islas Turcas y Caicos and Sudáfrica were twice. The other names still find the country where there is a search. The codes of these countries don't change.
- `dile-country-select`, `dile-phone-prefix-select`, `dile-input-phone`: Saint Martin, the French part of the island, has its own code, `MF`, and the prefix `+590`. Before, it had the one of Sint Maarten, `SX`. **If you have saved values**, the ones with `SX` are shown as Sint Maarten now: they can't be told apart from the ones that chose Saint Martin.
- `dile-country-select`, `dile-phone-prefix-select`, `dile-input-phone`: fixed three names in Spanish: Eslovaquia (before Eslovakia), Yemen (before Jemen) and Macedonia del Norte (before República de Macedonia, which still finds it where there is a search). Their codes don't change.

## 4.4.1 - 2026-12-20

- `dile-datepicker`, `dile-datetimepicker`, `dile-date-range-picker`, `dile-input-phone`, `dile-country-select`: with `@dile/ui` 4.14.0 or later, the text of the disabled field is softer. Customize it with `--dile-input-disabled-color` and `--dile-input-disabled-placeholder-color`.

## 4.4.0 - 2026-12-20

- **Needs `@dile/ui` 4.13.0 or later** for `dile-country-select`. Update both packages.
- `dile-country-select`: new `searchable` property. The field is a `dile-combobox` instead of a `dile-select`, so the user can type to find the country, ignoring case and accents. The default, `false`, doesn't change the field.
- `dile-calendar`, and so `dile-datepicker`, `dile-datetimepicker` and `dile-date-range-picker`: the colors that were fixed can be customized, for example for a dark mode, with the new `--dile-calendar-selected-background-color`, `--dile-calendar-selected-text-color`, `--dile-calendar-disabled-day-background-color`, `--dile-calendar-disabled-day-text-color`, `--dile-calendar-day-hover-border-color` and `--dile-calendar-day-focus-border-color` custom properties. The defaults don't change the calendar.
- `dile-datepicker`, `dile-datetimepicker`, `dile-date-range-picker`: new `--dile-calendar-panel-background-color` and `--dile-calendar-panel-text-color` custom properties, so the panel has the same colors wherever it is opened, also inside the filters menu of `dile-crud`. Without them it has the ones of the `dile-menu-overlay`, as before.
- `dile-datepicker`, `dile-datetimepicker`, `dile-date-range-picker`: the background of the disabled field can be customized with `--dile-input-disabled-background-color`, `#f5f5f5` by default.

## 4.3.0 - 2026-12-19

- **Needs `@dile/ui` 4.12.0 or later** for the date components. Update both packages.
- `dile-datepicker`, `dile-datetimepicker`: new `calendarOnly` property. The date can't be typed, only chosen in the calendar: the field is a button with the icon inside, like `dile-date-range-picker`, and a click anywhere on it opens the calendar, which has a button to clear the date when the field is not `required`. It is validated like the normal field. New `messages` property for its texts, whose defaults are exported as `DATEPICKER_MESSAGES` and `DATETIMEPICKER_MESSAGES`, and `--dile-datepicker-clear-color` and `--dile-datepicker-clear-font-size` custom properties. The default, `false`, doesn't change the field.
- `dile-datepicker`, `dile-datetimepicker`: `horizontalAlign` and `verticalAlign` are `undefined` until you set them, because their default depends on `calendarOnly`. The position of the calendar doesn't change: only code that reads these properties can notice it.

## 4.2.0 - 2026-12-17

- `dile-horizontal-scroll`: new `dots` property, a row of dots below the elements with one for each position where the row can stop. The active one shows the current position, and a click on a dot moves the row to its position. They are not shown when everything fits. New `--dile-horizontal-scroll-dot-*` custom properties and `dots`, `dot` and `dot-active` parts.
- `dile-horizontal-scroll`: new `hide-buttons` attribute (`hideButtons` property), to show no previous and next buttons. The row still scrolls by touch, with the trackpad, with the keyboard and with the methods.

## 4.1.0 - 2026-12-17

- `dile-horizontal-scroll`: new component that shows its slotted elements (cards, images or any other element) in one row that scrolls horizontally, with previous and next buttons that are only shown when there is more content on their side. It has the `step` (number of elements that each button moves, all the visible ones by default), `snap` (the row always rests with an element aligned to its start, also after a swipe), `previousIcon` and `nextIcon` (icons of the buttons, from `@dile/iconlib` or a Lit template) and `accessibleLabel` properties, the `scrollToNext()` and `scrollToPrevious()` methods, the `dile-horizontal-scroll-end` event, the `--dile-horizontal-scroll-*` custom properties and the `scroller`, `button`, `previous` and `next` parts.
- `DileSmoothScroll` mixin, `dile-smooth-scroll`: `smoothScrollElementIntoView()` accepts the alignment options of `scrollIntoView()` as its second parameter, like `{ block: 'nearest', inline: 'start' }`.

## 4.0.3 - 2026-12-11

- `dile-datepicker`: new `valueFormat` property. With `valueFormat="iso"` the field still shows the date in the format of the locale, but `value` (and the data of the forms) is always `YYYY-MM-DD`. The default, `"locale"`, doesn't change.

## 4.0.2 - 2026-12-11

- `dile-network`: the close icon is now a native button, usable with the keyboard and named "Close" in the language of the component.

## 4.0.1 - 2026-12-10

- The npm package no longer includes the test files.

## 4.0.0 - 2026-12-07

Major version (4.0.0): it needs `@dile/ui` 4 and resolves the language of its components from the page. Follow the upgrade guide below.

### Upgrading from 3.x

#### `@dile/ui` and `@dile/iconlib` are peer dependencies

`@dile/ui` and `@dile/iconlib` are no longer in `dependencies`, but in `peerDependencies`: your project installs them, so the whole app shares one copy and the custom elements are registered once. Before, a version mismatch made npm install a second nested copy, and the elements of the copy that loaded first were used silently. Add them to your project if they are not there yet (npm 7+ and pnpm install peers automatically, Yarn doesn't):

```bash
npm i @dile/ui @dile/iconlib
```

#### Language of the page

`dile-country-select`, `dile-phone-prefix-select`, `dile-input-phone` and `dile-time-duration` have no default `language` any more (it was `"en"`). When it is not set, the language is resolved from the page, like the components of `@dile/ui`: the closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English. **On a page with `<html lang="es">`, their country names and texts are now in Spanish.** Set `language="en"` to keep them in English. Reading `language` returns `undefined` until you set it; the language in use is in the new `resolvedLanguage` getter.

#### Events with the `dile-` prefix (old names deprecated)

Like in `@dile/ui` 4, every event now starts with `dile-`. The old names are still dispatched during 4.x, right after the new ones, with the same `detail`, bubbling and composition: your listeners keep working, but move them to the new names before the next major version, which removes the old ones. Listen to only one of the two names, or your handler runs twice.

| Component | Before (deprecated) | Now |
|---|---|---|
| `dile-country-select` | `country-changed` | `dile-country-changed` |
| `dile-calendar` | `user-selected-date-changed` | `dile-calendar-date-selected` |
| `dile-calendar` | `user-selected-range-changed` | `dile-calendar-range-selected` |

`dile-datepicker`, `dile-datetimepicker` and `dile-date-range-picker` already listen to the new names of their calendar.

#### Locale of the date pickers

`dile-datepicker`, `dile-datetimepicker`, `dile-date-range-picker` and `dile-calendar` keep their `locale` property (a full locale like `es-ES`, because it sets the order of the dates, not only the texts). What changes is the default when `locale` is empty: before, they only read the `lang` of the document; now they resolve it like their texts: the closest `lang` attribute (or a `DileForm` with `language`), `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then `en-GB`. **A datepicker inside `<div lang="en-US">` now writes and reads `MM/DD/YYYY`.** Set `locale` to keep a fixed format. The locale in use is in the new `resolvedLocale` getter, which replaces `effectiveLocale` of `dile-calendar`. The labels of the time wheels of `dile-datetimepicker` follow the same locale (before they fell back to the language of the browser).

#### `dile-country-select`: only `country-select.js` registers the element

Importing the class (`country-select/index.js` or `src/DileCountrySelect.js`) used to register `dile-country-select` too, so the class could not be extended and registered with another tag without registering the original first. Now, like in the rest of the components, only `@dile/utils/components/country-select/country-select.js` registers it. If you imported the class and used the `<dile-country-select>` tag, import `country-select.js` too.

#### Import paths: always the full file

`package.json` no longer has `"main": "index.js"`: that file never existed, so `import '@dile/utils'` failed anyway. Import each module by its full path, with the extension. The paths without `.js` and the directory paths (`@dile/utils/mixins/smooth-scroll`) only worked because bundlers like Vite or webpack complete them: Node in ESM mode, browsers with import maps and some CDNs don't. They still work with those bundlers, but the docs and demos now use the full paths, which work everywhere:

| Before | Now |
|---|---|
| `@dile/utils/mixins/smooth-scroll` | `@dile/utils/mixins/smooth-scroll/index.js` |
| `@dile/utils/components/html-transform/html-transform` | `@dile/utils/components/html-transform/html-transform.js` |

### Added

- `dile-datepicker` (and `dile-datetimepicker`) use the messages of the form for their own validation (`'date.beforeMin'` in the `validationMessages` of a `DileForm`) before their default texts. The `validationMessages` property of the datepicker still wins.

### Changed

- `@dile/icons` is no longer used: the accept icon of `dile-datetimepicker` and the warning and close icons of `dile-network` are `@dile/iconlib` strings (`material.done`, `material.warning`, `material.highlight-off`), the same Material glyphs. Their SVGs now use `currentColor` instead of `fill`: the `--dile-datetimepicker-accept-icon-*` and `--dile-network-*-icon-color` custom properties work as before, but CSS of your own that targeted the `path` or `svg` of these icons may need a change.
- Needs `@dile/ui` 4: the fields use `DileEmitChange` / `emitChange()`, the new names of `DileEmmitChange` / `emmitChange()`.
- `dile-datepicker`, `dile-datetimepicker` and `dile-date-range-picker` listen to the `dile-overlay-*` events of `@dile/ui` 4. `dile-datepicker` and `dile-input-phone` dispatch `dile-enter-pressed`, inherited from `dile-input` (the old `enter-pressed` is still dispatched during 4.x, deprecated). Their overlays dispatch `dile-overlay-opened` / `dile-overlay-closed` too, with `overlay-opened` / `overlay-closed` deprecated.
- `dile-datepicker` (and `dile-datetimepicker`): the trigger button no longer reads the legacy `--dile-input-icon-hover-bg` custom property. Use `--dile-datepicker-trigger-hover-background-color`.
- `dile-datepicker` (centered vertically by default): a positive `moveTop` now moves the calendar down, like in the other overlays, after the change of `DileOverlay` in `@dile/ui`. Before, it moved it up: change the sign of `moveTop` to keep the position.

## 3.5.1 - 2026-11-29

### Changed

- `dile-datepicker` uses the language resolution of `@dile/ui` for its validation messages.

## 3.5.0 - 2026-11-29

Frontend validation. Needs `@dile/ui` 3.24.0.

### Added

- `required` property in `dile-country-select`.
- `dile-datepicker` and `dile-input-phone` report their invalid values with `getValidationError()` and take part in the validation of native `<form>` elements (`DileNativeValidity`).
- `dile-country-select` is now form-associated and sends its value in a native `<form>`.
