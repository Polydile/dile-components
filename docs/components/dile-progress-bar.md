---
title: Progress Bar
package: '@dile/ui'
element: '&lt;dile-progress-bar&gt;'
status: stable
summary: Progress bar component showing completion percentage. Supports optional title and animated display with CSS customization.
tags: feedback
---

# dile-progress-bar

Web Component to create a customized progress bar.

To divide the bar into several segments use [dile-segment-bar](/components/dile-segment-bar/).

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component

```javascript
import '@dile/ui/components/progress-bar/progress-bar.js';
```

Use the component

```html
<dile-progress-bar
  heading="I am a styled progress bar and animated"
  class="styled"
  value="80"
  animated
></dile-progress-bar>
```

## Properties

- **heading**: Progress bar title, string (optional). Up to version 3 it was `title`: renamed because `title` is also the native attribute of the tooltip.
- **value**: Progress bar percentage, number.
- **animated**: Boolean property to display an animated progress bar. If it's true the progress bar has a animation on the component initialization

### CSS Custom Properties

You can customize it using CSS Custom Properties.

| Custom property                              | Description                         | Default    |
| -------------------------------------------- | ----------------------------------- | ---------- |
| --dile-progress-bar-title-margin-top         | Top margin                          | 0px        |
| --dile-progress-bar-title-margin-right       | Right margin                        | 0px        |
| --dile-progress-bar-title-margin-bottom      | Bottom margin                       | 10px       |
| --dile-progress-bar-title-margin-left        | Left margin                         | 0px        |
| --dile-progress-background                   | Color of background progress bar    | #e9ecef    |
| --dile-progress-border-radius                | Border of background progress bar   | 20px       |
| --dile-progress-bar-min-height               | Min height progress                 | 20px       |
| --dile-progress-bar-align                    | Text align of percentage            | flex-start |
| --dile-progress-bar-background               | Color of progress bar               | #b8b9b9    |
| --dile-progress-bar-border-radius            | Border of progress bar              | 20px       |
| --dile-progress-bar-percentage-font-size     | Font size of text progress bar      | 14px       |
| --dile-progress-bar-percentage-font-weight   | Font weight of text progress bar    | 500        |
| --dile-progress-bar-percentage-color         | Font color of text progress bar     | #303030    |
| --dile-progress-bar-percentage-padding-top    | Padding top of text progress bar    | 6px        |
| --dile-progress-bar-percentage-padding-right  | Padding right of text progress bar  | 6px        |
| --dile-progress-bar-percentage-padding-bottom | Padding bottom of text progress bar | 6px        |
| --dile-progress-bar-percentage-padding-left   | Padding left of text progress bar   | 10px       |

## dile-progress-bar demos

### Regular progress bar

```html:preview
<style>
  dile-progress-bar {
    margin: 1.2rem;
  }
</style>
<dile-progress-bar></dile-progress-bar>
```

### Progress bar with title

```html:preview
<style>
  dile-progress-bar {
    margin: 1.2rem;
  }
</style>
<dile-progress-bar heading="Title of progress bar"></dile-progress-bar>
```

### Progress bar with title and percentage

```html:preview
<style>
  dile-progress-bar {
    margin: 1.2rem;
  }
</style>
<dile-progress-bar
  heading="Title of progress bar with percentage"
  value="80"
></dile-progress-bar>
```

### Styled progress bar

```html:preview
<style>
  .styled {
    --dile-progress-background: #e6f3fa;
    --dile-progress-border-radius: 20px;
    --dile-progress-bar-align: flex-end;
    --dile-progress-bar-background: #0e7490;
    --dile-progress-bar-border-radius: 20px;
    --dile-progress-bar-percentage-color: #fff;
    --dile-progress-bar-percentage-font-size: 16px;
    --dile-progress-bar-percentage-padding-right: 20px;
  }
  dile-progress-bar {
    margin: 1.2rem;
  }
</style>
<dile-progress-bar
  heading="I am a styled progress bar"
  class="styled"
  value="80"
></dile-progress-bar>
```

### Styled progress bar and animated

```html:preview
<style>
  dile-progress-bar {
    margin: 1.2rem;
  }
</style>
<h2>Styled progress bar and animated</h2>
<dile-progress-bar
  animated
  heading="I am a styled progress bar and animated"
  class="styled"
  value="80"
></dile-progress-bar>
```
