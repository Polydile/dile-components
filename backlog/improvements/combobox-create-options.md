# dile-combobox: create options that are not in the list

## Problem

The value of `dile-combobox` is always the one of an option, and a text that matches none is discarded when leaving the field. Some fields need to choose from the list **or** add a new element (a category, a client, a tag) without leaving the form.

`dile-input-tags` accepts free text, but it is a controlled component: it doesn't change its `tags` itself, and its `value` is the typed text.

## Proposal

An opt-in property (`creatable`, name to decide). When the typed text matches no option exactly, the panel shows a last row, `Create "text"`, reachable with the arrow keys.

Choosing it dispatches an event (`dile-combobox-create`, `detail`: `{ name, text }`) and does not change the value: the app creates the element, adds its `dile-menu-item` and sets `value`. This way the component never has a value without an option, and creating in a server works the same.

## To decide

- Whether Enter creates directly when there are no other results.
- What to show while the app creates the element (`dile-select-ajax-overlay` and others have loading states to look at).
- Whether a simpler mode, with the text itself as the value, is worth having for `multiple`.

## Constraints

- The text of the row goes in `packages/ui/lib/language/texts.js`.
- The row must be an option of the listbox for screen readers, but `options`, the filter and `selectedOptions` must not include it.
