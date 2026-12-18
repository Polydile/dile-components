---
title: Resource config
tags: configuration
order: 4
package: '@dile/crud'
summary: The configuration object that powers the advanced CRUD components for one API resource.
---

# Resource Configuration Object

The more advanced components in the CRUD library require a configuration object that provides various properties and methods necessary for customizing their functionality.

This configuration object is typically used for each API resource you want to manage with the CRUD system.

## Generating CRUD Resource Config

Using the Dile CLI, you can quickly generate the configuration object for CRUD system components.

1. [Install the CLI as indicated on this page](/cli/)
2. Run the command `dile g-resource-config <resource>`

Example:

```bash
dile g-resource-config country --endpoint https://example.com/api/countries
```

Find more information on `g-resource-config` configurations using the following help command:

```bash
dile g-resource-config --help
```

## Default Configuration

There are default definitions for the configuration object, which can be found in the `lib/defaultConfig.js` file. See the [default config file on GitHub](https://github.com/Polydile/dile-components/blob/master/packages/crud/lib/defaultConfig.js).

It is entirely possible to follow the format defined in that file to create a custom configuration object. However, the library offers a class called `CrudConfigBuilder` that simplifies this task.

## CrudConfigBuilder Class

This class allows you to build a configuration object more easily. By invoking the class constructor, you can define specific configuration values for a resource. The constructor accepts two arguments:

- The URL of the resource's API endpoint
- The custom configuration object

```javascript
import { CrudConfigBuilder } from '@dile/crud/lib/CrudConfigBuilder.js';
const countryConfig = new CrudConfigBuilder('https://example.com/api/countries', {});
```

These two argument values will be merged with the default configurations, so if you do not specify any value in the second argument, the default values will always be set.

Additionally, any value in the configuration object provided as the second argument will override the values in the default configuration object.

Once the `CrudConfigBuilder` instance is created, you can call the `getConfig()` method to obtain the configuration object.

```javascript
countryConfig.getConfig();
```


## Creating a Configuration Module for Each Resource

Since the configuration object is usually the same for each resource, it may be useful to create an independent module for each resource. This same configuration object can be used across different components, such as the listing component, the item detail component, or a complete CRUD component.

Here is an example of creating a configuration module that exports the object to access the configuration of a resource:

```javascript
import { html } from 'lit';
import { CrudConfigBuilder } from '@dile/crud/lib/CrudConfigBuilder.js';

export const countryConfig = new CrudConfigBuilder('https://timer.escuelait.com/api/countries', {
  templates: {
    item: (country) => html`<demo-country-item .country=${country}></demo-country-item>`,
    insertForm: () => html`<demo-country-form id="insertform"></demo-country-form>`,
    updateForm: () => html`<demo-country-form id="updateform"></demo-country-form>`,
  },
  customization: {
    disablePagination: true,
  },
  sort: {
    options: [
      {
        name: 'name',
        label: 'Name',
        direction: 'desc'
      },
    ],
    initialSortField: 'name',
  },
  availableFilters: [
    {
      name: 'essential',
      label: 'Is essential',
      active: false,
      value: false,
      type: 'boolean',
    },
    {
      name: 'continent',
      label: 'Continent',
      active: false,
      value: false,
      type: 'select',
      options: [
        {
          value: 'Europe',
          label: 'Europe'
        },
        {
          value: 'Africa',
          label: 'Africa'
        },
        {
          value: 'Asia',
          label: 'Asia'
        },
      ]
    },
  ],
});
```

This module can be used to define configurations specific to the `countries` resource, including templates for items and forms, pagination settings, sorting options, and filters.

## Adapting to API Responses

The `responseAdapter` property in the configuration object is an object that defines how the CRUD system will extract data from the REST API responses.

The default configuration object for the resource provides a `responseAdapter` that works with typical REST API responses. However, you can create a custom version of this object by extending the base `ResponseApiAdapter` class.

For more information, refer to the page dedicated to the [`responseAdapter` object](/crud/response-adapter/).



## Configuration properties

Here is a complete list of the configuration object properties that can be supplied for the resource.

### Quick Reference

| Property | Type | Description |
|----------|------|-------------|
| [`availableFilters`](#availableFilters) | Array | Configure filters to narrow down the list of items |
| [`sort`](#sort) | Object | Define sorting options and initial sort field |
| [`pageSize`](#pageSize) | Object | Configure pagination options for list views |
| [`insertOperation`](#insertOperation) | Object | Customize the behavior of the insert button |
| [`updateOperation`](#updateOperation) | Object | Customize the behavior of the edit/update operation |
| [`actions`](#actions) | Object | Define batch actions for lists and individual actions for single items |
| [`maxBatchActionItems`](#maxBatchActionItems) | Number | Set the maximum number of items for batch actions |
| [`grid`](#grid) | Object | Render the list as a DataGrid using a declarative list of columns |
| [`customization`](#customization) | Object | Customize the behavior and visibility of UI elements |
| [`templates`](#templates) | Object | Define template functions for rendering different parts of the CRUD interface |
| [`labels`](#labels) | Object | Customize labels for buttons, titles, and other UI text |
| [`icons`](#icons) | Object | Replace the icons of the buttons |
| [`formIds`](#formIds) | Object | Define HTML id attributes for form elements |
| [`validation`](#validation) | Object | Frontend validation rules for the insert, update and action forms |
| [`requestAdapter`](#requestAdapter) | Object | Adapt requests sent to API endpoints |
| [`responseAdapter`](#responseAdapter) | Object | Adapt API responses to the CRUD system |
| [`computeItemId`](#computeItemId) | Function | Determine the identifier value for each resource element |
| [`isItemEditable`](#isItemEditable) | Function | Determine if a specific item can be edited |
| [`isItemDeletable`](#isItemDeletable) | Function | Determine if a specific item can be deleted |
| [`destructiveActionNames`](#destructiveActionNames) | Array | List of action names that are destructive and prevent component refresh |
| [`onActionListSuccess`](#onActionListSuccess) | Function | Handle successful completion of batch actions in dile-crud |
| [`onActionSingleSuccess`](#onActionSingleSuccess) | Function | Handle successful completion of actions in dile-crud-single |

---

### Property `availableFilters` {#availableFilters}

{% include "resource-config/availableFilters.md" %}

---

### Property `sort` {#sort}

{% include "resource-config/sort.md" %}

---

### Property `pageSize` {#pageSize}

{% include "resource-config/pageSize.md" %}

---

### Property `insertOperation` {#insertOperation}

{% include "resource-config/insertOperation.md" %}

---

### Property `updateOperation` {#updateOperation}

{% include "resource-config/updateOperation.md" %}

---

### Property `actions` {#actions}

{% include "resource-config/actions.md" %}

---

### Property `maxBatchActionItems` {#maxBatchActionItems}

{% include "resource-config/maxBatchActionItems.md" %}

---

### Property `grid` {#grid}

{% include "resource-config/grid.md" %}

---

### Property `customization` {#customization}

{% include "resource-config/customization.md" %}

---

### Property `templates` {#templates}

{% include "resource-config/templates.md" %}

---

### Property `labels` {#labels}

{% include "resource-config/labels.md" %}

---

### Property `icons` {#icons}

{% include "resource-config/icons.md" %}

---

### Property `formIds` {#formIds}

{% include "resource-config/formIds.md" %}

---

### Property `validation` {#validation}

{% include "resource-config/validation.md" %}

---

### Property `requestAdapter` {#requestAdapter}

{% include "resource-config/requestAdapter.md" %}

---

### Property `responseAdapter` {#responseAdapter}

{% include "resource-config/responseAdapter.md" %}

---

### Property `computeItemId` {#computeItemId}

{% include "resource-config/computeItemId.md" %}

---

### Property `isItemEditable` {#isItemEditable}

{% include "resource-config/isItemEditable.md" %}

---

### Property `isItemDeletable` {#isItemDeletable}

{% include "resource-config/isItemDeletable.md" %}

---

### Property `destructiveActionNames` {#destructiveActionNames}

{% include "resource-config/destructiveActionNames.md" %}

---

### Property `onActionListSuccess` {#onActionListSuccess}

{% include "resource-config/onActionListSuccess.md" %}

---

### Property `onActionSingleSuccess` {#onActionSingleSuccess}

{% include "resource-config/onActionSingleSuccess.md" %}

---

### Documentation in progress

This documentation is a work in progress.