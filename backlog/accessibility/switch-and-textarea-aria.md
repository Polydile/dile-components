# ARIA gaps in dile-switch and dile-textarea

Found while adding `required` to the form components (phase 1 of the frontend validation work, see `backlog/architecture/frontend-validation-follow-ups.md`). Not fixed there to keep that change focused.

## dile-switch

`packages/ui/components/switch/src/DileSwitch.js` extends `DileCheckbox` but overrides `render()` with a plain `<button></button>` inside a clickable `div`:

- No `role="switch"` and no `aria-checked`, so screen readers do not announce it as a switch nor its on/off state.
- The text (slot or `checkedLabel` / `uncheckedLabel`) is not linked to the control as its accessible name (`aria-labelledby`).
- No `aria-disabled`, `aria-invalid`, `aria-describedby` for the message, nor `aria-required` (today `required` only shows the visual indicator).
- Check keyboard support (Space/Enter) on the focusable element.

Reference: `DileCheckbox` already renders `role="checkbox"`, `aria-checked`, `aria-labelledby`, `aria-describedby` and `aria-required`; the switch should mirror it with `role="switch"`.

## dile-textarea

`packages/ui/components/textarea/src/DileTextarea.js` renders its own message (it does not use `DileFieldMessage`), but the `<textarea>`:

- Does not get `aria-invalid="true"` when `errored`.
- Is not linked to the message with `aria-describedby` (the message has no `FIELD_MESSAGE_ID`).

Follow the `dile-input` criterion (commit `32a7168ec`): message with `id="${FIELD_MESSAGE_ID}"`, `aria-invalid` and `aria-describedby` on the textarea.

## Done when

- Both components expose the states above, with component tests (`switch.spec.js`, `textarea.spec.js`).
- Docs (`docs/components/dile-switch.md`, `dile-textarea.md`) mention the accessibility behaviour.
- This file is deleted.
