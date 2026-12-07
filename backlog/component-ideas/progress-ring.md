# Progress ring (`dile-progress-ring`)

## Idea

A progress ring shows the progress of a determinate operation (one with a known total: an upload, a multi-step process, a quota) in a circular way. It is the circular version of `dile-progress-bar`, for places where a horizontal bar does not fit or looks wrong: cards, dashboards and KPI tiles, avatars and buttons, small inline indicators, upload thumbnails.

## Why it is worth it

- `@dile/ui` only has `dile-progress-bar` (`packages/ui/components/progress-bar/`) for determinate progress. The spinners (`dile-spinner`, `dile-spinner-*`) are indeterminate: they say that something is going on, not how much is done.
- A ring is a common pattern in design systems (Fluent "Progress ring", Material "circular progress indicator").

## Package and files

- `@dile/ui`: `packages/ui/components/progress-ring/` with `src/DileProgressRing.js`, `progress-ring.js` (registration), `index.js`, and the test `progress-ring.spec.js`. Follow the `progress-bar` folder layout.
- Demo `demos/ui/dile-progress-ring.html`, listed in `demos/index.html` in alphabetical order.
- Docs `docs/components/dile-progress-ring.md`. Use the `dile-docs-pages` skill and `docs/components/dile-progress-bar.md` as references.
- Class JSDoc with `@cssprop` / `@csspart` / `@slot`, plus a comment on each public property, for the Custom Elements Manifest (see `AGENTS.md`).

## Proposed API

| Property | Default | Description |
| :--- | :--- | :--- |
| `value` | `0` | Current progress. Clamped between `0` and `max`. |
| `max` | `100` | Value that means "complete". |
| `label` | `''` | Accessible name (`aria-label`), e.g. "Uploading report.pdf". |
| `showValue` | `false` | Shows the percentage in the centre of the ring. |

- **Centre slot:** content in the centre of the ring (an icon, a custom text like "3/5"). It replaces the percentage when it has content.
- **SVG rendering:** two `<circle>` elements, the track and the progress arc. The arc uses `stroke-dasharray` / `stroke-dashoffset`, starts at the top (rotate -90deg) and goes clockwise, with a CSS transition when `value` changes.
- **Custom properties:**
  - `--dile-progress-ring-size` (e.g. `48px`) and `--dile-progress-ring-stroke-width` (e.g. `4px`);
  - `--dile-progress-ring-track-color` and `--dile-progress-ring-color`, with the theme tokens as fallback (e.g. `--dile-primary-color`), as other components do;
  - `--dile-progress-ring-linecap` (`round` / `butt`) and `--dile-progress-ring-transition-duration`;
  - the font size and color of the text in the centre.
- **CSS parts:** `track`, `indicator` and `value`, so a ring can be styled without new custom properties.

## Accessibility

- The host (or an inner element) gets `role="progressbar"` with `aria-valuemin="0"`, `aria-valuemax`, `aria-valuenow` and the accessible name from `label`. The SVG is `aria-hidden="true"`.
- `dile-progress-bar` has none of this today. Do not copy its markup for the ARIA part. If it is worth fixing there too, add a separate item in `backlog/accessibility/`.
- Respect `prefers-reduced-motion`: no transition of the arc.

## Decisions to make

- Whether `value` is a percentage (always 0–100, like `dile-progress-bar`) or a raw value with `max` (as proposed above, like the native `<progress>`). `max` is more flexible, and with the default `max = 100` it behaves like a percentage.
- Whether to support an indeterminate state (no `value` → a rotating arc), or leave that to the existing spinners. The suggestion is to leave it out of the first version.
- Whether to support semantic states (`success`, `error`, `paused`) through an attribute that changes the colour, or leave them to the custom properties.

## Tests

In `progress-ring.spec.js`, cover:
- the ARIA attributes for `value` / `max` / `label`;
- clamping of out-of-range values;
- the dash offset for a few values (0, 50%, 100%);
- `showValue` and the centre slot.
