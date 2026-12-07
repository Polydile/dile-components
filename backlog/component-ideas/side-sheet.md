# Side sheet (`dile-side-sheet`)

## Idea

A panel that slides in from the right edge of the viewport (optionally from the left) to show a form, the details of an item or a secondary task, while the page stays visible next to it. It is an alternative to `dile-modal` for content that is long, that the user may want to compare with the page, or that does not deserve to cover the screen with a centred box.

The pattern has several names in other libraries:

- **Drawer**: Ant Design, MUI, Chakra, Radix-based kits, PatternFly.
- **Side sheet / Sheet**: Material Design 3, shadcn/ui.
- **Off-canvas**: Bootstrap.
- **Slide-over**: Tailwind UI.
- **Panel / Flyout**: Fluent UI, WordPress admin (Gutenberg sidebars, "Quick edit"-like flows).

Typical uses: edit a record from a list without leaving it, show the detail of a row of a table, filters of a listing, settings, a cart, notifications.

## Why it is worth it

- `@dile/ui` has `dile-modal` (centred box, native `<dialog>`) and `dile-app-drawer` (navigation menu from the top or the left, Material "navigation drawer"). Neither fits "work on a side panel next to the page": the app drawer is meant for navigation, has no header/footer/close button, and does not open from the right.
- CRUD flows are a good use case: `dile-modal-crud-insert` / `dile-modal-crud-update` (`packages/crud/components/insert/`, `packages/crud/components/update/`) open the form in a `dile-modal`. A side sheet variant (or an option to choose the container) would let the user keep the list in view while editing.

## Naming

The name `dile-drawer` is close to the existing `dile-app-drawer` and would be confusing. The proposal is `dile-side-sheet` (Material 3 name, describes the position). Alternatives: `dile-side-panel`, `dile-offcanvas`. Decide before implementing.

## Package and files

- `@dile/ui`: `packages/ui/components/side-sheet/` with `src/DileSideSheet.js`, `side-sheet.js` (registration), `index.js`, and the test `side-sheet.spec.js`. Follow the `modal` folder layout.
- Demo `demos/ui/dile-side-sheet.html`, listed in `demos/index.html` in alphabetical order.
- Docs `docs/components/dile-side-sheet.md`. Use the `dile-docs-pages` skill and `docs/components/dile-modal.md` as references, and link it from `dile-modal.md` and `dile-app-drawer.md` ("when to use which").
- Class JSDoc with `@fires` / `@slot` / `@cssprop` / `@csspart`, plus a comment on each public property and method, for the Custom Elements Manifest (see `AGENTS.md`).

## Proposed API

Keep it as close as possible to `dile-modal`, so switching from one to the other is trivial:

| Property | Default | Description |
| :--- | :--- | :--- |
| `opened` | `false` | Reflected. Opens / closes the sheet, like `open()` / `close()`. |
| `position` | `'right'` | `right` or `left` (logical: `end` / `start` could be considered for RTL). |
| `modal` | `true` | Modal: native `<dialog>` with `showModal()`, backdrop, focus trap, inert page. Non-modal: the panel sits over (or pushes) the page and the page stays interactive. |
| `blocking` | `false` | Like `dile-modal`: a click on the backdrop does not close it. Escape still does. |
| `showCloseIcon` | `true` | Close icon button in the header. |
| `label` | `''` | Accessible name of the dialog. |
| `closeLabel` | translated "Close" | Accessible label of the close button (`DILE_TEXTS`). |

- **Methods:** `open()`, `close()`, `toggle()`.
- **Slots:** `title` (header), default slot (scrollable body), `footer` (fixed action bar, e.g. Save / Cancel).
- **Events:** `dile-side-sheet-opened`, `dile-side-sheet-closed`, `dile-side-sheet-background-closed`, mirroring the `dile-modal` events.
- **Custom properties:** width (`--dile-side-sheet-width`, e.g. `min(480px, 100vw)`), max width, background, shadow, backdrop color, z-index if not in the top layer, padding of header/body/footer, transition duration. Full width on small screens.
- **CSS parts:** `panel`, `header`, `body`, `footer`, `backdrop` / `dialog`.

## Accessibility

- Modal mode: reuse the native `<dialog>` approach of `dile-modal` (top layer, focus trap, Escape, `aria-labelledby` / `label`). Restore focus to the opener on close.
- Non-modal mode: `role="dialog"` without `aria-modal`, or `role="complementary"` when it works as a persistent sidebar. Escape closes it when focus is inside.
- Escape handling: some embedded browsers (e.g. VS Code's) do not fire the dialog `cancel` event on Escape; handle `keydown` too, as `dile-modal` does.
- Respect `prefers-reduced-motion`: no slide transition.

## Decisions to make

- Name (see above).
- Whether the non-modal mode overlays the page or pushes it (resizes the content). Pushing needs the layout to cooperate; the suggestion is to overlay only in the first version.
- Whether to share code with `dile-modal` (a base class or mixin for open/close/events/Escape/backdrop) or keep it standalone.
- Whether to support stacking (a sheet opening another sheet or a modal over it) and nested sheets.
- CRUD integration: a `dile-side-sheet-crud-insert` / `-update`, or a `container` option in the existing modal CRUD components. Probably a separate backlog item once the component exists.

## Tests

In `side-sheet.spec.js`, cover:
- `opened` / `open()` / `close()` / `toggle()` and the reflected attribute;
- the opened / closed / background-closed events;
- `blocking`, Escape and the close icon;
- `position` (right / left);
- the `title`, default and `footer` slots;
- focus restoration to the opener in modal mode.
