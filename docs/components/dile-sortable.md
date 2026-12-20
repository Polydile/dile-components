---
title: Sortable
package: '@dile/ui'
element: '&lt;dile-sortable&gt;'
status: stable
summary: Container that lets the user reorder its children by dragging a handle with the mouse, a finger or the keyboard.
tags: layout
---

# dile-sortable

Container that lets the user reorder its children dragging them by a handle, with the mouse, a finger or the keyboard.

The component **does not move the DOM**. It previews the movement with transforms and, when the item is dropped, emits `dile-sortable-change` with the `from` and `to` indexes. You reorder your data and render again. In Lit, use `repeat()` with a stable key so the children keep their state. The `moveItem(array, from, to)` helper returns a reordered copy of an array.

> **Note:** `dile-sortable` sorts its direct children. For a list inside another one, see [Nested lists](#nested-lists). To reorder the nodes of a [dile-tree-view](/components/dile-tree-view/), use its own `sortable` property.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component (and the helper if you need it).

```javascript
import '@dile/ui/components/sortable/sortable.js';
import { moveItem } from '@dile/ui/components/sortable/index.js';
```

Each child must contain a handle marked with `data-sortable-handle`. The handle can be inside the child's shadow DOM.

```javascript
html`
  <dile-sortable @dile-sortable-change=${(e) => this.items = moveItem(this.items, e.detail.from, e.detail.to)}>
    ${repeat(this.items, (item) => item.id, (item) => html`
      <div class="row">
        <span data-sortable-handle tabindex="0" aria-label="Move ${item.name}">≡</span>
        ${item.name}
      </div>
    `)}
  </dile-sortable>
`
```

```html:preview
<script type="module">
  import { moveItem } from '@dile/ui/components/sortable/index.js';
  import '@dile/ui/components/sortable/sortable.js';
  const list = document.getElementById('sortableDemo');
  let items = ['First', 'Second', 'Third', 'Fourth'];
  const render = () => {
    list.innerHTML = items.map((item) => `
      <div style="display:flex;gap:0.5rem;align-items:center;padding:0.5rem;margin-bottom:0.25rem;background:var(--dile-gray-very-light-color);border-radius:4px">
        <span data-sortable-handle tabindex="0" style="cursor:grab;touch-action:none" aria-label="Move ${item}">≡</span> ${item}
      </div>`).join('');
  };
  list.addEventListener('dile-sortable-change', (e) => {
    items = moveItem(items, e.detail.from, e.detail.to);
    render();
  });
  render();
</script>
<dile-sortable id="sortableDemo"></dile-sortable>
```

## Handles

- Mark the handle with `data-sortable-handle`. Drags that don't start on a handle are ignored.
- Give it `touch-action: none`, so the gesture doesn't scroll the page on touch screens.
- Give it `tabindex="0"` and an accessible name, so it can be moved with the keyboard: **Alt + ↑ / Alt + ↓** moves the item one position, and the focus stays on its handle.
- While dragging, the page scrolls automatically near the top and bottom edges of the window.
- While dragging, the child gets the `data-sortable-dragging` attribute, to style it with `:host([data-sortable-dragging])` from inside the child.

### Drag threshold

The drag starts when the pointer moves `threshold` pixels up or down (`4` by default). A release before that is a normal click, so the handle can be a whole card, or contain links and buttons: they keep their click and focus, and the drag state doesn't flash. Set `threshold="0"` to start dragging as soon as the handle is pressed. In that case, the handle and its content don't get the clicks nor the focus of the mouse.

## Nested lists

An item can contain another `dile-sortable`, like a list of groups with their own items. Each handle only moves the items of its nearest `dile-sortable`, also with the keyboard, and an item can't be moved to another list.

`dile-sortable-change` bubbles, so the listener of the outer list also receives the events of the inner ones. Ignore them comparing `target` and `currentTarget`:

```javascript
html`
  <dile-sortable @dile-sortable-change=${(e) => {
    if (e.target !== e.currentTarget) return;
    this.groups = moveItem(this.groups, e.detail.from, e.detail.to);
  }}>
    ...
  </dile-sortable>
`
```

```html:preview
<script type="module">
  import { LitElement, html, css } from 'lit';
  import { repeat } from 'lit/directives/repeat.js';
  import { moveItem } from '@dile/ui/components/sortable/index.js';

  class NestedSortableDemo extends LitElement {
    static styles = css`
      .group { padding: 0.5rem; margin-bottom: 0.5rem; background: var(--dile-gray-very-light-color); border-radius: 4px; }
      .item { padding: 0.5rem; margin: 0.25rem 0 0 1.5rem; background: var(--dile-background-color); border-radius: 4px; }
      [data-sortable-handle] { cursor: grab; touch-action: none; }
    `;
    static properties = { groups: { state: true } };

    constructor() {
      super();
      this.groups = [
        { name: 'Fruits', items: ['Apple', 'Orange', 'Pear'] },
        { name: 'Vegetables', items: ['Carrot', 'Onion'] },
      ];
    }

    moveGroup(e) {
      if (e.target !== e.currentTarget) return;
      this.groups = moveItem(this.groups, e.detail.from, e.detail.to);
    }

    moveGroupItem(group, e) {
      const items = moveItem(group.items, e.detail.from, e.detail.to);
      this.groups = this.groups.map((other) => (other === group ? { ...group, items } : other));
    }

    handle(name) {
      return html`<span data-sortable-handle tabindex="0" aria-label="Move ${name}">≡</span>`;
    }

    render() {
      return html`
        <dile-sortable @dile-sortable-change=${this.moveGroup}>
          ${repeat(this.groups, (group) => group.name, (group) => html`
            <div class="group">
              ${this.handle(group.name)} ${group.name}
              <dile-sortable @dile-sortable-change=${(e) => this.moveGroupItem(group, e)}>
                ${repeat(group.items, (item) => item, (item) => html`
                  <div class="item">${this.handle(item)} ${item}</div>
                `)}
              </dile-sortable>
            </div>
          `)}
        </dile-sortable>
      `;
    }
  }
  customElements.define('nested-sortable-demo', NestedSortableDemo);
</script>
<nested-sortable-demo></nested-sortable-demo>
```

## Properties

- **disabled**: Boolean, disables reordering.
- **dragging**: Boolean, reflected while an item is being dragged.
- **threshold**: Number, pixels the pointer has to move up or down to start dragging. Default `4`. See [Drag threshold](#drag-threshold).

## Events

- **dile-sortable-change**: when an item is dropped in a new position, or moved with the keyboard. It bubbles, see [Nested lists](#nested-lists). `detail: { from, to }`.

## Styling

Custom property | Description | Default
----------------|-------------|---------
--dile-sortable-transition-duration | Duration of the movement of the other items | 150ms
--dile-sortable-dragging-shadow | Shadow of the dragged item | 0 6px 16px rgba(0, 0, 0, 0.18)
--dile-sortable-dragging-background-color | Background of the dragged item | (unset)

With `prefers-reduced-motion: reduce`, the movement of the other items is not animated.
