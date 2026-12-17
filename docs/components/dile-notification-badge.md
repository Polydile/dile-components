---
title: Notification Badge
package: '@dile/ui'
element: '&lt;dile-notification-badge&gt;'
status: stable
summary: Wrapper that attaches a badge to a corner of any element, like an avatar or a button, with a counter of unread notifications or a status dot.
tags: feedback
---

# dile-notification-badge

Web Component that attaches a badge to a corner of the content of its slot: the number of unread notifications on an avatar, the items in a cart button, a dot for something new or for a user who is online...

## Installation

```bash
npm i @dile/ui
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/notification-badge/notification-badge.js';
```

Wrap the element that gets the badge.

```html
<dile-notification-badge count="5" label="5 unread notifications" overlap="circular">
  <dile-avatar src="/images/ana.jpg" alt="Ana"></dile-avatar>
</dile-notification-badge>
```

> **Note:** The component takes the size of its content. To wrap content that fills the available width, like a card, set `display: block` on `dile-notification-badge`.

The badge is drawn partly outside the content, without taking up space, so leave some room around it. An ancestor with `overflow: hidden` can cut it.

For a status text in the flow of the page, like "Pending", use [dile-badge](/components/dile-badge/).

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `count` | `Number` | `undefined` | Number shown in the badge. Without it, or with `0`, the badge is hidden (see `showZero` and `dot`). |
| `max` | `Number` | `99` | Highest number shown: above it, the badge shows `max` followed by `+`, like `99+`. With `0` there is no limit. |
| `showZero` | `Boolean` | `false` | Shows the badge also when `count` is `0`. Exposed via `show-zero`. |
| `dot` | `Boolean` | `false` | Shows a dot instead of the number. It doesn't need a `count`, but with a `count` of `0` it is hidden, like the number. |
| `position` | `String` | `"top-end"` | Corner where the badge is attached: `top-end`, `top-start`, `bottom-end` or `bottom-start`. `start` and `end` follow the text direction, so in right to left pages they are mirrored. |
| `overlap` | `String` | `"rectangular"` | Shape of the content. With `rectangular` the badge is centered on the corner of its box. With `circular`, on the edge of the circle inside it: use it with round content, like an avatar. |
| `label` | `String` | `""` | Text that screen readers read instead of the number. With `dot` it is the only text they get. |

## Slots

- **main slot** (unnamed slot): the content the badge is attached to.

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-notification-badge-background-color | Background color of the badge | #d32f2f
--dile-notification-badge-color | Color of the counter | #fff
--dile-notification-badge-size | Height and minimum width of the badge with a counter | 18px
--dile-notification-badge-dot-size | Size of the badge with `dot` | 10px
--dile-notification-badge-padding-x | Horizontal padding of the counter | 5px
--dile-notification-badge-border-radius | Border radius of the badge | 999px
--dile-notification-badge-border-width | Width of the border that separates the badge from the content. It is drawn outside the badge | 0px
--dile-notification-badge-border-color | Color of the border. Set it to the color of the page background | #fff
--dile-notification-badge-offset-x | Horizontal distance the badge moves towards the center of the content. Negative values move it away. It needs a unit | 0px
--dile-notification-badge-offset-y | Vertical distance the badge moves towards the center of the content. Negative values move it away. It needs a unit | 0px
--dile-notification-badge-font-family | Font family of the counter | inherit
--dile-notification-badge-font-size | Font size of the counter | 11px
--dile-notification-badge-font-weight | Font weight of the counter | bold

The badge is also exposed as the `badge` part, to style it with `::part(badge)`.

## Accessibility

- A number alone says little to a screen reader: use `label` to explain it, and update it along with `count`. A `dot` without `label` is only visual.
- The badge is outside the wrapped content, so it isn't part of the name of a wrapped button or link. Include the information in the name of the control, and leave the `label` empty so the same text isn't read twice:

```html
<dile-notification-badge dot>
  <button aria-label="Notifications, some unread">...</button>
</dile-notification-badge>
```

- Changes of the count aren't announced. If the user must know about them at once, use a live region or a [dile-toast](/components/dile-toast/).
- The badge ignores the pointer: a click on it reaches the element below.

## dile-notification-badge demos

### Basic usage

```html:preview
<script type="module">
  import '@dile/ui/components/notification-badge/notification-badge.js';
  import '@dile/ui/components/button/button.js';
</script>
<dile-notification-badge count="5" label="5 unread messages">
  <dile-button>Messages</dile-button>
</dile-notification-badge>
```

### On an avatar

Use `overlap="circular"` to place the badge on the edge of round content.

```html:preview
<script type="module">
  import '@dile/ui/components/avatar/avatar.js';
</script>
<div style="display: flex; gap: 2.5rem; flex-wrap: wrap; --dile-avatar-size: 48px;">
  <dile-notification-badge count="5" label="5 unread notifications" overlap="circular">
    <dile-avatar initial="J" alt="John"></dile-avatar>
  </dile-notification-badge>
  <dile-notification-badge count="120" label="120 unread notifications" overlap="circular">
    <dile-avatar initial="M" alt="Mary"></dile-avatar>
  </dile-notification-badge>
</div>
```

### Maximum number and zero

```html:preview
<div style="display: flex; gap: 2.5rem; flex-wrap: wrap;">
  <dile-notification-badge count="120"><dile-button>99 by default</dile-button></dile-notification-badge>
  <dile-notification-badge count="12" max="9"><dile-button>max="9"</dile-button></dile-notification-badge>
  <dile-notification-badge count="1500" max="0"><dile-button>No limit</dile-button></dile-notification-badge>
  <dile-notification-badge count="0"><dile-button>Hidden with 0</dile-button></dile-notification-badge>
  <dile-notification-badge count="0" show-zero><dile-button>show-zero</dile-button></dile-notification-badge>
</div>
```

### Dot

```html:preview
<style>
  .online {
    --dile-notification-badge-background-color: #2e7d32;
    --dile-notification-badge-dot-size: 12px;
    --dile-notification-badge-border-width: 2px;
  }
</style>
<div style="display: flex; gap: 2.5rem; flex-wrap: wrap; align-items: center; --dile-avatar-size: 48px;">
  <dile-notification-badge dot label="New content"><dile-button>News</dile-button></dile-notification-badge>
  <dile-notification-badge class="online" dot label="Online" overlap="circular" position="bottom-end">
    <dile-avatar initial="A" alt="Anna"></dile-avatar>
  </dile-notification-badge>
</div>
```

### Position

```html:preview
<div style="display: flex; gap: 2.5rem; flex-wrap: wrap;">
  <dile-notification-badge count="5" position="top-start"><dile-button>top-start</dile-button></dile-notification-badge>
  <dile-notification-badge count="5" position="top-end"><dile-button>top-end</dile-button></dile-notification-badge>
  <dile-notification-badge count="5" position="bottom-start"><dile-button>bottom-start</dile-button></dile-notification-badge>
  <dile-notification-badge count="5" position="bottom-end"><dile-button>bottom-end</dile-button></dile-notification-badge>
</div>
```

### Updating the count

```html:preview
<script type="module">
  import { LitElement, html } from 'lit';
  import '@dile/ui/components/icon/icon.js';
  import '@dile/iconlib/lucide-icons/bell.js';

  class NotificationBadgeDemo extends LitElement {
    static properties = { unread: { type: Number } };
    constructor() {
      super();
      this.unread = 3;
    }
    render() {
      return html`
        <div style="display: flex; gap: 1.5rem; flex-wrap: wrap; align-items: center;">
          <dile-notification-badge .count=${this.unread} label="${this.unread} unread notifications">
            <dile-icon icon="lucide.bell"></dile-icon>
          </dile-notification-badge>
          <dile-button @click=${() => this.unread++}>Add one</dile-button>
          <dile-button @click=${() => this.unread = 0}>Mark all as read</dile-button>
        </div>
      `;
    }
  }
  customElements.define('notification-badge-demo', NotificationBadgeDemo);
</script>
<notification-badge-demo></notification-badge-demo>
```

### Styled badge

```html:preview
<style>
  .styled {
    --dile-notification-badge-background-color: #1565c0;
    --dile-notification-badge-size: 24px;
    --dile-notification-badge-font-size: 14px;
    --dile-notification-badge-border-radius: 6px;
    --dile-notification-badge-border-width: 2px;
  }
</style>
<dile-notification-badge class="styled" count="8">
  <dile-button>Styled</dile-button>
</dile-notification-badge>
```
