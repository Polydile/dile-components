---
title: Info Box
package: '@dile/ui'
element: '&lt;dile-info-box&gt;'
status: stable
summary: Information display box component with optional title, close button, and error state. Supports custom icons for different message types.
tags: feedback
---

# dile-info-box

Web Component to create a customized information box.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
  import '@dile/ui/components/info-box/info-box.js';
```

Use the component.

```html
<dile-info-box showCloseButton>Information message...</dile-info-box>
```

## Properties

| Property | Attribute | Type | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `heading` | `heading` | `String` | `undefined` | Title shown above the content. Up to version 3 it was `title`: renamed because `title` is also the native attribute of the tooltip. |
| `showCloseButton` | `showclosebutton` | `Boolean` | `undefined` | Shows a close button that hides the box. It is a button named "Close" for screen readers, translated to the language of the component. |
| `isError` | `iserror` | `Boolean` | `undefined` | Uses the warning icon instead of the info icon, when no custom `icon` is set. |
| `icon` | `icon` | `String` or template | `undefined` | Custom icon replacing the info or warning icon: a `"family.name"` string of [dile-iconlib](/icons/dile-iconlib/) (import its module) or a Lit template set as a property (`.icon=${myIcon}`). |

## Methods

Method | Parameters | Description
-------|------------|------------
`close()` | *none* | Hides the box with a slide up animation.

## Slots

- **main slot** (unnamed slot): content of the message.

## CSS Custom Properties

You can customize it using CSS Custom Properties.

Custom property | Description | Default
----------------|-------------|---------
`--dile-info-box-background-color` | Background color | `#ddd`
`--dile-info-box-border-radius` | Box border radius | `0px`
`--dile-info-box-padding` | Box padding | `1rem`
`--dile-info-box-text-color` | Text color | `#303030`
`--dile-icon-color` | Info icon color | `#888`
`--dile-info-box-icon-size` | Icon size | `36px`
`--dile-info-box-close-icon-color` | Close icon color | `#f33`
`--dile-info-box-title-margin-bottom` | Title margin bottom | `0.5rem`
`--dile-info-box-title-font-size` | Title font size | `1.3rem`
`--dile-info-box-title-font-weight` | Title font weight | `bold`
`--dile-info-box-title-text-color` | Title text color | `inherit`

## dile-info-box demos

### Default box

```html:preview
<dile-info-box>
  Info message
</dile-info-box>
```

### Default box with title

```html:preview
<dile-info-box class="with-title" heading="Hi from dile-components">
  Lorem ipsum, dolor sit amet consectetur adipisicing elit. Ea et aspernatur aliquam est deserunt illum explicabo quis id aut nulla.
</dile-info-box>
```

### With close icon

```html:preview
<dile-info-box showCloseButton>
  This box has a close icon. Please, click at the icon and the box will dissapear with a smooth animation.
</dile-info-box>
```

### Styled box

```html:preview
<style>
.styled {
  font-size: 1rem;
  --dile-icon-color: #bbdefb;
  --dile-info-box-background-color: #666;
  --dile-info-box-text-color: white;
  --dile-info-box-border-radius: 2rem;
  --dile-info-box-title-text-color: #ffa;
}
</style>
<dile-info-box showCloseButton class="styled" heading="I am the title!">
  Lorem ipsum dolor sit amet consectetur, adipisicing elit. Officiis quae at sequi! Earum tenetur dolorum, eaque deserunt nam cumque aut repellendus aliquid dolorem, numquam quo impedit praesentium explicabo quis. Sequi?
</dile-info-box>
```

### Styled box warning

```html:preview
<style>
.stylederror {
  font-size: 1rem;
  --dile-icon-color: #f6f04a;
  --dile-info-box-background-color: #9c1111;
  --dile-info-box-text-color: white;
  --dile-info-box-border-radius: 0.2rem;
  --dile-info-box-title-text-color: #ffa;
  --dile-info-box-close-icon-color: #fff;
}
</style>
<dile-info-box isError showCloseButton class="stylederror" heading="Error found!">
  Lorem ipsum dolor sit amet consectetur, adipisicing elit. Officiis quae at sequi! Earum tenetur dolorum, eaque deserunt nam cumque aut repellendus aliquid dolorem, numquam quo impedit praesentium explicabo quis. Sequi?
</dile-info-box>
```