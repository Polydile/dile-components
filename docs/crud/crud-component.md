---
title: Crud component
tags: main
element: dile-crud
package: '@dile/crud'
summary: The main building block that combines list, insert, update and delete into a full CRUD system.
---

# dile-crud

The `dile-crud` component is the primary tool for building the CRUD system, combining various components from this library to implement the full functionality of a create, read, update, and delete (CRUD) system.

Additionally, `dile-crud` also offers batch operation management through the definition of action components.

## Installation

```bash
npm i @dile/crud @dile/ui @dile/iconlib
```

## Usage

Import the dile-crud component.

```javascript
import '@dile/crud/components/crud/crud.js';
```
Use the component.

```html
<dile-crud
  .config=${this.config}
></dile-crud>
```

### Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `heading` | `String` | `undefined` | Title for the crud component. Optional. Up to version 2 it was `title`: renamed because `title` is also the native attribute of the tooltip. |
| `subheading` | `String` | `undefined` | Text shown below the title, like a short description of the resource. Optional. |
| `config` | `Object` | `undefined` | The configuration object that customizes the behavior and functionality of the CRUD system. |
| `actionIds` | `Array` | `[]` | The list of IDs for the items selected for batch operations. |
| `batchLimit` | `Number` | `undefined` | Maximum number of items a batch action accepts. It is set from the `crud-list-batch-limit-changed` event of the list and handed to the actions component as `maxItems`. |
| `keyword` | `String` | `""` | The search keyword used to filter the list. If set when the component is mounted, the first request is already filtered and the search box shows the value. Changing it later is equivalent to `setKeyword()`. It is kept in sync with the search box and the keyword filter chip. See [Initial keyword](#initial-keyword). |
| `belongsTo` | `String` | `undefined` | Indicates the name of the resource to which the records managed by the `dile-crud` component belong in this instance. Changing it reloads the list from the first page. |
| `relationId` | `String` | `undefined` | The identifier that uniquely identifies the specific resource. Changing it reloads the list from the first page. |
| `language` | `String` | `"en"` | The feedback messages language. Available `"en"`, `"es"`. Fallback to `"en"`. |
| `filtersAlwaysVisible` | `Boolean` | `false` | When `true`, renders the filters form directly below the nav actions bar instead of hiding it behind a button that opens an overlay. See [Always Visible Filters](#always-visible-filters). |
| `flat` | `Boolean` | `false` | When `true`, removes the card look of the toolbar and the list, for a CRUD inside another container. See [Flat CRUD](#flat-crud). |
| `singleActionDispatcher` | `String` | `undefined` | The `name` of an action defined in `config.actions.list` to run directly on the selected items, bypassing the batch actions dropdown menu. See [Single Action Dispatcher](#single-action-dispatcher). |

### Methods

- **openInsert()**: Opens the form or interface for inserting a new item into the CRUD system.
- **editItem(id)**: Opens the form or interface to edit the item with the specified `id`.
- **setKeyword(keyword)**: Sets the `keyword` property, reloads the list from the first page filtered by `keyword` and shows the value in the search box (without triggering a second search).
- **clearFilters()**: Removes the keyword and the active filters, except the hidden ones, and reloads the list from the first page.
- **attachActionId(id)**: Adds the specified `id` to the list of IDs selected for batch actions.
- **detachActionId(id)**: Removes the specified `id` from the list of IDs selected for batch actions.
- **removeActionItems(idsArray)**: Removes the items with the specified IDs in `idsArray` from the CRUD system.
- **refresh({ resetPage = false } = {})**: Refreshes the data or content of the CRUD system, reloading the items from the server. By default the current page is kept; pass `{ resetPage: true }` to reload from the first page.
- **setScope(belongsTo = '', relationId = '')**: Changes `belongsTo` and `relationId` at once. The list reloads automatically from the first page with a single request. Call it without arguments to remove the scope. See [belongsTo and relationId configuration](#belongsto-and-relationid-configuration).
- **setCustomizationOption(optionName, value)**: Dynamically sets a customization option in the CRUD configuration. Receives the option name (e.g., `hideCheckboxSelection`, `disableInsert`) and the value to set.
- **toggleListView()**: Switches the list between the item view and the grid view. Called automatically when the [List/Grid View Switch](#list-grid-view-switch) button is clicked; only has a visible effect when both views are configured for the resource.

### Events

This component is based on elements such as `dile-crud-list`, `dile-crud-insert`, `dile-crud-update`, `dile-crud-item-delete`, and many others. Therefore, all events documented in those components can be listened to in `dile-crud`. Please refer to the mentioned components for information on those events.

**Specific events of `dile-crud`:**

- **crud-item-insert**: Dispatched when the system shows the insert form.

> **Note:** the sort control of the toolbar (`dile-crud-sort-form`) dispatches `sort-changed` (`{ sortField, sortDirection }`) without bubbling, so it can't be heard on `dile-crud`. To react to sort changes, listen to `crud-list-sort-changed` (same `detail`), which bubbles from the list.

**Events from `dile-crud-actions`:**

The `dile-crud` component includes batch actions functionality via `dile-crud-actions`. The following events are dispatched by the actions system and propagate through the component hierarchy:

- **crud-action-requested**: Dispatched when the user requests to open an action form (clicking the "Run action" button). The event detail includes the `action` property with the name of the action requested.
- **crud-action-start**: Dispatched when an action is about to be sent to the server. The event detail includes `action` (the name of the action) and `actionIds` (the IDs of items to which the action will be applied).
- **crud-action-success**: Dispatched when an action succeeds. The event detail includes `msg` (message from the server response), `action` (name of the action being responded to), and `data` (any additional data that the backend may have sent as a response).
- **crud-action-error**: Dispatched when an action encounters an error. The event detail includes `msg` (message from the server response) and `errors` (validation errors if any).

### CRUD component CSS Custom Properties {#crud-component-css-custom-properties}

It is possible to customize the appearance of CRUD components using Custom CSS Properties. This component uses elements such as `dile-button` and `dile-input-search`, and therefore supports the custom CSS properties documented for those components. It also uses CSS custom properties that are consistently applied across the entire component catalog, some of which are detailed on the theming page.

Additionally, there are specific custom properties for dile-crud, which are detailed in the following table:

Custom property | Description | Default
--- | --- | ---
--filter-list-margin | Margin of the filter list container | 0 0.5rem
--filter-list-gap | Gap between filter list items | 0.5rem
--dile-crud-h1-font-size | Font size for h1 headings in CRUD forms | 1.5rem
--dile-crud-h1-font-weight | Font weight for h1 headings in CRUD forms | bold
--dile-crud-h1-margin | Margin for h1 headings in CRUD forms | 0 0 1rem 0
--dile-crud-h1-color | Color for h1 headings in CRUD forms | inherit
--dile-crud-h1-line-height | Line height for h1 headings in CRUD forms | inherit
--dile-crud-h1-letter-spacing | Letter spacing for h1 headings in CRUD forms | inherit
--dile-crud-header-margin-bottom | Space below the header (title, insert button and search box) | 0.5rem
--dile-crud-subheading-font-size | Font size of the subheading | 1rem
--dile-crud-subheading-font-weight | Font weight of the subheading | normal
--dile-crud-subheading-color | Color of the subheading | inherit
--dile-crud-subheading-margin | Margin of the subheading | 0 0 1rem 0
--dile-crud-insert-button-padding-y | Vertical padding for the insert button | 0.5rem
--dile-crud-insert-button-padding-x | Horizontal padding for the insert button | 0.8rem
--dile-crud-insert-button-font-size | Font size for the insert button | 1rem
--dile-crud-insert-button-background-color | Background color of the insert button | var(--dile-button-background-color), then the default of dile-button
--dile-crud-insert-button-text-color | Text and icon color of the insert button | var(--dile-button-text-color), then the default of dile-button
--dile-crud-insert-button-border-color | Border color of the insert button | var(--dile-button-border-color), then the default of dile-button
--dile-crud-insert-button-border-width | Border width of the insert button | var(--dile-button-border-width), then the default of dile-button
--dile-crud-insert-button-border-radius | Border radius of the insert button | var(--dile-button-border-radius), then the default of dile-button
--dile-crud-insert-button-font-weight | Font weight of the insert button | var(--dile-button-font-weight), then the default of dile-button
--dile-crud-insert-button-text-transform | Text transform of the insert button | var(--dile-button-text-transform), then the default of dile-button
--dile-crud-insert-button-box-shadow | Box shadow of the insert button | var(--dile-button-box-shadow), then the default of dile-button
--dile-crud-insert-button-hover-background-color | Background color on hover of the insert button | var(--dile-button-hover-background-color), then the default of dile-button
--dile-crud-insert-button-hover-text-color | Text and icon color on hover of the insert button | var(--dile-button-hover-text-color), then the default of dile-button
--dile-crud-insert-button-hover-border-color | Border color on hover of the insert button | var(--dile-button-hover-border-color), then the default of dile-button
--dile-crud-insert-icon-size | Icon size of the insert button | 24px
--dile-crud-insert-icon-separation | Space between the icon and the text of the insert button | 0.3rem
--dile-crud-search-max-width | Maximum width of the search box | none
--dile-crud-search-background-color | Background color of the search box | var(--dile-input-background-color), then the default of dile-input-search
--dile-crud-search-border-color | Border color of the search box | var(--dile-input-border-color), then the default of dile-input-search
--dile-crud-search-border-radius | Border radius of the search box | var(--dile-input-border-radius), then the default of dile-input-search
--dile-crud-search-padding | Padding of the search box | var(--dile-input-padding), then the default of dile-input-search
--dile-crud-search-font-size | Font size of the search box | var(--dile-input-font-size), then the default of dile-input-search
--dile-crud-search-icon-size | Icon size of the search box | var(--dile-icon-size), then the default of dile-input-search
--dile-crud-search-icon-color | Icon color of the search box | var(--dile-icon-color), then the default of dile-input-search
--dile-crud-toolbar-panel-margin | Margin of the toolbar panel | 0 0 1rem 0
--dile-crud-toolbar-panel-padding | Padding of the toolbar panel | 1rem
--dile-crud-toolbar-panel-gap | Gap between the search box and the buttons in the toolbar panel | 0.75rem
--dile-crud-toolbar-panel-background-color | Background color of the toolbar panel | var(--dile-background-color, #fff)
--dile-crud-toolbar-panel-border | Border of the toolbar panel | 1px solid #ddd
--dile-crud-toolbar-panel-border-radius | Border radius of the toolbar panel | 0.5rem
--dile-crud-toolbar-panel-box-shadow | Box shadow of the toolbar panel | none
--dile-crud-toolbar-panel-actions-gap | Gap between the buttons of the toolbar panel | 0.5rem
--dile-crud-toolbar-summary-padding | Padding of the list summary in the toolbar panel | 0.75rem 0 0 0
--dile-crud-toolbar-summary-border-top | Line above of the list summary in the toolbar panel | 1px solid #ddd
--dile-crud-toolbar-summary-gap | Gap between the filters and the total of the list summary in the toolbar panel | 0.5rem 1rem
--dile-crud-toolbar-summary-font-size | Font size of the list summary in the toolbar panel | 0.8rem
--dile-crud-toolbar-summary-font-weight | Font weight of the total of the list summary in the toolbar panel | normal
--dile-crud-toolbar-summary-color | Text color of the list summary in the toolbar panel | inherit
--dile-crud-toolbar-summary-no-filters-color | Color of the text shown without active filters (`labels.noActiveFilters`) | inherit
--dile-crud-action-color | Color for action buttons and icons | #888
--dile-on-crud-action-color | Text/foreground color for action buttons | #fff
--dile-crud-action-focus-color | Focus outline color of the round icon-only list/grid view-switch button | #12354d
--dile-crud-action-border-color | Border color of the toolbar buttons (Filters, Page size, Order, Actions) and of their round icon on narrow screens | var(--dile-button-border-color), then the default of dile-button
--dile-crud-action-border-width | Border width of the toolbar buttons (Filters, Page size, Order, Actions) and of their round icon on narrow screens | var(--dile-button-border-width), then the default of dile-button
--dile-crud-action-border-radius | Border radius of the toolbar buttons (Filters, Page size, Order, Actions) and of their round icon on narrow screens | var(--dile-button-border-radius), then the default of dile-button
--dile-crud-action-hover-background-color | Background color on hover of the toolbar buttons (Filters, Page size, Order, Actions) | var(--dile-button-hover-background-color), then the default of dile-button
--dile-crud-action-hover-text-color | Text and icon color on hover of the toolbar buttons (Filters, Page size, Order, Actions) | var(--dile-button-hover-text-color), then the default of dile-button
--dile-crud-action-hover-border-color | Border color on hover of the toolbar buttons (Filters, Page size, Order, Actions) | var(--dile-button-hover-border-color), then the default of dile-button
--dile-crud-action-icon-size | Icon size of the toolbar buttons (Filters, Page size, Order, Actions) | var(--dile-button-icon-size), then the default of dile-button
--dile-crud-action-round-icon-size | Icon size of the round toolbar buttons on narrow screens | var(--dile-icon-size, 24px)
--dile-crud-action-round-icon-padding | Space around the icon of the round toolbar buttons on narrow screens | 0.5rem
--dile-crud-action-icon-separation | Space between the icon and the text of the toolbar buttons (Filters, Page size, Order, Actions) | var(--dile-button-icon-separation), then the default of dile-button
--dile-crud-filter-chip-background-color | Background color of the chips of the active filters | var(--dile-chip-background-color), then the default of dile-chip
--dile-crud-filter-chip-text-color | Text color of the chips of the active filters | var(--dile-chip-text-color), then the default of dile-chip
--dile-crud-filter-chip-icon-color | Icon color of the chips of the active filters | var(--dile-chip-icon-color), then the default of dile-chip
--dile-crud-filter-chip-border-radius | Border radius of the chips of the active filters | var(--dile-chip-border-radius), then the default of dile-chip
--dile-crud-filter-chip-padding-x | Horizontal padding of the chips of the active filters | var(--dile-chip-padding-x), then the default of dile-chip
--dile-crud-filter-chip-padding-y | Vertical padding of the chips of the active filters | var(--dile-chip-padding-y), then the default of dile-chip
--dile-crud-filter-chip-font-size | Font size of the chips of the active filters | var(--dile-chip-font-size), then the default of dile-chip
--dile-crud-filter-chip-icon-size | Icon size of the chips of the active filters | var(--dile-chip-icon-size), then the default of dile-chip
--dile-crud-filter-chip-icon-separation | Space between the text and the icon of the chips of the active filters | var(--dile-chip-icon-separation), then the default of dile-chip
--dile-crud-menu-background-color | Background color of the panel of the menus | var(--dile-menu-overlay-background-color), then the default of dile-menu-overlay
--dile-crud-menu-color | Text color of the panel of the menus | var(--dile-menu-overlay-color), then the default of dile-menu-overlay
--dile-crud-menu-border-radius | Border radius of the panel of the menus | var(--dile-menu-overlay-border-radius), then the default of dile-menu-overlay
--dile-crud-menu-box-shadow | Box shadow of the panel of the menus | var(--dile-menu-overlay-box-shadow), then the default of dile-menu-overlay
--dile-crud-list-options-menu-background-color | Background color of the menus of the toolbar buttons | var(--dile-primary-light-color)
--dile-crud-list-options-menu-color | Text color of the menus of the toolbar buttons | var(--dile-on-primary-light-color)
--dile-crud-list-options-menu-padding | Padding of the menus of the toolbar buttons | 0.5rem
--dile-crud-list-options-font-size | Font size of the toolbar buttons (Filters, Page size, Order, Actions, Grid view switch) and of the "Select" button of the list | 1rem
--dile-crud-list-options-font-weight | Font weight of the toolbar buttons and of the "Select" button of the list | bold
--dile-crud-list-options-text-transform | Text transform of the toolbar buttons and of the "Select" button of the list | none
--dile-crud-list-options-letter-spacing | Letter spacing of the toolbar buttons and of the "Select" button of the list | 0
--dile-crud-list-options-padding-y | Vertical padding of the toolbar buttons and of the "Select" button of the list | 0.5rem
--dile-crud-list-options-padding-x | Horizontal padding of the toolbar buttons and of the "Select" button of the list | 0.8rem
--dile-crud-order-switch-icon-color | Icon color for the order-switch component in sort form | var(--dile-secondary-color, #888)
--dile-crud-filters-label-font-size | Font size for filter overlay and labels (affects entire filters popup) | var(--dile-input-label-font-size, 1em)
--dile-crud-filters-select-font-size | Font size for select fields in filters | var(--dile-select-font-size, 0.875em)
--dile-crud-filters-input-padding | Padding for input/select fields in filters | var(--dile-input-padding, 5px)
--dile-crud-filters-label-margin-bottom | Margin bottom for filter labels | var(--dile-input-label-margin-bottom, 4px)
--dile-crud-filters-field-margin | Margin for filter fields (checkboxes and other elements) | 0.4rem 0
--dile-crud-filters-inline-margin | Margin of the card wrapping the always-visible filters form | 0.5rem 0
--dile-crud-filters-inline-background-color | Background color of the always-visible filters card | var(--dile-gray-very-light-color, #f5f5f5)
--dile-crud-filters-inline-text-color | Text color of the always-visible filters card | var(--dile-on-gray-very-light-color, #303030)
--dile-crud-filters-inline-border | Border of the always-visible filters card | none
--dile-crud-filters-inline-gap | Gap between filter fields in the always-visible filters grid (from 500px viewport width) | 1rem
--dile-crud-filters-inline-columns-medium | Grid columns for the always-visible filters form on viewports from 500px wide | 1fr 1fr
--dile-crud-filters-inline-columns-large | Grid columns for the always-visible filters form on viewports from 1200px wide | 1fr 1fr 1fr
--dile-crud-single-action-background-color | Background color of the single action dispatcher button | var(--dile-primary-color, #7BB93D)
--dile-crud-single-action-text-color | Text color of the single action dispatcher button | var(--dile-on-primary-color, #fff)
--dile-crud-single-action-border-color | Border color of the single action dispatcher button | var(--dile-primary-dark-color, #12354d)
--dile-crud-single-action-hover-background-color | Background color of the single action dispatcher button on hover | var(--dile-primary-light-color, #f3f3ae)
--dile-crud-single-action-hover-text-color | Text color of the single action dispatcher button on hover | var(--dile-on-primary-light-color, #303030)
--dile-crud-single-action-hover-border-color | Border color of the single action dispatcher button on hover | var(--dile-primary-color, #666666)
--dile-crud-direct-action-background-color | Background color of direct single action buttons | var(--dile-button-background-color, var(--dile-primary-color, #7BB93D))
--dile-crud-direct-action-text-color | Text color of direct single action buttons | var(--dile-button-text-color, var(--dile-on-primary-color, #fff))
--dile-crud-direct-action-border-color | Border color of direct single action buttons | var(--dile-button-border-color, var(--dile-primary-dark-color, #12354d))
--dile-crud-direct-action-hover-background-color | Background color of direct single action buttons on hover | var(--dile-button-hover-background-color, var(--dile-primary-light-color, #f3f3ae))
--dile-crud-direct-action-hover-text-color | Text color of direct single action buttons on hover | var(--dile-button-hover-text-color, var(--dile-on-primary-light-color, #303030))
--dile-crud-direct-action-hover-border-color | Border color of direct single action buttons on hover | var(--dile-button-hover-border-color, var(--dile-primary-color, #666666))
--dile-crud-direct-action-font-size | Font size of direct single action buttons | var(--dile-button-font-size, 1rem)
--dile-crud-direct-action-text-transform | Text transform of direct single action buttons | var(--dile-button-text-transform, none)
--dile-crud-direct-action-font-weight | Font weight of direct single action buttons | var(--dile-button-font-weight, bold)
--dile-crud-view-switch-background-color | Background color of the list/grid view-switch button — both the full button (≥605px) and the round icon-only button (<605px) | var(--dile-primary-color, #7BB93D) for the full button, var(--dile-crud-action-color, #888) for the round icon
--dile-crud-view-switch-text-color | Text/icon color of the list/grid view-switch button | var(--dile-on-primary-color, #fff) for the full button, var(--dile-on-crud-action-color, #fff) for the round icon
--dile-crud-view-switch-border-color | Border color of the full list/grid view-switch button. Has no visible effect on the round icon-only button, which has no border | var(--dile-primary-dark-color, #12354d)
--dile-crud-view-segments-background-color | Background color of the segmented view switch | #eee
--dile-crud-view-segments-border | Border of the segmented view switch | 1px solid #ddd
--dile-crud-view-segments-border-radius | Border radius of the segmented view switch | 0.5rem
--dile-crud-view-segments-padding | Space between the edge of the segmented view switch and its options | 2px
--dile-crud-view-segments-option-border-radius | Border radius of the options of the segmented view switch | 0.4rem
--dile-crud-view-segments-option-padding | Padding of the options of the segmented view switch | 0.5rem 0.8rem
--dile-crud-view-segments-font-size | Font size of the options of the segmented view switch | 0.9rem
--dile-crud-view-segments-font-weight | Font weight of the options of the segmented view switch | bold
--dile-crud-view-segments-icon-size | Icon size of the options of the segmented view switch | 1.2em
--dile-crud-view-segments-color | Text and icon color of the options of the segmented view switch | #555
--dile-crud-view-segments-selected-color | Text and icon color of the selected option of the segmented view switch | #303030
--dile-crud-view-segments-selected-background-color | Background color of the selected option of the segmented view switch | #fff
--dile-crud-view-segments-selected-box-shadow | Box shadow of the selected option of the segmented view switch | 0 1px 2px rgba(0, 0, 0, 0.2)


## Generating CRUD Components for Entities with the CLI

You can use the [Dile Components CLI](/cli/) to create the scaffolding for CRUD components that are already configured for use with `dile-crud`. To do this, run the following command:

```bash
dile g-crud post/post-crud
```

> This command requires that the resource configuration file has been generated previously, which can be done with the CLI command `g-resource-config`. You can find more information on the [resource configuration page](/crud/resource-config/).

You can get the help with the complete options for this command by running:

```bash
dile g-crud --help
```

## Configuration

Please refer to the [general documentation on the CRUD library](/crud/) to find the established mechanisms for configuring the `dile-crud` component.

## belongsTo and relationId configuration {#belongsto-and-relationid-configuration}

These fields facilitate the implementation of a type of filtering on the items that a `dile-crud` component will allow you to manage. For example, if you are trying to view invoices for the customer with `id=10`, `belongsTo` would be set to "customer" and `relationId` would be set to "10."

This is useful, for example, for managing a specific record on an admin page, like those that can be created using the [`dile-crud-single` component](/crud/crud-single/). For instance, when viewing the details of a country, you could use a `dile-crud` component configured with `belongsTo` and `relationId` to manage all the states within that country directly from the `dile-crud-single` component.

> Note that these configurations must be supported by the backend. The listing component will handle sending the necessary query strings to the backend, ensuring that the records delivered for the listings in this `dile-crud` component are properly filtered.

The scope is not fixed at mount time: `belongsTo` and `relationId` can change at any moment and the list reloads by itself, going back to the first page. If both properties change in the same task they are batched into a single request. The `setScope()` method is a convenient way to change both at once:

```javascript
const crud = document.querySelector('dile-crud');

// Show the invoices of another customer
crud.setScope('customer', '25');

// Remove the scope and list all the invoices
crud.setScope();
```

To reload the list from the first page after changing any other criterion from outside the component, use `refresh({ resetPage: true })`. A plain `refresh()` keeps the current page.


## Unpaginated Crud Example

For the correct functioning of the `dile-crud` component, a configuration object is required. Depending on the functionalities requested through the configuration object, various additional components from the CRUD library may also be needed.

### Configuration object

Find the guides for creating the configuration object on the [resource configuration page](/crud/resource-config/).

{% include "componentes-crud/country-config.md" %}

### Item component

The item component serves as a template to display each of the elements in the list.

{% include "componentes-crud/country-item.md" %}

### Resource form component

The resource form provides the necessary fields for adding new elements to the resource. In this example, the same form is used for both insertions and edits, but it is possible to have a different form for each operation.

Instructions on how to create these forms can be found in the [`dile-crud-insert`](/crud/crud-insert/) and [`dile-ajax-form`](/crud/ajax-form/) component documentation.

{% include "componentes-crud/country-form.md" %}

### Crud component

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';
import '@dile/crud/components/crud/crud.js';

export class DemoCountryCrud extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      config: { type: Object },
    };
  }

  constructor() {
    super();
    this.config = window.countryConfig.getConfig();
  }

  render() {
    return html`
      <dile-crud
        .config="${this.config}"
      ></dile-crud>
    `;
  }
}
customElements.define('demo-country-crud', DemoCountryCrud);
</script>
<demo-country-crud></demo-country-crud>
```

## Paginated Crud Example

### Configuration object

Find the guides for creating the configuration object on the [resource configuration page](/crud/resource-config/).

{% include "componentes-crud/board-game-config.md" %}

### Item component

The item component serves as a template to display each of the elements in the list.

{% include "componentes-crud/board-game-item.md" %}

### Resource form component

The resource form provides the necessary fields for adding new elements to the resource. In this case, the same form is used for both insertions and edits, but it is possible to have a different form for each operation.

Instructions on how to create these forms can be found in the `dile-crud-insert` component documentation and `dile-ajax-form`.

{% include "componentes-crud/board-game-form.md" %}

### Action component

For the purposes of this CRUD component demo, we will include a custom batch action.

You can find more information about actions in the [actions section of the CRUD documentation](/crud/actions-configuration/).

#### Change Essentian Action

{% include "componentes-crud/board-game-change-essential-action.md" %}

#### Change Name Action

{% include "componentes-crud/change-name-action.md" %}

### Crud component

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class DemoBoardGameCrud extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      config: { type: Object },
    };
  }

  constructor() {
    super();
    this.config = window.boardGameConfig.getConfig();
    this.config.customization.hideCheckboxSelection = false;
  }

  render() {
    return html`
      <dile-crud
        .config="${this.config}"
      ></dile-crud>
    `;
  }
}
customElements.define('demo-board-game-crud', DemoBoardGameCrud);
</script>
<demo-board-game-crud></demo-board-game-crud>
```

## Initial keyword {#initial-keyword}

Use the `keyword` property to open the CRUD already filtered. A typical case is a selection modal: the user types part of a product name in an invoice line, clicks a search button, and the catalog opens filtered by that text, with the text already written in the search box.

```javascript
class InvoiceLine extends LitElement {
  render() {
    return html`
      <input id="concept">
      <button @click=${this.openCatalog}>Search</button>
      <dile-modal id="catalogModal">
        <dile-crud id="catalog" .config=${productsConfig}></dile-crud>
      </dile-modal>
    `;
  }

  openCatalog() {
    const typed = this.shadowRoot.getElementById('concept').value;
    // The crud is already mounted inside the modal: setKeyword() (or assigning
    // the keyword property) reloads the list filtered and updates the search box.
    this.shadowRoot.getElementById('catalog').setKeyword(typed);
    this.shadowRoot.getElementById('catalogModal').open();
  }
}
```

If the `dile-crud` is created at the moment the modal opens, pass the keyword in the template (`keyword="${typed}"` or `.keyword=${typed}`). The first list request already includes it; no unfiltered request is made before.

- Removing the keyword chip from the active filters list sets `keyword` to `""` and clears the search box.
- With `customization.disableKeywordSearch`, the search box is not rendered but `keyword` still filters the list. Use it as a fixed filter set by code; the keyword chip is still shown and the user can remove it.

## Toolbar panel {#toolbar-panel}

By default the search box is in the header and the buttons (filters, page size, sort, batch actions...) are in a bar. With `toolbarLayout: 'panel'` in the `customization` of the resource config, they go together in a panel between the header and the list, with the buttons on the left. The always visible filters, if any, are also inside the panel.

```javascript
export const clientConfig = new CrudConfigBuilder('https://example.com/api/clients', {
  customization: {
    disableKeywordSearch: false,
    disableFilter: false,
    toolbarLayout: 'panel',
    searchIconPosition: 'left',
  },
  labels: {
    searchPlaceholder: 'Search clients by name or type...',
  },
});
```

With `listSummaryPlacement: 'toolbar'`, the active filters and the total of items also go to the panel, instead of being in the list. Set their texts with `labels.countSummary` and `labels.noActiveFilters`, and style them with `--dile-crud-toolbar-summary-*`.

Style the panel with the `--dile-crud-toolbar-panel-*` custom properties and the search box with `--dile-crud-search-*`.

## Flat CRUD {#flat-crud}

A CRUD inside a `dile-card`, an accordion or the detail of another resource already has a container. With the `flat` property, the toolbar and the list have no background, border, shadow or side padding, so there aren't cards inside cards. It is a property of the component, not an option of the config, so the same resource can be flat in one place and not in another.

```html
<dile-card heading="Invoices of the customer">
  <dile-crud
    flat
    .config="${this.invoiceConfig}"
    belongsTo="customer"
    relationId="${this.customerId}"
  ></dile-crud>
</dile-card>
```

It is thought for the [Panel preset](/crud/resource-config/), but works with any design: it sets the `--dile-crud-toolbar-panel-*`, `--dile-crud-list-*` and `--dile-crud-pagination-footer-*` custom properties of those styles in the component itself, so it replaces the inherited ones. To change one of them, set it in a rule for that `dile-crud`.

## Always Visible Filters {#always-visible-filters}

By default, filters are hidden behind a button that opens an overlay panel (see the `dile-crud-filters` component used in the examples above). Setting the `filtersAlwaysVisible` property to `true` renders the filters form directly below the nav actions bar instead, using the `dile-crud-filters-inline` component internally.

This is useful when filters are a primary part of the workflow and you want them visible at all times, without requiring an extra click to open them.

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class DemoBoardGameCrudFiltersAlwaysVisible extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      config: { type: Object },
    };
  }

  constructor() {
    super();
    this.config = window.boardGameConfig.getConfig();
  }

  render() {
    return html`
      <dile-crud
        filtersAlwaysVisible
        .config="${this.config}"
      ></dile-crud>
    `;
  }
}
customElements.define('demo-board-game-crud-filters-always-visible', DemoBoardGameCrudFiltersAlwaysVisible);
</script>
<demo-board-game-crud-filters-always-visible></demo-board-game-crud-filters-always-visible>
```

You can customize the appearance of the filters card and its grid layout with the `--dile-crud-filters-inline-*` custom properties documented in the [CSS Custom Properties](#crud-component-css-custom-properties) table above.

## Single Action Dispatcher {#single-action-dispatcher}

When a resource only needs a single batch action (for example, just deleting the selected items), opening the actions dropdown menu to pick from a list of one is unnecessary friction. Setting `singleActionDispatcher` to the `name` of an action renders a direct button for that action instead, skipping the dropdown selection step entirely.

The action definition (`label`, `destructive`, etc.) is looked up by `name` in `config.actions.list`, using the same action object shape documented on the [actions configuration page](/crud/actions-configuration/). The button is only shown once at least one item is selected via checkboxes, exactly like the standard batch actions menu.

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class DemoBoardGameCrudSingleAction extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      config: { type: Object },
    };
  }

  constructor() {
    super();
    this.config = window.boardGameConfig.getConfig();
    this.config.customization.hideCheckboxSelection = false;
    this.config.actions.single = [
      {
        label: 'Delete board games',
        name: 'DeleteAction',
        destructive: true,
      },
    ];
  }

  render() {
    return html`
      <dile-crud
        singleActionDispatcher="DeleteAction"
        .config="${this.config}"
      ></dile-crud>
    `;
  }
}
customElements.define('demo-board-game-crud-single-action', DemoBoardGameCrudSingleAction);
</script>
<demo-board-game-crud-single-action></demo-board-game-crud-single-action>
```

> Note that `config.templates.formActions` is reused as-is for the single action dispatcher (it receives the action name and the array of selected item ids, just like batch actions do). Only the action metadata (`label`, `destructive`) is sourced from `actions.single` instead of `actions.list`.

You can customize the button's colors, including its hover state, with the `--dile-crud-single-action-*` custom properties documented in the [CSS Custom Properties](#crud-component-css-custom-properties) table above.

## List/Grid View Switch {#list-grid-view-switch}

When a resource config defines **both** an item template and a grid — that is, an explicit `templates.item` alongside `grid.columns` and/or `templates.grid` — `dile-crud` shows a toggle button (rendered in `navActionsTemplate()`, alongside Filters and Sort) that lets users switch the list between the two views. This applies to both DataGrid options described in [Rendering Modes](/crud/crud-list/#rendering-modes) on the `dile-crud-list` page: the declarative `grid.columns` and the fully custom `templates.grid`.

The item view is shown **by default**. Clicking the button switches to the grid and back; `dile-crud` tracks this internally and forwards it to `dile-crud-list` via its `viewMode` property.

If only one of the two views is configured for a resource, the switch button never appears — there's nothing to switch between, and that single view always renders, exactly as before this feature existed.

Set `customization.disableListViewSwitch` to `true` to suppress the button even when both views are configured, for example if you want to force one view and drive `viewMode` some other way.

### Segmented switch

With `customization.listViewSwitchStyle: 'segmented'`, the switch shows both options, with the current one selected, instead of a button with the view it changes to. Below a 605px viewport width it only shows the icons. Style it with the `--dile-crud-view-segments-*` custom properties.

### Responsive behavior

Like the `dile-crud-list-options` component, the button collapses to a round icon-only button below a 605px viewport width, showing the full button with its label from 605px up. The icon-only button remains fully keyboard accessible: it's part of the tab order and responds to `Enter`/`Space`, in addition to a pointer click.

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class DemoCountryCrudViewSwitch extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      config: { type: Object },
    };
  }

  constructor() {
    super();
    // Reuses the same countryConfig defined earlier on this page, extended with a
    // declarative grid — see Option A on the dile-crud-list page. Any resource config
    // that combines a grid with an explicit templates.item gets the switch button.
    this.config = window.countryConfig.getConfig();
    this.config.grid = {
      columns: [
        { field: 'name', header: 'Name', sortable: true },
        { field: 'id', header: 'ID', width: '70px', align: 'center', sortable: true },
        { field: 'continent', header: 'Continent' },
      ],
      stickyFirstColumn: true,
      striped: true,
    };
  }

  render() {
    return html`
      <dile-crud
        heading="Countries with view switch"
        .config="${this.config}"
      ></dile-crud>
    `;
  }
}
customElements.define('demo-country-crud-view-switch', DemoCountryCrudViewSwitch);
</script>
<demo-country-crud-view-switch></demo-country-crud-view-switch>
```

You can customize the button's background, text and border colors, for both the full button and the round icon-only button, with the `--dile-crud-view-switch-*` custom properties documented in the [CSS Custom Properties](#crud-component-css-custom-properties) table above.

## Custom Delete Confirmation Message {#custom-delete-confirmation-message}

When the user deletes an item from the list, `dile-crud` passes the whole item to its internal `dile-crud-item-delete` component. Define `templates.deleteConfirmMessage` in the resource configuration to compute the confirmation message from that item. It receives the item and returns a string or a Lit `html` template, so you can highlight data with tags like `<strong>`.

If the template is not defined, the `delete_confirm_message` translation is used. See [`templates.deleteConfirmMessage`](/crud/resource-config/#templates) for more details.

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class DemoCountryCrudDeleteMessage extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      config: { type: Object },
    };
  }

  constructor() {
    super();
    // Copy of the countryConfig defined earlier on this page, with a custom delete message
    const baseConfig = window.countryConfig.getConfig();
    this.config = {
      ...baseConfig,
      templates: {
        ...baseConfig.templates,
        deleteConfirmMessage: (country) => country.continent
          ? html`The country <strong>${country.name}</strong> (${country.continent}) will be deleted.`
          : html`The country <strong>${country.name}</strong> will be deleted.`,
      },
    };
  }

  render() {
    return html`
      <dile-crud
        heading="Countries with custom delete message"
        .config="${this.config}"
      ></dile-crud>
    `;
  }
}
customElements.define('demo-country-crud-delete-message', DemoCountryCrudDeleteMessage);
</script>
<demo-country-crud-delete-message></demo-country-crud-delete-message>
```
