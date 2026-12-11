# Remove the names deprecated during @dile/ui 4.x

## Context

In @dile/ui 4.0 (December 2026) some public names were renamed, and the old names were kept as deprecated aliases so apps don't break silently while they migrate. They must be removed in the **next major version of @dile/ui (5.0)**. The same applies to the events renamed in `@dile/utils` 4.0, removed in `@dile/utils` 5.0, which goes out with `@dile/ui` 5.0. This file is the checklist; don't rely on memory.

Every place in the code is marked, so a search finds them all:

```bash
grep -rn -i -E "dispatched too during 4\.x|deprecated name|emmitChange|DileEmmitChange|this\.locale" packages --include='*.js' --exclude-dir=node_modules
grep -rln -E "Up to version 3 (it was|they were) \`(overlay|enter|accordion|password|dile-file-clear|locale|country-changed|user-selected)|DileEmmitChange|emmitChange" docs
```

### Events dispatched twice (new name first, then the deprecated one)

| Deprecated | New | Dispatched in |
|---|---|---|
| `overlay-opened`, `overlay-closed` | `dile-overlay-opened`, `dile-overlay-closed` | `packages/ui/mixins/overlay/src/DileOverlay.js` |
| `overlay-ready` | `dile-overlay-ready` | `packages/ui/components/menu-overlay/src/DileMenuOverlay.js` |
| `overlay-opened`, `overlay-closed` | `dile-toast-persistent-opened`, `dile-toast-persistent-closed` | `packages/ui/components/toast/src/DileToastPersistent.js` |
| `enter-pressed` | `dile-enter-pressed` | `packages/ui/components/input/src/DileInput.js`, `packages/ui/components/otp-input/src/DileOtpInput.js` |
| `accordion-item-opened` | `dile-accordion-item-opened` | `packages/ui/components/accordion/src/DileAccordionItem.js` |
| `password-visibility-changed` | `dile-password-visibility-changed` | `packages/ui/components/password/src/DilePassword.js` |
| `dile-file-clear` | `dile-file-preview-clear` | `packages/ui/components/drop-file/src/DileFilePreview.js` |
| `country-changed` | `dile-country-changed` | `packages/utils/components/country-select/src/DileCountrySelect.js` (`@dile/utils`) |
| `user-selected-date-changed`, `user-selected-range-changed` | `dile-calendar-date-selected`, `dile-calendar-range-selected` | `packages/utils/components/datepicker/src/DileCalendar.js` (`@dile/utils`) |

### Mixin and method aliases

- `DileEmmitChange` (`packages/ui/mixins/form/src/DileEmmitChange.js`, exported from `packages/ui/mixins/form/index.js`): alias of `DileEmitChange`, warns once.
- `emmitChange()` in `packages/ui/mixins/form/src/DileEmitChange.js`: alias of `emitChange()`, warns once.

### Deprecated components

- `dile-button-icon` (`packages/ui/components/button/src/DileButtonIcon.js`, `button-icon.js`, exported from `components/button/index.js`): `dile-button` accepts the same `icon` values. It logs no warning. No component of the library uses it any more (`@dile/crud`, `dile-modal-help` and `dile-order-switch` moved to `dile-button` in 4.0): check it again with a grep before removing it.
- `dile-input-number-mask` (`packages/ui/components/input/src/DileInputNumberMask.js`, `input-number-mask.js`, exported from `components/input/index.js`): `dile-input-mask` with `lazySeparators` and `minChars="1"`. It logs no warning. `src/Mask.js` is only used by it.
- `dile-social-icon` (`packages/ui/components/social-icon/`): `dile-icon` with `tabler.brand-<name>` of `@dile/iconlib`. It logs no warning. Nothing in the repository uses it except its own demo and docs page.

### Property aliases

- `getValidationErrors` of `dile-ajax` (`packages/crud/components/ajax/src/DileAjax.js`, marked `@deprecated`): replaced by `responseAdapter`. It belongs to `@dile/crud`: remove it in its next major version, with its handling in the class, its tests and its docs.
- `locale` of `dile-time-picker` (`packages/ui/components/time-picker/src/DileTimePicker.js`, marked `@deprecated`): renamed to `language`. It is still read when `language` is not set (`this.language || this.locale`). The `locale` of the date pickers of `@dile/utils` is not renamed on purpose: it is a full locale (`es-ES`) that sets the order of the dates, and since `@dile/utils` 4.0 it resolves its default like `language` (closest `lang`, `setDefaultLanguage()`, document).

## What to do

In the next major version of `@dile/ui`:

1. Remove the dispatch of every deprecated event name listed above (keep only the `dile-` one).
2. Remove the `@fires <old-name> - Deprecated: ...` JSDoc lines, in the dispatching files and in the components that document them: `DileSelectorOverlay.js`, `DileDropFile.js`, and in `@dile/utils` `DileDatepicker.js` and `DileInputPhone.js`.
3. Delete `packages/ui/mixins/form/src/DileEmmitChange.js`, its export in `packages/ui/mixins/form/index.js`, and the `emmitChange()` method of `DileEmitChange.js`.
4. Delete `dile-button-icon` (class, registration file, export, spec, docs page `docs/components/dile-button-icon.md` and its demo), after checking nothing in the repository uses it. The theme builder of the docs still does: use `dile-button` in `docs/assets/js/theme-builder/DileThemeComponentsPreview.js`.
   Delete `dile-input-number-mask` too (class, `src/Mask.js`, registration file, export, spec, docs page, demo, its import in `docs/assets/js/index.js` and its entry in `demos/index.html`), its mention in `docs/components/dile-input.md`, and the migration section of `docs/components/dile-input-mask.md`.
   Delete `dile-social-icon` too (folder `packages/ui/components/social-icon/`, docs page, demo, its entry in `demos/index.html` and the image `social-icons.png` of the docs if nothing else uses it).
5. Remove the `locale` property of `dile-time-picker` and every `this.language || this.locale` (use `this.language`), and its test in `time-picker.spec.js` ("still reads the deprecated locale").
6. Update the tests that check the deprecated names (in `@dile/utils`: the deprecated-name tests of `country-select.spec.js` and the "event names" describe of `datepicker/calendar.spec.js`): the "event names" describes in the specs of `input`, `otp-input`, `password`, `accordion`, `drop-file/file-preview`, `menu-overlay`, `toast/toast-persistent`, and the legacy test of `packages/ui/mixins/form/src/DileEmitChange.spec.js`. They should check that only the new name is dispatched.
7. Remove the "Up to version 3 it was ..." notes about these events in `docs/` (see the grep above), the note about `DileEmmitChange` in `docs/mixins/dile-emit-change-mixin.md` and the note about `locale` in `docs/components/dile-time-picker.md`.
8. In the CHANGELOG of `@dile/ui` (and of `@dile/utils`, whose components inherit `enter-pressed` and the overlay events), list the removal under the upgrade guide of the new major.
9. Regenerate `custom-elements.json` (`npm run analyze`) and check the old names are gone.
10. Delete this backlog file.
