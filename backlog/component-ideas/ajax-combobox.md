# dile-ajax-combobox

## Problem

`dile-combobox` filters the options that are already in the page. With thousands of elements the search has to run in the server. The CRUD has `dile-ajax-select-crud` for that, with the look and the single value of the select family: there is no version with rich options or several values.

## Proposal

A component in `@dile/crud` on top of `dile-combobox`, one or several values, with the request conventions of `dile-ajax-select-crud` (endpoint, keyword parameter, delay, minimum characters, result data getter). Review them first in `packages/crud/components/ajax-select-crud/`, and reuse what can be shared.

## What dile-combobox needs first

- A way to turn off its own filter, as the server already filtered the options.
- An event when the typed text changes. Today there is only the native `input` event.
- Loading and error states in the panel, announced to screen readers.
- Texts of chosen options that are not in the current results: the field takes the text from the option element, so it would be lost when a new search replaces the options. With `multiple` it affects every chip.

## To decide

- How to get the texts of the initial values, which are only ids. For several, one request with all the ids is better than one per id.
- Whether the filters of `dile-crud` (`select_ajax`) should use it, and a new filter with several values.
- A component or a controller / mixin that can also work without `@dile/crud`.
