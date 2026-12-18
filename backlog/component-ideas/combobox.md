# Combobox (`dile-combobox`)

## Idea

A form field similar to the [Bootstrap 6 combobox](https://getbootstrap.com/docs/6.0/forms/combobox/) (alpha when this was written): the user types in an input, the options of a floating menu are filtered, and choosing one sets the value of the field.

Build it by composing what the library already has, so it stays simple: an input + `dile-menu-overlay` + `dile-menu` + `dile-menu-item`. The options are written as markup, so they can have icons, descriptions, groups and dividers.

**It must work well in native forms**, not only inside a `DileForm`.

Sketch of the usage (names to be decided):

```html
<form>
  <dile-combobox name="country" label="Country" placeholder="Search..." required>
    <dile-menu-item value="es">Spain</dile-menu-item>
    <dile-menu-item value="fr">France</dile-menu-item>
    <dile-menu-divider></dile-menu-divider>
    <dile-menu-item value="pt" disabled>Portugal</dile-menu-item>
  </dile-combobox>
</form>
```

## Overlap with existing components

Decide first how the docs will explain when to use each one:

- `dile-select-search` (`packages/ui/components/select/`): searches the options of a native `<select>`. It is the closest one: single value, form-associated. Its options are text plus an icon, or a template with `optionRenderer`.
- `dile-input-suggestions`: free text with suggestions. The value is always the typed text.
- `dile-input-tags`: several values as tags, with suggestions.

What the combobox adds is options as declarative, rich markup, with the look and the composition of `dile-menu`.

## Building blocks

All in `packages/ui/`:

- `components/menu-overlay/src/DileMenuOverlay.js`: floating panel, `open()` / `close()` / `opened`, Escape, click outside, `closeOnFocusOut`, `focusOnOpen` (default `"none"`, which keeps the focus in the input).
- `components/menu/src/`: `DileMenu`, `DileMenuItem` (`value`, `type`, `checked`, `disabled`), `DileMenuGroup`, `DileMenuDivider`. Choosing an item dispatches `dile-menu-item-selected` with `{ value, type, checked }`. Items with `hidden` are already skipped by the keyboard navigation, so filtering can be done by toggling `hidden`.
- `components/input/src/DileInput.js`: label, message, addons and error styles.
- `components/input-suggestions/src/normalize.js`: text comparison ignoring case and accents.
- `components/select/src/DileSelectSearchableBase.js` and `components/input-suggestions/src/DileInputSuggestionsBase.js`: precedents of the same interaction (focus in the input, highlighted option, live announcements), built on `dile-select-overlay`.

## Issues to solve in the composition

The pieces don't fit together as they are today:

- **Trigger**: `dile-menu-overlay` toggles on every click on the `trigger` slot, so a second click on the input, for example to move the caret, would close the panel. It must open on typing, click or ArrowDown, and not close when the input is clicked again.
- **Focus**: `dile-menu` moves the real focus to its items and uses the typed letters as typeahead. In a combobox the focus should stay in the input while the arrow keys move a highlighted option. Either the menu gets a mode for this, or ArrowDown moves the focus to the menu, which is simpler but means going back to the input to keep typing.
- **Roles**: `dile-menu` has `role="menu"` and its items `menuitem*`, set by the components themselves. The ARIA combobox pattern expects a `listbox` with `option` elements and `aria-selected`; `menu` is not a valid popup for a combobox. The menu needs a way to change its roles, or a shared base.
- **ARIA across shadow roots**: `aria-activedescendant` and `aria-controls` are id references, and don't work from an input in the shadow DOM to options in the light DOM. Check the support of `ariaActiveDescendantElement`, which can point from a shadow root to an element of an ancestor scope. If it is not enough, use a live region like the two base classes above.
- **Panel width**: `--dile-menu-overlay-width` is fixed (280px, maximum 300px). The panel should match the width of the field.
- **Submenus and links**: `submenu` and `href` in an item make no sense here. Document them as not supported.

If the changes to `dile-menu` turn out to be large, compare with building on `dile-select-overlay`, which already has the listbox roles and `handleExternalKeydown()`, before going on.

## Native forms

Follow the fields that already do it, like `DileInput` or `DileSelect`:

- `static formAssociated = true`, with `ElementInternals` and `setFormValue()`. No hidden input, unlike Bootstrap.
- Submits the `value` of the chosen option under `name`, not the visible text. Nothing is submitted when `disabled`, also by a `<fieldset disabled>`.
- `DileNativeValidity` (`mixins/form/`) for `required`, `checkValidity()`, `reportValidity()` and `setCustomValidity()`.
- A form reset restores the initial value and the visible text.
- Enter chooses the highlighted option without submitting the form. With the panel closed, it submits the form like a native input.
- The label focuses the input.

It must also follow the field contract of `DileForm`: `DileEmitChange` (`element-changed`), `errored`, `message`, `isEmpty()`, `clearError()`. See "Frontend validation design" in `AGENTS.md`.

## Suggested scope

First version:

- Single value, filter ignoring case and accents, initial `value`, `disabled`, `readonly`, `required`, a "no results" message (with the language texts of the library).
- Text typed without choosing an option is not a value. Decide what happens with it on blur: restore the text of the current option, or empty the field.
- Keyboard: ArrowDown / ArrowUp, Enter, Escape closes the panel, Tab leaves without choosing.
- Options added, removed or changed later are picked up.

Later, only if there is demand (Bootstrap has them):

- Multiple selection with chips. Check first whether `dile-input-tags` covers it.
- Free entry of values that are not in the options.
- A button as trigger, with the search field inside the panel.

## References

- [Bootstrap 6 combobox](https://getbootstrap.com/docs/6.0/forms/combobox/)
- [ARIA APG combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)
