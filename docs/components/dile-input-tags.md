---
title: Input Tags
package: '@dile/ui'
element: '&lt;dile-input-tags&gt;'
status: stable
summary: Tags editor with suggestions. Shows the assigned tags as chips and emits events to add or remove them (controlled component).
tags: forms
---

# dile-input-tags

Tags editor: the assigned tags are shown as [dile-chip](/components/dile-chip/) above a text field with suggestions. Typing adds a new tag, choosing a suggestion or writing it by hand.

It is a **controlled** component: it never changes its `tags` property by itself. It emits `dile-input-tags-add` and `dile-input-tags-remove`, and you update `tags` (for instance, after saving the change on the server).

It extends [dile-input-suggestions](/components/dile-input-suggestions/), so it accepts the same suggestion properties. There is an Ajax variant, [dile-ajax-input-tags](/crud/ajax-input-tags/), in `@dile/crud`.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/input-tags/input-tags.js';
```

Use the component and update `tags` when it asks to add or remove one.

```html
<dile-input-tags
  name="tags"
  label="Tags"
  .tags=${this.tags}
  .suggestions=${this.knownTags}
  @dile-input-tags-add=${(e) => this.tags = [...this.tags, e.detail.item ?? { name: e.detail.text }]}
  @dile-input-tags-remove=${(e) => this.tags = this.tags.filter((tag) => tag !== e.detail.item)}
></dile-input-tags>
```

## Properties

The same as [dile-input-suggestions](/components/dile-input-suggestions/#properties), with `minLength` set to `1` by default, and:

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `tags` | `Array` | `[]` | Assigned tags, an array of objects. Their text comes from `getOptionText` or `displayProperty`, like the suggestions. |
| `colorProperty` | `String` | `""` | Name of the property of each tag with its color (e.g. `"color"`). When a tag has it, its chip uses it as background, with dark text. Exposed via `colorproperty`. |
| `removeLabel` | `String` | `"Remove"` | Accessible name of the remove button of each chip, followed by the tag text. The default text is translated to the language of the component. Exposed via `removelabel`. |
| `addLabel` | `String` | `"Add tag"` | Accessible name of the **+** button. The default text is translated to the language of the component. Exposed via `addlabel`. |
| `tagsLabel` | `String` | `"Assigned tags"` | Accessible name of the list of tags. The default text is translated to the language of the component. Exposed via `tagslabel`. |
| `addedAnnouncement` | `Function` | English text | `(text) => string`: text announced to screen readers when a tag is added to `tags`. By default, `"Tag added: VIP"`. Set it as a property. |
| `removedAnnouncement` | `Function` | English text | `(text) => string`: text announced to screen readers when a tag is removed from `tags`. By default, `"Tag removed: VIP"`. Set it as a property. |

To color the chips with other rules, extend the component and override `tagChipStyle(tag)`, which returns the inline style of each chip.

## Adding and removing

- Choosing a suggestion (click, or arrows + Enter) emits `dile-input-tags-add` with the object in `item`.
- **Enter** with no highlighted suggestion, or the **+** button, emits `dile-input-tags-add` with the typed `text` and `item: null`.
- Nothing is emitted if the text is empty or an equal tag is already assigned (ignoring case and accents). Already assigned tags are not suggested.
- The remove button of each chip (click, or Enter / Space / Delete / Backspace while focused) emits `dile-input-tags-remove`. Its accessible name is `removeLabel` + the tag text ("Remove Madrid"), and the focus goes back to the field.
- **Backspace** with an empty field asks to remove the last tag.

## Methods

Method | Parameters | Description
-------|------------|------------
`addTyped()` | *none* | Asks to add the typed text, like the **+** button.
`requestRemove(item)` | `item: Object` | Asks to remove a tag, dispatching `dile-input-tags-remove`.
`hasTag(text)` | `text: string` | Returns whether a tag with this text is already assigned, ignoring case and accents.

It also has the [dile-input-suggestions methods](/components/dile-input-suggestions/#methods), like `focus()` and `clear()`.

## Events

Event | Detail | Description
------|--------|------------
`dile-input-tags-add` | `{ name, text, item }` | Dispatched to ask for a new tag. `item` is the chosen suggestion, or `null` when the `text` was typed by hand. Bubbles.
`dile-input-tags-remove` | `{ name, item }` | Dispatched to ask to remove the tag `item`. Bubbles.
`element-changed` | `{ name, value }` | Dispatched when the text typed in the field changes. `value` is that text, not the assigned tags. Bubbles.

It does not dispatch `dile-input-suggestions-selected`.

## Slots

The same as [dile-input-suggestions](/components/dile-input-suggestions/#slots): `prefix` and `suffix`.

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-input-tags-gap | Space between tags | 0.4rem
--dile-input-tags-margin-bottom | Space between the tags and the field | 0.5rem
--dile-input-tags-add-color | Color of the + icon | --dile-input-color or #303030
--dile-input-tags-add-size | Size of the + icon | 20px
--dile-input-tags-colored-text-color | Text and icon color of the chips with their own color | #1f2937

The chips use the [dile-chip](/components/dile-chip/) custom properties (`--dile-chip-*`), and the field the ones of [dile-input-suggestions](/components/dile-input-suggestions/#css-custom-properties).

## CSS Parts

Part | Element
-----|--------
tag | Each tag chip

## dile-input-tags demos

### Tags with colors and suggestions

```html:preview
<script type="module">
  import '@dile/ui/components/input-tags/input-tags.js';
  const field = document.getElementById('tagsDemo');
  field.suggestions = [{ name: 'Madrid' }, { name: 'Málaga' }, { name: 'VIP', color: '#fde68a' }, { name: 'Wholesale' }];
  field.tags = [{ name: 'VIP', color: '#fde68a' }];
  field.addEventListener('dile-input-tags-add', (e) => {
    field.tags = [...field.tags, e.detail.item ?? { name: e.detail.text }];
  });
  field.addEventListener('dile-input-tags-remove', (e) => {
    field.tags = field.tags.filter((tag) => tag !== e.detail.item);
  });
</script>
<dile-input-tags id="tagsDemo" name="tags" label="Tags" colorProperty="color" delay="100" placeholder="Type a tag and press Enter"></dile-input-tags>
```
