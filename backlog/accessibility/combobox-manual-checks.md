# dile-combobox: manual checks in other browsers and with screen readers

`dile-combobox` (`packages/ui/components/combobox/`) has only been checked in Chromium, with the automatic tests and the demo. Pending, with `demos/ui/dile-combobox.html` and the searchable section of `demos/utils/dile-country-select.html`:

## Screen readers

VoiceOver (macOS and iOS), NVDA and TalkBack:

- The highlighted option is announced when moving with the arrows. The input is in the shadow DOM and the options in the light DOM, so it uses `ariaActiveDescendantElement`. Without browser support, a live region reads the text of the option: check that each browser uses one of them, and not both.
- The current state of each option (`aria-selected`), and the message without results.
- With `multiple`: the chosen options as the description of the field, and what is heard when choosing and removing one in the panel. The live region says "France added" or "France removed", because not every screen reader reads the change of `aria-selected`: check that it is heard, and whether a screen reader that also reads `aria-selected` says it twice in a way that bothers.
- With `multiple`: moving to the chips with Left, and what is heard when Delete removes one and the focus goes to the next. In browse mode the screen reader takes the arrow keys, so check it in focus mode.

## Safari and Firefox

- Opening, filtering, choosing with the pointer, and the focus staying in the field.
- Native forms: `FormData` with one and several values, `required` and its message, reset, and the restored value when going back in the history.

## Touch

- The panel with the on-screen keyboard opened, on iOS and Android: position, scroll and that it is not covered.
- The size of the buttons of the chips.
- Backspace with the Android keyboard: some send no `Backspace` in `keydown`, so removing the last chip may not work there.

Delete this file when the checks are done, and write what fails in its own item.
