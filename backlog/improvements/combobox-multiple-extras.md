# dile-combobox: pending items of the multiple mode

## Context

`dile-combobox` has a `multiple` property (`packages/ui/components/combobox/src/DileCombobox.js`): the value is an array, the chosen options are chips inside the field, and native forms get one entry per value. These items were left out of the first version. They are independent of each other.

## Summary of the chosen options

The chips scroll inside the field from a maximum height (`--dile-combobox-chips-max-height`). For forms where the field has to stay in one line, an optional summary such as "3 selected", or "+4" after the first chips, while the field doesn't have the focus. It needs texts in `packages/ui/lib/language/texts.js`.

## Announcement of the added options

Removing an option from its chip or with Backspace is announced in the live region. Choosing one in the panel relies on the change of `aria-selected`. Check with screen readers whether that is enough (see `backlog/accessibility/combobox-manual-checks.md`).
