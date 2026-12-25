# Changelog of @dile/ui

Notable changes of the package. Older versions are only recorded in the git history.

## Unreleased

- `dile-input-mask`: fixed the help text of `message`, which disappeared when leaving the field with a valid value. It is kept, and it is shown again after an error.
- `dile-input-mask`: leaving the field with a valid value no longer clears the errors that don't come from the mask, like the ones of the server or of other rules. If you relied on it, use `hideErrorOnInput`, `clearError()` or the live validation of `DileForm`.

## 4.16.1 - 2026-12-22

- `dile-accordion`: fixed `--dile-accordion-gap`, which had no effect. When it is set, it adds that space between the items, on top of their margins, also in pages that reset the margins of every element (like the preflight of Tailwind). It has no default value any more (it was documented as `.5rem`), so the accordions that don't set it look the same. If you already set it, the items are now further apart: remove it to keep the previous separation. It needs a browser with container style queries; in the others it still has no effect.

## 4.16.0 - 2026-12-21

- `dile-combobox`: new `dile-combobox-search` event, dispatched when the text that the user searches changes, with `{ name, text }`, to look for the options in a server.
- `dile-combobox`: new `loading` property, which shows a message in the panel instead of the one without results, announced to screen readers. Change it with `loadingMessage` (`loading-message`) and style it with the `loading` part. New texts `combobox.loading` and `combobox.minChars` in `DILE_TEXTS`.

## 4.15.0 - 2026-12-21

- `dile-combobox`: with `multiple`, a value that no option has (removed, or not loaded yet) is shown as a chip with the value itself, so the user can see it and remove it. Before, it was sent with the form but not shown. The chip shows the text of the option when it is added. The `text` of `dile-combobox-changed` includes these values too.
- `dile-combobox`: with `multiple`, the chips can be reached with the keyboard. In the empty field, Left moves to the last chip, the arrow keys, Home and End move through them, and Delete or Backspace removes the current one.
- `dile-combobox`: new `max` property, the maximum number of options that the user can choose with `multiple`. When it is reached, the other options can't be chosen and the panel shows a message, which can be changed with `maxMessage` (`max-message`) and styled with the `max` part and `--dile-combobox-max-padding`. New text `combobox.max` in `DILE_TEXTS`.
- `dile-combobox`: new `selectAll` property (`select-all` attribute). With `multiple`, it shows a first row in the panel to choose or remove all the options, or only the ones found while searching. New texts `combobox.selectAll` and `combobox.deselectAll` in `DILE_TEXTS`.
- `dile-combobox`: with `multiple`, the field no longer grows without a limit. From `8rem`, the chips scroll inside it. Change it with the new `--dile-combobox-chips-max-height` custom property, or use `none` to keep the previous behavior.
- `dile-menu-item`: new `keywords` property, with other words that find the option in a `dile-combobox` and are not shown, like `keywords="UK, England"` for "United Kingdom".
- `dile-combobox`: while typing, the best match is highlighted instead of the first one of the list, so Enter chooses "India" with "in" although "Argentina" is before. The options keep their order.
- `dile-combobox`: new `maxChips` property (`max-chips` attribute). With `multiple`, while the field doesn't have the focus, it shows only that number of chips and a "+4" chip with the number of the others, so the field can stay in one line. With `0`, a text with the number of chosen options. Style it with the `summary` part. New texts `combobox.more` and `combobox.count` in `DILE_TEXTS`.
- `dile-combobox`: with `multiple`, choosing or removing an option in the panel is announced to screen readers ("France added", "France removed"), like removing it from its chip. New text `combobox.added` in `DILE_TEXTS`.
- `dile-combobox`: the search finds the options with all the typed words, in any order: "kingdom united" finds "United Kingdom". Before, the text had to be in the option as it was typed, so every option found before is still found.
- `dile-combobox`: the words found are highlighted in the text of the options, in the browsers with the CSS Custom Highlight API. Change the style with the new `--dile-combobox-match-background-color` and `--dile-combobox-match-color` custom properties, or remove it with `--dile-combobox-match-background-color: transparent`.
- `dile-combobox`: new `creatable` property. While the typed text matches no option, the panel shows a row to create it, whose text can be changed with `createMessage` (`create-message`) and styled with the `create` part. Choosing it dispatches the new `dile-combobox-create` event, with `{ name, text }`, and the app adds the option and sets `value`. New text `combobox.create` in `DILE_TEXTS`.
- `dile-combobox`: new `filter` property, a function `(option, text) => Boolean` that decides which options are shown instead of the default search.
- Overlays (`dile-menu-overlay`, `dile-select-overlay`, `dile-combobox`, `dile-floating-menu`, `dile-color-picker` and the components that use the `DileOverlay` mixin): an overlay taller than the window stays below its top edge, so the beginning of its content can be seen. Before, it went up out of the window and its first options could not be reached. They are also positioned again when the page scrolls or the window is resized while they are opening.
- `dile-menu-item`: a submenu is positioned again when its size changes while it is opened, like the overlays, so it doesn't go out of the window. Its repositioning on scroll and resize happens at most once per frame.
- Overlays (`DileOverlay` mixin): inside an element with a `transform`, `filter` or `contain` they are placed next to their trigger. Before, that element moved them, even out of the window. The same for the arrow of `dile-menu-overlay`.
- Overlays (`DileOverlay` mixin): with `horizontalAlign` `left` or `right`, an overlay without room on that side flips to the other side of the trigger, like `verticalAlign` `bottom` and `top` already did. Before, it was moved inside the window and covered the trigger.
- Overlays (`DileOverlay` mixin) and the submenus of `dile-menu-item` keep the same distance from the edges of the window: 10px. Before, the overlays kept 15px from the right edge, and the submenus 8px from every edge.
- `dile-menu-overlay`: new `--dile-menu-overlay-max-height` custom property, `calc(100vh - 20px)` by default. A menu taller than the window scrolls, so all of its options can be reached. The panel has `overflow-y: auto` now: if your content goes out of the panel on purpose, give it room inside. `dile-popover` uses it as the fallback of `--dile-popover-max-height`.
- `dile-tooltip`: it doesn't go out of the window. Without room on the side of `position`, it goes to the other side of the trigger, with its arrow, and it stays 10px from the edges of the window, with the arrow pointing to the trigger. It is not misplaced by an ancestor with a `transform`, and it is positioned again when its size changes, so it is centered the first time it is shown (before, it could be some pixels to one side).

## 4.14.0 - 2026-12-20

- The placeholder of `dile-input` and the other fields that use `--dile-input-placeholder-color` (selects, `dile-combobox`, `dile-input-suggestions`, the button of the date and time pickers) is darker, so it can be read: the default is `#666` instead of `#ccc`. The same for `dile-textarea`, with `--dile-textarea-placeholder-color`: `#666` instead of `#999`. If your fields have a dark background, set these properties to a light color.
- The text of the disabled fields is softer, so they look disabled: `dile-input` and the fields based on it (with their addons), the selects, `dile-combobox`, `dile-number-picker`, `dile-textarea`, `dile-otp-input` and the button of the date and time pickers. Before, only the background and the border changed. Customize it with the new `--dile-input-disabled-color` and `--dile-input-disabled-placeholder-color`, `--dile-textarea-disabled-color` and `--dile-textarea-disabled-placeholder-color`, and `--dile-otp-input-disabled-color`. To keep the previous color, set them to the normal text color.
- `dile-select`: when disabled, it is no longer translucent in Chrome, so it looks like the other disabled fields. Its arrow, and the one of `dile-select-overlay`, is fainter.
- `dile-steps`: the labels can be read in dark themes. The current one uses `--dile-on-background-color` instead of `--dile-primary-dark-color`, which is a background color of the theme, and the others a soft tone of it instead of the fixed `#606060`. To keep the previous color, set `--dile-step-active-label-color: var(--dile-primary-dark-color)`.
- `dile-list-item`: the selected item uses `--dile-primary-light-color` as background and `--dile-on-primary-light-color` as text, two colors of the theme that go together. Before, the text was `--dile-primary-dark-color` over a fixed light blue, which could not be read with many palettes. If you set only `--dile-list-item-bg-selected`, check the text and set `--dile-list-item-selected-text-color` too if you need it.
- `dile-timer`: the subtitle, the borders, the background of the display and the buttons are based on `--dile-background-color` and `--dile-on-background-color` instead of on fixed black and white, so they can be read in dark themes. Without a theme it looks the same.
- `dile-rating-scale-question`: the label can be customized with `--dile-input-label-color`, like in the other fields, and uses `--dile-on-background-color` by default instead of a fixed grey. The options not selected are filled with `--dile-background-color` instead of white.
- `dile-app-drawer`, and so `dile-menu-hamburger`: new `--dile-app-drawer-text-color` custom property, the text color of the menu layer. The default, `inherit`, doesn't change it.
- `dile-wheel-picker`: the items not selected use a soft tone of `--dile-on-background-color` instead of the fixed `#888`, so they can be read in dark themes.
- `dile-progress-bar`: the percentage is dark (`#303030`) by default instead of light grey (`#eaeaea`), which could hardly be read over the grey bar. If you set a dark `--dile-progress-bar-background`, set a light `--dile-progress-bar-percentage-color` too.
- `dile-drop-file`: the colors while a file is dragged over it use `--dile-on-background-color` by default instead of the fixed `#333`.
- `dile-confirm-text`: the message under the field uses `--dile-input-message-error-color` when it is set, so it can be read in dark themes. The default, `#991010`, doesn't change.

## 4.13.0 - 2026-12-20

- New `dile-combobox` component: a form field to choose one option of a list that is filtered while the user types. The options are `dile-menu-item` elements, so they can have icons, descriptions, groups and dividers. It works in native forms and in `DileForm`. The chosen option is in bold, customizable with the new `--dile-menu-item-selected-*` custom properties, and `check-mark` adds a check mark to it. With `multiple` the user can choose several options, shown as chips: the value is an array, and native forms get one entry per value, like in a `<select multiple>`.
- `dile-menu-item`: new `label` property, the text that a `dile-combobox` shows when the item is chosen. It has no effect in a `dile-menu`.
- `dile-menu-group`: new `--dile-menu-group-indent` custom property, to indent the items of a section. The default, `0px`, doesn't change the menus; in a `dile-combobox` it is `0.75rem`.
- `DileForm`: the server errors of one element of an array (`items.0`) are now shown when a single field has the array as its value, like `dile-combobox` with `multiple` or `dile-tree-view` with multiple selection. Before, they only wrote a warning in the console. With several, the field shows its own error (`items`) or else the first one. Forms with `items[]` fields don't change.
- `dile-time-picker`: new `--dile-time-picker-panel-background-color` custom property, so the panel has the same background wherever it is opened, and `--dile-time-picker-now-hover-background-color`. The defaults don't change the component.
- `dile-input` and the fields based on it, like `dile-time-picker`, `dile-select`, `dile-select-overlay` and `dile-number-picker`: new `--dile-input-disabled-background-color` custom property, the background of the disabled field. The default, `#f5f5f5`, doesn't change it.
- `dile-otp-input`: new `--dile-otp-input-disabled-background-color` custom property, the background of the disabled boxes. The default, `#f5f5f5`, doesn't change them.

## 4.12.0 - 2026-12-19

- `dile-time-picker`: new `pickerOnly` property. The time can't be typed, only chosen in the picker: the field is a button with the icon inside, and a click anywhere on it opens the picker, which has a button to clear the time when the field is not `required`. It is validated like the normal field. New `clearLabel` property, and `--dile-time-picker-clear-color` and `--dile-time-picker-clear-font-size` custom properties. The default, `false`, doesn't change the field.
- `dile-time-picker`: `horizontalAlign` and `verticalAlign` are `undefined` until you set them, because their default depends on `pickerOnly`. The position of the picker doesn't change: only code that reads these properties can notice it.
- `dile-modal`: the focus ring of the buttons, fields and links next to the edges of the content is no longer cut. The content keeps its position and size.
- `dile-slide-menu`: new `openedLabel` property (attribute `opened-label`), an optional label shown while the menu is opened, like "Hide menu". Without it, `label` is always shown, as before.

## 4.11.1 - 2026-12-18

- `dile-menu-overlay`, `dile-popover` and the other overlays: opening an overlay no longer closes the one that contains it when its content comes from a slot of another component, like a date picker in the filters menu of `dile-crud`.

## 4.11.0 - 2026-12-18

- New `dile-segmented-control` component, with `dile-segment`: joined buttons to choose one of a few options, with texts, icons or both. The background of the selected option slides to the new one. It is also a form field, for native forms and `DileForm`.
- `dile-data-grid`: `cardTitle` option of the columns. In the Card layout, that column is the header of the card, next to the selection checkbox and without label. Customizable with `--dile-data-grid-card-title-font-size` and `--dile-data-grid-card-title-font-weight`.
- `dile-data-grid`: `hideOnCard` also accepts a function, `(row, index) => boolean`, to hide a field only in some cards, like the empty ones.
- `dile-data-grid`: in the Card layout, the sticky cells no longer have a different background than the rest of the card.

## 4.10.0 - 2026-12-18

- `dile-chip`: `--dile-chip-icon-separation` custom property (default `20px`), the space between the text and the icon.
- `dile-input-search`: `iconPosition` property (attribute `icon-position`). With `"left"` the search icon is always visible on the left and the clear button appears on the right when there is a keyword. By default it looks the same.
- `dile-input-search`: `--dile-input-font-family` custom property, to use the font of your site in the field.
- `dile-button`: `--dile-button-font-family` custom property, to use the font of your site in the buttons. Without it, they keep the font the browser gives to its buttons.
- `dile-data-grid`: the sortable columns can be sorted with the keyboard. Tab reaches their headers, which have a visible focus, and Enter or Space sorts. Until now it was only possible with a click. New `focusSortHeader(field)` method, to give the focus back to a header when the grid is rendered again. New `--dile-data-grid-header-focus-outline-color` custom property, the text color of the header by default. The columns that can't be sorted no longer have `aria-sort="none"`.
- `dile-data-grid`: new `--dile-data-grid-card-columns` custom property, to show several cards per row in the Card layout, like `repeat(auto-fill, minmax(280px, 1fr))`. By default there is still one per row. `--dile-data-grid-card-gap` also separates the columns. In the cards, a long text without spaces, like an email, now breaks instead of overflowing the card.
- `dile-data-grid`: in the Card layout, the selection checkbox is on the left, as intended. Before, it was on the right.
- `dile-pages`: the pages added, removed or moved after the component is created are now registered. The new ones are hidden unless they are the selected one, and with `tabpanels` they are linked to their tabs. Until now they were always visible and couldn't be selected. Without `attrForSelected`, `selected` is an index, so inserting or removing a page before the current one changes the page that is shown.
- `dile-pages`: `initializeExternalPages()` shows the selected page. Until now all the pages were hidden until `selected` changed.

## 4.9.0 - 2026-12-17

- `dile-badge`: new component, a short status text in a pill, like "Completed" or "Pending", with an optional `dot` or `icon`. The `tone` can be `neutral`, `success`, `warning`, `error` or `info`, and the colors follow the light or dark theme. Customizable with the `--dile-badge-*` custom properties and the `badge` part.
- `dile-segment-bar`: new component, a horizontal bar divided into segments proportional to their length (`segments` property), with tones or your own colors, stripes, open segments without a known end, and labels below that are hidden when they don't fit. `min` and `max` set the same scale in several bars. Customizable with the `--dile-segment-bar-*` custom properties and the `track`, `segment`, `text` and `label` parts.
- `dile-segment-bar-legend`: new component, the legend of one or several `dile-segment-bar`.
- `dile-breadcrumbs`: it is now a navigation landmark for screen readers, named with the new `label` property ("Breadcrumbs", translated). Inside a `<nav>` it doesn't create another one. Screen readers no longer read the separators.
- `dile-breadcrumbs`: the last item has `aria-current="page"` when it is plain text. If your last item is a link to the current page, add the new `current` attribute to it. The items added or removed after the first render also get the right separators.
- `dile-tab`: in the tabs with `href`, a click with a modifier key (Ctrl, Cmd, Shift or Alt), like the one that opens the link in a new browser tab, no longer selects the tab, because the current page doesn't change.
- `dile-selector-item`: in the items with `href`, a click with a modifier key (Ctrl, Cmd, Shift or Alt) no longer selects the item, in `dile-selector` and `dile-selector-overlay`.
- `dile-bottom-nav-item`: in the items with `href`, a click with a modifier key (Ctrl, Cmd, Shift or Alt) no longer selects the item. `dile-bottom-nav-item-click` is still dispatched.
- `dile-sortable`: new `threshold` property, the pixels the pointer has to move up or down to start dragging, `4` by default. A click on a handle no longer flashes the drag state, and the controls inside a handle get their click and focus. Set `threshold="0"` to start the drag as soon as the handle is pressed, like until now.
- `dile-sortable`: sortables can be nested. Dragging a handle of the inner one, or pressing Alt + ↑ / Alt + ↓ on it, no longer moves the item of the outer one too. `dile-sortable-change` still bubbles, so in the listener of the outer one ignore the events of the inner one with `e.target !== e.currentTarget`.

## 4.8.1 - 2026-12-17

- `dile-form-separator`: new `--dile-form-separator-font-weight` (`300` by default) and `--dile-form-separator-font-size` (`1.1rem` by default) custom properties, to style the title. The default look doesn't change.

## 4.8.0 - 2026-12-17

- `dile-input`: new `inputMode` property (`inputmode` attribute), the virtual keyboard shown on touch devices: `none`, `text`, `decimal`, `numeric`, `tel`, `search`, `email` or `url`. With `type="password" inputmode="numeric"`, a PIN field shows the numeric keyboard and hides the digits. Inherited by the components that extend `dile-input`, like `dile-password`, except `dile-input-number` and `dile-input-phone`, which keep their own keyboard. If your fields had an `inputmode` attribute, which was ignored until now, check that it is the keyboard you want.

## 4.7.0 - 2026-12-17

- `dile-accordion-item`: new `icon` property, an icon before the heading: a `"family.name"` string of `@dile/iconlib` (importing its module) or a Lit template. If your items had an `icon` attribute, which was ignored until now, remove it or change it to that format. New `--dile-accordion-item-icon-size`, `--dile-accordion-item-icon-gap`, `--dile-accordion-item-icon-color` and `--dile-accordion-item-opened-icon-color` custom properties.

## 4.6.0 - 2026-12-16

- `dile-menu`: new component with `dile-menu-item`, `dile-menu-group` (a section with a title) and `dile-menu-divider`, an accessible menu to use inside `dile-menu-overlay`, in a vertical navigation or anywhere in the page. The items can be actions, links (`href`), checkboxes or radios (`type`), and dispatch `dile-menu-item-selected`. Navigation with the arrow keys, Home, End and the first letters. An item opens a submenu with another `dile-menu` in its `submenu` slot, and `shortcut` shows its keyboard shortcut after the label.
- `dile-menu-overlay`: with `triggerAria` and no `panelRole`, the `aria-haspopup` of the trigger comes from the role of the content element when it is `menu`, `listbox`, `tree`, `grid` or `dialog`. Until now it needed `panelRole`.
- `dile-notification-badge`: new component that attaches a badge to a corner of its slotted content, like an avatar or a button, with a counter or a dot. Configurable with the `count`, `max`, `showZero`, `dot`, `position`, `overlap` (`circular` for round content) and `label` (text for screen readers) properties, the `--dile-notification-badge-*` custom properties and the `badge` part.
- `dile-pulse`: new component that plays a repeated pulse effect on its slotted content. Configurable with the `scale`, `opacity`, `ring`, `duration`, `delay`, `iterations`, `disabled` and `hover` (pulses only with the pointer over it or the keyboard focus inside) properties, and the `--dile-pulse-*` custom properties. Without animation when the user prefers reduced motion.
- `dile-tabs`: new `icon` property in `dile-tab`, an icon before the label: a `"family.name"` string of `@dile/iconlib` (importing its module) or a Lit template. If your tabs had an `icon` attribute, which was ignored until now, remove it or change it to that format. New `--dile-tab-icon-size`, `--dile-tab-icon-gap`, `--dile-tab-icon-color` and `--dile-tab-selected-icon-color` custom properties.
- `dile-tabs`: new `--dile-tab-bottom-border-radius`, `--dile-tab-margin`, `--dile-tab-selected-box-shadow` and `--dile-tab-selected-font-weight` custom properties, to style the tabs as pills or as a segmented control. The default look doesn't change.
- `dile-tabs`: new `collapse-labels` attribute (`collapseLabels` property), off by default. The tabs show only their icons while the labels don't fit in one row, and the labels again as soon as they fit, without any breakpoint to set. The labels are still read by screen readers and shown as tooltips.
- `dile-tab`: new `icon-only` attribute (`iconOnly` property), to show only the icon of a tab. `dile-tabs` manages it with `collapse-labels`, and it can be used in CSS: `dile-tab[icon-only]`.

## 4.5.0 - 2026-12-12

- `dile-input`: new `addonStart` and `addonEnd` properties, a text in a box joined to the start or the end of the input, like `@` or `@example.com`. They follow the direction of the page and are linked to the input with `aria-describedby`. New `--dile-input-addon-*` custom properties and `addon-start` / `addon-end` parts. Inherited by the components that extend `dile-input`.
- `dile-rating-scale-question`: the options are a group of radios for the keyboard and screen readers. Tab stops only in the selected option, the arrow keys select the previous or the next one, each option has an accessible name and is announced as checked, and a disabled question can't be focused. New `--dile-rating-scale-option-focus-outline` custom property for the outline of the focused option. An initial `value` is shown at once, without the previous delay.
- `dile-tree-view`: new `loading` property, for the time the app fetches the root nodes: it shows a spinner and `loadingText` ("Loading...", translated) instead of `emptyText`, and sets `aria-busy` on the tree. New `loading` part.
- `dile-tree-view`: new `reloadBranch(value)` method, to load the children of a lazy branch again, keeping the selection and the expanded state of its descendants.
- `dile-tree-view`: hovering a label cut with an ellipsis shows its full text as a tooltip.
- `dile-tree-view`: right to left support. With `dir="rtl"` on the tree or an ancestor, Right and Left swap their actions (also with Alt and when dragging between levels), the chevrons are mirrored and the selection bar is on the right.

## 4.4.0 - 2026-12-11

- Deprecated `dile-social-icon`: use `dile-icon` with the brand icons of `@dile/iconlib` (`icon="tabler.brand-github"`, importing `@dile/iconlib/tabler-icons/brand-github.js`), and `--dile-icon-color` / `--dile-icon-size`. It still works in 4.x, logs no warning and will be removed in the next major version. See the [migration](https://dile-components.com/components/dile-social-icon/#migrating-to-dile-icon).

## 4.3.3 - 2026-12-11

- `dile-input-mask`: the letters and digits of the fixed text of the mask, like the prefix of `+34 000 000 000`, are no longer mixed with `value` when typing, deleting or pasting. A pasted text can have the prefix or not. If you removed the prefix from `value` in your code, remove that workaround.
- `dile-input-mask`: a backslash in `mask` makes the next character fixed text, so `A`, `a`, `X`, `x` and `0` can be used in it: `+3\0 000`, `E\xt 000`. If a mask has a backslash as a separator, write it twice.

## 4.3.2 - 2026-12-11

- `dile-floating-feedback`, `dile-copy-text`: the message is shown in the browser top layer (Popover API), so it is painted over an opened `dile-modal`. It was hidden behind the modal.

## 4.3.1 - 2026-12-11

- `dile-hamburger`: the inner button has `aria-expanded`, which follows `active`, and a new `accessibleLabel` property names it. The default name is now "Navigation menu" (it was "Open navigation menu"), translated to the language of the component.
- `dile-menu-hamburger`: the hamburger is a single button for screen readers, which announces whether the menu is open. The role and the ARIA attributes of the inner `dile-hamburger` element, which made a button inside a button, are removed. New `accessibleLabel` property; the default name is "Navigation menu" (it was "Open main menu").
- `dile-app-drawer`: the focus trap and the return of the focus now work when the content or the trigger are inside other components, as in `dile-menu-hamburger`: Tab no longer leaves the open menu, and closing it returns the focus to the hamburger button. Shift+Tab just after opening, or a hidden or disabled element at the end of the content, no longer let the focus out either.
- Actions that were `<a href="#">` links or icons with a click handler are now native buttons, reachable and usable with the keyboard. They look the same, and the events and the CSS custom properties don't change:
  - `dile-confirm`, `dile-confirm-text`: the cancel and accept buttons. While an answer is being processed they have `aria-disabled`.
  - `dile-file-preview` (and `dile-drop-file`): the remove button, named "Remove report.pdf".
  - `dile-message`, `dile-toast`: the close button, named "Close". The content of a closed `dile-message` is now `inert`, so the focus doesn't go into it.
  - `dile-modal-help` with `onlyIcon`: the icon button, named by `label`.
  - `dile-order-switch`: the label. `dile-copy-text` and `dile-slide-show`: the control.
  - `dile-icon-switch`: the icon, a toggle button with `aria-pressed`. The new `accessibleLabel` property names it; without it, the name is `name`.
  - `dile-breadcrumbs-item` with `name` and no `href`: the item.

  If your tests look for an `a` or a `dile-icon` with the click in the shadow root of these components, look for the `button` instead.
- `dile-number-picker`, `dile-number-picker-element`: the input is a `spinbutton`, and the up and down arrow keys change the value. `label` is now the accessible name of the input, which had none; the new `accessibleLabel` property names it when there is no visible label.
- `dile-order-switch`: the icon button has an accessible name with the label and the current order, e.g. "Name: Ascending order".
- `dile-info-box`: the close button has an accessible name, "Close". The content of a closed box is now `inert`, so the focus doesn't go into it.
- `dile-tooltip`: it only adds a tab stop (`tabindex="0"`) when its content has no focusable element. With a button or a link, also inside another component, there were two tab stops for one control. The tooltip text is now the accessible description of the element that gets the focus, so screen readers read it. `dile-input-icon` gets the fix too.
- `dile-chip-tooltip`: the chip is the focusable element, described by `message`. Without `label`, `message` is its accessible name.
- `dile-tooltip`, `dile-chip-tooltip`: the `--dile-tooltip-focus-outline-*` custom properties had no effect, and now they style the focus outline. The default color is `--dile-on-background-color`, then `#303030` (it was documented as `#12c9e9`, with too little contrast on white).
- All the components: the internal icons come from `@dile/iconlib` instead of `@dile/icons`, with the same look. If your tests look for an `svg` in the shadow root of `dile-icon`, `dile-info-box`, `dile-accordion-item` or `dile-data-grid`, it is now inside a `dile-iconlib`. `fileIcon` of `dile-file-preview` is a `"material.name"` string, except for the generic file icon. `@dile/icons` is still a dependency during 4.x, for the apps that import it without installing it.
- `dile-input-mask`: when all the positions of the mask are digits (`0`), letters can't be typed and are removed from the pasted text. They were accepted and shown as an error on blur.
- `dile-input-mask`: the keys that don't type anything (Escape, F5, Page Down...) are no longer blocked when the mask is full.
- `dile-input-mask`: Backspace no longer gets stuck in the separators, which were added again when deleting them: it also deletes the character before them.
- Deprecated `dile-input-number-mask`: use `dile-input-mask` with the same `mask`, `lazySeparators` and `minChars="1"`. It still works in 4.x, logs no warning and will be removed in the next major version. See the [migration](https://dile-components.com/components/dile-input-mask/#migrating-from-dile-input-number-mask).

## 4.3.0 - 2026-12-10

- `dile-modal`: new cancelable `dile-modal-close-request` event, dispatched when the user asks to close the modal (Escape, Android back button, background click or close icon). With `preventDefault()` the modal stays opened, e.g. to confirm before losing unsaved changes.
- `dile-modal`: closing the file picker of an `<input type="file">` of the content without choosing a file no longer closes the modal.
- The npm package no longer includes the test files.

## 4.2.1 - 2026-12-10

- `dile-switch`: new `accessibleLabel` property, the accessible name of a switch without label or whose labels only tell the state ("Yes" / "No").
- `dile-light-mode-switch`: its switch has an accessible name, "Dark mode" in the language of the component. The new `accessibleLabel` property changes it.

## 4.2.0 - 2026-12-09

- `dile-rating`: the stars no longer show full for 100 ms on the first render and after each change. With `readonly`, hovering no longer changes the color. Values out of range are shown clamped to 0..5, and `null` or a non-numeric value is shown as an undefined rating. The hover preview ends when `value` changes, so it no longer gets stuck on touch devices.
- `dile-rating`: float values now round each star to the nearest empty, half or full star, as the docs said: the full-star threshold went from 0.6 to 0.75, so `2.65` shows 2.5 stars instead of 3.
- `dile-rating`: new `halfThreshold` (default `0.25`) and `fullThreshold` (default `0.75`) properties: the minimum fill of a star to show it as a half or a full star.
- `dile-rating` is now an accessible form field:
  - Interactive, it has the `slider` role with a translated `aria-valuetext` ("3 of 5"), is focusable and has keyboard support (arrows, Home, End, and Delete / Backspace with `allowClear`). Read-only, it has the `img` role. New `label` and `accessibleLabel` properties name it.
  - Form associated, with `name`, `required`, `disabled`, `message`, `errored`, `hideErrorOnInput`, `isEmpty()` (`0` is empty) and `clear()`. It dispatches `element-changed` when the value changes; `dile-rating-selected` is still dispatched when the user picks a rating.
  - New `max` (number of stars, default 5), `allowClear` (click the selected star again to reset to 0) and `allowHalf` (pick half stars) properties.
  - `value` is reflected as an attribute.
  - Pointer events instead of mouse events: touch no longer shows a hover preview. New `--dile-rating-hover-color` for the preview, and `--dile-rating-focus-ring-width`, `--dile-rating-focus-ring-color` and `--dile-rating-focus-ring-offset` for the focus ring.
  - The stars are now inside a `div` (it was a `section`), with `display: inline-flex`; the host is `display: block` (it was `flex`).
- `dile-box-selector-item`: the border was lost when the theme set `--dile-primary-dark-color`.
- `dile-box-selector-item`: new CSS custom properties `--dile-box-selector-item-border`, `--dile-box-selector-item-border-width`, `--dile-box-selector-item-background-color` and `--dile-box-selector-item-color`.

## 4.1.1 - 2026-12-08

- `dile-avatar`: new `letters` property. With `letters="2"` it shows two initials, with the size of the new `--dile-avatar-two-letters-font-size`. `initial` keeps its full value instead of being cut to one letter.

## 4.1.0 - 2026-12-08

- New component `dile-progress-ring`: circular progress indicator, with `value`, `max`, `showValue` and a slot in the centre.
- New mixin `DileNudgeMixin`: `nudge()` plays a short movement to draw attention to an element (`shake`, `bounce`, `pulse`, `wobble`, `swing` or `jello`).
- `dile-modal`: new `placement` property. With `end` or `start`, the content is a side sheet on that edge, with the new CSS custom properties `--dile-modal-sheet-width`, `--dile-modal-sheet-max-width` and `--dile-modal-sheet-border-radius`.
- `dile-modal`: new `title` and `footer` slots, fixed over and under the scrollable content, with the new CSS custom properties `--dile-modal-header-*` and `--dile-modal-footer-*`.
- `dile-modal`: the close button and the content padding are on the right side in right-to-left pages.
- `dile-avatar`: new `icon` property (a `"family.name"` string of `@dile/iconlib`) and new CSS custom properties `--dile-avatar-border-radius`, `--dile-avatar-icon-color`, `--dile-avatar-icon-size` and `--dile-avatar-object-fit`. If the image fails to load, the initial or the icon is shown.

## 4.0.1 - 2026-12-07

- `dile-message`: new CSS custom properties `--dile-message-right-bottom-bottom` and `--dile-message-right-bottom-right` to set the bottom or the right separation of `position="right-bottom"` separately. Both default to `--dile-message-right-bottom-separation`, so nothing changes if you don't use them.

## 4.0.0 - 2026-12-07

Major version (4.0.0): it removes deprecated components and fixes names that could only be fixed by breaking compatibility. Follow the upgrade guide below.

### Upgrading from 3.x

Search your code (JavaScript, HTML templates and CSS) for every old name in these tables and replace it with the new one. Most changes are renames: nothing else changes in the behaviour.

#### `@dile/iconlib` is a peer dependency

`@dile/iconlib` is no longer in `dependencies`, but in `peerDependencies`: your project installs it, so the whole app shares one copy and the custom elements are registered once. Before, a version mismatch made npm install a second nested copy, and the elements of the copy that loaded first were used silently. Add it to your project if it is not there yet (npm 7+ and pnpm install peers automatically, Yarn doesn't):

```bash
npm i @dile/iconlib
```

#### Removed components

| Removed | Use instead |
|---|---|
| `dile-web-visor` (`@dile/ui/components/web-visor/web-visor.js`) | `dile-web-viewer` from `@dile/viewer`. `dile-web-visor` was experimental and not maintained: it showed the page in an iframe without `sandbox` and did not validate the URL. |
| `dile-input-contact` (`@dile/ui/components/input/input-contact.js`), deprecated and undocumented | `dile-input-phone` from `@dile/utils` for phone numbers, `dile-input` with `type="email"` for emails. Its phone validation only accepted Spanish numbers. |

#### Renamed events

| Component | Before | Now |
|---|---|---|
| `dile-light-mode-switch` | `dile-ligth-mode-changed` | `dile-light-mode-changed` (same `detail`: `{ darkMode, syncName }`) |

#### Events with the `dile-` prefix (old names deprecated)

Every event of the library now starts with `dile-`, so it can't clash with the events of other libraries or of your app. The old names are still dispatched during 4.x, right after the new ones, with the same `detail`, bubbling and composition: your listeners keep working, but move them to the new names before the next major version, which removes the old ones. Listen to only one of the two names, or your handler runs twice.

| Component | Before (deprecated) | Now |
|---|---|---|
| `DileOverlay` mixin: `dile-menu-overlay`, `dile-popover`, `dile-select-overlay`, `dile-selector-overlay`, `dile-floating-menu`, `dile-color-picker`, `dile-time-picker`, and `dile-datepicker` (`@dile/utils`)... | `overlay-opened` | `dile-overlay-opened` |
| Same | `overlay-closed` | `dile-overlay-closed` |
| `dile-menu-overlay` and the components built on it | `overlay-ready` | `dile-overlay-ready` |
| `dile-toast-persistent` | `overlay-opened`, `overlay-closed` (the same names as the overlays, so a listener on an ancestor could not tell them apart) | `dile-toast-persistent-opened`, `dile-toast-persistent-closed` |
| `dile-input` and every input based on it (`dile-input-mask`, `dile-input-number-mask`, `dile-password`, `dile-input-icon`...; `dile-input-phone` and `dile-datepicker` of `@dile/utils`), `dile-otp-input` | `enter-pressed` | `dile-enter-pressed` |
| `dile-accordion-item` | `accordion-item-opened` | `dile-accordion-item-opened` |
| `dile-password` | `password-visibility-changed` | `dile-password-visibility-changed` |
| `dile-file-preview` (and `dile-drop-file`, where it bubbles) | `dile-file-clear` | `dile-file-preview-clear` |

In Lit templates, `@overlay-closed=${...}` becomes `@dile-overlay-closed=${...}`.

#### Removed events and attribute values

| Component | Removed | Use instead |
|---|---|---|
| `dile-data-grid` | `item-checkbox-changed`, a duplicate kept for compatibility | `dile-data-grid-item-selected`, with the same `detail` (`{ checked, itemId, row, index }`). `dile-crud-list` (`@dile/crud`) translates it, so the CRUD components keep working. A custom `templates.grid` in a CRUD needs no change either. |
| `dile-data-grid` | `responsive-mode="card"`, an undocumented alias | `responsive-mode="cards"` |

#### Renamed properties and methods

| Component | Before | Now |
|---|---|---|
| `dile-inline-feedback` | `msg` property | `message` |
| `dile-inline-feedback` | `doFeeedback(msg, status)` method | `feedback(message, status)` |
| `dile-rating` | `disableChanges` property (attribute `disablechanges`) | `readonly` (attribute `readonly`, reflected) |
| `dile-rating-scale-question` | `scale_left_label`, `scale_right_label`, `scale_neutral_label`, `scale_point` | `scaleLeftLabel`, `scaleRightLabel`, `scaleNeutralLabel`, `scalePoint` |

The other methods of `dile-inline-feedback` (`positiveFeedback()`, `negativeFeedback()`, `neutralFeedback()`, their `...WithDelay()` versions, `clear()` and `clearAfterDelay()`) keep their names.

The old names of `dile-rating` and `dile-rating-scale-question` are not kept as aliases: an old attribute is ignored. With `disablechanges`, the rating can be changed again; with `scale_point="5"`, the scale has 7 points. In HTML, write the new names as attributes: `scalePoint="5"` works, as HTML attributes ignore case.

#### `title` is now `heading`

The `title` property of these components was also the native `title` attribute of HTML, so the browser showed it as a tooltip over the whole component (and `dile-accordion-item` reflected it, so it appeared even when set from JavaScript). It is renamed to `heading`, in the attribute (`heading="..."`) and in the property (`.heading=${...}`, `el.heading = ...`). Nothing else changes: same rendering and styles. The `title` slot of `dile-card` and the `--dile-*-title-*` CSS custom properties keep their names.

| Component | Before | Now |
|---|---|---|
| `dile-accordion-item` | `title` | `heading` |
| `dile-card` | `title`, `titleLevel` (attribute `titlelevel`) | `heading`, `headingLevel` (attribute `headinglevel`) |
| `dile-card-slide` | `title`, `titleLevel` | `heading`, `headingLevel` |
| `dile-confirm-text` | `title` | `heading` |
| `dile-info-box` | `title` | `heading` |
| `dile-modal-help` | `title` | `heading` |
| `dile-progress-bar` | `title` | `heading` |
| `dile-radio-group-dialog` | `title` | `heading` |
| `dile-timer` | `title` | `heading` |

A `title` left on these elements is not an error: it becomes a plain native `title` again (a tooltip), and the component shows no heading. Search your templates for `<dile-card title=`, `<dile-info-box title=`... and for `.title` on these elements.

#### Renamed CSS custom properties

| Component | Before | Now |
|---|---|---|
| `dile-hamburger` (also inside `dile-menu-hamburger`) | `--dile-hamburguer-position-top` | `--dile-hamburger-position-top` |
| `dile-progress-bar` | `--dile-progres-bar-percentage-padding-top` | `--dile-progress-bar-percentage-padding-top` |
| `dile-progress-bar` | `--dile-progres-bar-percentage-padding-right` | `--dile-progress-bar-percentage-padding-right` |
| `dile-progress-bar` | `--dile-progres-bar-percentage-padding-bottom` | `--dile-progress-bar-percentage-padding-bottom` |
| `dile-progress-bar` | `--dile-progres-bar-percentage-padding-left` | `--dile-progress-bar-percentage-padding-left` |
| `dile-modal-help` | `--primary-dark-color` (the title color) | `--dile-primary-dark-color`, the color variable of the theme that the other components use |
| `dile-floating-menu` | `--dile-floating-menu-zindex` | `--dile-floating-menu-z-index` |
| `dile-floating-menu` | `--dile-floating-menu-icon-background-color` (it was the color of the icon, not a background) | `--dile-floating-menu-icon-color` |
| Theme colors (`@dile/ui/styles/colors.css`) | `--dile-terciary-color`, `--dile-on-terciary-color`, `--dile-terciary-light-color`, `--dile-on-terciary-light-color`, `--dile-terciary-dark-color`, `--dile-on-terciary-dark-color` | `--dile-tertiary-color`, `--dile-on-tertiary-color`, `--dile-tertiary-light-color`, `--dile-on-tertiary-light-color`, `--dile-tertiary-dark-color`, `--dile-on-tertiary-dark-color` |

No component of the library reads the `tertiary` colors: rename them in your own theme and styles if you define or use them.

#### Removed CSS custom properties

| Component | Removed | Use instead |
|---|---|---|
| `dile-input-icon` | `--dile-input-icon-bg` (legacy name) | `--dile-input-icon-background-color` |
| `dile-input-icon`, `dile-time-picker`, `dile-datepicker` (`@dile/utils`) | `--dile-input-icon-hover-bg` (legacy name) | `--dile-input-icon-hover-background-color`, or `--dile-time-picker-trigger-hover-background-color` / `--dile-datepicker-trigger-hover-background-color` for the trigger of the pickers |
| `dile-input-icon` | `--dile-input-icon-active-bg` (legacy name) | `--dile-input-icon-active-background-color` |
| `dile-modal` | `--dile-modal-z-index`, deprecated | Nothing: the modal is in the top layer, over everything. Only the fade-out of browsers without the `overlay` transition used it; it is `100` now. |
| `dile-modal` | `--dile-modal-content-z-index`, deprecated | Nothing: it had no effect. |

#### Default texts follow the language of the page

The default texts of the components (button labels, accessible names, messages) were always in English. Now they are translated to the language of each component, resolved like the validation messages: its `language` property when it has one, the closest `lang` attribute or `DileForm` with a `language`, `setDefaultLanguage()`, the `lang` of the document, then English. English and Spanish are bundled, in the `DILE_TEXTS` object of `@dile/ui/lib/language/texts.js`: add a language, or change a default text for the whole app, by adding or editing its entries.

**On a page with `<html lang="es">` (or any `lang` other than English), components that showed English texts now show them in Spanish** (or in English, for languages without a table). Set the property of the text to keep a fixed text.

The properties of these texts have no default value any more: reading them returns `undefined` until you set them, and the component shows the translated text meanwhile. If your code read the default (`el.cancelLabel`), use the property only when you set it. An empty string set on purpose is respected.

| Component | Properties |
|---|---|
| `dile-chip` | `iconLabel` |
| `dile-confirm` | `acceptLabel`, `cancelLabel` |
| `dile-confirm-text` | `confirmationText`, `inputLabel`, `inputMessage`, `wrongTextMessage`, `emptyTextMessage` |
| `dile-copy-text`, `dile-copy-markdown-url` | `feedbackText` |
| `dile-data-grid` | `emptyMessage` |
| `dile-drop-file` | `dropLabel`, `buttonLabel`, `selectedFileLabel`, `extensionErrorMessage` |
| `dile-file-preview` | `selectedFileLabel` |
| `dile-input-search` | `searchButtonLabel`, `clearButtonLabel` |
| `dile-input-tags` | `removeLabel`, `addLabel`, `tagsLabel` |
| `dile-modal` | `closeLabel` |
| `dile-rating-scale-question` | `scaleLeftLabel`, `scaleRightLabel`, `scaleNeutralLabel` |
| `dile-password` | `showPasswordLabel`, `hidePasswordLabel` (new: the toggle was always "Show password" / "Hide password") |
| `dile-select-ajax`, `dile-select-ajax-overlay`, `dile-select-search` | `selectDefaultPlaceholder`, `emptyMessage`, `ajaxErrorMessage`, `clearSelectionLabel`, `clearSearchLabel` (the ones each component has) |
| `dile-selector-overlay` | `triggerAriaLabel` |
| `dile-slide-show` | `showLabel`, `hideLabel` |
| `dile-time-picker` | `iconLabel`, `nowLabel`, `acceptLabel` |
| `dile-timer` | `startText`, `pauseText`, `resetText` |
| `dile-tree-view` | `emptyBranchText` |

Two English default texts were fixed: the drop zone of `dile-drop-file` says "Drop your file here" (it was "Drop here your file") and its extension error "Only these file extensions are allowed:" (it was "Only this file extensions are allowed: ").

`DileI18nMixin` (used by `@dile/crud`, `@dile/editor` and `@dile/viewer`) resolves the language the same way when its `language` is not set, and reloads the translations when `language` changes. Before, `language` defaulted to `"en"`. **Their texts also follow the language of the page now.** Set `language="en"` to keep them in English. The resolved code is in the `resolvedLanguage` getter.

#### Import paths: always the full file

`package.json` no longer has `"main": "index.js"`: that file never existed, so `import '@dile/ui'` failed anyway. Import each module by its full path, with the extension. The paths without `.js` and the directory paths (`@dile/ui/mixins/form`) only worked because bundlers like Vite or webpack complete them: Node in ESM mode, browsers with import maps and some CDNs don't. They still work with those bundlers, but the docs and demos now use the full paths, which work everywhere:

| Before | Now |
|---|---|
| `@dile/ui/mixins/form` | `@dile/ui/mixins/form/index.js` |
| `@dile/ui/components/button/button` | `@dile/ui/components/button/button.js` |

#### Icons: `icon` takes a `family.name` string or a template

The `icon` property of the components that took a Lit template (`dile-icon`, `dile-button-icon`, `dile-chip`, `dile-chip-tooltip`, `dile-card-slide`, `dile-slide-menu`, `dile-modal-help`, `dile-info-box`, `dile-floating-feedback`, `dile-icon-switch`) also accepts a `"family.name"` string of `@dile/iconlib`, so it can be set from plain HTML: `<dile-chip icon="lucide.x">`. Import the module of the icon (`@dile/iconlib/lucide-icons/x.js`). Templates set as a property (`.icon=${closeIcon}`) keep working, and `dile-button` accepts them too.

Changes to check:

- The default icons are now strings of the same Material icons, so reading `icon` returns a string instead of a template:

  | Component | Default `icon` |
  |---|---|
  | `dile-chip` | `"material.clear"` (was `clearIcon`) |
  | `dile-chip-tooltip` | `"material.info"` (was `infoIcon`) |
  | `dile-card-slide`, `dile-slide-menu` | `"material.arrow-drop-down"` (was `arrowDropDownIcon`) |
  | `dile-modal-help` | `"material.help"` (was `helpIcon`) |

  The drawing is the same; the color now comes from `currentColor` instead of the `fill` of the paths. Both follow `--dile-icon-color`.
- `dile-selector-item`: `icon` takes a `"family.name"` string. Its 5 built-in names and the `iconlibIcon` property are removed:

  | Before | Now (import the module, e.g. `@dile/iconlib/material-icons/navigate-next.js`) |
  |---|---|
  | `icon="navigate_next"` | `icon="material.navigate-next"` |
  | `icon="arrow_forward"` | `icon="material.arrow-forward"` |
  | `icon="star"` | `icon="material.star"` |
  | `icon="label_important"` | `icon="material.label-important"` |
  | `icon="add"` | `icon="material.add"` |
  | `iconlibIcon="lucide.house"` | `icon="lucide.house"` |

  The `.icon svg` styles of the built-in icons are gone: style the icons with `--dile-selector-icon-color`, `--dile-selector-selected-icon-color` and `--dile-selector-icon-size`. The protected `iconElement()` method is removed.
- `dile-selector-overlay`: `icon` takes a `"family.name"` string of any family. It was a bare Lucide name: `icon="settings"` is now `icon="lucide.settings"`. The default is `"lucide.ellipsis-vertical"`. The trigger renders `dile-icon-badge` (with a label) or `dile-iconlib` (without one) instead of `dile-lucide-badge` / `dile-lucide-icon`. The custom properties are the same (`--dile-badge-*`, `--dile-icon-*`).
- `dile-modal-help` (its button) and `dile-order-switch` (its arrow) render `dile-button` instead of the deprecated `dile-button-icon`. The `--dile-button-*` custom properties are the same. Without a theme, the icon on hover now follows `--dile-button-hover-text-color` (`#303030` by default) instead of `#888`: set `--dile-button-icon-hover-color` to choose it.
- An icon of `@dile/iconlib` whose module is not imported keeps its space empty and logs a warning naming the module to import, once per icon. `dile-selector-item` and `dile-select-overlay` used to render nothing in that case.

#### Changed defaults and behaviour

- `dile-progress-bar`: the default `value` is `0` (it was the string `"80"`). Set `value` explicitly if you relied on the default.
- `DileOverlay` (`dile-menu-overlay`, `dile-popover`, `dile-time-picker`, `dile-selector-overlay`...): with `verticalAlign="center"`, positive `moveTop` values now move the overlay down, like the other alignments. Before, they moved it up: change the sign of `moveTop` in your centered overlays to keep their position.
- `dile-menu-hamburger` does not dispatch `dile-menu-hamburger-closed` on the first render any more: the menu was never opened. It still fires on every close after an opening.
- `index.js` of `copy-text`, `copy-markdown-url` and `floating-feedback` only export the class, like the `index.js` of every other component. Before, they also registered the element. If you imported the class from `index.js` and relied on the tag being defined, import the registration file too: `@dile/ui/components/copy-text/copy-text.js`, `@dile/ui/components/copy-markdown-url/copy-markdown-url.js` or `@dile/ui/components/floating-feedback/floating-feedback.js`.

#### Deprecated (still works in 4.x, removed in the next major)

| Before | Now |
|---|---|
| `DileEmmitChange` mixin (`@dile/ui/mixins/form`) | `DileEmitChange` |
| `emmitChange()` method | `emitChange()` |
| `locale` property of `dile-time-picker` | `language`, like the rest of the fields. `locale` is still read when `language` is not set. |
| `dile-button-icon` | `dile-button`: its `icon` accepts the same values, a `"family.name"` string or a Lit template. `dile-button-icon` logs no warning. |

The old mixin and method names log a warning once. The components of the library now call `emitChange()`: **if you override `emmitChange()` in a subclass of a library field** (for example to add data to the `detail` of `element-changed`), rename your override to `emitChange()`, or it will not be called any more.

### Added

- `resolveLanguage()` (`@dile/ui/lib/language/language.js`) accepts a third argument, the language returned when nothing else is found (`'en'` by default). The date pickers of `@dile/utils` use it to fall back to `en-GB`.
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
- The breaking changes of this version are listed in the upgrade guide above.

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
