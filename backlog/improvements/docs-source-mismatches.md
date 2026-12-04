# Docs pages that disagree with the source

## Problem

While writing the JSDoc for the Custom Elements Manifest (commit `c7294a6ca`, "Complete the JSDoc that feeds the Custom Elements Manifest"), every component was compared with its docs page. About 100 differences were found. The JSDoc follows the source in every case, so today the generated `custom-elements.json` and the docs site say different things.

## How to fix

- The rule (`AGENTS.md`, "Component JSDoc"): **the source wins**, unless the source is the bug. Each item below says which side looks wrong:
  - **docs**: fix the `docs/` page (most items). The JSDoc is already right.
  - **source?**: the source looks wrong or unintended. Decide; if the code changes, update the JSDoc, the docs and the spec in the same change. Real code bugs are tracked in `source-bugs-found-in-jsdoc-review.md` (same folder) and are only cross-referenced here.
  - **decide**: both are defensible; pick one and align the other.
- Most of the work is in `docs/components/*.md`, `docs/crud/*.md` and `docs/mixins/*.md`. Use the `dile-docs-pages` skill for the page format.
- Keep the JSDoc in sync: if a fix changes what the source does, update the class JSDoc / property comments, then run `npm run analyze` in the package to check the manifest.
- The pages can be fixed in batches (one package or one group of components per change). Delete the fixed bullets from this file as you go, and the file when it is empty.

"Not in the docs" means the source reads or exposes it and the docs page does not list it: add it to the page.

## @dile/ui

### Form mixins and inputs

- `dile-input` (`docs/components/dile-input.md`): docs `--dile-input-width`; source `--dile-input-section-width`. `--dile-input-focus-ring-*` not in docs. **docs**
- `dile-input-icon`: `--dile-input-icon-color` falls back to `--dile-on-background-color`, then `#303030` (docs: `--dile-input-color`). The source reads `--dile-input-icon-hover-background-color`, `-active-background-color` and `-background-color` first; the `-bg` names the docs give are only fallbacks. **docs**
- `dile-input-search`:
  - docs list a `keyword` property that does not exist (it is `value`; `keyword` is only in the event `detail`). **docs**
  - `readOnly` not in docs. **docs**
  - placeholder color `#666` (docs `#ccc`). **docs**
  - `--dile-input-hover-background` and `--dile-input-error-border-color` not in docs. **docs**
  - `--dile-icon-color` default `#888` (docs: `0.5rem`, clearly a copy error). **docs**
- `dile-input-mask` / `dile-input-number-mask`: docs list a `change` event that never reaches the host. **docs**
- `dile-input-money` reads `--dile-input-money-text-align` first; `dile-input-integer` reads `--dile-input-integer-text-align`. Neither is in the docs. **docs**
- `dile-textarea`:
  - docs list `--dile-textarea-label-*`; the source uses the shared `--dile-input-label-*` (font-weight `normal`). **docs**
  - message font size `0.875rem` (docs `0.875em`). **docs**
  - focus properties `--dile-input-focus-*` not in docs. **docs**
  - docs say the attribute is `max-rows`; the Lit attribute is `maxrows`. **docs**
  - Template uses undefined members: see `source-bugs-found-in-jsdoc-review.md`.
- `dile-checkbox`: `element-changed` detail is `{ name, value }` (docs `{ name, checked, value }`). `--dile-checkbox-label-disabled-color` is `#777` (docs `#888`). `--dile-required-indicator*` not in docs. **docs**
- `dile-switch`: `element-changed` detail is `{ name, value }` (docs `{ name, checked, value }`). **docs**
- `dile-color-picker`: reads `--dile-input-focus-border-color` (not in docs); the label color falls back to `--dile-on-background-color` first. **docs**
- `dile-range`: `--dile-range-thumb-color` falls back to `--dile-on-background-color` (Chromium/Safari) before `#303030`. `--dile-range-line-errored-color` (`#c00`) and `--dile-input-label-*` not in docs. **docs**
- `dile-otp-input`: docs list `--dile-otp-input-label-*`; the source reads the shared `--dile-input-label-*`. `--dile-otp-input-section-width` and `--dile-required-indicator*` not in docs. **docs**
- `dile-password`: `--dile-password-toggle-icon-size` (`20px`) not in docs. **docs**
- `dile-number-picker`: `dile-number-picker-value-changed` detail is a formatted string, not a Number, and it also fires on the first render. `--dile-required-indicator*` not in docs. **decide** (see the source-bugs file)
- `dile-confirm-text`: `inputLabel` / `wrongTextMessage` are computed once in the constructor, so changing the language later does not update them; `--dile-input-message-color` not in docs. **docs** (the constructor part: **source?**)
- `dile-input-contact`: deprecated, no docs page. Tracked in `backlog/architecture/remove-dile-input-contact.md`.

### Mixins (`docs/mixins/`)

- `DileSelectable` (`dile-selectable-mixin.md`): `hashSelection` and the `dile-selected-changed` event (`{ selected, selectorId, initializationEvent }`) not in docs. The docs example sets `selected` on an item, but the selector overwrites it. `DileSelectableItem.index` is unused. **docs**
- `DileOverlay` (`dile-overlay-mixin.md`): docs say a positive `moveLeft` moves right; the source subtracts it for `left`/`center`, adds it for `right` and ignores it for `under_left`/`under_right`. **docs**
- `DileCloseOnEscPressed`: only closes when `this.opened` is true. **docs**
- `DileFormChangeDetect`: `dile-form-changed` detail `{ data }` not in docs. **docs**

### Select, selector, radio and switches

- `dile-select`: `--dile-input-padding` default `7px 5px` (docs `5px`). `--dile-input-message-font-size` is `0.875rem` (docs `em`; same in `dile-select-overlay`). `--dile-input-label-color` falls back to `--dile-on-background-color` before `#59e` (same in overlay and `dile-radio-group`). `--dile-input-line-height`, `--dile-input-focus-ring-*` and `--dile-required-indicator*` not in docs. **docs**
- `dile-select-overlay`: `--dile-input-placeholder-color`, `--dile-select-overlay-z-index`, `-padding`, `-transition`, `-option-padding` and `-selected-font-weight` not in docs. `highlightedText` is documented as a public read-only property but is declared `state: true`. **docs** (or make it public: **decide**)
- `dile-select-search` / `dile-select-ajax-overlay`: docs list a `select` slot, but the light-DOM `<select>` is only read; there is no slot. `keyword`, `loading`, `isSelected` (and `opened` in select-ajax) are documented as properties but are `state: true`. **docs**
- `dile-selector`: docs import `dile-selector-item.js`; the file is `selector-item.js` (the import in the docs is broken). `--dile-selector-text-color` falls back to `--dile-on-background-color`, then `#303030` (docs `#000`). `--dile-selector-selected-icon-color` is `#fff` (docs: falls back to primary). `--dile-selector-selected-border-radius` not in docs. **docs**
- `dile-selector-overlay`: the `overlay-ready` event is not in docs. **docs**
- `docs/components/dile-selector-box.md`: titled `<dile-selector-box>`, but the real tag is `dile-box-selector`. **docs** (fix the title and every example)
- `dile-radio-group`: `--dile-radio-focus-outline`, the message properties, and the `disabled`, `tabbable` and `decorative` properties of `dile-radio` not in docs. **docs**
- `dile-radio-group-dialog`: `--dile-radio-group-dialog-item-gap` effective default is `0.25rem 0.75rem` (docs `0.5rem`). `--dile-radio-group-dialog-item-focus-outline` and the `element-changed` event not in docs. It inherits the default slot and the label of `dile-radio-group` but does not render them. **docs**. Possible double event: see the source-bugs file.
- `dile-icon-switch`: the detail key is written `nane` in the docs; the source sends `name`. **docs**

### Datepickers

- `dile-datepicker` / `dile-datetimepicker`: their demos set `--dile-datepicker-trigger-margin-bottom`, which the source does not read. **docs** (and demos)
- `dile-datepicker`: `--dile-datepicker-trigger-color` falls back to `--dile-on-background-color` before `#303030` (docs `#303030`). `--dile-datepicker-trigger-hover-background-color` falls back to `--dile-input-icon-hover-bg` first. **docs**
- `dile-datepicker`: docs list the `--dile-calendar-*` properties "for dile-datepicker and dile-calendar"; only `dile-calendar` reads them. **docs**
- `dile-datepicker`: the page has no Events section; it fires `element-changed`, `enter-pressed` and `dile-input-icon-clicked` (inherited from `dile-input` / `dile-input-icon`). **docs**
- `dile-datetimepicker`: overrides `showDate(e)` with `showDate(selectedDate: Date)`. **docs**
- `docs/components/dile-countdown-time.md` and `dile-date-without-calendar.md` are pages with no component in the source. **decide**: delete the pages or implement the components.

### Accordion to copy-text

- `dile-accordion` item: `--dile-accordion-item-color` falls back to `--dile-on-background-color`, then `white` (docs: `--dile-on-primary-color`). `--dile-accordion-item-background` falls back to `--dile-background-color`, then `transparent` (docs: `--dile-primary-color`). `--dile-accordion-item-button-icon-color` not in docs. **docs**
- `dile-app-drawer`: `--dile-app-drawer-modal-z-index` falls back to `--dile-app-drawer-z-index`, then `98`. **docs**
- `dile-avatar`: `darkIcon` (attribute `darkicon`) not in docs. Invalid default font size: see the source-bugs file. **docs**
- `dile-breadcrumbs`: items also accept `name`; `--dile-breadcrumbs-text-color` only colors the separator. **docs**
- `dile-button`: `disabled` is not reflected, so `:host([disabled])` styles only apply when the attribute is set. `name` / `value` default to `undefined` (docs `""`). **docs** (reflecting `disabled`: **source?**)
- `dile-button-icon`: docs `--dile-icon-button-color`; source `--dile-button-icon-color`. **docs**
- `dile-card`: padding x/y default `1rem` (docs `0.5rem` / `0.8rem`); the `title` slot is not in docs. **docs**
- `dile-card-slide`: does not render the `title` slot nor the top icon it inherits from `dile-card`. **docs**
- `dile-confirm`: default `cancelLabel` `"Cancell"`: see the source-bugs file.
- `dile-copy-markdown-url`: fetches the URL only on the first click. **docs**

### Data grid to light mode

- `dile-data-grid`: `--dile-data-grid-checkbox-unchecked-color`, `-deleted-opacity`, `-deleted-background-color` and `-sticky-striped-background-color` not in docs. The card layout switches at a 600px container width (not in docs). **docs**
- `dile-drop-file`: `dile-file-clear` has `detail: { fileName }` (docs: no detail). Docs miss the `--dile-file-preview-*`, `--dile-input-message-*` and required indicator properties. **docs**. `dile-file-preview` is `@internal` but exported: see the source-bugs file.
- `dile-floating-feedback`: docs list `--dile-floating-feedback-duration`, which is never read (the `duration` property sets it). `--dile-floating-feedback-icon-size` is resolved on `document.body`. **docs**
- `dile-hamburger`: padding x/y default `5px` (docs `15px`). The `--dile-hamburger-focus-*` rows are duplicated in the docs table. `--dile-hamburger-color` is only used when `--dile-on-primary-color` is not set. **docs**
- `dile-icon`: `rounded` is listed as a property, but it is only a styling attribute. `--dile-icon-rounded-padding` (`0.5rem`) not in docs. **docs**
- `dile-info-box`: `--dile-info-box-border-radius` default `0px` (docs `0.8rem`). **docs**
- `dile-form-separator`: the label is rendered below the line (docs: above). **docs**
- `dile-light-mode-switch`: `--dile-light-mode-switch-dark-state-bar-color` is `#6c6c6c` (docs `#0e0e0e`). The initial state is read from localStorage `dile_light_mode_switch_state` first. The event detail also has `syncName`, and the event fires on the first render. **docs**

### List to progress bar

- `dile-message`: docs list `--dile-message-icon-size`, which is not read. `dile-message-closed-by-user` has the element itself as `detail` and does not bubble (docs: no detail). **docs**
- `dile-modal-help`: docs `--dile-modal-help-width` default `280px`; the source uses `95vw`, `85vw` from 380px and `65vw` from 580px. It reads `--dile-on-primary-color` (not in docs). **docs**
- `dile-nav`: `--dile-nav-title-overflow` (`hidden`) not in docs. **docs**
- `dile-menu-hamburger`: the opened/closed events carry `{ opened }` (docs: no detail); `dile-menu-hamburger-closed` fires on the first render. **docs**
- `dile-popover`: re-declares five `--dile-menu-overlay-*` properties with its own defaults; its page should list them with those defaults. **docs**
- `dile-progress-bar`: the docs example uses `<div slot="animated">`; the component has no slots. **docs**

### Range to time picker

- `dile-slide-show`: the page has no CSS custom properties section (the source reads `--dile-slide-down-initial-height`, `--dile-slide-show-*`...) and does not list `open()`, `close()` and `toggle()`. **docs**
- `dile-slide-menu`: also reads `--dile-primary-color` and `--dile-on-background-color`. **docs**
- `dile-spinner-modal` / `dile-spinner-block`: the `--dile-spinner-*` properties also apply. **docs**

### Timer to wheel picker

- `dile-timer`: `--dile-timer-running-color` not in docs. **docs**
- `dile-toast`: docs say `duration` is in "microseconds"; it is milliseconds. **docs**
- `dile-toast-persistent`: background default `#0e6ff5` (docs `#0e6ff6`). **docs**
- `dile-web-visor`: docs list `--dile-icon-color` as customizable, but the component hard-codes it on its icons. **decide**
- `dile-wheel-picker`: the CSS parts `band`, `item` and `active-item` are not in docs. **docs**

## @dile/utils

- `dile-country-select`: docs list only `country-changed`; the `element-changed` of the inner `dile-select` also reaches the host. **docs**
- `dile-qr-code`: the `dile-qr-code-logo-loaded` / `dile-qr-code-logo-error` events are not in docs. With a logo, `errorCorrection` `"Q"` is kept (docs: always raised to `"H"`). **docs**
- `dile-time-duration`: the docs example says `172861 s -> 2d 0h`; the source renders `2d 1m`. **docs**
- `fct-country-select`: unused legacy element: see the source-bugs file.

## @dile/crud

- `crud-actions.md`: the `crud-action-start` event is missing; the page lists 4 of the 12 properties. **docs**
- `ajax-form.md`: `dile-ajax-form-get-error` detail is `{ msg, previousDetail }` (docs: the full response). `cancelLabel` not in docs. The styling attribute is written `hiddefeedback`; the source uses `hidefeedback`. **docs**
- `ajax-change.md` (and `dile-ajax-select-change`): `requestApiAdapter` is declared but unused; the body is always `{ [dataFieldName]: value }`. **source?** (see the source-bugs file)
- `dile-ajax-select-change` has no docs page (only a demo). **docs**
- `crud-component.md`: insert button padding y/x `0.5rem` / `0.8rem` (docs `0.4rem` / `0.5rem`). `batchLimit` not in docs. `--dile-crud-insert-icon-size`, `--dile-crud-insert-icon-separation`, `--dile-crud-action-focus-color` and `--dile-crud-list-options-*` not in docs. **docs**
- `relation-checker.md`: `--relation-checker-title-color` has no effect because of invalid CSS (see the source-bugs file). `--dile-chip-tooltip-padding` is set internally, not an option. **docs** after the CSS fix
- `crud-detail.md`: `crud-item-detail-loaded` detail is `{ element, previousDetail }`. **docs**
- `crud-item-delete.md` / `crud-item-restore.md`: `delete-success` / `restore-success` detail is `{ msg, previousDetail }` (docs: none). **docs**
- `crud-list.md`:
  - `crud-pagination-prev` / `crud-pagination-next` do not bubble out of `dile-crud-list` (docs list them as list events). **decide**
  - `--dile-crud-select-all-checkbox-color` is only set, never read. **source?**
  - `--dile-crud-data-grid-margin-top` does nothing because of invalid CSS (see the source-bugs file).
  - the `--dile-crud-list-options-*` rows apply to the select-all button and the `dile-crud` toolbar. **docs**
- `crud-list-item.md`: `--dile-checkbox-unchecked-color` is set internally. `--edit-icon-color` default is `#0c7595` (docs `#2889a7`, which is the hover fallback). **docs**
- `crud-list-lite.md`: docs say the response is available in `data`, but `data` is `state: true`. **decide** (make it public or drop it from the docs)
- `many-relation.md`: `addOnSelect` not in docs. `--dile-input-label-color` falls back to `--dile-on-background-color` first. **docs**
- `crud-single.md`: the nine `--dile-crud-direct-action-*` properties are not in docs. **docs**
- `modal-crud-insert.md` / `modal-crud-update.md`: `openModalIcon` renders the icon and the label (docs: it replaces the label). **decide**
- Filters inline (`crud-list.md` / `crud-component.md`): the background uses `--dile-gray-very-light-color` (docs `--dile-very-light-color`). `--dile-crud-filters-inline-text-color` not in docs. **docs**
- `dile-crud-page-size-select`: hard-coded Spanish label, and `page-size-changed` sends `pageSize` as a string: see the source-bugs file.
- `dile-crud-sort-form`: `sort-changed` does not bubble. **docs** (or **source?**)

## @dile/editor

- `dile-editor` (`docs/components/dile-editor.md`):
  - docs `--dile-editor-focus-border-color` (`36px`, clearly wrong); source `--dile-editor-focus-color` (`#6af`). **docs**
  - docs `--dile-editor-code-background-color`; the source has the typo `--dile-editor-code-bakground-color`. **source?**: fix the name in the source and keep the misspelled one as a fallback, then the docs are right.
  - `--dile-editor-border`, `--dile-input-error-border-color` and `--dile-required-indicator*` not in docs. **docs**
  - `viewSelected` values are `"design"` / `"markdown"` (docs `"markdown"` / `"editor"`). **docs**
  - `focus()` and `updateEditorContent()` not in docs. **docs**

## Other packages

- `dile-pdf-viewer` (`docs/components/dile-pdf-viewer.md`): docs list `--dile-pdf-viewer-button-color`, which is never read; `--dile-pdf-viewer-toolbar-padding` not in docs. The page says "Methods: None", but the element has `previousPage()`, `nextPage()`, `firstPage()`, `lastPage()`, `zoomIn()`, `zoomOut()`, `download()`, `loadDocument()`... `src` is only loaded in `firstUpdated()` and `page-changed` is not fired when `page` is set directly (see the source-bugs file). **docs**
- `dile-scanner`: docs say `labels` has no attribute; it does. **docs**
- iconlib badges (`docs/icons/*-badge.md`): the material badge's default icon is `home`, while the material icon's is `circle`. **decide**. `rounded` and property re-render issues: see the source-bugs file.
- lib `DileAppNavigate` / router (`docs/lib/navigate-mixin.md`, `router-mixin.md`): their events are dispatched on `document`, not on the element. **docs**
