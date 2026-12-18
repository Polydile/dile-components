This property is used to define the filters that the `dile-crud` component will offer.

Filter configuration allows several types of filters that generate different query interfaces: checkboxes, static select boxes, dynamic select boxes loaded via AJAX, dates and date ranges. In the following example, you can see a filter configuration:

```json
availableFilters: [
  {
    type: 'boolean',
    name: 'column',
    label: 'Column',
    active: false,
    value: false,
  },
  {
    type: 'select',
    name: 'column2',
    label: 'Column 2',
    active: false,
    value: false,
    options: [
      {
        value: '1',
        label: 'Value 1'
      },
      {
        value: '2',
        label: 'Value 2'
      },
    ]
  },
  {
    type: 'select_ajax',
    name: 'category',
    label: 'Category',
    active: false,
    value: false,
    endpoint: '/api/categories',
    optionLabelField: 'name',
    optionValueField: 'id',
  },
  {
    type: 'date',
    name: 'created_from',
    label: 'Created from',
    active: false,
    value: '',
  },
  {
    type: 'date_range',
    name: 'created',
    label: 'Created',
    active: false,
    value: '',
    quickRanges: ['last30Days', 'thisMonth', 'thisYear'],
  },
],
```

#### Filter types

**`boolean`** — A checkbox filter
- Generates a boolean interface for true/false filtering
- Properties: `type`, `name`, `label`, `active`, `value`

**`select`** — A static select filter with predefined options
- Generates a select dropdown with hardcoded options
- Required properties: `type`, `name`, `label`, `options` (array with `value` and `label`)
- Properties: `type`, `name`, `label`, `active`, `value`, `options`

**`select_ajax`** — A dynamic select filter that loads options from an API endpoint
- Generates a select dropdown with options loaded via AJAX
- Options are loaded once when the component connects
- Required properties: `type`, `name`, `label`, `endpoint` (API URL to fetch options)
- Optional properties: `optionLabelField` (default: 'name'), `optionValueField` (default: 'id'), `resultDataProperty`, `getSelectResultList`, `additionalQueryString`
- The active filter chip shows the label of the selected option (its `optionLabelField`). While the options are not loaded yet (for example, a filter that starts active with a `value`), or if the value is not among the options, the chip shows the filter `label`, and it is updated as soon as the options arrive
- The CRUD stores the resolved option label in the filter's `valueLabel` property and clears it when the filter is removed. You don't need to set it in the configuration
- Learn more in the [`dile-select-ajax-simple` documentation](/crud/select-ajax-simple/)

**`date`** — A filter by one date, with a calendar
- Generates a [`dile-datepicker`](/components/dile-datepicker/)
- The value is always a `YYYY-MM-DD` date, although the field shows it in the format of the language
- The name of the filter tells your API what to do with the date: add a filter for "from", another one for "to", or one for an exact day
- A typed date is applied when the user presses Enter or leaves the field. If it is not valid, the field shows the error and the list keeps the last applied date
- Required properties: `type`, `name`, `label`
- Optional properties: `minDate`, `maxDate`, `disableDates`, `firstDayOfWeek` (default: `0`, Sunday), `locale` (default: the language of the CRUD), `placeholder`, `message`, `disabled`

**`date_range`** — A filter by a range of dates
- Generates a [`dile-date-range-picker`](/components/dile-date-range-picker/)
- The value has the first and the last day of the range, separated by a slash: `YYYY-MM-DD/YYYY-MM-DD`
- Required properties: `type`, `name`, `label`
- Optional properties: the ones of `date`, `quickRanges` (default: none) and `visibleMonths` (default: `1`)

With `quickRanges` the user can choose a usual range with one click, or any other one in the calendar. Use the names of the built-in ranges or define your own:

```javascript
{
  type: 'date_range',
  name: 'created',
  label: 'Created',
  active: false,
  value: '',
  firstDayOfWeek: 1,
  quickRanges: [
    'last30Days',
    'thisYear',
    {
      label: 'Last 3 months',
      range: (today) => ({
        start: new Date(today.getFullYear(), today.getMonth() - 3, today.getDate()),
        end: today,
      }),
    },
  ],
}
```

The server receives the `name`, `label`, `type`, `active` and `value` of the date filters, without the options that only configure the field. The dates have no time: to filter a column with date and time, include the whole last day. If your API needs the start and the end of a range in separate parameters, split the value in the `adaptListRequestData()` and `adaptIdsRequestData()` methods of your [request adapter](/crud/request-adapter/).

#### Active filter chips

Each active filter is shown as a chip above the list, which can be clicked to remove the filter:

- `boolean` filters show the filter `label`.
- `select` filters show the label of the selected option.
- `select_ajax` filters show the label of the selected option, or the filter `label` while it is unknown.
- `date` and `date_range` filters show the filter `label` and the dates (for example "Created: 01/01/2026 – 31/01/2026"). Set `showLabelInChip: false` to show only the dates.

With several filters active it can be clearer to show the filter name too. Set `showLabelInChip: true` in a `select` or `select_ajax` filter to render the chip as `label: value` (for example "Tag: Strategy"). It is `false` by default in these filters, so existing chips do not change.

```javascript
{
  type: 'select_ajax',
  name: 'tag',
  label: 'Tag',
  active: false,
  value: '',
  endpoint: '/api/tags',
  showLabelInChip: true,
}
```

> When filters are enabled in the CRUD component, requests are made to the API sending the filter state through the query string.

#### Default `availableFilters` value

By default, `availableFilters` is an empty array.

```javascript
availableFilters: []
```

