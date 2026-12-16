---
title: Pulse
package: '@dile/ui'
element: '&lt;dile-pulse&gt;'
status: stable
summary: Wrapper that plays a repeated pulse effect on its slotted content, with configurable scale, opacity, expanding ring, duration, delay, number of pulses and pulse on hover.
tags: feedback
---

# dile-pulse

Web Component that plays a repeated pulse effect on the content of its slot, to draw attention to it: a call to action, a live indicator, a pending notification... The pulse can combine a change of size, a change of opacity and an expanding ring.

To play a single movement from JavaScript, for example after a wrong password, use [DileNudgeMixin](/mixins/dile-nudge-mixin/) instead.

## Installation

```bash
npm i @dile/ui
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/pulse/pulse.js';
```

Wrap the content that should pulse.

```html
<dile-pulse>
  <button>Save changes</button>
</dile-pulse>
```

> **Note:** The component is `inline-block`, so it takes the size of its content. To wrap content that fills the available width, like a card, set `display: block` on `dile-pulse`.

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `scale` | `Number` | `1.05` | Size of the content at the peak of the pulse: `1.05` grows a 5%, `0.95` shrinks a 5% and `1` keeps the size. |
| `opacity` | `Number` | `1` | Opacity of the content at the peak of the pulse, from `0` to `1`. With `1` it doesn't fade. |
| `ring` | `Boolean` | `false` | Adds a ring that expands from the edge of the content and fades out in each pulse. |
| `duration` | `Number` | `1500` | Duration of each pulse, in milliseconds. |
| `delay` | `Number` | `0` | Time before the first pulse, in milliseconds. Use it to start several elements one after another. |
| `iterations` | `Number` | `0` | Number of pulses. With `0` it pulses until `disabled` is set. |
| `disabled` | `Boolean` | `false` | Stops the effect; the content stays visible. Removing it starts the pulses again from the first one. |
| `hover` | `Boolean` | `false` | Pulses only while the pointer is over the content or the keyboard focus is inside it. The pulses start again from the first one each time. |

## Slots

- **main slot** (unnamed slot): the content that pulses.

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-pulse-easing | Easing of the scale and opacity changes | ease-in-out
--dile-pulse-ring-color | Initial color of the ring, which fades to transparent | --dile-primary-color or #7BB93D
--dile-pulse-ring-size | Distance the ring expands from the content | 12px
--dile-pulse-border-radius | Border radius of the ring. Set it to the same radius as the content | 4px

## Accessibility

- With `prefers-reduced-motion: reduce` the content is shown without animation.
- Content that moves for more than 5 seconds must have a way to stop it ([WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)). Limit the pulses with `iterations`, set `disabled` once the user has noticed the content, or pulse only on `hover`.
- The effect is only visual: screen readers don't announce it. If it conveys something, say it also with text.

## dile-pulse demos

### Basic usage

```html:preview
<script type="module">
  import '@dile/ui/components/pulse/pulse.js';
  import '@dile/ui/components/button/button.js';
</script>
<dile-pulse>
  <dile-button>Save changes</dile-button>
</dile-pulse>
```

### Scale and opacity

```html:preview
<div style="display: flex; gap: 2.5rem; flex-wrap: wrap;">
  <dile-pulse scale="1.2"><dile-button>Grow</dile-button></dile-pulse>
  <dile-pulse scale="0.9"><dile-button>Shrink</dile-button></dile-pulse>
  <dile-pulse scale="1" opacity="0.4"><dile-button>Fade</dile-button></dile-pulse>
</div>
```

### Ring

Use `scale="1"` to show only the ring, and `--dile-pulse-border-radius` to match the shape of the content.

```html:preview
<script type="module">
  import '@dile/ui/components/avatar/avatar.js';
</script>
<div style="display: flex; gap: 2.5rem; flex-wrap: wrap; align-items: center; padding: 1rem;">
  <dile-pulse ring scale="1"><div style="padding: 1rem; border-radius: 4px; background: #303030; color: #fff;">New message</div></dile-pulse>
  <dile-pulse ring style="--dile-pulse-border-radius: 50%;"><dile-avatar initial="J"></dile-avatar></dile-pulse>
</div>
```

### Duration and delay

```html:preview
<div style="display: flex; gap: 2.5rem; flex-wrap: wrap;">
  <dile-pulse duration="600"><dile-button>Fast</dile-button></dile-pulse>
  <dile-pulse duration="3000"><dile-button>Slow</dile-button></dile-pulse>
  <dile-pulse delay="750"><dile-button>Delayed</dile-button></dile-pulse>
</div>
```

### Pulse on hover

With `hover`, the content is at rest until the pointer is over it, or until it gets the keyboard focus. Combine it with `iterations` to play a fixed number of pulses each time.

```html:preview
<div style="display: flex; gap: 2.5rem; flex-wrap: wrap;">
  <dile-pulse hover><dile-button>Hover me</dile-button></dile-pulse>
  <dile-pulse hover iterations="1" scale="1.15"><dile-button>One pulse</dile-button></dile-pulse>
</div>
```

> **Note:** Touch screens have no real hover, so don't rely on this effect to draw attention there.

### A limited number of pulses

```html:preview
<script type="module">
  import { LitElement, html } from 'lit';

  class PulseIterationsDemo extends LitElement {
    static properties = { stopped: { type: Boolean } };
    render() {
      return html`
        <dile-pulse iterations="3" ?disabled=${this.stopped}>
          <dile-button @click=${this.replay}>Pulse 3 times again</dile-button>
        </dile-pulse>
      `;
    }
    replay() {
      this.stopped = true;
      requestAnimationFrame(() => requestAnimationFrame(() => this.stopped = false));
    }
  }
  customElements.define('pulse-iterations-demo', PulseIterationsDemo);
</script>
<pulse-iterations-demo></pulse-iterations-demo>
```

### Styled pulse

```html:preview
<style>
  .live {
    --dile-pulse-ring-color: #e53935;
    --dile-pulse-ring-size: 20px;
    --dile-pulse-border-radius: 50%;
  }
  .live-dot {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #e53935;
  }
</style>
<div style="padding: 1rem;">
  <dile-pulse class="live" ring scale="1"><div class="live-dot"></div></dile-pulse>
</div>
```
