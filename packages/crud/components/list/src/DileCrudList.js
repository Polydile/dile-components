import { LitElement, html, css } from 'lit';
import { DileLoading, loadingStyles } from '../../../lib/DileLoading.js';
import '@dile/ui/components/button/button.js';
import '@dile/ui/components/icon/icon.js';
import '../../ajax/ajax.js'
import '../../ui/crud-filters-list.js';
import '../../list/crud-list-pagination-links.js';
import '../crud-list-item.js';
import '../crud-select-all.js';
import '../crud-list-service.js';
import '../crud-data-grid.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import { filterToRequest } from '../../../lib/dateFilters.js';
import { countSummaryText } from '../../../lib/countSummaryText.js';
import { hasGridView, hasItemView } from '../../../lib/listViewMode.js';

// First dile-data-grid inside an element, also in the shadow roots of a custom config.templates.grid, once rendered.
async function findDataGrid(root) {
    for (const element of root?.querySelectorAll('*') ?? []) {
        if (element.localName === 'dile-data-grid') {
            await element.updateComplete;
            return element;
        }
        if (element.shadowRoot) {
            await element.updateComplete;
            const grid = await findDataGrid(element.shadowRoot);
            if (grid) {
                return grid;
            }
        }
    }
    return null;
}

/**
 * Lists the records of a REST resource, configured with a resource `config` object. It supports
 * pagination, keyword search, filters, sorting, item selection for batch actions and two rendering
 * modes: one `config.templates.item` per record or a data grid (`config.grid.columns` or `config.templates.grid`).
 *
 * @fires crud-list-get-success - When a page of records is received. Bubbles and is composed. `detail`: `{ elements, numItems, maxIds, paginationData }`: the records, the total number of items, the maximum number of ids accepted by the server (or `null`) and the pagination data `{ nextPage, prevPage, currentPage }`.
 * @fires crud-list-data-error - When the request of the records fails. Bubbles and is composed. `detail`: the `detail` of the `ajax-error` event of `dile-ajax`: `{ message, data, errors, status }`.
 * @fires crud-list-batch-limit-changed - After each listing response. Bubbles and is composed. `detail`: `{ limit }`: the `batchLimit` (the maximum number of items a batch action accepts, or `undefined`).
 * @fires insert-requested - When the user clicks the insert button of the empty list. Bubbles and is composed. No `detail`.
 * @fires crud-list-refresh - When the list is about to reload its data (`refresh()`, or a change of `belongsTo` / `relationId`). Bubbles and is composed. No `detail`.
 * @fires crud-list-sort-changed - Each time `setSort()` is called (from a grid header, the sort form or code). Bubbles and is composed. `detail`: the sort object `{ sortField, sortDirection }`.
 * @fires crud-list-summary-changed - When the total, the page size, the keyword or the filters of the list change, so another element can show them (see `hideSummary`). Does not bubble. `detail`: `{ numItems, pageSize, keyword, filters }`. `numItems` is `undefined` while the list loads.
 * @fires crud-list-clear-filters - When the user clicks the button of the empty list that clears the filters (`customization.showEmptyClearFilters`). `dile-crud` clears them; with the list on its own, listen to it to do it. Bubbles and is composed. No `detail`.
 * @fires crud-list-all-ids-selected - When the "select all" menu selects or clears the items of the page or all matching items. Bubbles and is composed. `detail`: `{ ids }`: the array of selected ids.
 * @fires crud-select-all-error - When "select all matching" fails: the request failed or the server returned a different number of ids than the listing. Bubbles and is composed. `detail`: `{ msg }`: the error message.
 * @fires item-checkbox-changed - From a list item, or dispatched by the list when a row of the grid is selected (`dile-data-grid-item-selected`), when the user checks or unchecks an item. Bubbles and is composed. `detail`: `{ checked, itemId }`.
 * @fires crud-item-edit - From the item actions, when the user clicks the edit button of an item. Bubbles and is composed. `detail`: `{ item, itemId }`.
 * @fires crud-item-delete - From the item actions, when the user clicks the delete button of an item. Bubbles and is composed. `detail`: `{ item, itemId }`.
 * @fires crud-item-restore - From the item actions, when the user clicks the restore button of a deleted item. Bubbles and is composed. `detail`: `{ item, itemId }`.
 * @fires crud-pagination-prev - From the pagination links, when the user clicks the previous page button. The list loads the previous page itself; listen to it to react to the navigation. Bubbles and is composed. No `detail`.
 * @fires crud-pagination-next - From the pagination links, when the user clicks the next page button. The list loads the next page itself; listen to it to react to the navigation. Bubbles and is composed. No `detail`.
 * @fires dile-chip-icon-click - From the active filter chips, when the user clicks the close icon of a chip. Bubbles and is composed. `detail`: `{ name }`: the name of the filter (`"keyword"` for the search keyword).
 * @cssprop --dile-background-color - Theme color used as the background of the list.
 * @cssprop --dile-crud-list-background-color - Background color of the list. Defaults to `--dile-background-color`, then `#ffffff`.
 * @cssprop [--dile-crud-list-border=none] - Border of the list.
 * @cssprop [--dile-crud-list-border-radius=0] - Border radius of the list. The summary bar, the first element, also gets it in its top corners.
 * @cssprop [--dile-crud-list-box-shadow=none] - Box shadow of the list.
 * @cssprop [--dile-crud-list-padding=0 0 1rem 0] - Padding of the list.
 * @cssprop --dile-crud-list-summary-background-color - Background color of the summary bar. Defaults to `--dile-primary-light-color`, then `#999`.
 * @cssprop --dile-crud-list-summary-color - Text color of the summary bar. Defaults to `--dile-on-primary-light-color`, then `#fff`.
 * @cssprop --dile-primary-light-color - Theme color used as the background of the summary bar.
 * @cssprop --dile-on-primary-light-color - Theme color used as the text color of the summary bar.
 * @cssprop [--dile-crud-list-summary-font-size=0.8rem] - Font size of the summary bar.
 * @cssprop [--dile-crud-list-summary-border-bottom=1px solid #ccc] - Bottom border of the summary bar.
 * @cssprop [--dile-crud-list-summary-padding=0.4rem 1rem] - Padding of the summary bar.
 * @cssprop [--dile-crud-list-summary-margin-bottom=0.5rem] - Space below the summary bar.
 * @cssprop [--dile-crud-list-summary-justify-content=flex-start] - `justify-content` of the summary bar from 500px. With `space-between`, the total goes to the right.
 * @cssprop [--dile-crud-list-filters-list-margin=0] - Margin of the active filters list.
 * @cssprop [--dile-crud-filters-list-margin=0 0.5rem] - Margin of the container of the active filter chips.
 * @cssprop [--dile-crud-filters-list-gap=0.5rem] - Gap between the active filter chips.
 * @cssprop --dile-crud-filter-chip-background-color - Background color of the chips of the active filters. Defaults to `--dile-chip-background-color`, then the default of `dile-chip`.
 * @cssprop --dile-crud-filter-chip-text-color - Text color of the chips of the active filters. Defaults to `--dile-chip-text-color`, then the default of `dile-chip`.
 * @cssprop --dile-crud-filter-chip-icon-color - Icon color of the chips of the active filters. Defaults to `--dile-chip-icon-color`, then the default of `dile-chip`.
 * @cssprop --dile-crud-filter-chip-border-radius - Border radius of the chips of the active filters. Defaults to `--dile-chip-border-radius`, then the default of `dile-chip`.
 * @cssprop --dile-crud-filter-chip-padding-x - Horizontal padding of the chips of the active filters. Defaults to `--dile-chip-padding-x`, then the default of `dile-chip`.
 * @cssprop --dile-crud-filter-chip-padding-y - Vertical padding of the chips of the active filters. Defaults to `--dile-chip-padding-y`, then the default of `dile-chip`.
 * @cssprop --dile-crud-filter-chip-font-size - Font size of the chips of the active filters. Defaults to `--dile-chip-font-size`, then the default of `dile-chip`.
 * @cssprop --dile-crud-filter-chip-icon-size - Icon size of the chips of the active filters. Defaults to `--dile-chip-icon-size`, then the default of `dile-chip`.
 * @cssprop --dile-crud-filter-chip-icon-separation - Space between the text and the icon of the chips of the active filters. Defaults to `--dile-chip-icon-separation`, then the default of `dile-chip`.
 * @cssprop --dile-crud-menu-background-color - Background color of the panel of the menus. Defaults to `--dile-menu-overlay-background-color`, then the default of `dile-menu-overlay`.
 * @cssprop --dile-crud-menu-color - Text color of the panel of the menus. Defaults to `--dile-menu-overlay-color`, then the default of `dile-menu-overlay`.
 * @cssprop --dile-crud-menu-border-radius - Border radius of the panel of the menus. Defaults to `--dile-menu-overlay-border-radius`, then the default of `dile-menu-overlay`.
 * @cssprop --dile-crud-menu-box-shadow - Box shadow of the panel of the menus. Defaults to `--dile-menu-overlay-box-shadow`, then the default of `dile-menu-overlay`.
 * @cssprop [--dile-crud-list-empty-padding=3rem 1rem] - Padding of the empty list message.
 * @cssprop [--dile-crud-list-empty-text-align=center] - Text alignment of the empty list message.
 * @cssprop [--dile-crud-list-empty-icon-size=1.5rem] - Size of the icon of the empty list (`icons.empty`).
 * @cssprop [--dile-crud-list-empty-icon-color=#303030] - Color of the icon of the empty list.
 * @cssprop [--dile-crud-list-empty-icon-circle-size=3rem] - Size of the circle of the icon of the empty list.
 * @cssprop [--dile-crud-list-empty-icon-background-color=#eee] - Background color of the circle of the icon of the empty list.
 * @cssprop [--dile-crud-list-empty-icon-border=none] - Border of the circle of the icon of the empty list.
 * @cssprop [--dile-crud-list-empty-title-font-size=inherit] - Font size of the title of the empty list.
 * @cssprop [--dile-crud-list-empty-title-font-weight=inherit] - Font weight of the title of the empty list.
 * @cssprop [--dile-crud-list-empty-title-color=inherit] - Color of the title of the empty list.
 * @cssprop [--dile-crud-list-empty-title-margin=1em 0] - Margin of the title of the empty list.
 * @cssprop [--dile-crud-list-empty-description-font-size=0.9rem] - Font size of the description of the empty list.
 * @cssprop [--dile-crud-list-empty-description-color=inherit] - Color of the description of the empty list.
 * @cssprop [--dile-crud-list-empty-description-margin=0 auto 1em] - Margin of the description of the empty list.
 * @cssprop [--dile-crud-list-empty-description-max-width=24rem] - Maximum width of the description of the empty list.
 * @cssprop --dile-crud-list-empty-button-background-color - Background color of the button of the empty list. Defaults to `--dile-button-background-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-empty-button-text-color - Text color of the button of the empty list. Defaults to `--dile-button-text-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-empty-button-border-width - Border width of the button of the empty list. Defaults to `--dile-button-border-width`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-empty-button-border-color - Border color of the button of the empty list. Defaults to `--dile-button-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-empty-button-border-radius - Border radius of the button of the empty list. Defaults to `--dile-button-border-radius`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-empty-button-hover-background-color - Background color on hover of the button of the empty list. Defaults to `--dile-button-hover-background-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-empty-button-hover-text-color - Text color on hover of the button of the empty list. Defaults to `--dile-button-hover-text-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-empty-button-hover-border-color - Border color on hover of the button of the empty list. Defaults to `--dile-button-hover-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-empty-button-font-size - Font size of the button of the empty list. Defaults to `--dile-button-font-size`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-empty-button-font-weight - Font weight of the button of the empty list. Defaults to `--dile-button-font-weight`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-empty-button-text-transform - Text transform of the button of the empty list. Defaults to `--dile-button-text-transform`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-empty-button-padding-y - Vertical padding of the button of the empty list. Defaults to `--dile-button-padding-y`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-empty-button-padding-x - Horizontal padding of the button of the empty list. Defaults to `--dile-button-padding-x`, then the default of `dile-button`.
 * @cssprop [--dile-crud-list-error-padding=3rem 1rem] - Padding of the load error message.
 * @cssprop [--dile-crud-list-error-text-align=center] - Text alignment of the load error message.
 * @cssprop [--dile-crud-list-error-background-color=#fff3cd] - Background color of the load error message.
 * @cssprop [--dile-crud-list-error-border=1px solid #ffc107] - Border of the load error message.
 * @cssprop [--dile-crud-list-error-border-radius=4px] - Border radius of the load error message.
 * @cssprop [--dile-crud-list-error-color=#333] - Text color of the load error message.
 * @cssprop [--dile-crud-list-error-font-size=1rem] - Font size of the load error message.
 * @cssprop [--dile-crud-list-elements-container-template-columns=minmax(0, 1fr)] - `grid-template-columns` of the container of the items.
 * @cssprop [--dile-crud-list-elements-container-gap=0] - Gap between the items.
 * @cssprop [--dile-crud-list-grid-container-margin=0 0 1rem 0] - Margin of the data grid container.
 * @cssprop [--dile-crud-data-grid-margin-top=0.25rem] - Top margin of the data grid rendered from `config.grid`.
 * @cssprop --dile-crud-data-grid-border - Border of the data grid. Defaults to `--dile-data-grid-border`, then the default of `dile-data-grid`.
 * @cssprop --dile-crud-data-grid-border-radius - Border radius of the data grid. Defaults to `--dile-data-grid-border-radius`, then the default of `dile-data-grid`.
 * @cssprop --dile-crud-data-grid-selection-width - Width of the column of the checkboxes of the data grid. Defaults to `--dile-data-grid-selection-width`, then the default of `dile-data-grid`.
 * @cssprop [--dile-crud-list-page-loading-opacity=0.5] - Opacity of the items while another page is loading.
 * @cssprop [--dile-crud-list-pagination-margin-top=1rem] - Top margin of the pagination links.
 * @cssprop --dile-on-secondary-color - Icon color of the pagination buttons. Defaults to `#fff`.
 * @cssprop --dile-secondary-color - Background color of the pagination buttons. Defaults to `#2962FF`.
 * @cssprop --dile-on-secondary-dark-color - Icon color of the pagination buttons on hover. Defaults to `#1942DF`.
 * @cssprop --dile-secondary-dark-color - Background color of the pagination buttons on hover. Defaults to `#fff`.
 * @cssprop [--dile-crud-pagination-nav-button-disabled-icon-color=#f5f5f5] - Icon color of a disabled pagination button.
 * @cssprop [--dile-crud-pagination-nav-button-disabled-background-color=#ddd] - Background color of a disabled pagination button.
 * @cssprop [--dile-crud-pagination-footer-padding=0.75rem 1rem] - Padding of the pagination footer (`customization.paginationLayout: 'footer'`).
 * @cssprop [--dile-crud-pagination-footer-background-color=transparent] - Background color of the pagination footer.
 * @cssprop [--dile-crud-pagination-footer-border-top=1px solid #ddd] - Line above the pagination footer.
 * @cssprop [--dile-crud-pagination-footer-gap=0.5rem 1rem] - Gap between the two sides of the pagination footer.
 * @cssprop [--dile-crud-pagination-footer-font-size=0.8rem] - Font size of the pagination footer.
 * @cssprop [--dile-crud-pagination-footer-font-weight=normal] - Font weight of the pagination footer.
 * @cssprop [--dile-crud-pagination-footer-color=inherit] - Text color of the pagination footer.
 * @cssprop [--dile-crud-pagination-button-size=2rem] - Width and height of the buttons of the pagination footer.
 * @cssprop [--dile-crud-pagination-button-gap=0.5rem] - Space between the page and the buttons of the pagination footer.
 * @cssprop [--dile-crud-pagination-button-border=1px solid #ccc] - Border of the buttons of the pagination footer.
 * @cssprop [--dile-crud-pagination-button-border-radius=0.25rem] - Border radius of the buttons of the pagination footer.
 * @cssprop [--dile-crud-pagination-button-background-color=transparent] - Background color of the buttons of the pagination footer.
 * @cssprop --dile-crud-pagination-button-color - Icon color of the buttons of the pagination footer. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-crud-pagination-button-icon-size=1.25rem] - Icon size of the buttons of the pagination footer.
 * @cssprop --dile-crud-pagination-button-hover-background-color - Background color of the buttons of the pagination footer on hover. Defaults to a 6% tint of `--dile-on-background-color` (`#303030`).
 * @cssprop [--dile-crud-pagination-button-disabled-opacity=0.4] - Opacity of the disabled buttons of the pagination footer.
 * @cssprop [--dile-crud-pagination-button-focus-outline-color=#2563eb] - Outline color of the focused pagination button.
 * @cssprop --dile-crud-select-all-background-color - Background color of the "select all" button. Defaults to `--dile-button-background-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-select-all-text-color - Text color of the "select all" button. Defaults to `--dile-button-text-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-select-all-border-width - Border width of the "select all" button. Defaults to `--dile-button-border-width`, then the default of `dile-button`.
 * @cssprop --dile-crud-select-all-border-color - Border color of the "select all" button. Defaults to `--dile-button-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-select-all-border-radius - Border radius of the "select all" button. Defaults to `--dile-button-border-radius`, then the default of `dile-button`.
 * @cssprop --dile-crud-select-all-hover-background-color - Background color of the "select all" button on hover. Defaults to `--dile-button-hover-background-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-select-all-hover-text-color - Text color of the "select all" button on hover. Defaults to `--dile-button-hover-text-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-select-all-hover-border-color - Border color of the "select all" button on hover. Defaults to `--dile-button-hover-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-select-all-font-size - Font size of the "select all" button. Defaults to `--dile-crud-list-options-font-size`, then `1rem`.
 * @cssprop --dile-crud-select-all-font-weight - Font weight of the "select all" button. Defaults to `--dile-crud-list-options-font-weight`, then `bold`.
 * @cssprop --dile-crud-select-all-padding-y - Vertical padding of the "select all" button. Defaults to `--dile-crud-list-options-padding-y`, then `0.5rem`.
 * @cssprop --dile-crud-select-all-padding-x - Horizontal padding of the "select all" button. Defaults to `--dile-crud-list-options-padding-x`, then `0.8rem`.
 * @cssprop --dile-crud-select-all-arrow-size - Size of the arrow of the "select all" button. Defaults to `--dile-crud-select-all-checkbox-size`, then `1.5rem`.
 * @cssprop --dile-crud-select-all-checkbox-color - Color of the checkbox icon of the "select all" button. Defaults to `--dile-button-icon-color`, then `--dile-on-primary-color`, then `#ffffff`.
 * @cssprop [--dile-crud-select-all-checkbox-size=1.5rem] - Size of the checkbox icons of the "select all" menu.
 * @cssprop --dile-crud-select-all-overlay-checkbox-color - Color of the checkbox icons of the "select all" menu options. Defaults to `--dile-crud-menu-color`, then `--dile-menu-overlay-color`, then `#303030`.
 * @cssprop [--dile-crud-select-all-overlay-checkbox-disabled-color=#c0c0c0] - Icon color of the disabled options of the "select all" menu.
 * @cssprop [--dile-crud-select-all-limit-font-size=0.8rem] - Font size of the message below an option over the batch limit.
 * @cssprop [--dile-crud-select-all-limit-color=inherit] - Color of the message below an option over the batch limit.
 * @cssprop [--dile-crud-select-all-separator-color=#ddd] - Color of the line above the "Clear selection" option.
 * @cssprop [--dile-crud-select-all-focus-outline-color=#2563eb] - Outline color of the focused option of the "select all" menu.
 * @cssprop [--dile-crud-list-options-font-size=1rem] - Font size of the "Select" button.
 * @cssprop [--dile-crud-list-options-font-weight=bold] - Font weight of the "Select" button.
 * @cssprop [--dile-crud-list-options-text-transform=none] - Text transform of the "Select" button.
 * @cssprop [--dile-crud-list-options-letter-spacing=0] - Letter spacing of the "Select" button.
 * @cssprop [--dile-crud-list-options-padding-y=0.5rem] - Vertical padding of the "Select" button.
 * @cssprop [--dile-crud-list-options-padding-x=0.8rem] - Horizontal padding of the "Select" button.
 */
export class DileCrudList extends DileI18nMixin(DileLoading(LitElement)) {
    static styles = [
        loadingStyles,
        css`
            :host {
                display: block;
                padding: var(--dile-crud-list-padding, 0 0 1rem 0);
                background-color: var(--dile-crud-list-background-color, var(--dile-background-color, #ffffff));
                border: var(--dile-crud-list-border, none);
                border-radius: var(--dile-crud-list-border-radius, 0);
                box-shadow: var(--dile-crud-list-box-shadow, none);
            }
            
            .prev-summary {
                display: flex;
                flex-direction: column;
                background-color: var(--dile-crud-list-summary-background-color, var(--dile-primary-light-color, #999));
                color: var(--dile-crud-list-summary-color, var(--dile-on-primary-light-color, #fff));
                font-size: var(--dile-crud-list-summary-font-size, 0.8rem);
                margin-bottom: var(--dile-crud-list-summary-margin-bottom, 0.5rem);
                /* Instead of overflow: hidden in the host, which would cut the select all menu */
                border-radius: var(--dile-crud-list-border-radius, 0) var(--dile-crud-list-border-radius, 0) 0 0;
                border-bottom: var(--dile-crud-list-summary-border-bottom, 1px solid #ccc);
                padding: var(--dile-crud-list-summary-padding, 0.4rem 1rem);
                line-height: 1.2rem;
            }
            dile-crud-select-all {
                margin: 0.3rem 0.2rem 0.4rem 0;
            }
            dile-crud-filters-list {
                margin: var(--dile-crud-list-filters-list-margin, 0);
            }

            .empty {
                padding: var(--dile-crud-list-empty-padding, 3rem 1rem);
                text-align: var(--dile-crud-list-empty-text-align, center);
                /* The outer values, read here because the rule below sets the same properties on dile-button */
                --_outer-button-background-color: var(--dile-button-background-color);
                --_outer-button-text-color: var(--dile-button-text-color);
                --_outer-button-border-width: var(--dile-button-border-width);
                --_outer-button-border-color: var(--dile-button-border-color);
                --_outer-button-border-radius: var(--dile-button-border-radius);
                --_outer-button-hover-background-color: var(--dile-button-hover-background-color);
                --_outer-button-hover-text-color: var(--dile-button-hover-text-color);
                --_outer-button-hover-border-color: var(--dile-button-hover-border-color);
                --_outer-button-font-size: var(--dile-button-font-size);
                --_outer-button-font-weight: var(--dile-button-font-weight);
                --_outer-button-text-transform: var(--dile-button-text-transform);
                --_outer-button-padding-y: var(--dile-button-padding-y);
                --_outer-button-padding-x: var(--dile-button-padding-x);
            }
            .empty dile-button {
                --dile-button-background-color: var(--dile-crud-list-empty-button-background-color, var(--_outer-button-background-color));
                --dile-button-text-color: var(--dile-crud-list-empty-button-text-color, var(--_outer-button-text-color));
                --dile-button-border-width: var(--dile-crud-list-empty-button-border-width, var(--_outer-button-border-width));
                --dile-button-border-color: var(--dile-crud-list-empty-button-border-color, var(--_outer-button-border-color));
                --dile-button-border-radius: var(--dile-crud-list-empty-button-border-radius, var(--_outer-button-border-radius));
                --dile-button-hover-background-color: var(--dile-crud-list-empty-button-hover-background-color, var(--_outer-button-hover-background-color));
                --dile-button-hover-text-color: var(--dile-crud-list-empty-button-hover-text-color, var(--_outer-button-hover-text-color));
                --dile-button-hover-border-color: var(--dile-crud-list-empty-button-hover-border-color, var(--_outer-button-hover-border-color));
                --dile-button-font-size: var(--dile-crud-list-empty-button-font-size, var(--_outer-button-font-size));
                --dile-button-font-weight: var(--dile-crud-list-empty-button-font-weight, var(--_outer-button-font-weight));
                --dile-button-text-transform: var(--dile-crud-list-empty-button-text-transform, var(--_outer-button-text-transform));
                --dile-button-padding-y: var(--dile-crud-list-empty-button-padding-y, var(--_outer-button-padding-y));
                --dile-button-padding-x: var(--dile-crud-list-empty-button-padding-x, var(--_outer-button-padding-x));
            }
            .empty-icon {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                box-sizing: border-box;
                width: var(--dile-crud-list-empty-icon-circle-size, 3rem);
                height: var(--dile-crud-list-empty-icon-circle-size, 3rem);
                border: var(--dile-crud-list-empty-icon-border, none);
                border-radius: 50%;
                background-color: var(--dile-crud-list-empty-icon-background-color, #eee);
                --dile-icon-size: var(--dile-crud-list-empty-icon-size, 1.5rem);
                --dile-icon-color: var(--dile-crud-list-empty-icon-color, #303030);
            }
            .empty-title {
                margin: var(--dile-crud-list-empty-title-margin, 1em 0);
                font-size: var(--dile-crud-list-empty-title-font-size, inherit);
                font-weight: var(--dile-crud-list-empty-title-font-weight, inherit);
                color: var(--dile-crud-list-empty-title-color, inherit);
            }
            .empty-description {
                max-width: var(--dile-crud-list-empty-description-max-width, 24rem);
                margin: var(--dile-crud-list-empty-description-margin, 0 auto 1em);
                font-size: var(--dile-crud-list-empty-description-font-size, 0.9rem);
                color: var(--dile-crud-list-empty-description-color, inherit);
            }

            .error {
                padding: var(--dile-crud-list-error-padding, 3rem 1rem);
                text-align: var(--dile-crud-list-error-text-align, center);
                background-color: var(--dile-crud-list-error-background-color, #fff3cd);
                border: var(--dile-crud-list-error-border, 1px solid #ffc107);
                border-radius: var(--dile-crud-list-error-border-radius, 4px);
                color: var(--dile-crud-list-error-color, #333);
            }

            .error p {
                margin: 0 0 1rem 0;
                font-size: var(--dile-crud-list-error-font-size, 1rem);
            }
            
            @media(min-width: 500px) {
                .prev-summary {
                    flex-direction: row;
                    align-items: center;
                    justify-content: var(--dile-crud-list-summary-justify-content, flex-start);
                }
                dile-crud-select-all {
                    margin: 0.2rem 0.6rem 0.2rem 0;
                }
            }
            .elements-container {
                display: grid;
                grid-template-columns: var(--dile-crud-list-elements-container-template-columns, minmax(0, 1fr));
                gap: var(--dile-crud-list-elements-container-gap, 0);
            }
            .page-loading {
                opacity: var(--dile-crud-list-page-loading-opacity, 0.5);
                pointer-events: none;
            }
            .grid-container {
                display: block;
                margin: var(--dile-crud-list-grid-container-margin, 0 0 1rem 0);
                --_outer-grid-border: var(--dile-data-grid-border);
                --_outer-grid-border-radius: var(--dile-data-grid-border-radius);
                --_outer-grid-selection-width: var(--dile-data-grid-selection-width);
            }
            /* The grid itself can be in the shadow root of a custom config.templates.grid */
            .grid-container > * {
                --dile-data-grid-border: var(--dile-crud-data-grid-border, var(--_outer-grid-border));
                --dile-data-grid-border-radius: var(--dile-crud-data-grid-border-radius, var(--_outer-grid-border-radius));
                --dile-data-grid-selection-width: var(--dile-crud-data-grid-selection-width, var(--_outer-grid-selection-width));
            }
        `
    ];

    static get properties() {
      return {
        /** Resource configuration object (see the resource config docs of `@dile/crud`). */
        config: { type: Object },
        /** Records of the current page, as received from the API. */
        elements: { type: Array },
        /** Pagination data of the last response: `{ nextPage, prevPage, currentPage }`. */
        paginationData: { type: Object },
        /** Total number of items of the listing. `undefined` while loading. */
        numItems: { type: Number },
        /** Number of items per page. `config.pageSize.initial` overrides it on the first render. */
        pageSize: { type: Number },
        /** Search keyword sent to the API. */
        keyword: { type: String },
        /** Whether one of the "select all" options (page or all matching) is active. */
        isSelectAllActive: { type: Boolean },
        /** Maximum number of ids accepted by the server, from the last listing response (`responseAdapter.getMaxIds()`). */
        maxIds: { type: Number },
        /**
         * Current sort, as `{ sortField, sortDirection }`. When not set before the first render, it is
         * initialized from `config.sort.initialSortField` and `config.sort.initialSortDirection` (default `"desc"`).
         */
        sort: { type: Object },
        /** Ids of the selected items, for batch actions. */
        actionIds: { type: Array },
        /** Filters applied to the listing (the `availableFilters` objects with their `value` and `active`). */
        filters: { type: Array },
        /** Parent resource that scopes the listed records, sent with `relationId`. Changing it reloads the list from the first page. */
        belongsTo: { type: String },
        /** Id of the parent resource (`belongsTo`). Changing it reloads the list from the first page. */
        relationId: { type: String },
        /** Prevents the first load of data on startup, so the loading is managed manually with `refresh()`. */
        disableLoadOnStart: { type: Boolean },
        /** Error `detail` of the last failed load. While set, an error message with a retry button is shown. The next successful load clears it. */
        listError: { type: Object },
        /**
         * `"item"` or `"grid"`. Decides what renders only when both a grid (`config.grid.columns` or
         * `config.templates.grid`) and `config.templates.item` are configured.
         */
        viewMode: { type: String },
        /** Hides the active filters and the total of items, because another element shows them with the data of `crud-list-summary-changed`. The "select all" menu is kept. */
        hideSummary: { type: Boolean },
        // Another page is being requested: the current items stay visible until it arrives.
        _loadingPage: { type: Boolean, state: true },
      };
    }

    constructor() {
        super();
        this.paginationData = {};
        this.elements = [];
        this.pageSize = 10;
        this.keyword = '';
        this.actionIds = [];
        this.filters = [];
        /** @private */
        this.delayTime = 200;
        /** @private */
        this.delayTimer = null;
        this.isSelectAllActive = false;
        this.maxIds = null;
        this.loading = true;
        this.disableLoadOnStart = false;
        this.listError = null;
        this.viewMode = 'item';
        this.hideSummary = false;
        this._loadingPage = false;
    }

    firstUpdated() {
        this.pageSize = this.config.pageSize?.initial ?? this.pageSize;
        this.elservice = this.shadowRoot.getElementById('elservice');
        this.ajaxgetallids = this.shadowRoot.getElementById('ajaxgetallids');

        const activeFilters = (this.config?.availableFilters || []).filter(filter => filter.active);
        if (activeFilters.length > 0) {
            this.filters = activeFilters;
        }

        this.applyInitialSort();

        if(!this.disableLoadOnStart) {
            this.updateComplete.then( () => this.refresh()); 
        }
    }

    // Takes the initial sort from config.sort.initialSortField / initialSortDirection so the
    // first request is already sorted. It must not depend on <dile-crud-sort-form> echoing
    // its initial value (that echo is intentionally ignored since 2.10.8). The 'desc'
    // default matches the one DileCrud uses when rendering the sort-form. A sort set from
    // outside before firstUpdated wins. No request or crud-list-sort-changed is dispatched.
    /** @private Sets the initial sort from `config.sort`. */
    applyInitialSort() {
        const initialSortField = this.config?.sort?.initialSortField;
        if (this.sort || !initialSortField) {
            return;
        }
        this.sort = {
            sortField: initialSortField,
            sortDirection: this.config.sort.initialSortDirection || 'desc',
        };
        // Also set it on the service right away (not only via the template binding), so a
        // manual refresh() issued before the next render already includes it.
        this.elservice.sort = this.sort;
    }

    willUpdate(changedProperties) {
        if (this.hasUpdated && (changedProperties.has('belongsTo') || changedProperties.has('relationId'))) {
            this.refresh({ resetPage: true });
        }
    }

    updated(changedProperties) {
        super.updated?.(changedProperties);
        if (['numItems', 'pageSize', 'keyword', 'filters'].some(name => changedProperties.has(name))) {
            this._dispatchSummary();
        }
    }

    /** @private Dispatches `crud-list-summary-changed`. The filters are copied because their objects are updated in place. */
    _dispatchSummary() {
        this.dispatchEvent(new CustomEvent('crud-list-summary-changed', {
            detail: {
                numItems: this.numItems,
                pageSize: this.pageSize,
                keyword: this.keyword,
                filters: [...this.filters],
            }
        }));
    }

    render() {
        return html`
            ${this.ajaxTemplate}

            ${this.countSummaryTemplate}

            ${this.hideSummary ? '' : this.filterListTemplate}

            ${this.listError
                ? this.errorTemplate
                : this.loading 
                    ? this.loadingTemplate 
                    : this.elements.length == 0
                        ? html`
                            ${this.emptyTemplate}
                            ${this.hasPaginationFooter ? this.paginationTemplate : ''}
                        `
                        : html`
                            <div class="${this._loadingPage ? 'page-loading' : ''}" aria-busy="${this._loadingPage}">
                                ${this.elementsTemplate}
                            </div>
                            ${this.config.customization?.hidePageReport ? '' : this.paginationTemplate}
                        `
            }
        `;
    }

    /** @private Whether the pagination is a footer, which is also shown in an empty list. */
    get hasPaginationFooter() {
        const { paginationLayout, hidePageReport } = this.config.customization ?? {};
        return paginationLayout === 'footer' && !hidePageReport;
    }

    /** @private Template of the active filters list. */
    get filterListTemplate() {
        return html`
            <dile-crud-filters-list
                keyword="${this.keyword}"
                .filters="${this.filters}"
                .language=${this.language}
            ></dile-crud-filters-list>
        `
    }

    /** @private Template of the summary bar. */
    get countSummaryTemplate() {
        const { hideCountSummary, hideCheckboxSelection } = this.config.customization ?? {};
        // Without the total, the bar only has the select all menu
        const isEmpty = this.hideSummary && hideCheckboxSelection;
        return hideCountSummary || isEmpty ? '' : html`
            <div class="prev-summary">
                ${this.config.customization.hideCheckboxSelection
                  ? ''
                  : html`
                    <dile-crud-select-all 
                        @crud-select-all=${this.crudSelectAll}
                        pageSize=${this.pageSize}
                        numItems=${this.numItems}
                        ?disablePagination=${this.config.customization?.disablePagination}
                        language="${this.language}"
                        .maxBatchActionItems=${this.batchLimit}
                        .selectedCount=${this.actionIds.length}
                        .arrowIcon=${this.config.icons?.selectAllArrow ?? 'material.arrow-drop-down'}
                    ></dile-crud-select-all>
                  `
                }
                ${this.hideSummary ? '' : html`<span>${countSummaryText(this.config, this.translations, this)}</span>`}
            </div>
        `
    }

    /** @private Template of the data service and the ajax element of the ids request. */
    get ajaxTemplate() {
        return html`
            <dile-crud-list-service
                id="elservice"
                .config=${this.config}
                .filters=${this.filters}
                pageSize=${this.pageSize}
                .keyword=${this.keyword}
                .sort=${this.sort}
                belongsTo=${this.belongsTo}
                relationId=${this.relationId}
                @crud-list-get-success=${this.getSuccess}
                @crud-list-data-error=${this.onListError}
                language="${this.language}"
            ></dile-crud-list-service>
            <dile-ajax
                id="ajaxgetallids"
                method="get"
                url="${this.allIdsUrl}"
                @ajax-success="${this.doSuccessGetIds}"
                @ajax-error="${this.doErrorGetIds}"
                language="${this.language}"
            ></dile-ajax>
        `;
    }

    /** @private Template of the empty list message. */
    get emptyTemplate() {
        const { customization, labels, icons } = this.config;
        const numFilters = this.numActiveFilters;
        const showClearFilters = customization.showEmptyClearFilters && numFilters > 0;
        const title = (numFilters > 0 && labels?.emptyFilteredTitle)
            || (showClearFilters ? this.translations.empty_filtered_list : labels?.emptyTitle || this.translations.empty_list);
        const description = numFilters > 0 ? labels?.emptyFilteredDescription : labels?.emptyDescription;
        return html`
            <div class="empty">
                ${icons?.empty ? html`<div class="empty-icon"><dile-icon .icon=${icons.empty} aria-hidden="true"></dile-icon></div>` : ''}
                <p class="empty-title">${title}</p>
                ${description ? html`<p class="empty-description">${description}</p>` : ''}
                ${showClearFilters
                    ? html`
                        <p>
                            <dile-button class="clear-filters" @click=${this.dispatchClearFilters}>
                                ${labels?.clearFiltersAction || this.translations.clear_filters_label(numFilters)}
                            </dile-button>
                        </p>
                      `
                    : this.emptyInsertTemplate
                }
            </div>
        `;
    }

    /** @private Number of filters the user can remove, with the keyword: the ones with a chip. */
    get numActiveFilters() {
        return this.filters.filter(filter => filter.active && !filter.hidden).length + (this.keyword ? 1 : 0);
    }

    /** @private Dispatches `crud-list-clear-filters`. */
    dispatchClearFilters() {
        this.dispatchEvent(new CustomEvent('crud-list-clear-filters', {
            bubbles: true,
            composed: true,
        }));
    }

    /** @private Template of the insert button of the empty list. */
    get emptyInsertTemplate() {
        return html`
                ${this.config.customization.disableInsert || this.config.customization?.hideEmptyInsertButton
                    ? ''
                    : html`
                        <p>
                            <dile-button @click=${this.dispatchInsertRequest}>
                                ${this.insertLabelComputed(this.config.labels.insertAction, this.translations)}
                            </dile-button>
                        </p>
                      `
                }
        `;
    }

    /** @private Template of the load error message. */
    get errorTemplate() {
        return html`
            <div class="error">
                <p>${this.translations.list_load_error}</p>
                <p>
                    <dile-button @click=${this.retryLoadList}>
                        ${this.translations.retry_label}
                    </dile-button>
                </p>
            </div>
        `;
    }

    /** @private Returns the label of the insert button. */
    insertLabelComputed(label, translations) {
        return label ? label : translations?.insert_label ? translations.insert_label : 'Insert';
    }

    /** @private Template of the items or the grid. */
    get elementsTemplate() {
        // When both a grid and an item view are configured, the item template is
        // shown by default and the grid is only rendered once the user switches
        // view via dile-crud's navActionsTemplate (see listViewMode.js).
        const showGrid = hasGridView(this.config) && (!hasItemView(this.config) || this.viewMode === 'grid');

        if (showGrid && this.config?.templates?.grid && typeof this.config.templates.grid === 'function') {
            return html`
                <div
                    class="grid-container"
                    @item-checkbox-changed=${this.onItemsCheckboxChanged}
                    @dile-data-grid-item-selected=${this.onGridItemSelected}
                    @dile-data-grid-sort=${this.onGridSort}
                >
                    ${this.config.templates.grid(this.elements, this.actionIds, this.config, this.sort)}
                </div>
            `;
        }
        if (showGrid && this.config?.grid?.columns && Array.isArray(this.config.grid.columns)) {
            return html`
                <div
                    class="grid-container"
                    @item-checkbox-changed=${this.onItemsCheckboxChanged}
                    @dile-data-grid-item-selected=${this.onGridItemSelected}
                    @dile-data-grid-sort=${this.onGridSort}
                >
                    <dile-crud-data-grid
                        .items=${this.elements}
                        .selectedIds=${this.actionIds}
                        .config=${this.config}
                        .sort=${this.sort}
                        .language=${this.language}
                    ></dile-crud-data-grid>
                </div>
            `;
        }
        return html`
            <div class="elements-container">
                ${this.elements.map(element => html`
                    <dile-crud-list-item 
                        .item=${element}
                        .config=${this.config}
                        .language=${this.language}
                        itemId="${this.computeItemId(element)}"
                        .actionIds="${this.actionIds}"
                        ?disableEdit=${!this.isItemEditable(element)}
                        ?disableDelete=${!this.isItemDeletable(element)}
                        ?disableRestore=${this.config?.customization?.disableRestore || this.config?.customization?.disableListActions}
                        ?hideCheckboxSelection="${this.config?.customization?.hideCheckboxSelection}"
                        @item-checkbox-changed=${this.onItemsCheckboxChanged}
                        ?isDeleted=${element.deleted_at}
                    >
                        ${this.config.templates.item(element)}
                    </dile-crud-list-item>
                `)}
            </div>
        `;
    }

    /** @private Stores the received records. */
    getSuccess(e) {
        this.loading = false;
        this._loadingPage = false;
        this.listError = null;
        this.elements = e.detail.elements;
        this._restoreSortFocus();
        this.numItems = e.detail.numItems;
        this.paginationData = e.detail.paginationData;
        this.maxIds = e.detail.maxIds ?? null;
        this.dispatchEvent(new CustomEvent('crud-list-batch-limit-changed', {
            bubbles: true,
            composed: true,
            detail: { limit: this.batchLimit }
        }));
    }

    /**
     * Maximum number of items a batch action can receive: the lower of
     * config.maxBatchActionItems and the maxIds sent by the server with the listing.
     */
    get batchLimit() {
        const limits = [this.config?.maxBatchActionItems, this.maxIds]
            .filter(limit => Number.isFinite(limit));
        return limits.length ? Math.min(...limits) : undefined;
    }

    /**
     * Returns the id of a record, with `config.computeItemId`.
     * @param {object} element - The record.
     * @returns {string|number}
     */
    computeItemId(element) {
        return this.config.computeItemId(element);
    }

    /**
     * Whether a record can be edited, from `config.customization` and `config.isItemEditable`.
     * @param {object} element - The record.
     * @returns {boolean}
     */
    isItemEditable(element) {
        const isGloballyDisabled = this.config?.customization?.disableListActions || this.config?.customization?.disableEdit;
        const isItemEditable = this.config?.isItemEditable(element) ?? true;
        return !isGloballyDisabled && isItemEditable;
    }

    /**
     * Whether a record can be deleted, from `config.customization` and `config.isItemDeletable`.
     * @param {object} element - The record.
     * @returns {boolean}
     */
    isItemDeletable(element) {
        const isGloballyDisabled = this.config?.customization?.disableListActions || this.config?.customization?.disableDelete;
        const isItemDeletable = this.config?.isItemDeletable(element) ?? true;
        return !isGloballyDisabled && isItemDeletable;
    }

    /** @private URL of the request of all the ids. */
    get allIdsUrl() {
        return `${this.config.endpoint}/allids`;
    }

    /** @private Template of the pagination links. */
    get paginationTemplate() {
        if(! this.config.customization?.disablePagination) {
          return html`
            <dile-crud-list-pagination-links
                  .paginationData=${this.paginationData}
                  numItems="${this.numItems}"
                  pageSize="${this.pageSize}"
                  ?loading=${this._loadingPage}
                  .shownItems=${this.elements.length}
                  .config=${this.config}
                  @crud-pagination-prev=${this.goPrev}
                  @crud-pagination-next=${this.goNext}
                  language="${this.language}"
            ></dile-crud-list-pagination-links>
          `
        }
    } 

    /** @private Dispatches `insert-requested`. */
    dispatchInsertRequest() {
        this.dispatchEvent(new CustomEvent('insert-requested', {
            bubbles: true,
            composed: true,
        }));
    }

    /** Loads the next page. The current items stay visible, dimmed, until it arrives. Does nothing while another page is loading. */
    goNext() {
        if (this._loadingPage) {
            return;
        }
        this._loadingPage = Boolean(this.elservice.goNext());
    }

    /** Loads the previous page. The current items stay visible, dimmed, until it arrives. Does nothing while another page is loading. */
    goPrev() {
        if (this._loadingPage) {
            return;
        }
        this._loadingPage = Boolean(this.elservice.goPrev());
    }

    /**
     * Reloads the list from the API. Keeps the current page unless `resetPage` is `true`.
     * @param {object} [options]
     * @param {boolean} [options.resetPage=false] - Reload from the first page.
     */
    refresh({ resetPage = false } = {}) {
        this.dispatchEvent(new CustomEvent('crud-list-refresh', {
            bubbles: true,
            composed: true,
        }));
        this.loading = true;
        this.numItems = undefined;
        if (this.isSelectAllActive) {
            this.shadowRoot.querySelector('dile-crud-select-all').reset();
        }
        resetPage ? this.elservice.cleanAndRefresh() : this.elservice.refresh();
    }    

    /**
     * Sets the search keyword and reloads the list from the first page.
     * @param {string} keyword
     */
    setKeyword(keyword) {
        this.loading = true;
        this.keyword = keyword;
        this.elservice.setKeyword(keyword);
    }

    /**
     * Sets the sort, reloads the list from the first page and dispatches `crud-list-sort-changed`.
     * @param {{sortField: string, sortDirection: string}} sortObject
     */
    setSort(sortObject) {
        this.loading = true;
        this.sort = sortObject;
        this.elservice.setSort(sortObject);
        this.dispatchEvent(new CustomEvent('crud-list-sort-changed', {
            bubbles: true,
            composed: true,
            detail: sortObject,
        }));
    }

    /** @private Sorts the list from a grid header click. */
    onGridSort(e) {
        // The grid is removed while the list loads: remember the header to give it back the focus
        const grid = e.composedPath()[0];
        this._sortFocusField = grid?.shadowRoot?.activeElement ? e.detail?.column?.field : null;
        if (e.detail?.field) {
            this.setSort({
                sortField: e.detail.field,
                sortDirection: e.detail.direction || 'asc',
            });
        } else {
            this.setSort({
                sortField: null,
                sortDirection: null,
            });
        }
    }

    /**
     * Sets the page size and reloads the list from the first page.
     * @param {number|string} size - The page size. A string (like the `detail` of `page-size-changed`) is converted to a number.
     */
    setPageSize(size) {
        size = Number(size);
        this.loading = true;
        this.pageSize = size;
        this.elservice.setPageSize(size);
    }

    /**
     * Re-renders the active filters chips without reloading the list
     * (e.g. when the label of a select_ajax filter value becomes known).
     */
    refreshFiltersList() {
        this.shadowRoot.querySelector('dile-crud-filters-list')?.requestUpdate();
        this._dispatchSummary();
    }

    /**
     * Sets the filters and reloads the list from the first page.
     * @param {Array} filters
     */
    setFilters(filters) {
        this.loading = true;
        this.filters = filters;
        this.elservice.setFilters(filters);
    }

    /** @private Handles the options of the select all menu. */
    crudSelectAll(e) {
        this.isSelectAllActive = e.detail.pageChecked || e.detail.allChecked;
        if (e.detail.pageChecked) {
            this.dispactSelectAll(this.getPageIds());
        } else if (e.detail.allChecked) {
            this.getAllIds();
        } else if (!e.detail.pageChecked && !e.detail.allChecked) {
            this.dispactSelectAll([]);
        }
    }

    /** @private Sets the selected ids and dispatches `crud-list-all-ids-selected`. */
    dispactSelectAll(ids) {
        this.actionIds = ids;
        this.dispatchEvent(new CustomEvent('crud-list-all-ids-selected', {
            bubbles: true,
            composed: true,
            detail: {
                ids
            }
        }));
    }

    /**
     * Returns the ids of the records of the current page.
     * @returns {Array}
     */
    getPageIds() {
        return this.elements.map(element => this.config.computeItemId(element));
    }

    /**
     * Selects the ids of all the matching records. With pagination, it requests them to `${endpoint}/allids`
     * with the keyword, filters, sort and `belongsTo` / `relationId` of the list.
     */
    getAllIds() {
      if(this.config.customization?.disablePagination) {
        let ids = this.elements.map(item => this.config.computeItemId(item));
        this.dispactSelectAll(ids);
      } else {
        let data = {
            keyword: this.keyword,
            filters: this.filters.map(filterToRequest),
        }
        // The server applies the same order as the listing, in case it truncates the ids
        if (this.sort?.sortField) {
            data.sortField = this.sort.sortField;
        }
        if (this.sort?.sortDirection) {
            data.sortDirection = this.sort.sortDirection;
        }
        if (this.belongsTo && this.relationId) {
            data.belongsTo = this.belongsTo;
            data.relationId = this.relationId;
        }
        data = this.config.requestAdapter.adaptIdsRequestData(data);
        this.ajaxgetallids.data = data;
        this.ajaxgetallids.generateRequest();
      }
    }

    /** @private Selects the received ids when their number matches the listing. */
    doSuccessGetIds(e) {
        this.config.responseAdapter.setResponse(e.detail);
        const ids = this.config.responseAdapter.getIds();
        // A different number means the list changed (or the server truncated the ids):
        // selecting them would apply actions to items the user didn't see.
        if (!Array.isArray(ids) || ids.length !== this.numItems) {
            this.selectAllFailed(this.translations.select_all_count_changed);
            this.refresh();
            return;
        }
        this.dispactSelectAll(ids);
    }

    /** @private Handles the error of the ids request. */
    doErrorGetIds(e) {
        this.selectAllFailed(e.detail?.message || this.translations.select_all_error);
    }

    /** @private Resets the select all menu and dispatches `crud-select-all-error`. */
    selectAllFailed(msg) {
        this.shadowRoot.querySelector('dile-crud-select-all')?.reset();
        this.dispatchEvent(new CustomEvent('crud-select-all-error', {
            bubbles: true,
            composed: true,
            detail: { msg }
        }));
    }

    /** @private Resets the select all menu when an item is unchecked. */
    onItemsCheckboxChanged(e) {
        if (!e.detail.checked && this.isSelectAllActive) {
            this.shadowRoot.querySelector('dile-crud-select-all').resetWithoutDispatch();
        }
    }

    /**
     * @private Translates the selection of a row of `dile-data-grid` to the `item-checkbox-changed`
     * event of the CRUD, so `dile-crud` keeps `actionIds` in sync.
     */
    onGridItemSelected(e) {
        const detail = { checked: e.detail.checked, itemId: e.detail.itemId };
        this.onItemsCheckboxChanged({ detail });
        this.dispatchEvent(new CustomEvent('item-checkbox-changed', {
            bubbles: true,
            composed: true,
            detail,
        }));
    }

    /** @private Stores the load error. */
    onListError(e) {
        this.loading = false;
        this._loadingPage = false;
        this._sortFocusField = null;
        this.listError = e.detail;
    }

    /**
     * @private After sorting from a grid header, moves the focus back to that header in the new grid,
     * unless the user has moved it somewhere else in the meantime.
     */
    async _restoreSortFocus() {
        const field = this._sortFocusField;
        this._sortFocusField = null;
        if (!field) {
            return;
        }
        await this.updateComplete;
        const grid = await findDataGrid(this.shadowRoot.querySelector('.grid-container'));
        if (grid?.focusSortHeader && [null, document.body].includes(document.activeElement)) {
            grid.focusSortHeader(field);
        }
    }

    /** @private Clears the error and reloads the list. */
    retryLoadList() {
        this.listError = null;
        this.refresh();
    }
}
