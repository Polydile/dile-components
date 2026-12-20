---
title: Select Search
package: '@dile/ui'
element: '&lt;dile-select-search&gt;'
status: stable
summary: Searchable select whose options come from a slotted native select. Filters as you type, in a floating popup, and integrates with forms.
tags: forms
---

# dile-select-search

Searchable select for a fixed set of options. Like [dile-select](/components/dile-select/), the options are declared through a native `<select>` element placed inside the component (`<select slot="select">`). Like [dile-select-ajax-overlay](/components/dile-select-ajax-overlay/), the user types in a search field and picks one of the matching options from a floating popup.

For options with rich content written as markup, like descriptions, groups and dividers, see [dile-combobox](/components/dile-combobox/).

The filtering is done locally (no requests), so results appear instantly. It's a good fit for long but known lists: countries, phone prefixes, currencies, languages...

`dile-select-search` and `dile-select-ajax-overlay` share the same base class (`DileSelectSearchableBase`), so they look and behave the same way: same search field, keyboard navigation, read-only selected state with a clear button and form integration. Only the source of the options differs.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/select/select-search.js';
```

Use the component, placing a native `<select>` with all the options inside it.

```html
<dile-select-search name="country" label="Country" placeholder="Search a country...">
  <select slot="select">
    <option value="ES">España</option>
    <option value="PT">Portugal</option>
    <option value="FR">France</option>
  </select>
</dile-select-search>
```

The slotted `<select>` is never displayed: it's only read as the data source. Options added, removed or edited later are picked up automatically.

> **Note:** option values must be unique, just like in a native select. When several options share the same value, the component can't tell them apart and the first one is used to display the selected text.

## Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `label` | `String` | `undefined` | Label text for the field. |
| `value` | `String` | `undefined` | The value of the selected option. |
| `name` | `String` | `undefined` | Name of the field, used in forms. |
| `placeholder` | `String` | `"Search to choose..."` | Placeholder of the search field. |
| `emptyMessage` | `String` | `"No results found"`, translated | Message shown when the search doesn't match any option. |
| `showAllOnFocus` | `Boolean` | `false` | Shows every option as soon as the search field gets the focus, before typing anything. Useful for short lists. |
| `delay` | `Number` | `0` | Debounce delay in milliseconds before filtering. Local filtering is fast, so it's usually not needed. |
| `disabled` | `Boolean` | `false` | Disables the field. |
| `required` | `Boolean` | `false` | The label shows the required indicator and the search input (or the trigger) gets `aria-required="true"`. See [Required fields](/components/dile-input/#required-fields). |
| `errored` | `Boolean` | `false` | Shows the field in the error state. |
| `message` | `String` | `undefined` | Message displayed below the field. |
| `hideErrorOnInput` | `Boolean` | `false` | Clears the error state and message when the user interacts with the field. |
| `clearSelectionLabel` | `String` | `"Clear selection"`, translated | Accessible name of the button that clears the selected option, read by screen readers. |
| `clearSearchLabel` | `String` | `"Clear search"`, translated | Accessible name of the button that clears the text typed in the search field. |
| `selectedText` | `String` | `undefined` | Text of the selected option. Assigned automatically, read it rather than setting it. |
| `optionRenderer` | `Function` | `undefined` | `(item, index) => TemplateResult \| string` to render custom content for each result. JavaScript property only. See [Custom option rendering](#custom-option-rendering). |
| `optionParts` | `String` | `undefined` | Extra part names used inside the `optionRenderer` template (space or comma separated), forwarded to the host so they can be styled with `::part()`. |

## Search customization

By default an option matches when its text contains the keyword anywhere, ignoring case and accents (`"espana"` matches `"España"`). To change it, extend the component and override `filterOption(option, keyword)`. It receives each option as `{ value, text, icon, element }` (`element` is the slotted native `<option>`) and returns a boolean.

```javascript
import { DileSelectSearch } from '@dile/ui/components/select/index.js';

class PrefixSelect extends DileSelectSearch {
  // Match by text or by value
  filterOption(option, keyword) {
    return super.filterOption(option, keyword) || option.value.startsWith(keyword);
  }
}
customElements.define('prefix-select', PrefixSelect);
```

## Option icons

As in [dile-select-overlay](/components/dile-select-overlay/#icons), use a `data-icon` attribute with a [dile-iconlib](/icons/dile-iconlib/) `family.name` icon string in each `<option>`, or in the `<select>` to set a default icon for all options. Remember to import the icons you use.

## Custom option rendering

Set `optionRenderer` to show richer results than the plain option text. It receives each source item `{ value, text, icon, element }` and its index in the current results; `element` is the slotted native `<option>`, so extra data can travel in `data-*` attributes:

```javascript
searchField.optionRenderer = (item) => html`
  <span part="product-name">${item.text}</span>
  <span part="product-meta">${item.element.dataset.price} · IVA ${item.element.dataset.vat} %</span>
`;
```

The search, the keyboard announcements, the accessible name of each result and the selected text keep using the plain `<option>` text, so keep it representative.

The results are rendered inside the nested [dile-select-overlay](/components/dile-select-overlay/#custom-option-rendering), which forwards its `option`, `option-highlighted`, `option-selected` and `option-content` parts to this component. Parts you add inside your template must be declared in `optionParts` to be forwarded too:

```html
<dile-select-search class="products" optionParts="product-name product-meta">...</dile-select-search>
```

```css
.products::part(option-content) { display: flex; flex-direction: column; }
.products::part(product-name) { font-weight: 700; }
.products::part(product-meta) { align-self: flex-end; font-size: 0.8em; color: #666; }
```

## Methods

- **clear()**: Resets the field back to the unselected/search state.
- **set(value)**: Selects a value programmatically. Its text is taken from the slotted options.
- **close()**: Closes the results popup.

## Events

- **element-changed**: This component implements [DileEmitChangeMixin](/mixins/dile-emit-change-mixin/), so `element-changed` is fired when the value changes. `detail` contains `{ name, value }`.
- **dile-select-search-selected-text-changed**: Fired when the value changes. `detail` contains the text of the selected option in `selectedText`.

Internal state (`state: true`, no attribute, not part of the public API): `keyword` (the text typed in the search field), `loading` and `isSelected` (`true` when an option is selected).

## Slots

This component has no slots. The native `<select>` with the options (usually written as `<select slot="select">`) goes in the light DOM, but it is only read as the data source and never rendered.

## CSS Custom Properties

The search field uses the same custom properties as [dile-select-ajax-overlay](/components/dile-select-ajax-overlay/), and the popup uses the `--dile-select-overlay-*` properties of [dile-select-overlay](/components/dile-select-overlay/#css-custom-properties).

## Accessibility

Same pattern as [dile-select-ajax-overlay](/components/dile-select-ajax-overlay/#accessibility): the search field is a `role="combobox"`, keyboard navigation (`ArrowUp`/`ArrowDown`/`Home`/`End`/`Enter`/`Escape`) is forwarded to the popup and a visually-hidden live region announces the highlighted option. Once an option is selected, the read-only field uses the `label` as its accessible name.

While there is text in the search field, the clear icon is a real button (reachable with `Tab`, activated with `Enter` or `Space`) named by `clearSearchLabel`. With an empty field, the search icon is only decorative and hidden from screen readers.

## dile-select-search demos

### Basic usage

```html:preview
<script type="module">
  import '@dile/ui/components/select/select-search.js';
</script>
<dile-select-search name="prefix" label="Phone prefix" placeholder="Type a prefix or a country...">
  <select slot="select">
    <option value="+34">+34 España</option>
    <option value="+351">+351 Portugal</option>
    <option value="+33">+33 France</option>
    <option value="+39">+39 Italia</option>
    <option value="+44">+44 United Kingdom</option>
    <option value="+49">+49 Deutschland</option>
    <option value="+52">+52 México</option>
    <option value="+54">+54 Argentina</option>
    <option value="+55">+55 Brasil</option>
    <option value="+1">+1 United States, Canada</option>
  </select>
</dile-select-search>
```

### Custom option rendering

```html:preview
<script type="module">
  import { html } from 'lit';
  document.getElementById('productSearch').optionRenderer = (item) => html`
    <span part="product-name">${item.text}</span>
    <span part="product-meta">${item.element.dataset.price} · IVA ${item.element.dataset.vat} %</span>
  `;
</script>
<style>
  .products-search::part(option-content) {
    display: flex;
    flex-direction: column;
  }
  .products-search::part(product-name) {
    font-weight: 700;
  }
  .products-search::part(product-meta) {
    align-self: flex-end;
    font-size: 0.8em;
    color: #666;
  }
</style>
<dile-select-search id="productSearch" class="products-search" label="Product" optionParts="product-name product-meta" showAllOnFocus>
  <select slot="select">
    <option value="1" data-price="25,50 €" data-vat="21">Mantenimiento web</option>
    <option value="2" data-price="90,00 €" data-vat="21">Hosting anual</option>
    <option value="3" data-price="12,00 €" data-vat="10">Curso de iniciación</option>
  </select>
</dile-select-search>
```

### Show all options on focus

```html:preview
<dile-select-search showAllOnFocus label="Language" placeholder="Choose a language...">
  <select slot="select">
    <option value="es">Español</option>
    <option value="en">English</option>
    <option value="fr">Français</option>
    <option value="pt">Português</option>
  </select>
</dile-select-search>
```

### Initial value and events

```html:preview
<script type="module">
  import { LitElement, html } from 'lit';

  class SelectSearchEventsDemo extends LitElement {
    static properties = {
      value: { type: String },
      text: { type: String },
    };
    render() {
      return html`
        <dile-select-search
          value="pt"
          label="Language"
          @element-changed=${e => this.value = e.detail.value}
          @dile-select-search-selected-text-changed=${e => this.text = e.detail.selectedText}
        >
          <select slot="select">
            <option value="es">Español</option>
            <option value="en">English</option>
            <option value="pt">Português</option>
          </select>
        </dile-select-search>
        <p>Value: ${this.value} / Text: ${this.text}</p>
      `;
    }
  }
  customElements.define('select-search-events-demo', SelectSearchEventsDemo);
</script>
<select-search-events-demo></select-search-events-demo>
```

### Errored

```html:preview
<dile-select-search errored message="This field is required" hideErrorOnInput label="Language">
  <select slot="select">
    <option value="es">Español</option>
    <option value="en">English</option>
  </select>
</dile-select-search>
```
