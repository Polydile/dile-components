# dile-crud filters with dile-ajax-combobox

## Context

`dile-ajax-combobox` (`packages/crud/components/ajax-combobox/`) searches its options in an API, with one or several values. The filters of `dile-crud` of type `select_ajax` (see `docs/_includes/resource-config/` and the filters components in `packages/crud/components/ui/` (`DileCrudFiltersList.js`)) still use the select family (`dile-ajax-select-crud`), which only has one value and no rich options.

## Proposal

- Decide whether the `select_ajax` filter should use `dile-ajax-combobox`, keeping its configuration (`endpoint`, `queryStringVariable`, `idProperty`, `displayProperty`, `resultDataProperty`...). Check the filters menu: the panel of the combobox has to open well inside the overlay of the filters (`demos/crud/dile-crud-filters-search.html`).
- A new filter type with several values (for example `select_ajax_multiple`), sent to the API as an array or a comma separated list. Look at how the other filters send their values in the request adapter (`packages/crud/lib/RequestApiAdapter.js`).
- The texts of the values of a filter restored from the URL or from storage: `dile-ajax-combobox` requests them with `endpoint/id`, or in one request with `idsQueryStringVariable`.

## Constraints

- Keep the current filters working: a change of the component of `select_ajax` must be opt-in or a major version.
