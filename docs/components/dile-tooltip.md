---
title: Tooltip
package: '@dile/ui'
element: '&lt;dile-tooltip&gt;'
status: stable
summary: Customizable tooltip component displaying message on hover or focus. Supports positioning options, arrows, and fade-in animations.
keywords: hint, popover, title
tags: feedback
---

# dile-tooltip

Here’s an improved version of your explanation:

`dile-tooltip` is a web component that provides a customizable tooltip interface.

It displays a message in an overlay when the user hovers over an element. You can control the position of the tooltip using the component's properties. Additionally, the dile-tooltip apareance can be fully customized using CSS custom properties.

## Installation

```bash
npm install @dile/ui @dile/iconlib
```

> In dile-components you'll also find the [dile-chip-tooltip](/components/dile-chip-tooltip/) component, which provides a configurable chip interface with an icon that includes a tooltip. It's a quick and convenient way to implement both the tooltip and trigger in a single component.

## Usage

Import the component.

```javascript
import '@dile/ui/components/tooltip/tooltip.js';
```

Use the component.

```html
<dile-tooltip tooltip="tooltip text" position="top" arrow fadeIn > Text </dile-tooltip>
```

## Properties

The `dile-tooltip` component has the properties bellow:

- **tooltip**: This property sets the text that will be displayed when the mouse hovers over the element or when the element receives keyboard focus.
- **position**: This property sets the orientation where the tooltip text will be displayed. Possible values: top, left, right, bottom. By default is top. If you set a position that doesn't exist, the position will be top. When there is no room on that side, the tooltip (and its arrow) goes to the other side of the trigger.
- **fadeIn**: This is a boolean property and establishes if the tooltip text will be displayed with an animation. By default is false.
- **arrow**: This is a boolean property and establishes if the tooltip will be displayed with an arrow. By default is false.

## Keyboard Support

- **Tab**: When the content has a focusable element (a button, a link, a component like `dile-button`...), that element is the only tab stop. When it has none (plain text, an icon, a disabled button), the tooltip container gets `tabindex="0"`, so users can navigate to it with the Tab key. It is updated when the content changes
- **Escape**: Close the tooltip when focused
- The tooltip is automatically displayed on focus and hidden on blur
- Works with any content in the slot, whether it's focusable or not

## Accessibility

The `dile-tooltip` component is built with accessibility in mind and meets WCAG 2.2 AA standards:

- **Keyboard Navigation**: Fully keyboard accessible with Tab navigation and Escape key support
- **Text linked to the trigger**: Screen readers read the tooltip text as the description of the element that gets the focus. The focusable elements of the content get it in `aria-description`, unless they already have one or the tooltip only repeats their name. With `aria-describedby` in the element, browsers ignore `aria-description`: include the tooltip text in your own description
- **The tooltip is not a name**: An icon button still needs its own accessible name (`aria-label`, or `label` in `dile-button`)
- **Focus Visibility**: Clear visual focus indicator, customizable via CSS custom properties when the tooltip itself has the focus. A focusable element of the content shows its own one
- **Motion Preferences**: Respects user's `prefers-reduced-motion` setting by disabling animations
- **Viewport Management**: Uses fixed positioning to ensure tooltips remain visible even in containers with `overflow: hidden`. The tooltip stays at least 10px from the edges of the window, with the arrow pointing to the trigger, and it follows the trigger on scroll and resize. An ancestor with a `transform` doesn't misplace it.

## Styling

You can customize the component using CSS Custom Properties. The component accepts both specific tooltip custom properties and generic fallback variables for a consistent design system.

Custom property | Description | Default
----------------|-------------|---------
--dile-tooltip-background-color | Tooltip background color | --dile-primary-color or #e74c3c
--dile-tooltip-color | Tooltip text color | --dile-on-primary-color or #fff
--dile-tooltip-width | The width of the tooltip | 120px
--dile-tooltip-border-radius | The border radius of the tooltip | 6px
--dile-tooltip-padding | The padding of the tooltip text | 5px
--dile-tooltip-time-transition | The time of transition of the animation if fadeIn is true | 0.5s
--dile-tooltip-font-size | The font size of the tooltip | 16px
--dile-tooltip-font-weight | The font weight of the tooltip | normal
--dile-tooltip-text-align | Text align for the tooltip | center
--dile-tooltip-focus-outline-width | Focus indicator outline width | 2px
--dile-tooltip-focus-outline-color | Focus indicator outline color | --dile-on-background-color or #303030
--dile-tooltip-focus-outline-offset | Focus indicator outline offset | 2px

## dile-tooltip demos

### Tooltip of a button

The button is the only tab stop, and the tooltip is its description.

```html:preview
<script type="module">
  import '@dile/ui/components/button/button.js';
</script>
<dile-tooltip tooltip="The changes are published now" position="right" arrow><dile-button>Save</dile-button></dile-tooltip>
```

### Default tooltips

```html:preview
<style>
  dile-tooltip {
    color: #777;
  }
  html.dark-theme dile-tooltip {
    color: #bbb;
  }
</style>
<dile-tooltip tooltip="tooltip text" position="top" fadeIn>I have a top tooltip</dile-tooltip> | 
<dile-tooltip tooltip="tooltip text" position="right" fadeIn>I have a right tooltip</dile-tooltip> | 
<dile-tooltip tooltip="tooltip text" position="left" fadeIn>I have a left tooltip</dile-tooltip> | 
<dile-tooltip tooltip="tooltip text" position="bottom" fadeIn>I have a bottom tooltip</dile-tooltip> 
```

### Arrow tooltips

```html:preview
<dile-tooltip tooltip="tooltip text" position="top" fadeIn arrow>I have a top tooltip</dile-tooltip> | 
<dile-tooltip tooltip="tooltip text" position="right" fadeIn arrow>I have a right tooltip</dile-tooltip> | 
<dile-tooltip tooltip="tooltip text" position="left" fadeIn arrow>I have a left tooltip</dile-tooltip> | 
<dile-tooltip tooltip="tooltip text" position="bottom" fadeIn arrow>I have a bottom tooltip</dile-tooltip> 
```

### Styled tooltips

```html:preview
<style>
.styled {
  --dile-tooltip-background-color: #cef;
  --dile-tooltip-color: #303030;
  --dile-tooltip-padding: 8px;
  --dile-tooltip-font-size: 1.1rem;
}
</style>
<dile-tooltip class="styled" tooltip="tooltip text" position="top" fadeIn arrow>I have a top tooltip</dile-tooltip> | 
<dile-tooltip class="styled" tooltip="tooltip text" position="right" fadeIn arrow>I have a right tooltip</dile-tooltip> | 
<dile-tooltip class="styled" tooltip="tooltip text" position="left" fadeIn arrow>I have a left tooltip</dile-tooltip> | 
<dile-tooltip class="styled" tooltip="tooltip text" position="bottom" fadeIn arrow>I have a bottom tooltip</dile-tooltip> 
```