---
title: Segment Bar
package: '@dile/ui'
element: '&lt;dile-segment-bar&gt;'
status: stable
summary: Horizontal bar divided into proportional segments with labels, stripes and open ends, to see how a period or a total is divided. Includes a legend component.
tags: feedback
---

# dile-segment-bar

Web Component to see at a glance how something is divided: a working day with its breaks, the use of a disk, a budget... It draws a bar with segments proportional to their length, with optional labels below that never overlap.

It knows nothing about units: it gets numbers to draw the segments and texts already formatted. To show a single percentage of progress use [dile-progress-bar](/components/dile-progress-bar/).

## Installation

```bash
npm i @dile/ui
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/segment-bar/segment-bar.js';
```

Set the `segments`, as a property or as JSON in the attribute.

```html
<dile-segment-bar id="day" label="Monday, 14 April"></dile-segment-bar>
```

```javascript
// Minutes from midnight
document.getElementById('day').segments = [
  { start: 540, end: 840, tone: 'success', startLabel: '09:00', endLabel: '14:00', description: 'Work, 09:00 to 14:00' },
  { start: 840, end: 900, tone: 'neutral', startLabel: '14:00', endLabel: '15:00', description: 'Break, 14:00 to 15:00' },
  { start: 900, tone: 'warning', striped: true, text: '?', startLabel: '15:00', description: 'Clock-out missing, since 15:00' },
];
```

Assign a new array to update the bar: it doesn't notice the changes made inside the current one.

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `segments` | `Array` | `[]` | Segments of the bar. See [Segments](#segments). |
| `min` | `Number` | `undefined` | Start of the scale. By default, the start of the first segment. |
| `max` | `Number` | `undefined` | End of the scale. By default, the end of the last segment. |
| `label` | `String` | `""` | Name of the bar for screen readers. |

### Segments

Each segment is an object with these fields, all optional.

Field | Description
------|------------
`start`, `end` | Numbers, in any unit. Without `start`, the segment begins where the previous one ends.
`value` | Length of the segment, instead of `end`.
`tone` | `neutral` (default), `success`, `warning`, `error` or `info`.
`color` | Any CSS color, instead of the one of the tone. It can be a custom property of yours: `"var(--overtime-color)"`.
`striped` | `true` to draw stripes, for something pending or uncertain.
`text` | Very short text inside the segment, like `"?"`. It is hidden when it doesn't fit.
`startLabel`, `label`, `endLabel` | Texts below the bar, at the start, the center and the end of the segment.
`description` | Text of the segment for screen readers, also shown as its tooltip. By default it is made with its labels, or its `text`.

- The numbers must always grow. If a working day ends after midnight, its end is 25:00, not 01:00.
- The space between two segments is empty, and shows the color of the track. An overlapped part is drawn only once, for the segment that starts first.
- A very short segment is still visible, with the width of `--dile-segment-bar-min-width`. It takes those pixels from the rest of the bar.

### Open segments

A segment with neither `end` nor `value` is open: it has started, but nobody knows when it ends. As it has no length, it gets the fixed width of `--dile-segment-bar-open-width`, `3rem` by default. It is usually `striped`.

When the end is only an estimate, set `end` and `striped` instead, and it is drawn in proportion.

### The same scale in several bars

Set the same `min` and `max` in several bars to compare them. The segments out of that range aren't drawn, and the ones partly out of it are cut.

### Labels

The labels are centered on the start, the center or the end of their segment, without leaving the bar. When the end of a segment and the start of the next one have the same text, it is shown only once.

When they don't all fit, some are hidden: the first and the last one have priority, and then the ones of the longest segments. It is calculated again each time the width changes. The hidden texts are still in the `description` for screen readers and in the tooltip.

## Legend

`dile-segment-bar-legend` is a separate component because the bar doesn't have the names of the kinds of segments, and because several bars usually share a single legend.

```javascript
import '@dile/ui/components/segment-bar/segment-bar-legend.js';
```

```html
<dile-segment-bar-legend
  label="Legend"
  items='[{"text": "Work", "tone": "success"}, {"text": "Clock-out missing", "tone": "warning", "striped": true}]'
></dile-segment-bar-legend>
```

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `items` | `Array` | `[]` | Objects with the `text` and the same `tone`, `color` and `striped` of the segments. |
| `label` | `String` | `""` | Name of the list for screen readers. |

## CSS Custom Properties

The colors of the tones are shared by the bar and the legend: set them in an ancestor of both.

Custom property | Description | Default
----------------|-------------|---------
--dile-segment-bar-neutral-color | Color of the `neutral` tone | A mix of --dile-on-background-color and --dile-background-color
--dile-segment-bar-success-color | Color of the `success` tone | --dile-alert-success-color or #00900f
--dile-segment-bar-warning-color | Color of the `warning` tone | --dile-alert-warning-color or #d7b740
--dile-segment-bar-error-color | Color of the `error` tone | --dile-alert-error-color or #cf3535
--dile-segment-bar-info-color | Color of the `info` tone | --dile-alert-neutral-color or #2889a7
--dile-segment-bar-height | Height of the bar | 20px
--dile-segment-bar-border-radius | Border radius of the bar | 4px
--dile-segment-bar-track-color | Color of the parts without segments | A soft mix of --dile-on-background-color and --dile-background-color
--dile-segment-bar-gap | Space that separates two consecutive segments. It needs a unit | 2px
--dile-segment-bar-min-width | Minimum width of a segment. It needs a unit | 4px
--dile-segment-bar-open-width | Width of the open segments | 3rem
--dile-segment-bar-text-color | Color of the text inside the segments | --dile-on-background-color or #303030
--dile-segment-bar-text-background-color | Background of the text inside the segments, so it can be read over any color | --dile-background-color or #fff
--dile-segment-bar-text-font-size | Font size of the text inside the segments | 0.75rem
--dile-segment-bar-text-font-weight | Font weight of the text inside the segments | bold
--dile-segment-bar-label-color | Color of the labels | --dile-on-background-color or #303030
--dile-segment-bar-label-font-size | Font size of the labels | 0.75rem
--dile-segment-bar-label-font-weight | Font weight of the labels | normal
--dile-segment-bar-label-margin-top | Space between the bar and the labels | 4px
--dile-segment-bar-legend-gap | Space between the items of the legend: rows and columns | 0.3rem 1rem
--dile-segment-bar-legend-swatch-size | Size of the color samples of the legend | 0.9em
--dile-segment-bar-legend-text-color | Color of the texts of the legend | --dile-on-background-color or #303030
--dile-segment-bar-legend-font-size | Font size of the legend | 0.8125rem

The bar also exposes the `track`, `segment`, `text` and `label` parts, and the legend the `swatch` part.

## Accessibility

- Screen readers don't get the drawing, but a list with the `description` of each segment, named with the `label` of the bar. Write in the `description` the kind of segment too, because the color can't say it: `"Break, 14:00 to 15:00"`.
- A segment without `description`, labels or `text` isn't in that list. Neither is a bar without segments: say in the page that there is no data.
- For the users who don't tell the colors apart, use `striped`, `text`, the labels and a legend, and don't leave the meaning only to the color. The tooltip only helps the ones with a mouse.

## dile-segment-bar demos

### Basic usage

```html:preview
<script type="module">
  import '@dile/ui/components/segment-bar/segment-bar.js';
</script>
<dile-segment-bar
  label="Monday, 14 April"
  segments='[
    {"start": 540, "end": 840, "tone": "success", "startLabel": "09:00", "endLabel": "14:00", "description": "Work, 09:00 to 14:00"},
    {"start": 840, "end": 900, "tone": "neutral", "startLabel": "14:00", "endLabel": "15:00", "description": "Break, 14:00 to 15:00"},
    {"start": 900, "end": 1080, "tone": "success", "startLabel": "15:00", "endLabel": "18:00", "description": "Work, 15:00 to 18:00"},
    {"start": 1080, "end": 1125, "tone": "info", "startLabel": "18:00", "endLabel": "18:45", "description": "Outside working hours, 18:00 to 18:45"}
  ]'
></dile-segment-bar>
```

### Open segment and legend

```html:preview
<script type="module">
  import '@dile/ui/components/segment-bar/segment-bar-legend.js';
</script>
<dile-segment-bar
  label="Tuesday, 15 April"
  segments='[
    {"start": 540, "end": 840, "tone": "success", "startLabel": "09:00", "endLabel": "14:00", "description": "Work, 09:00 to 14:00"},
    {"start": 840, "end": 900, "tone": "neutral", "startLabel": "14:00", "endLabel": "15:00", "description": "Break, 14:00 to 15:00"},
    {"start": 900, "tone": "warning", "striped": true, "text": "?", "startLabel": "15:00", "description": "Clock-out missing, since 15:00"}
  ]'
></dile-segment-bar>
<dile-segment-bar-legend
  style="margin-top: 1rem;"
  label="Legend"
  items='[
    {"text": "Work", "tone": "success"},
    {"text": "Break"},
    {"text": "Clock-out missing", "tone": "warning", "striped": true}
  ]'
></dile-segment-bar-legend>
```

### Several bars with the same scale

```html:preview
<script type="module">
  import { LitElement, html, css } from 'lit';

  const time = (hours) => `${Math.floor(hours)}:${String(Math.round((hours % 1) * 60)).padStart(2, '0')}`;
  const work = (start, end) => ({
    start, end, tone: 'success', startLabel: time(start), endLabel: time(end), description: `Work, ${time(start)} to ${time(end)}`,
  });

  class SegmentBarTeamDemo extends LitElement {
    static styles = css`
      div {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 0.75rem 1rem;
      }
    `;
    team = {
      Ana: [work(7, 13.5), work(14, 15.25)],
      Luis: [work(9, 14), work(15, 18)],
      Marta: [work(11.5, 20)],
    };
    render() {
      return html`
        <div>
          ${Object.entries(this.team).map(([name, segments]) => html`
            <span>${name}</span>
            <dile-segment-bar label=${name} min="7" max="20" .segments=${segments}></dile-segment-bar>
          `)}
        </div>
      `;
    }
  }
  customElements.define('segment-bar-team-demo', SegmentBarTeamDemo);
</script>
<segment-bar-team-demo></segment-bar-team-demo>
```

### Values instead of start and end

With `max` as the total, the bar shows how much is left.

```html:preview
<dile-segment-bar
  label="Disk usage"
  max="100"
  segments='[
    {"value": 45, "tone": "info", "label": "Photos", "text": "45 GB", "description": "Photos, 45 GB"},
    {"value": 20, "tone": "success", "label": "Apps", "text": "20 GB", "description": "Apps, 20 GB"},
    {"value": 0.2, "tone": "error", "description": "Mail, 0.2 GB"}
  ]'
></dile-segment-bar>
```

### Styled bar with custom colors

```html:preview
<style>
  .styled {
    --dile-segment-bar-height: 36px;
    --dile-segment-bar-border-radius: 999px;
    --dile-segment-bar-gap: 0px;
    --dile-segment-bar-label-font-size: 1rem;
    --dile-segment-bar-text-background-color: transparent;
    --dile-segment-bar-text-color: #fff;
    --dile-segment-bar-text-font-size: 1rem;
  }
</style>
<dile-segment-bar
  class="styled"
  label="Budget"
  segments='[
    {"value": 50, "color": "#6a1b9a", "label": "Salaries", "text": "50%"},
    {"value": 30, "color": "#ad1457", "label": "Rent", "text": "30%"},
    {"value": 20, "color": "#37474f", "label": "Other", "text": "20%"}
  ]'
></dile-segment-bar>
```
