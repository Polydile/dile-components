---
title: Actions configuration
tags: configuration
order: 5
package: '@dile/crud'
summary: Configure batch actions on lists and individual actions on single-item views.
---

# Actions configuration

The CRUD components offer two types of actions that can be performed on resources:

- Batch actions, which are executed on lists of items in the `dile-crud` components.
- Individual actions, which are executed on specific items found in the `dile-crud-single` components.

## Batch Action Configuration

The CRUD system includes functionality for configuring batch actions. With this feature, you can select multiple items from a list and perform an action that affects all selected items, such as deletions, mass updates, or any other operation your system may require.

### Enabling Item Checkboxes Selection

To enable the selection of multiple items from a list, use the `hideCheckboxSelection` option in the configuration object. Set the `hideCheckboxSelection` property to `false`. You’ll find this property within the `customization` object inside the configuration object.

```javascript
this.config.customization.hideCheckboxSelection = false;
```

### Defining Actions for a Resource

Resources can define any number of actions in the configuration object. This is done by defining two properties on the config object.

The properties to define are:

- **actions.list**: This is an array of batch actions executed on multiple selected items. These actions use the `name` and `label` properties, and optionally the `destructive` flag.
- **actions.single**: This is an array of individual actions executed on a single item. These actions support all properties including `shouldAppear` for conditional display based on the item's state.

#### Action Object Properties

**Common properties for both batch (list) and individual (single) actions:**

```javascript
{
  // REQUIRED: The name of the action. Used as the identifier for the action form component.
  // This name should match the 'action' attribute of the corresponding form component.
  name: 'DeleteAction',

  // REQUIRED: A human-readable label displayed to the user in the action selection interface.
  // This text appears on buttons or selection items. Optional only for a list action named
  // DeleteAction: without a label it shows the translated "Delete" of the CRUD.
  label: 'Delete board games',

  // OPTIONAL: Boolean flag indicating whether this action is destructive (e.g., deletion, permanent changes).
  // When set to true, the action may be highlighted differently in the UI to warn the user.
  // Default: false
  destructive: true,
}
```

**Properties specific to individual actions (actions.single only):**

```javascript
{
  // OPTIONAL: A function that determines whether the action should be displayed.
  // ONLY USED IN actions.single - not applicable to batch actions (actions.list).
  // The function receives the element data object as a parameter and must return a boolean.
  // - If the function returns true (or is not defined), the action is displayed.
  // - If the function returns false, the action is hidden from the UI.
  // Example: shouldAppear: (element) => element.status === 'completed'
  shouldAppear: (element) => true,

  // OPTIONAL: A callback function that will be executed when the action is selected.
  // ONLY USED IN actions.single - not applicable to batch actions (actions.list).
  // If provided, this function is executed instead of showing the action form component.
  // The function receives the current element data object as a parameter.
  // This is useful for direct actions that don't require a form dialog (e.g., quick state changes).
  // If onClick is not provided, the standard form-based action interface will be displayed.
  // Example: onClick: (element) => { /* perform action directly */ }
  onClick: (element) => {},

  // OPTIONAL: Icon shown in the action button when the action belongs to a group (actions.singleGroups).
  // Uses the dile-iconlib "family.name" format. Remember to import the icon module,
  // e.g. import '@dile/iconlib/lucide-icons/mail.js';
  icon: 'lucide.mail',

  // OPTIONAL: Visual style of the action button when the action belongs to a group (actions.singleGroups).
  // Available values: 'primary', 'outline', 'danger'.
  // Default: 'danger' when destructive is true, 'primary' otherwise.
  variant: 'outline',
}
```

#### Example with both list and single actions

```javascript
actions: {
  list: [
    {
      label: 'Delete resources',
      name: 'DeleteAction',
      destructive: true,
    },
    {
      label: 'Create ZIP of invoices',
      name: 'InvoiceCreateZipAction',
    },
  ],
  single: [
    {
      label: 'Create credit note',
      name: 'CreateCreditNoteFromInvoiceAction',
    },
    {
      label: 'Convert to complete invoice (F3)',
      name: 'CreateF3FromInvoiceAction',
    },
    {
      label: 'Cancel invoice',
      name: 'InvoiceCancellerAction',
      destructive: true,
    },
    {
      label: 'Create PDF',
      name: 'InvoicePdfAction',
      shouldAppear: (element) => element.status === 'completed'
    },
  ],
},
```

- **templates.formActions**: This is a template containing the forms for each available action. A `dile-pages` component is used to select the correct component form.

The selected action name is used in the `dile-pages` component as a key to determine which form component should be displayed. Each action form element is defined in a separate component, as shown in the code below.

```javascript
templates: {
    // ...
    formActions: (actionName, actionIds) => html`
        <dile-pages attrForSelected="action" selected="${actionName}">
            <dile-crud-delete-action action="DeleteAction"></dile-crud-delete-action>
            <demo-change-essential-action action="DemoChangeEssentialAction" .actionIds=${actionIds}></demo-change-essential-action>
        </dile-pages>
    `,
  },
```

> As you can note in the previous code, to configure the list actions froms the `formActions` template method will recive the action name and action ids array as arguments.

### Action Forms

Action forms components, like `dile-crud-delete-action` are used to provide additional data, if needed, to the backend that will process the actions. This additional data will define the behavior of the action.

- For example, if you want to create a batch action to mark or unmark items as favorites, you would need to send a value, usually a boolean, that lets the backend know whether the items should be marked as favorites or not.
- For example, if you want to create duplicates of invoices, you should send the name of the new duplicated invoice, the client, and any other data the backend needs to generate the duplicate invoices.

Action forms are regular forms with specifications explained in the [`dile-ajax-form`](/crud/ajax-form/) component. The basic requirement is that the form implements the [`DileForm` mixin](/mixins/dile-form-mixin/), to provide various methods for setting and retrieving form data.

In the action component, you can include:

- Explanatory text for the action, with paragraphs or other HTML elements you wish to incorporate.
- As many form fields as needed, typically using form components from `@dile/ui` catalog or other form components that implement the basic functionalities for setting and retrieving data via `DileForm`.

#### Generating action form components with the CLI

[Dile Components CLI](/cli/) allows you to create action component scaffolding using the `g-action` command:

```bash
dile g-action verify-user-action
```

You can get the complete help for this command to see its configuration options by running:

```bash
dile g-action --help
```

### Examples of Action Form on Crud Components

#### Action Without Form Fields

The backend may not need extra fields to process a batch action, such as when deleting a series of items.

The code shown below is a basic action that only includes a paragraph to understand the action and confirm it:

```javascript
import { LitElement, html, css } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';

export class DileCrudDeleteAction extends DileForm(LitElement) {
    static styles = [
        css`
            :host {
                display: block;
            }
        `
    ];

    render() {
        return html`
            <p>Are you sure you want to delete those items?</p>
        `;
    }
}
```

#### Action With Form Fields

Below is an example of an action with form fields, which is used when additional data needs to be sent to the backend.

```javascript
import { LitElement, html, css } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';
import '@dile/ui/components/select/select.js';

export class DemoChangeEssentialAction extends DileForm(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      actionIds: { type: Array }
    };
  }

  constructor() {
    super();
    this.actionIds = [];
  }

  render() {
    return html`
      <p>Change essential game state of ${this.actionIds.length} elements.</p>
      <dile-select name="essential">
        <select slot="select">
          <option value="0">Not Essential</option>
          <option value="1">Essential</option>
        </select>
      </dile-select>
    `;
  }
}
customElements.define('demo-change-essential-action', DemoChangeEssentialAction);
```


## Individual Actions in the dile-crud-single Component

The `dile-crud-single` component can include actions that can be performed on individual items. Individual actions are configured similarly to list actions but have some specific characteristics.

### Configuring Single Actions

To enable single actions on a resource, define two properties in the resource's configuration object:

- **actions.single**: An array of actions to be displayed for individual items. Each action object follows the properties defined in the [Action Object Properties](#action-object-properties) section. Single actions support all properties including the `shouldAppear` function, which is particularly useful for showing/hiding actions based on the item's state.

- **actions.directSingleActions**: An optional array of action names (strings) that should be rendered as standalone buttons in the actions bar, instead of being hidden inside the box-selector. Use this for critical or frequently used actions that must be immediately visible. Actions not listed here continue to appear in the box-selector. If all single actions are listed here, the box-selector is hidden entirely.

- **actions.singleGroups**: An optional array of action groups, rendered as blocks of full-width buttons. Each group is an object with an optional `title` and an `actions` array with the names of the actions in the group. The order of the groups and of the names defines the visual order. Each button uses the `icon` and `variant` of its action. Actions included in a group are removed from the actions bar and from the box-selector, even if they are listed in `directSingleActions`. Unknown names are ignored and groups without visible actions (see `shouldAppear`) are not rendered. See [Action groups in dile-crud-single](/crud/crud-single/#action-groups).

- **templates.formSingleActions**: A template function that renders the appropriate form component for each selected action. This template receives two parameters:
  - `actionName`: The name of the selected action (string).
  - `element`: The data object of the item on which the action is being performed (object).

### Single Actions Example

```javascript
actions: {
    single: [
      {
        name: "SetEurope",
        label: "Set Europe as continent"
      },
      {
        name: "SetAsia",
        label: "Set Asia as continent"
      },
      {
        name: "QuickPublish",
        label: "Quick publish item",
        onClick: (element) => {
          // Perform direct action without showing a form
          console.log('Publishing:', element.name);
          // Call API, update state, etc.
        }
      },
      {
        name: "PublishAction",
        label: "Publish item",
        shouldAppear: (element) => element.status === 'draft'
      }
    ],
    // SetEurope and QuickPublish appear as buttons; SetAsia and PublishAction stay in the box-selector
    directSingleActions: ['SetEurope', 'QuickPublish'],
  },

templates: {
    // Other templates
    formSingleActions: (actionName, element) => html`
        <dile-pages attrForSelected="action" selected="${actionName}">
            <demo-set-europe-as-continent-action action="SetEurope" .element=${element}></demo-set-europe-as-continent-action>
            <demo-set-asia-as-continent-action action="SetAsia" .element=${element}></demo-set-asia-as-continent-action>
            <demo-publish-action action="PublishAction" .element=${element}></demo-publish-action>
        </dile-pages>
    `,
  },
```

### Single Actions Groups Example

```javascript
actions: {
    single: [
      { name: 'SendEmail', label: 'Send by email', icon: 'lucide.mail', onClick: (element) => sendEmail(element) },
      { name: 'DownloadPdf', label: 'Download PDF', icon: 'lucide.download', variant: 'outline', onClick: (element) => download(element) },
      { name: 'SetEurope', label: 'Set Europe as continent' },
      { name: 'CancelInvoice', label: 'Cancel invoice', destructive: true },
    ],
    singleGroups: [
      { title: 'Quick actions', actions: ['SendEmail', 'DownloadPdf', 'SetEurope'] },
      { actions: ['CancelInvoice'] },  // a group without title
    ],
  },
```

> The `formSingleActions` template receives the name of the action and the element data object. The element object can be used to customize forms or add additional functionalities to the action form components.

### Example of Action Form on Single Components

```javascript
import { LitElement, html, css } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';

class DemoSetEuropeAsContinentAction extends DileForm(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      country: { type: Object }
    };
  }

  render() {
    return html`
    <p>Do you really want to set Europe as continent of ${this.country?.name}?</p>
    `;
  }
}
customElements.define('demo-set-europe-as-continent-action', DemoSetEuropeAsContinentAction);
```

### Direct Actions with onClick (without form)

For simple actions that don't require a form dialog, you can use the `onClick` property instead of defining a form component. When an action has an `onClick` callback, the action form interface is bypassed and the callback function is executed directly.

```javascript
import { CrudConfigBuilder } from '@dile/crud/lib/CrudConfigBuilder.js';

const countryConfig = new CrudConfigBuilder('https://example.com/api/countries', {
  actions: {
    single: [
      {
        name: "MarkAsEssential",
        label: "Mark as essential",
        onClick: (element) => {
          // Perform the action directly without showing a form
          fetch(`https://example.com/api/countries/${element.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ essential: true })
          });
        }
      },
      {
        name: "DeleteAction",
        label: "Delete country",
        destructive: true
        // No onClick defined, so it will show the form component
      }
    ]
  },
  templates: {
    formSingleActions: (actionName, element) => html`
        <dile-pages attrForSelected="action" selected="${actionName}">
            <demo-delete-action action="DeleteAction" .element=${element}></demo-delete-action>
        </dile-pages>
    `,
  },
});
```

**Note:** When using `onClick`:
- The `formSingleActions` template should not include a page component for that action, since no form will be displayed.
- The `onClick` function receives the current element data as a parameter, allowing you to perform actions based on the item's state or properties.
- This approach is ideal for actions that directly modify the item without requiring user input.

### Preventing Automatic Refresh with destructiveActionNames

By default, after an action completes successfully, the `dile-crud-single` component automatically refreshes the item detail view to reflect any changes made by the action. However, when an action is destructive (e.g., deletion, archiving) or permanently alters the resource state, this automatic refresh is unnecessary and may cause errors.

To prevent the automatic refresh for specific actions, use the `destructiveActionNames` configuration property. This property takes an array of action names that should be treated as destructive:

```javascript
const countryConfig = new CrudConfigBuilder('https://example.com/api/countries', {
  // ... other config properties
  destructiveActionNames: ['DeleteAction', 'ArchiveAction', 'ReviewAndDeleteAction'],
});
```

When an action is listed in `destructiveActionNames`:
- The automatic refresh is skipped after the action completes
- The component assumes the resource no longer needs to be displayed or has been fundamentally altered
- This prevents unnecessary API calls and potential errors when trying to reload a deleted resource

**Default value:** `['DeleteAction']`

This property works alongside your action definitions and `onActionSingleSuccess` handlers to give you fine-grained control over the component's behavior after actions are executed.

## Action Handlers in the Configuration

Both the `dile-crud` and `dile-crud-single` components emit a `crud-action-success` custom event that can be captured in the component host tag, to create handlers affecting the application. However, when actions are executed, some operations may need to occur within the component itself, such as refreshing lists.

To support this, there are two properties in the configuration object where functions can be assigned to perform actions within the component's internal context.

These methods will be executed when successful action processes are detected. To aid in identifying the actions performed, the methods receive the detail objects of the executed actions.

```javascript
{
  onActionListSuccess(actionSuccessDetail) {},
  onActionSingleSuccess(actionSuccessDetail) {},
}
```

- **onActionListSuccess**: Executes when an action in the `dile-crud` component has been successfully processed.
- **onActionSingleSuccess**: Executes when an action in the `dile-crud-single` component has been successfully processed.

### Action Handler config example

The following is an example of defining behavior to be executed for specific type of action (`AttachGameAction`) when this action is processed successfully.

```javascript
{
  // other config properties
  onActionSingleSuccess(actionDetail) {
    if(actionDetail.action == 'AttachGameAction') {
      this.shadowRoot.querySelector('mj-category-relations').refreshGames();
    }
  }
}
```