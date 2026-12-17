---
title: Horizontal Scroll
package: '@dile/utils'
element: '&lt;dile-horizontal-scroll&gt;'
status: stable
summary: Row of elements of any kind, like cards or images, that scrolls horizontally by touch, trackpad or keyboard, and with previous and next buttons.
tags: layout
---

# dile-horizontal-scroll

Web Component that shows its content in one row that scrolls horizontally: cards, images, chips or any other element. It has a button on each side to move to the previous or the next elements, and it can also be scrolled by touch, with the trackpad or with the keyboard.

## Installation

```bash
npm i @dile/utils @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/utils/components/horizontal-scroll/horizontal-scroll.js';
```

Put the elements inside, without any wrapper.

```html
<dile-horizontal-scroll accessible-label="Related products">
  <div class="product">Product 1</div>
  <div class="product">Product 2</div>
  <div class="product">Product 3</div>
</dile-horizontal-scroll>
```

The elements keep their width, so set it in your CSS. Without it, an element with a long text takes the width of the whole text in one line.

```css
.product {
  width: 220px;
}
```

Each button is only shown when there is more content on its side. When all the elements fit, there are no buttons. The component updates them when its size, or the number or the size of the elements, change.

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `step` | `Number` | `0` | Number of elements that each button moves, also used by `scrollToNext()` and `scrollToPrevious()`. With `0`, they move all the visible ones. |
| `snap` | `Boolean` | `false` | When the scroll stops, the row always rests with an element aligned to its start. |
| `previousIcon` | `String` or Lit template | `"lucide.chevron-left"` | Icon of the previous button. Exposed via `previous-icon`. |
| `nextIcon` | `String` or Lit template | `"lucide.chevron-right"` | Icon of the next button. Exposed via `next-icon`. |
| `accessibleLabel` | `String` | `""` | Accessible name of the row for screen readers. Exposed via `accessible-label`. |

### Elements moved by each button

By default, each button moves as many elements as there are visible, so the user sees new ones with every click and none is skipped. Use `step` for shorter moves: with `step="1"`, the row advances one element at a time.

```html
<dile-horizontal-scroll step="1">
  ...
</dile-horizontal-scroll>
```

With `step`, the element reached goes to the start of the row in both directions, except at the end of the row, where there may not be enough content to align it. Use a `step` that is not greater than the number of visible elements, so none is skipped.

### Aligning the elements after a swipe

By default, when the user swipes, the row stops wherever the movement ends, maybe with an element cut at the start. With `snap`, it always rests with an element aligned to the start of the row, or at the end of the row.

```html
<dile-horizontal-scroll snap>
  ...
</dile-horizontal-scroll>
```

It uses the native CSS scroll snap and applies to any way of scrolling: touch, trackpad, keyboard, buttons and methods. So the other alignments, like the `inline: 'center'` of `smoothScrollElementIntoView()`, end at the start of an element. It can be combined with `step`, which only sets how much the buttons move.

### Changing the icons of the buttons

Use any icon of [dile-iconlib](/icons/dile-iconlib/), with its `"family.name"`. Import the module of each icon: the component only imports the default chevrons.

```javascript
import '@dile/iconlib/lucide-icons/arrow-left.js';
import '@dile/iconlib/lucide-icons/arrow-right.js';
```

```html
<dile-horizontal-scroll previous-icon="lucide.arrow-left" next-icon="lucide.arrow-right">
  ...
</dile-horizontal-scroll>
```

For your own SVG, set a Lit template as a property: `.nextIcon=${myIcon}`. In right to left pages the icons are mirrored, so set them always for left to right.

## Methods

- **scrollToNext()**: scrolls to the next elements, like the button. It moves `step` elements or, without `step`, until the first one that is not fully visible is at the start of the row.
- **scrollToPrevious()**: scrolls to the previous elements. It moves `step` elements or, without `step`, until the last one that is not fully visible is at the end of the row.
- **smoothScrollElementIntoView(element, options)**: scrolls to one of the elements. It comes from the [DileSmoothScroll](/mixins/dile-smooth-scroll-mixin/) mixin, which the component uses to move. Use the `block: 'nearest'` option so the page doesn't move too, and `inline` to align the element: `start`, `center`, `end` or `nearest`.

```javascript
const row = document.querySelector('dile-horizontal-scroll');
row.smoothScrollElementIntoView(row.children[7], { block: 'nearest', inline: 'center' });
```

The other methods of the mixin, like `smoothScrollToTop()`, scroll the page and not the row.

## Events

- **dile-horizontal-scroll-end**: Dispatched when the scroll stops, whatever started it (the buttons, the user or a method). `detail` contains `{ atStart, atEnd }`, two booleans that tell if the row is at its start or at its end. It bubbles and is composed.

For example, to load more elements when the user reaches the end:

```javascript
row.addEventListener('dile-horizontal-scroll-end', (e) => {
  if (e.detail.atEnd) {
    loadMore();
  }
});
```

## Slots

- **main slot** (unnamed slot): the elements of the row.

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-horizontal-scroll-gap | Space between the elements | 1rem
--dile-horizontal-scroll-padding | Space around the elements, inside the scrolling area. Use it when their shadows or outlines are cut | 0px
--dile-horizontal-scroll-align-items | Vertical alignment of the elements. By default, all of them have the same height | stretch
--dile-horizontal-scroll-scrollbar-width | Scrollbar of the row: `none`, `thin` or `auto` | none
--dile-horizontal-scroll-focus-outline | Outline of the row when it has the keyboard focus | 2px solid currentColor
--dile-horizontal-scroll-button-size | Width and height of the buttons | 40px
--dile-horizontal-scroll-button-offset | Distance from the buttons to the sides | 0.5rem
--dile-horizontal-scroll-button-background-color | Background color of the buttons | --dile-background-color or #fff
--dile-horizontal-scroll-button-color | Color of the icon of the buttons | --dile-on-background-color or #303030
--dile-horizontal-scroll-button-icon-size | Size of the icon of the buttons | 24px
--dile-horizontal-scroll-button-border | Border of the buttons | none
--dile-horizontal-scroll-button-border-radius | Border radius of the buttons | 50%
--dile-horizontal-scroll-button-box-shadow | Shadow of the buttons | 0 1px 6px rgba(0, 0, 0, 0.35)

The component also exposes the `scroller`, `button` (both buttons), `previous` and `next` parts. For example, to show no buttons: `dile-horizontal-scroll::part(button) { display: none; }`.

## Accessibility

- When there is something to scroll, the row can get the keyboard focus, and the left and right arrow keys scroll it. Moving the focus to an element that is out of view, like a link in a card, scrolls to it.
- Set `accessible-label` to tell screen reader users what the row contains.
- The buttons are only for the pointer: they are not in the tab sequence and they are hidden from screen readers, which already reach all the elements of the row.
- When the user prefers reduced motion (`prefers-reduced-motion: reduce`), the buttons and the methods move the row without animation.
- In right to left pages the row starts on the right, and the buttons are mirrored.

## dile-horizontal-scroll demos

### Basic usage

```html:preview
<script type="module">
  import '@dile/utils/components/horizontal-scroll/horizontal-scroll.js';
</script>
<style>
  .scroll-box {
    box-sizing: border-box;
    width: 160px;
    padding: 2rem 1rem;
    border-radius: 4px;
    background-color: #ddd;
    color: #303030;
    text-align: center;
  }
</style>
<dile-horizontal-scroll accessible-label="Boxes">
  <div class="scroll-box">Box 1</div>
  <div class="scroll-box">Box 2</div>
  <div class="scroll-box">Box 3</div>
  <div class="scroll-box">Box 4</div>
  <div class="scroll-box">Box 5</div>
  <div class="scroll-box">Box 6</div>
  <div class="scroll-box">Box 7</div>
  <div class="scroll-box">Box 8</div>
  <div class="scroll-box">Box 9</div>
  <div class="scroll-box">Box 10</div>
</dile-horizontal-scroll>
```

### One element at a time

```html:preview
<dile-horizontal-scroll step="1" accessible-label="Boxes, one at a time">
  <div class="scroll-box">Box 1</div>
  <div class="scroll-box">Box 2</div>
  <div class="scroll-box">Box 3</div>
  <div class="scroll-box">Box 4</div>
  <div class="scroll-box">Box 5</div>
  <div class="scroll-box">Box 6</div>
  <div class="scroll-box">Box 7</div>
  <div class="scroll-box">Box 8</div>
</dile-horizontal-scroll>
```

### Snap

Swipe, or scroll with the trackpad: the row always rests with a box aligned to its start.

```html:preview
<dile-horizontal-scroll snap accessible-label="Boxes with snap">
  <div class="scroll-box">Box 1</div>
  <div class="scroll-box">Box 2</div>
  <div class="scroll-box">Box 3</div>
  <div class="scroll-box">Box 4</div>
  <div class="scroll-box">Box 5</div>
  <div class="scroll-box">Box 6</div>
  <div class="scroll-box">Box 7</div>
  <div class="scroll-box">Box 8</div>
  <div class="scroll-box">Box 9</div>
  <div class="scroll-box">Box 10</div>
</dile-horizontal-scroll>
```

### Other icons

```html:preview
<script type="module">
  import '@dile/iconlib/lucide-icons/arrow-left.js';
  import '@dile/iconlib/lucide-icons/arrow-right.js';
</script>
<dile-horizontal-scroll previous-icon="lucide.arrow-left" next-icon="lucide.arrow-right" accessible-label="Boxes with other icons">
  <div class="scroll-box">Box 1</div>
  <div class="scroll-box">Box 2</div>
  <div class="scroll-box">Box 3</div>
  <div class="scroll-box">Box 4</div>
  <div class="scroll-box">Box 5</div>
  <div class="scroll-box">Box 6</div>
  <div class="scroll-box">Box 7</div>
  <div class="scroll-box">Box 8</div>
  <div class="scroll-box">Box 9</div>
  <div class="scroll-box">Box 10</div>
</dile-horizontal-scroll>
```

### With cards

Any component can be an element of the row, like [dile-card](/components/dile-card/). The padding leaves room for the shadow of the cards.

```html:preview
<script type="module">
  import '@dile/ui/components/card/card.js';
</script>
<style>
  .scroll-cards {
    --dile-horizontal-scroll-padding: 0.75rem;
  }
  .scroll-cards dile-card {
    width: 220px;
  }
</style>
<dile-horizontal-scroll class="scroll-cards" accessible-label="Cards">
  <dile-card heading="Card 1">Some content</dile-card>
  <dile-card heading="Card 2">A card with a longer content, that needs more than one line</dile-card>
  <dile-card heading="Card 3">Some content</dile-card>
  <dile-card heading="Card 4">Some content</dile-card>
  <dile-card heading="Card 5">Some content</dile-card>
  <dile-card heading="Card 6">Some content</dile-card>
  <dile-card heading="Card 7">Some content</dile-card>
  <dile-card heading="Card 8">Some content</dile-card>
</dile-horizontal-scroll>
```

### Methods and event

```html:preview
<script type="module">
  import { LitElement, html, css } from 'lit';

  class DemoHorizontalScroll extends LitElement {
    static styles = css`
      .box {
        width: 160px;
        padding: 2rem 0;
        background-color: #ddd;
        color: #303030;
        text-align: center;
      }
    `;
    static properties = { status: { state: true } };

    constructor() {
      super();
      this.status = { atStart: true, atEnd: false };
    }

    get row() {
      return this.shadowRoot.querySelector('dile-horizontal-scroll');
    }

    render() {
      return html`
        <dile-horizontal-scroll @dile-horizontal-scroll-end=${(e) => this.status = e.detail}>
          ${Array.from({ length: 10 }, (_, i) => html`<div class="box">Box ${i + 1}</div>`)}
        </dile-horizontal-scroll>
        <p>
          <button @click=${() => this.row.scrollToPrevious()}>Previous</button>
          <button @click=${() => this.row.scrollToNext()}>Next</button>
          <button @click=${this.centerEighth}>Center box 8</button>
        </p>
        <p>At start: ${this.status.atStart}. At end: ${this.status.atEnd}.</p>
      `;
    }

    centerEighth() {
      this.row.smoothScrollElementIntoView(this.row.children[7], { block: 'nearest', inline: 'center' });
    }
  }
  customElements.define('demo-horizontal-scroll', DemoHorizontalScroll);
</script>
<demo-horizontal-scroll></demo-horizontal-scroll>
```

### Styled

```html:preview
<style>
  .scroll-styled {
    --dile-horizontal-scroll-gap: 0.25rem;
    --dile-horizontal-scroll-scrollbar-width: thin;
    --dile-horizontal-scroll-button-size: 32px;
    --dile-horizontal-scroll-button-icon-size: 20px;
    --dile-horizontal-scroll-button-offset: 0px;
    --dile-horizontal-scroll-button-background-color: #1565c0;
    --dile-horizontal-scroll-button-color: #fff;
    --dile-horizontal-scroll-button-border-radius: 4px;
    --dile-horizontal-scroll-button-box-shadow: none;
  }
  .scroll-styled div {
    width: 160px;
    padding: 2rem 0;
    background-color: #cfe2f7;
    color: #303030;
    text-align: center;
  }
</style>
<dile-horizontal-scroll class="scroll-styled">
  <div>Box 1</div>
  <div>Box 2</div>
  <div>Box 3</div>
  <div>Box 4</div>
  <div>Box 5</div>
  <div>Box 6</div>
  <div>Box 7</div>
  <div>Box 8</div>
</dile-horizontal-scroll>
```
