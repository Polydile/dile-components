---
title: Selectable
tags: effects
element: DileSelectable
package: '@dile/ui'
summary: Adds the properties and events needed to select one item from a list.
---

# DileSelectable

Mixin to select one item from a list.

This mixin declares two properties to make a selection component and listen dile-item-selected event to change the selected item of the list.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

To use it you only need to extend your custom element class with the mixin.

```javascript
import { LitElement } from 'lit';
import { DileSelectable } from '@dile/ui/mixins/selectable/index.js';

class MyElement extends DileSelectable(LitElement) {
  // your custom element code...
}
```

## Requirements

To do it's work, the list of components that should be selected must be in the light DOM of the component. 

```html
<selector-component selected="1">
  <selector-item>Item 1</selector-item>
  <selector-item>Item 2</selector-item>
  <selector-item>Item 3</selector-item>
</selector-component>
```

Set the selection with the ```selected``` property of the selector component, not on the items: the selector sets the ```selected``` property of every item after each update, so a ```selected``` attribute written on an item is overwritten as soon as the selector has a selection.

The items should dispatch a ```dile-item-selected``` event to inform that this component is selected now. The selected component itself must be detailed inside the event.

```javascript
this.dispatchEvent(new CustomEvent('dile-item-selected', {
  bubbles: true,
  composed: true,
  detail: this
}));
```

## Properties

- **selected**: to set the selected item. The value could be a numeric index (starting on 0) or a string.
- **attrForSelected**: if its set, this property declares the attribute in the selected items to match the ```selected``` property. 
- **selectorId** (optional): A property to link this component to a [dile-pages](https://github.com/Polydile/dile-components/tree/master/packages/dile-pages) component and change automaticaly the page when this component updates. The dile-pages component also needs to have a selectorId attribute with the same value.
- **hashSelection**: Boolean (attribute `hashselection`). Syncs the selection with the URL hash: selecting an item sets the hash, and a hash change selects the matching item.

### Methods

- **changeSelectedTo(item)**: set the selected item (its index or its `attrForSelected` value) and dispatch `dile-selected-changed`.

### Events

- **dile-selected-changed**: Dispatched when the selection changes, and also once, 500ms after the first render, when `selected` has a value. It bubbles and is composed. The detail is:

```javascript
{
  selected,            // the new selected value
  selectorId,          // the selectorId of the component
  initializationEvent, // true for the event sent after the first render
}
```

## DileSelectableItem

The items can use the `DileSelectableItem` mixin, from the same entry point.

- **selected**: Boolean, reflected to the attribute. Set by the parent selector.
- **index**: Number. It is not used by the mixins; components may use it.
- **select()**: dispatches the `dile-item-selected` event with the item itself as detail.

## Implementations of DileSelectable

There are some components that implements DileSelectable.

- [dile-tabs](/components/dile-tabs)
- [dile-selector](/components/dile-selector)
