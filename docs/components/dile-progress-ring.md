---
title: Progress Ring
package: '@dile/ui'
element: '&lt;dile-progress-ring&gt;'
status: stable
summary: Circular progress indicator for determinate operations, with value and max, optional percentage or custom content in the centre, and accessible progressbar semantics.
tags: feedback
---

# dile-progress-ring

Web Component that shows the progress of a determinate operation (one with a known total: an upload, a multi-step process, a quota) as a ring. It is the circular version of [dile-progress-bar](/components/dile-progress-bar/), for cards, dashboards, KPI tiles, buttons or small inline indicators where a horizontal bar does not fit.

For operations without a known total, use one of the spinners, like [dile-spinner](/components/dile-spinner/).

## Installation

```bash
npm i @dile/ui
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/progress-ring/progress-ring.js';
```

Use the component.

```html
<dile-progress-ring value="40" show-value label="Uploading report.pdf"></dile-progress-ring>
```

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `value` | `Number` | `0` | Current progress, from `0` to `max`. Out-of-range values are clamped. |
| `max` | `Number` | `100` | Value that means "complete". With the default, `value` works as a percentage. A non-positive `max` is treated as `100`. |
| `label` | `String` | `""` | Accessible name of the ring (`aria-label` of the host), e.g. "Uploading report.pdf". |
| `showValue` | `Boolean` | `false` | Shows the rounded percentage in the centre of the ring. Exposed via `show-value`. |

## Slots

- **main slot** (unnamed slot): content in the centre of the ring, like an icon or a custom text ("3/5"). When it has content it replaces the percentage of `showValue`.

## Semantic states

There is no `state` attribute: to show success, error or paused states, change the colors with the CSS custom properties through a class.

```css
dile-progress-ring.error {
  --dile-progress-ring-color: #c62828;
  --dile-progress-ring-track-color: #ffcdd2;
}
```

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-progress-ring-size | Width and height of the ring | 48px
--dile-progress-ring-stroke-width | Thickness of the track and the arc | 4px
--dile-progress-ring-track-color | Color of the track | #e9ecef
--dile-progress-ring-color | Color of the progress arc | --dile-primary-color or #2962ff
--dile-progress-ring-linecap | Ends of the arc (`round` or `butt`) | round
--dile-progress-ring-transition-duration | Duration of the arc transition when the value changes | 0.4s
--dile-progress-ring-value-font-size | Font size of the centre content | 0.75rem
--dile-progress-ring-value-font-weight | Font weight of the centre content | 500
--dile-progress-ring-value-color | Color of the centre content | inherit

### CSS Parts

- **track**: the background circle.
- **indicator**: the progress arc.
- **value**: the centre container, with the percentage or the slotted content.

## Accessibility

- The host has `role="progressbar"` with `aria-valuemin="0"`, `aria-valuemax` (the `max`) and `aria-valuenow` (the clamped `value`). Set `label` to give it an accessible name.
- The SVG and the centre content are hidden from assistive technologies: the ARIA values already describe the progress.
- With `prefers-reduced-motion: reduce` the arc changes without transition.

## dile-progress-ring demos

### Basic usage

```html:preview
<script type="module">
  import '@dile/ui/components/progress-ring/progress-ring.js';
</script>
<div style="display: flex; gap: 1.5rem; flex-wrap: wrap; align-items: center;">
  <dile-progress-ring label="Progress at 0%"></dile-progress-ring>
  <dile-progress-ring value="25" label="Progress at 25%"></dile-progress-ring>
  <dile-progress-ring value="50" label="Progress at 50%"></dile-progress-ring>
  <dile-progress-ring value="100" label="Complete"></dile-progress-ring>
</div>
```

### Showing the percentage

```html:preview
<div style="display: flex; gap: 1.5rem; flex-wrap: wrap; align-items: center;">
  <dile-progress-ring value="72" show-value label="Disk usage"></dile-progress-ring>
  <dile-progress-ring
    value="38"
    show-value
    label="Monthly quota"
    style="--dile-progress-ring-size: 120px; --dile-progress-ring-stroke-width: 10px; --dile-progress-ring-value-font-size: 1.5rem;"
  ></dile-progress-ring>
</div>
```

### Value with max and centre content

```html:preview
<dile-progress-ring value="3" max="5" label="Step 3 of 5">3/5</dile-progress-ring>
```

### Changing the value

```html:preview
<script type="module">
  import { LitElement, html } from 'lit';

  class ProgressRingDemo extends LitElement {
    static properties = { value: { type: Number } };
    constructor() {
      super();
      this.value = 0;
    }
    render() {
      return html`
        <div style="display: flex; gap: 1.5rem; align-items: center; flex-wrap: wrap;">
          <dile-progress-ring
            .value=${this.value}
            show-value
            label="Demo progress"
            style="--dile-progress-ring-size: 96px; --dile-progress-ring-stroke-width: 8px; --dile-progress-ring-value-font-size: 1.2rem;"
          ></dile-progress-ring>
          <dile-button @click=${() => this.value = Math.min(this.value + 10, 100)}>Add 10%</dile-button>
          <dile-button @click=${() => this.value = 0}>Reset</dile-button>
        </div>
      `;
    }
  }
  customElements.define('progress-ring-demo', ProgressRingDemo);
</script>
<progress-ring-demo></progress-ring-demo>
```

### Styled progress rings

```html:preview
<style>
  .ring-success {
    --dile-progress-ring-color: #2e7d32;
    --dile-progress-ring-track-color: #c8e6c9;
    --dile-progress-ring-value-color: #2e7d32;
  }
  html.dark-theme .ring-success {
    --dile-progress-ring-color: #66bb6a;
    --dile-progress-ring-track-color: #2f4a31;
    --dile-progress-ring-value-color: #66bb6a;
  }
  .ring-error {
    --dile-progress-ring-color: #c62828;
    --dile-progress-ring-track-color: #ffcdd2;
  }
  html.dark-theme .ring-error {
    --dile-progress-ring-color: #ef5350;
    --dile-progress-ring-track-color: #5a3333;
  }
  .ring-butt {
    --dile-progress-ring-linecap: butt;
    --dile-progress-ring-size: 64px;
    --dile-progress-ring-stroke-width: 14px;
  }
  .ring-parts::part(indicator) {
    stroke: #ff9800;
  }
  .ring-parts::part(value) {
    font-family: monospace;
  }
</style>
<div style="display: flex; gap: 1.5rem; flex-wrap: wrap; align-items: center;">
  <dile-progress-ring class="ring-success" value="90" show-value label="Success"></dile-progress-ring>
  <dile-progress-ring class="ring-error" value="40" show-value label="Error"></dile-progress-ring>
  <dile-progress-ring class="ring-butt" value="65" label="Butt linecap"></dile-progress-ring>
  <dile-progress-ring class="ring-parts" value="55" show-value label="Styled with CSS parts"></dile-progress-ring>
</div>
```
