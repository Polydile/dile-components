# dile-combobox: pending items of the multiple mode

## Context

`dile-combobox` has a `multiple` property (`packages/ui/components/combobox/src/DileCombobox.js`): the value is an array, the chosen options are chips inside the field, and native forms get one entry per value. These items were left out of the first version. They are independent of each other.

## Server errors of one element (`countries.0`)

Laravel reports the errors of array elements as `countries.0`. In `DileForm` (`packages/ui/mixins/form/src/DileForm.js`), `getNodeElement('countries.0')` only looks for fields named `countries[]`, so with a single field named `countries` the error is not shown: `showError()` only writes a console warning. This also affects `dile-tree-view` with `selection="multiple"`.

Proposal: when there is no `countries[]` element, fall back to the field named `countries`. If several elements have errors, decide whether to show the first one. Do this item first: an error the user can't see is the closest thing to a bug in this list.

## Values without an option

A value whose option doesn't exist (removed, or loaded later) is kept in `value` and sent with the form, but has no chip. So the user can't see it or remove it with Backspace, only with the clear button. Decide whether to show a chip with the raw value, or an event / property so the app can give the text.

## Many chosen options

The chips wrap, and the field grows without limit. Options: a maximum height with scroll, or a summary such as "3 selected" or "+4" after the first ones. The summary needs texts in `packages/ui/lib/language/texts.js`.

## Maximum number of options

A `max` property that disables the options not chosen when it is reached, and says why. The `maxLength` rule of `@dile/validation` already counts the items of arrays, but only reports the error afterwards.

## Select all

An optional row to choose or remove all the options, or only the filtered ones.

## Keyboard access to the chips

The buttons of the chips are not tab stops: Backspace removes the last one, and any other has to be removed from its option in the panel. Left arrow in the empty field could move through the chips, with Delete / Backspace removing the current one.

## Announcement of the added options

Removing an option from its chip or with Backspace is announced in the live region. Choosing one in the panel relies on the change of `aria-selected`. Check with screen readers whether that is enough (see `backlog/accessibility/combobox-manual-checks.md`).

## Multiple country select

`dile-country-select` (`packages/utils/components/country-select/`) could offer `multiple` when it is `searchable`, passing it to its inner combobox. Its value, events and `clear()` assume a single value.
