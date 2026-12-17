---
title: Badge
package: '@dile/ui'
element: '&lt;dile-badge&gt;'
status: stable
summary: Short, non-interactive status text in a pill, like "Completed" or "Pending", with neutral, success, warning, error and info tones and an optional dot or icon.
tags: feedback
---

# dile-badge

Web Component to show the status of something in a word or two: an order that is completed, a request pending approval, a draft... It is only text, the user can't interact with it.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/badge/badge.js';
```

Use the component.

```html
<dile-badge tone="warning" dot>Pending approval</dile-badge>
```

### Which component to use

Component | Use it for
----------|-----------
`dile-badge` | A status in text, in the flow of the page: next to a title, in a table cell, in a card. It has no actions.
[dile-chip](/components/dile-chip/) | An item the user can act on, like a selected filter or a tag that can be removed. It always has a button.
[dile-notification-badge](/components/dile-notification-badge/) | A counter or a dot attached to the corner of another element, like the unread messages of a button.

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `tone` | `String` | `"neutral"` | Meaning of the status, which sets the colors: `neutral`, `success`, `warning`, `error` or `info`. |
| `dot` | `Boolean` | `false` | Shows a dot before the text. Ignored with an `icon`. |
| `icon` | `String` or Lit template | `undefined` | Icon shown before the text: a `"family.name"` string of [dile-iconlib](/icons/dile-iconlib/) (e.g. `"lucide.check"`, importing its module), or a Lit template set as a property (`.icon=${checkIcon}`). |

## Slots

- **main slot** (unnamed slot): the text of the badge. It is always in one line: when it doesn't fit in the available width, it is cut with an ellipsis.

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-badge-neutral-color | Base color of the `neutral` tone | --dile-on-background-color or #303030
--dile-badge-success-color | Base color of the `success` tone | --dile-alert-success-color or #00900f
--dile-badge-warning-color | Base color of the `warning` tone | --dile-alert-warning-color or #d7b740
--dile-badge-error-color | Base color of the `error` tone | --dile-alert-error-color or #cf3535
--dile-badge-info-color | Base color of the `info` tone | --dile-alert-neutral-color or #2889a7
--dile-badge-background-color | Background color | 14% of the color of the tone over --dile-background-color or #fff
--dile-badge-text-color | Color of the text | 40% of the color of the tone and 60% of --dile-on-background-color or #303030
--dile-badge-icon-color | Color of the dot or the icon | The color of the text
--dile-badge-icon-size | Size of the icon | 1.15em
--dile-badge-dot-size | Size of the dot | 0.5em
--dile-badge-gap | Space between the dot or the icon and the text | 0.4em
--dile-badge-padding-x | Horizontal padding | 0.7em
--dile-badge-padding-y | Vertical padding | 0.2em
--dile-badge-border-width | Width of the border | 0px
--dile-badge-border-color | Color of the border | currentColor
--dile-badge-border-radius | Border radius | 999px
--dile-badge-font-size | Font size | 0.8125rem
--dile-badge-font-weight | Font weight | bold
--dile-badge-text-transform | Text transform | none

The pill is also exposed as the `badge` part, to style it with `::part(badge)`.

### Colors and dark themes

You only choose the base color of each tone. The background is a soft version of it and the text a darker or lighter one, mixed with the `--dile-background-color` and `--dile-on-background-color` of the theme. So the badges follow a dark theme that changes those two properties, and with the default colors the contrast of the text is at least 5:1 in both. If you set `--dile-badge-background-color` or `--dile-badge-text-color`, check the contrast yourself.

## Accessibility

- The text must explain the status by itself: the tone, the dot and the icon are only visual, and screen readers ignore them.
- The component has no role, and its changes aren't announced. If the user must know at once that a status has changed, put the badge inside a live region, like an element with `role="status"`.

## dile-badge demos

### Basic usage

```html:preview
<script type="module">
  import '@dile/ui/components/badge/badge.js';
</script>
<div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
  <dile-badge>Draft</dile-badge>
  <dile-badge tone="success">Completed</dile-badge>
  <dile-badge tone="warning">Pending approval</dile-badge>
  <dile-badge tone="error">Rejected</dile-badge>
  <dile-badge tone="info">In review</dile-badge>
</div>
```

### With a dot

```html:preview
<div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
  <dile-badge dot>Draft</dile-badge>
  <dile-badge tone="success" dot>Completed</dile-badge>
  <dile-badge tone="warning" dot>Pending approval</dile-badge>
  <dile-badge tone="error" dot>Rejected</dile-badge>
  <dile-badge tone="info" dot>In review</dile-badge>
</div>
```

### With an icon

```html:preview
<script type="module">
  import '@dile/iconlib/lucide-icons/check.js';
  import '@dile/iconlib/lucide-icons/clock.js';
</script>
<div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
  <dile-badge tone="success" icon="lucide.check">Completed</dile-badge>
  <dile-badge tone="warning" icon="lucide.clock">Pending approval</dile-badge>
</div>
```

### Styled badges

```html:preview
<style>
  .styled {
    --dile-badge-info-color: #7b1fa2;
    --dile-badge-border-width: 1px;
    --dile-badge-border-radius: 4px;
    --dile-badge-font-size: 0.75rem;
    --dile-badge-text-transform: uppercase;
  }
  .solid {
    --dile-badge-background-color: #00695c;
    --dile-badge-text-color: #fff;
  }
</style>
<dile-badge class="styled" tone="info">Beta</dile-badge>
<dile-badge class="solid" dot>New</dile-badge>
```
