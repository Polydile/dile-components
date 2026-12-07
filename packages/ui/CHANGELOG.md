# Changelog of @dile/ui

Notable changes of the package. Older versions are only recorded in the git history.

## Unreleased

### Added

- `dile-input-mask`: `minChars` property, the minimum number of characters (letters and digits, without separators) of a complete value. For values of variable length, like IBANs: `mask="AA00 XXXX XXXX XXXX XXXX XXXX XXXX XXX" minChars="15"`.
- `dile-input-mask`: messages of its own validation by reason (`invalid`, `incomplete`), from the `validationMessages` of the form (`'iban.incomplete'`) or its own `validationMessages` property, like the datepicker.
- `dile-textarea`: `disableAutocomplete` and `labelRight` properties, like `dile-input`.
- `dile-menu-overlay`: `arrow` option, an arrow on the edge of the panel pointing to the trigger, so it is clear which trigger a panel belongs to. It follows the panel when it flips above the trigger or is moved to fit in the viewport, and is styled with `--dile-menu-overlay-arrow-size`, `--dile-menu-overlay-arrow-color`, `--dile-menu-overlay-arrow-filter` and the `arrow` part. Off by default: the other components built on the overlay don't change.
- `dile-popover` shows the arrow by default. Set its `arrow` property to `false` to remove it. With `verticalAlign="top"`, the arrow adds 10px between the trigger and the panel.
- `dile-file-preview` is documented as a public component, in the `dile-drop-file` page.
- `DileFieldWrapper`: wrappers that declare `static formAssociated = true` work in plain `<form>` elements. The mixin attaches their `ElementInternals` (`this.internals`), applies `DileNativeValidity` (required and the own error of the inner field block the native submit, the error points to the inner control), submits their `value` (`formValue` getter) and restores it on form reset. Wrappers without `formAssociated` behave as before.

### Changed

- `dile-input-mask`: without a `language`, the messages follow the language of the form, the default language set with `setDefaultLanguage()` or the document, like the rest of the fields. Before, they were always in English. `ca` is the code of Catalan (`cat` still works).
- `dile-input-mask`: the description of the expected format is translated and follows the order of the mask ("2 letters, 2 digits and 27 letters or digits"). Before, it was always in English and grouped by type.
- `dile-menu-hamburger` does not dispatch `dile-menu-hamburger-closed` on the first render any more: the menu was never opened. It still fires on every close after an opening.
- `DileOverlay` (`dile-menu-overlay`, `dile-popover`, `dile-time-picker`, `dile-selector-overlay`...): with `verticalAlign="center"`, positive `moveTop` values now move the overlay down, like the other alignments. Before, they moved it up: change the sign of `moveTop` in your centered overlays to keep their position.

### Removed (breaking)

- `dile-web-visor` (`@dile/ui/components/web-visor/web-visor.js`): it was experimental and not maintained (it showed the page in an iframe without `sandbox` and did not validate the URL). Use `dile-web-viewer` from `@dile/viewer`, secure by default.
- `dile-input-contact` (`@dile/ui/components/input/input-contact.js`), deprecated and undocumented: its phone validation only accepted Spanish numbers. Use `dile-input-phone` from `@dile/utils` for phone numbers and `dile-input` with `type="email"` for emails.

### Fixed

- `dile-input-mask`: `getValidationError()` rejected every value shorter than the mask, so `DileForm.validate()` failed for valid IBANs of most countries (24 characters in Spain, with a 31-character mask). Use `minChars` for masks of variable length.
- `dile-radio-group-dialog` dispatched `element-changed` and `dile-radio-group-changed` twice per selection, and once when the selected option was clicked again. Now once per change.
- `dile-number-picker`: `dile-number-picker-value-changed` was dispatched twice per change (three times on the first render). Now once. `clear()` no longer throws.
- `dile-light-mode-switch` read the initial state from the default `dark-theme` class even with a custom `darkModeClass`.
- `dile-avatar`: the default font size was lost because `--dile-avatar-font-size-subtract` defaulted to `14` without a unit. It is `14px` now.
- `dile-confirm`: the default `cancelLabel` is `"Cancel"` (it was `"Cancell"`).
- `dile-textarea` no longer binds undefined listeners (`keypress`, `blur`, `focus`).
- `dile-select`: when `value` was set before its option existed (options loaded later, e.g. via ajax), the native select kept showing its first option. Now the value is applied again whenever the options of the slotted select change (added, removed, replaced or with a new `value`), or the slotted select itself is replaced, without changing `value` or dispatching `element-changed`. A replaced select also gets the `change` listener and the disabled state.

## 3.26.2 - 2026-11-30

### Added

- `DileForm` passes `{ messages }` to the `getValidationError()` of the fields: the messages of `validationMessages` for that field, by reason (`'date.beforeMin'` → `{ beforeMin }`), also through `DileFieldWrapper`. New method `getFieldOwnMessages(name)`.
- `dile-time-picker` uses those messages before its default texts. Its `validationMessages` property still wins.

### Fixed

- `DileForm`: `validate()` and `clearErrors()` erased the help text of the fields without error, and `validateField()` erased it when the field was valid. Now they only touch the fields with an error, so the help text of the valid fields stays, and an error shown by `validate()` gives the help text back when it is fixed.

## 3.26.0 - 2026-11-30

### Added

- `DileForm`: `skip-hidden` attribute (`skipHidden` property). It skips the fields the user cannot see (`checkVisibility()` is `false`) in `validate()`, `validateField()` and live validation.
- `DileForm`: `validate()` writes a console warning when the first invalid field is not visible, since the user cannot see its error.

### Changed

- `DileForm`: when the form puts an error on a field, it remembers the message the field had (its help text) and shows it again when the error is cleared (`clearErrors()`, `validateField()` and live validation). Before, the help text was lost.

## 3.25.0 - 2026-11-29

### Added

- New `@dile/ui/lib/language` module: `resolveLanguage()`, `resolveLanguageCode()` and `setDefaultLanguage()`. Every validation message uses the same order: the language of the field, the closest `DileForm` language or `lang` attribute (also across shadow roots), the default language, the document language, English.
- New `dile-reveal` event: `DileForm` reveals invalid fields inside collapsed containers (`dile-slide-menu`, `dile-card-slide`, `dile-accordion-item`, `dile-pages`) before focusing them.
- New `DileFieldWrapper` mixin and `fieldProps()` directive. Components that wrap a field forward `required`, `errored`, `message`, `disabled`, `readonly` and `hideErrorOnInput` to it, and delegate `focus()`, `isEmpty()` and `getValidationError()`.
- `dile-input-money` has new `decimals` and `roundDecimals` properties.

### Changed

- `dile-input-money`, `dile-input-integer`, `dile-input-percentage` and `dile-input-number` keep an invalid text instead of turning it into `0` (or empty), report it with `getValidationError()` and keep `value` normalized while typing.
- Per-field messages (`name.required`, `items.*.required`) now apply to the `required` attribute, with `{label}`.
- `DileForm.showError()` accepts an array of messages (the format of Laravel) and shows the first one.

## 3.24.0 - 2026-11-29

Frontend validation.

### Added

- `required` property in the form components, with the required indicator and `aria-required`.
- `DileForm.validate()` and `validateField()`. They check `required`, then the field's own `getValidationError()`, then the rules of an installed validator (such as `@dile/validation`). The errors appear in the fields, the focus moves to the first invalid one, and the form dispatches `dile-form-validated`. New `novalidate`, `validationMessages` and `language` properties.
- New `DileNativeValidity` mixin. The Dile fields take part in the validation of native `<form>` elements (`checkValidity()`, `reportValidity()`, `:invalid`, `novalidate`). Messages are in English and Spanish.
- After the user leaves an invalid field or tries to submit, the field gets the `user-invalid` attribute and the `:state(user-invalid)` custom state. Browsers do not apply `:user-invalid` to custom elements.
- `dile-wheel-picker`, `dile-order-switch` and `dile-rating-scale-question` are now form-associated and send their value in a native `<form>`. `dile-rating-scale-question` gets `required`, `message`, `errored` and `hideErrorOnInput`.

### Changed

- In plain `<form>` elements, Dile fields with `required`, or with an invalid value of their own, now block the native submit. Use `novalidate` on the form to keep the old behavior.
