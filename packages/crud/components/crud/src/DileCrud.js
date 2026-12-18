import { LitElement, html, css } from 'lit';
import '@dile/ui/components/input/input-search.js';
import '@dile/ui/components/nav/nav.js';
import '@dile/ui/components/select/select.js';
import '@dile/ui/components/modal/modal.js';
import '@dile/ui/components/modal/modal-help.js';
import '@dile/ui/components/icon/icon.js';
import '@dile/ui/components/button/button.js';
import '@dile/ui/components/segmented-control/segmented-control.js';
import '../../item-delete/crud-item-delete.js';
import '../../item-restore/crud-item-restore.js';
import '../../list/crud-list.js';
import '../../ui/crud-sort-form.js';
import '../../ui/crud-page-size.js';
import '../../ui/crud-filters.js';
import '../../ui/crud-filters-inline.js';
import '../../ui/crud-filters-list.js';
import '../../insert/crud-insert.js';
import '../../update/crud-update.js';
import '../../action/crud-actions.js';
import '../../action/crud-delete-action.js';
import '../../action/crud-single-action-dispatcher.js';
import { formStyles } from '../../../styles/form-styles.js';
import { DileCrudMixin } from '../../../lib/DileCrudMixin.js';
import { crudStyles } from '../../../styles/crud-styles.js';
import '@dile/iconlib/material-icons/add.js';
import '@dile/iconlib/material-icons/apps.js';
import '@dile/iconlib/material-icons/list.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import { countSummaryText } from '../../../lib/countSummaryText.js';
import { canSwitchListView } from '../../../lib/listViewMode.js';

/**
 * Complete CRUD for a REST resource, driven by a `config` object (resource config): list with
 * pagination, filters, sort and keyword search, insert and update in modals, delete, restore and
 * batch actions on the selected items. It combines `dile-crud-list`, `dile-crud-insert`,
 * `dile-crud-update`, `dile-crud-item-delete`, `dile-crud-actions` and others, so their bubbling
 * events can be heard on `dile-crud` too.
 *
 * @fires crud-item-insert - When the insert operation starts (insert button or `openInsert()`), before the insert modal opens or the insert handler runs. No `detail`. Bubbles and is composed.
 * @fires crud-action-requested - From the inner actions component, when the user opens an action form. `detail`: `{ action }`. Bubbles and is composed.
 * @fires crud-action-start - From the inner actions component, when an action is sent. `detail`: `{ action, actionIds }`. Bubbles and is composed.
 * @fires crud-action-success - From the inner actions component, when an action succeeds. `detail`: `{ msg, action, data }`. Bubbles and is composed.
 * @fires crud-action-error - From the inner actions component, when an action fails on the server. `detail`: `{ msg, errors }`. Bubbles and is composed.
 * @fires crud-action-invalid - From the inner actions component, when an action form is not valid. `detail`: `{ action, errors }`. Bubbles and is composed.
 * @cssprop [--dile-crud-h1-font-size=1.5rem] - Font size of the title.
 * @cssprop [--dile-crud-h1-font-weight=bold] - Font weight of the title.
 * @cssprop [--dile-crud-h1-margin=0 0 1rem 0] - Margin of the title.
 * @cssprop [--dile-crud-h1-color=inherit] - Color of the title.
 * @cssprop [--dile-crud-h1-line-height=inherit] - Line height of the title.
 * @cssprop [--dile-crud-h1-letter-spacing=inherit] - Letter spacing of the title.
 * @cssprop [--dile-crud-header-margin-bottom=0.5rem] - Space below the header.
 * @cssprop [--dile-crud-subheading-font-size=1rem] - Font size of the subheading.
 * @cssprop [--dile-crud-subheading-font-weight=normal] - Font weight of the subheading.
 * @cssprop [--dile-crud-subheading-color=inherit] - Color of the subheading.
 * @cssprop [--dile-crud-subheading-margin=0 0 1rem 0] - Margin of the subheading.
 * @cssprop [--dile-crud-insert-button-padding-y=0.5rem] - Vertical padding of the insert button.
 * @cssprop [--dile-crud-insert-button-padding-x=0.8rem] - Horizontal padding of the insert button.
 * @cssprop [--dile-crud-insert-button-font-size=1rem] - Font size of the insert button.
 * @cssprop --dile-crud-insert-button-background-color - Background color of the insert button. Defaults to `--dile-button-background-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-insert-button-text-color - Text and icon color of the insert button. Defaults to `--dile-button-text-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-insert-button-border-color - Border color of the insert button. Defaults to `--dile-button-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-insert-button-border-width - Border width of the insert button. Defaults to `--dile-button-border-width`, then the default of `dile-button`.
 * @cssprop --dile-crud-insert-button-border-radius - Border radius of the insert button. Defaults to `--dile-button-border-radius`, then the default of `dile-button`.
 * @cssprop --dile-crud-insert-button-font-weight - Font weight of the insert button. Defaults to `--dile-button-font-weight`, then the default of `dile-button`.
 * @cssprop --dile-crud-insert-button-text-transform - Text transform of the insert button. Defaults to `--dile-button-text-transform`, then the default of `dile-button`.
 * @cssprop --dile-crud-insert-button-box-shadow - Box shadow of the insert button. Defaults to `--dile-button-box-shadow`, then the default of `dile-button`.
 * @cssprop --dile-crud-insert-button-hover-background-color - Background color on hover of the insert button. Defaults to `--dile-button-hover-background-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-insert-button-hover-text-color - Text and icon color on hover of the insert button. Defaults to `--dile-button-hover-text-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-insert-button-hover-border-color - Border color on hover of the insert button. Defaults to `--dile-button-hover-border-color`, then the default of `dile-button`.
 * @cssprop [--dile-crud-insert-icon-size=24px] - Icon size of the insert button.
 * @cssprop [--dile-crud-insert-icon-separation=0.3rem] - Space between the icon and the text of the insert button.
 * @cssprop [--dile-crud-search-max-width=none] - Maximum width of the search box.
 * @cssprop --dile-crud-search-background-color - Background color of the search box. Defaults to `--dile-input-background-color`, then the default of `dile-input-search`.
 * @cssprop --dile-crud-search-border-color - Border color of the search box. Defaults to `--dile-input-border-color`, then the default of `dile-input-search`.
 * @cssprop --dile-crud-search-border-radius - Border radius of the search box. Defaults to `--dile-input-border-radius`, then the default of `dile-input-search`.
 * @cssprop --dile-crud-search-padding - Padding of the search box. Defaults to `--dile-input-padding`, then the default of `dile-input-search`.
 * @cssprop --dile-crud-search-font-size - Font size of the search box. Defaults to `--dile-input-font-size`, then the default of `dile-input-search`.
 * @cssprop --dile-crud-search-icon-size - Icon size of the search box. Defaults to `--dile-icon-size`, then the default of `dile-input-search`.
 * @cssprop --dile-crud-search-icon-color - Icon color of the search box. Defaults to `--dile-icon-color`, then the default of `dile-input-search`.
 * @cssprop [--dile-crud-toolbar-panel-margin=0 0 1rem 0] - Margin of the toolbar panel (`toolbarLayout: 'panel'`).
 * @cssprop [--dile-crud-toolbar-panel-padding=1rem] - Padding of the toolbar panel (`toolbarLayout: 'panel'`).
 * @cssprop [--dile-crud-toolbar-panel-gap=0.75rem] - Gap between the search box and the buttons in the toolbar panel (`toolbarLayout: 'panel'`).
 * @cssprop --dile-crud-toolbar-panel-background-color - Background color of the toolbar panel. Defaults to `--dile-background-color`, then `#fff`.
 * @cssprop [--dile-crud-toolbar-panel-border=1px solid #ddd] - Border of the toolbar panel (`toolbarLayout: 'panel'`).
 * @cssprop [--dile-crud-toolbar-panel-border-radius=0.5rem] - Border radius of the toolbar panel (`toolbarLayout: 'panel'`).
 * @cssprop [--dile-crud-toolbar-panel-box-shadow=none] - Box shadow of the toolbar panel (`toolbarLayout: 'panel'`).
 * @cssprop [--dile-crud-toolbar-panel-actions-gap=0.5rem] - Gap between the buttons of the toolbar panel.
 * @cssprop [--dile-crud-toolbar-summary-padding=0.75rem 0 0 0] - Padding of the list summary in the toolbar panel.
 * @cssprop [--dile-crud-toolbar-summary-border-top=1px solid #ddd] - Line above of the list summary in the toolbar panel.
 * @cssprop [--dile-crud-toolbar-summary-gap=0.5rem 1rem] - Gap between the filters and the total of the list summary in the toolbar panel.
 * @cssprop [--dile-crud-toolbar-summary-font-size=0.8rem] - Font size of the list summary in the toolbar panel.
 * @cssprop [--dile-crud-toolbar-summary-font-weight=normal] - Font weight of the total of the list summary in the toolbar panel.
 * @cssprop [--dile-crud-toolbar-summary-color=inherit] - Text color of the list summary in the toolbar panel.
 * @cssprop [--dile-crud-toolbar-summary-no-filters-color=inherit] - Color of the text shown without active filters (`labels.noActiveFilters`).
 * @cssprop --dile-crud-view-switch-background-color - Background color of the list / grid view switch. Defaults to `--dile-primary-color`, then `#7BB93D` (full button); `--dile-crud-action-color`, then `#888` (round icon on narrow screens).
 * @cssprop --dile-crud-view-switch-text-color - Text / icon color of the view switch. Defaults to `--dile-on-primary-color`, then `#fff` (full button); `--dile-on-crud-action-color`, then `#fff` (round icon).
 * @cssprop --dile-crud-view-switch-border-color - Border color of the full view switch button. Defaults to `--dile-primary-dark-color`, then `#12354d`.
 * @cssprop [--dile-crud-view-segments-background-color=#eee] - Background color of the segmented view switch.
 * @cssprop [--dile-crud-view-segments-border=1px solid #ddd] - Border of the segmented view switch.
 * @cssprop [--dile-crud-view-segments-border-radius=0.5rem] - Border radius of the segmented view switch.
 * @cssprop [--dile-crud-view-segments-padding=2px] - Space between the edge of the segmented view switch and its options.
 * @cssprop [--dile-crud-view-segments-option-border-radius=0.4rem] - Border radius of the options.
 * @cssprop [--dile-crud-view-segments-option-padding=0.5rem 0.8rem] - Padding of the options.
 * @cssprop [--dile-crud-view-segments-font-size=0.9rem] - Font size of the options.
 * @cssprop [--dile-crud-view-segments-font-weight=bold] - Font weight of the options.
 * @cssprop [--dile-crud-view-segments-icon-size=1.2em] - Icon size of the options.
 * @cssprop [--dile-crud-view-segments-color=#555] - Text and icon color of the options.
 * @cssprop [--dile-crud-view-segments-selected-color=#303030] - Text and icon color of the selected option.
 * @cssprop [--dile-crud-view-segments-selected-background-color=#fff] - Background color of the selected option.
 * @cssprop [--dile-crud-view-segments-selected-box-shadow=0 1px 2px rgba(0, 0, 0, 0.2)] - Box shadow of the selected option.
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
 * @cssprop [--dile-crud-list-options-font-size=1rem] - Font size of the view switch button (shared with the list option buttons).
 * @cssprop [--dile-crud-list-options-font-weight=bold] - Font weight of the view switch button.
 * @cssprop [--dile-crud-list-options-text-transform=none] - Text transform of the view switch button.
 * @cssprop [--dile-crud-list-options-letter-spacing=0] - Letter spacing of the view switch button.
 * @cssprop [--dile-crud-list-options-padding-y=0.5rem] - Vertical padding of the view switch button.
 * @cssprop [--dile-crud-list-options-padding-x=0.8rem] - Horizontal padding of the view switch button.
 * @cssprop [--dile-crud-action-color=#888] - Background color of the round action icons.
 * @cssprop [--dile-on-crud-action-color=#fff] - Color of the round action icons.
 * @cssprop [--dile-crud-action-focus-color=#12354d] - Focus outline color of the round view switch icon.
 * @cssprop --dile-crud-action-border-color - Border color of the toolbar buttons (filters, page size, sort and batch actions), also of the round icon. Defaults to `--dile-button-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-border-width - Border width of the toolbar buttons (filters, page size, sort and batch actions), also of the round icon (`0` by default). Defaults to `--dile-button-border-width`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-border-radius - Border radius of the toolbar buttons (filters, page size, sort and batch actions), also of the round icon (`50%` by default). Defaults to `--dile-button-border-radius`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-background-color - Background color on hover of the toolbar buttons (filters, page size, sort and batch actions). Defaults to `--dile-button-hover-background-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-text-color - Text and icon color on hover of the toolbar buttons (filters, page size, sort and batch actions). Defaults to `--dile-button-hover-text-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-border-color - Border color on hover of the toolbar buttons (filters, page size, sort and batch actions). Defaults to `--dile-button-hover-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-icon-size - Icon size of the toolbar buttons (filters, page size, sort and batch actions). Defaults to `--dile-button-icon-size`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-round-icon-size - Icon size of the round toolbar buttons on narrow screens. Defaults to `--dile-icon-size`, then `24px`.
 * @cssprop [--dile-crud-action-round-icon-padding=0.5rem] - Space around the icon of the round toolbar buttons on narrow screens.
 * @cssprop --dile-crud-action-icon-separation - Space between the icon and the text of the toolbar buttons (filters, page size, sort and batch actions). Defaults to `--dile-button-icon-separation`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-options-menu-background-color - Background color of the menu. Defaults to `--dile-primary-light-color`.
 * @cssprop --dile-crud-list-options-menu-color - Text color of the menu. Defaults to `--dile-on-primary-light-color`.
 * @cssprop [--dile-crud-list-options-menu-padding=0.5rem] - Padding of the menu.
 * @cssprop --dile-crud-single-action-background-color - Background color of the single action dispatcher button (`singleActionDispatcher`). Defaults to `--dile-primary-color`, then `#7BB93D`.
 * @cssprop --dile-crud-single-action-text-color - Text color of the single action dispatcher button. Defaults to `--dile-on-primary-color`, then `#fff`.
 * @cssprop --dile-crud-single-action-border-color - Border color of the single action dispatcher button. Defaults to `--dile-primary-dark-color`, then `#12354d`.
 * @cssprop --dile-crud-single-action-hover-background-color - Background color of the single action dispatcher button on hover. Defaults to `--dile-primary-light-color`, then `#f3f3ae`.
 * @cssprop --dile-crud-single-action-hover-text-color - Text color of the single action dispatcher button on hover. Defaults to `--dile-on-primary-light-color`, then `#303030`.
 * @cssprop --dile-crud-single-action-hover-border-color - Border color of the single action dispatcher button on hover. Defaults to `--dile-primary-color`, then `#666666`.
 * @cssprop [--dile-background-color=#fff] - Background color of the insert / update modals.
 * @cssprop [--dile-on-background-color=#303030] - Text color of the insert / update modals.
 */
export class DileCrud extends DileI18nMixin(DileCrudMixin(LitElement)) {
    static styles = [
        formStyles,
        crudStyles,
        css`
            :host {
                display: block;
                --dile-nav-padding-y: 0.4rem;
                --dile-nav-padding-x: 0.8rem;
                /* The outer values, read here because dile-input-search gets the same properties below */
                --_search-background-color: var(--dile-input-background-color);
                --_search-border-color: var(--dile-input-border-color);
                --_search-border-radius: var(--dile-input-border-radius);
                --_search-padding: var(--dile-input-padding);
                --_search-font-size: var(--dile-input-font-size);
                --_search-icon-size: var(--dile-icon-size);
                --_search-icon-color: var(--dile-icon-color);
            }
            /* Set on the host so they replace the inherited ones (a preset, the theme of the application...)
               and a rule of the page for this dile-crud still wins */
            :host([flat]) {
                --dile-crud-toolbar-panel-margin: 0 0 0.75rem 0;
                --dile-crud-toolbar-panel-padding: 0;
                --dile-crud-toolbar-panel-background-color: transparent;
                --dile-crud-toolbar-panel-border: none;
                --dile-crud-toolbar-panel-border-radius: 0;
                --dile-crud-toolbar-panel-box-shadow: none;
                --dile-crud-list-padding: 0;
                --dile-crud-list-background-color: transparent;
                --dile-crud-list-border: none;
                --dile-crud-list-border-radius: 0;
                --dile-crud-list-box-shadow: none;
                --dile-crud-list-item-padding: 0.75rem 0;
                --dile-crud-list-summary-background-color: transparent;
                --dile-crud-list-summary-padding: 0.375rem 0;
                --dile-crud-pagination-footer-background-color: transparent;
                --dile-crud-pagination-footer-padding: 0.75rem 0;
            }
            header {
                display: grid;
                grid-template-columns: 1fr auto;
                column-gap: 1rem;
                row-gap: 0.5rem;
                align-items: center;
                margin-bottom: var(--dile-crud-header-margin-bottom, 0.5rem);
            }
            /* With a subheading, the space below the title goes below the subheading */
            .has-subheading h1 {
                margin: var(--dile-crud-h1-margin, 0 0 0.25rem 0);
            }
            .subheading {
                margin: var(--dile-crud-subheading-margin, 0 0 1rem 0);
                font-size: var(--dile-crud-subheading-font-size, 1rem);
                font-weight: var(--dile-crud-subheading-font-weight, normal);
                color: var(--dile-crud-subheading-color, inherit);
            }
            dile-input-search {
                grid-column-start: 1;
                grid-column-end: 3;
                max-width: var(--dile-crud-search-max-width, none);
                --dile-input-background-color: var(--dile-crud-search-background-color, var(--_search-background-color));
                --dile-input-border-color: var(--dile-crud-search-border-color, var(--_search-border-color));
                --dile-input-border-radius: var(--dile-crud-search-border-radius, var(--_search-border-radius));
                --dile-input-padding: var(--dile-crud-search-padding, var(--_search-padding));
                --dile-input-font-size: var(--dile-crud-search-font-size, var(--_search-font-size));
                --dile-icon-size: var(--dile-crud-search-icon-size, var(--_search-icon-size));
                --dile-icon-color: var(--dile-crud-search-icon-color, var(--_search-icon-color));
            }
            .toolbar-panel {
                display: flex;
                flex-direction: column;
                margin: var(--dile-crud-toolbar-panel-margin, 0 0 1rem 0);
                padding: var(--dile-crud-toolbar-panel-padding, 1rem);
                gap: var(--dile-crud-toolbar-panel-gap, 0.75rem);
                background-color: var(--dile-crud-toolbar-panel-background-color, var(--dile-background-color, #fff));
                border: var(--dile-crud-toolbar-panel-border, 1px solid #ddd);
                border-radius: var(--dile-crud-toolbar-panel-border-radius, 0.5rem);
                box-shadow: var(--dile-crud-toolbar-panel-box-shadow, none);
            }
            .toolbar-summary {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: space-between;
                gap: var(--dile-crud-toolbar-summary-gap, 0.5rem 1rem);
                padding: var(--dile-crud-toolbar-summary-padding, 0.75rem 0 0 0);
                border-top: var(--dile-crud-toolbar-summary-border-top, 1px solid #ddd);
                font-size: var(--dile-crud-toolbar-summary-font-size, 0.8rem);
                color: var(--dile-crud-toolbar-summary-color, inherit);
            }
            .toolbar-summary .count {
                margin-left: auto;
                font-weight: var(--dile-crud-toolbar-summary-font-weight, normal);
            }
            .toolbar-summary .no-filters {
                color: var(--dile-crud-toolbar-summary-no-filters-color, inherit);
            }
            .toolbar-summary dile-crud-filters-list {
                --dile-crud-filters-list-margin: 0;
            }
            .panel-actions {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: var(--dile-crud-toolbar-panel-actions-gap, 0.5rem);
            }
            .panel-actions .action-controller {
                margin-right: 0;
            }
            .panel-actions .help {
                margin-left: auto;
            }
            .actions {
                display: flex;
                
            }
            .action-controller {
                margin-right: 0.5rem;
            }
            .action-controller:last-child {
                margin-right: 0;
            }
            .simplecard {
                --dile-card-box-shadow: none;
                --dile-card-border: none;
                margin: 0.7rem;
            }
            .insertButtonContainer {
                /* Without a title it would be placed in the first column, leaving the gap at its side */
                grid-column: 2;
                display: flex;
                justify-content: flex-end;
                /* The outer values, read here because the rule below sets the same properties on dile-button */
                --_insert-button-background-color: var(--dile-button-background-color);
                --_insert-button-text-color: var(--dile-button-text-color);
                --_insert-button-border-color: var(--dile-button-border-color);
                --_insert-button-border-width: var(--dile-button-border-width);
                --_insert-button-border-radius: var(--dile-button-border-radius);
                --_insert-button-font-weight: var(--dile-button-font-weight);
                --_insert-button-text-transform: var(--dile-button-text-transform);
                --_insert-button-box-shadow: var(--dile-button-box-shadow);
                --_insert-button-hover-background-color: var(--dile-button-hover-background-color);
                --_insert-button-hover-text-color: var(--dile-button-hover-text-color);
                --_insert-button-hover-border-color: var(--dile-button-hover-border-color);
                --_insert-button-icon-color: var(--dile-button-icon-color);
                --_insert-button-icon-hover-color: var(--dile-button-icon-hover-color);
            }
            .insertButtonContainer dile-button {
                --dile-button-background-color: var(--dile-crud-insert-button-background-color, var(--_insert-button-background-color));
                --dile-button-text-color: var(--dile-crud-insert-button-text-color, var(--_insert-button-text-color));
                --dile-button-border-color: var(--dile-crud-insert-button-border-color, var(--_insert-button-border-color));
                --dile-button-border-width: var(--dile-crud-insert-button-border-width, var(--_insert-button-border-width));
                --dile-button-border-radius: var(--dile-crud-insert-button-border-radius, var(--_insert-button-border-radius));
                --dile-button-font-weight: var(--dile-crud-insert-button-font-weight, var(--_insert-button-font-weight));
                --dile-button-text-transform: var(--dile-crud-insert-button-text-transform, var(--_insert-button-text-transform));
                --dile-button-box-shadow: var(--dile-crud-insert-button-box-shadow, var(--_insert-button-box-shadow));
                --dile-button-hover-background-color: var(--dile-crud-insert-button-hover-background-color, var(--_insert-button-hover-background-color));
                --dile-button-hover-text-color: var(--dile-crud-insert-button-hover-text-color, var(--_insert-button-hover-text-color));
                --dile-button-hover-border-color: var(--dile-crud-insert-button-hover-border-color, var(--_insert-button-hover-border-color));
                --dile-button-icon-color: var(--dile-crud-insert-button-text-color, var(--_insert-button-icon-color));
                --dile-button-icon-hover-color: var(--dile-crud-insert-button-hover-text-color, var(--_insert-button-icon-hover-color));
                --dile-button-padding-y: var(--dile-crud-insert-button-padding-y, 0.5rem);
                --dile-button-padding-x: var(--dile-crud-insert-button-padding-x, 0.8rem);
                --dile-button-font-size: var(--dile-crud-insert-button-font-size, 1rem);
                --dile-icon-size: var(--dile-crud-insert-icon-size, 24px);
                --dile-button-icon-separation: var(--dile-crud-insert-icon-separation, 0.3rem);
            }
            .view-switch {
                --_round-icon-size: var(--dile-icon-size);
                --_round-icon-padding: var(--dile-icon-rounded-padding);
            }
            .view-switch dile-button {
                display: none;
                --dile-button-background-color: var(--dile-crud-view-switch-background-color, var(--dile-primary-color, #7BB93D));
                --dile-button-text-color: var(--dile-crud-view-switch-text-color, var(--dile-on-primary-color, #fff));
                --dile-button-border-color: var(--dile-crud-view-switch-border-color, var(--dile-primary-dark-color, #12354d));
                --dile-button-font-size: var(--dile-crud-list-options-font-size, 1rem);
                --dile-button-font-weight: var(--dile-crud-list-options-font-weight, bold);
                --dile-button-text-transform: var(--dile-crud-list-options-text-transform, none);
                --dile-button-letter-spacing: var(--dile-crud-list-options-letter-spacing, 0);
                --dile-button-padding-y: var(--dile-crud-list-options-padding-y, 0.5rem);
                --dile-button-padding-x: var(--dile-crud-list-options-padding-x, 0.8rem);
            }
            .view-switch dile-icon {
                cursor: pointer;
                --dile-icon-color: var(--dile-crud-view-switch-text-color, var(--dile-on-crud-action-color, #fff));
                --dile-icon-rounded-background-color: var(--dile-crud-view-switch-background-color, var(--dile-crud-action-color, #888));
                --dile-icon-size: var(--dile-crud-action-round-icon-size, var(--_round-icon-size));
                --dile-icon-rounded-padding: var(--dile-crud-action-round-icon-padding, var(--_round-icon-padding));
            }
            .view-switch dile-icon:focus-visible {
                outline: 2px solid var(--dile-crud-action-focus-color, #12354d);
                outline-offset: 2px;
            }
            .view-segments {
                --dile-segmented-control-background-color: var(--dile-crud-view-segments-background-color, #eee);
                --dile-segmented-control-border: var(--dile-crud-view-segments-border, 1px solid #ddd);
                --dile-segmented-control-border-radius: var(--dile-crud-view-segments-border-radius, 0.5rem);
                --dile-segmented-control-padding: var(--dile-crud-view-segments-padding, 2px);
                --dile-segmented-control-option-border-radius: var(--dile-crud-view-segments-option-border-radius, 0.4rem);
                --dile-segmented-control-option-padding: var(--dile-crud-view-segments-option-padding, 0.5rem 0.8rem);
                --dile-segmented-control-font-size: var(--dile-crud-view-segments-font-size, 0.9rem);
                --dile-segmented-control-font-weight: var(--dile-crud-view-segments-font-weight, bold);
                --dile-segmented-control-icon-size: var(--dile-crud-view-segments-icon-size, 1.2em);
                --dile-segmented-control-text-color: var(--dile-crud-view-segments-color, #555);
                --dile-segmented-control-selected-text-color: var(--dile-crud-view-segments-selected-color, #303030);
                --dile-segmented-control-selected-background-color: var(--dile-crud-view-segments-selected-background-color, #fff);
                --dile-segmented-control-selected-box-shadow: var(--dile-crud-view-segments-selected-box-shadow, 0 1px 2px rgba(0, 0, 0, 0.2));
                --dile-segmented-control-focus-color: var(--dile-crud-action-focus-color, #12354d);
            }
            /* Only the icons on narrow screens: the text is still the accessible name */
            @media (max-width: 604.98px) {
                .view-segments span {
                    position: absolute;
                    width: 1px;
                    height: 1px;
                    overflow: hidden;
                    clip-path: inset(50%);
                    white-space: nowrap;
                }
            }
            @media (min-width: 605px) {
                .view-switch dile-button {
                    display: block;
                }
                .view-switch dile-icon {
                    display: none;
                }
            }
            @media(min-width: 400px) {
                .simplecard {
                    --dile-card-border: none;
                    margin: 1rem;
                }   
            }
            @media(min-width: 500px) {
                .simplecard {
                    margin: 1.2rem 0.5rem;
                }
            }
            @media(min-width: 500px) {
                .simplecard {
                    margin: 1rem 0rem;
                }
            }
        `
    ];

    static get properties() {
      return {
        /** Optional title shown at the top (it was `title` up to version 2). */
        heading: { type: String },
        /** Optional text shown below the title, like a short description of the resource. */
        subheading: { type: String },
        /** Resource config object that defines the endpoint, templates, labels, actions, filters, sort, pagination, validation and customization of the CRUD. */
        config: { type: Object },
        /** Ids of the items selected for batch actions. */
        actionIds: { type: Array },
        /** Maximum number of items a batch action accepts. Set from the `crud-list-batch-limit-changed` event of the list. */
        batchLimit: { type: Number },
        /** Search keyword that filters the list. Set before mounting, the first request is already filtered. Kept in sync with the search box; changing it is like `setKeyword()`. */
        keyword: { type: String },
        /** Name of the resource the listed items belong to (scope). Changing it reloads the list from the first page. */
        belongsTo: { type: String },
        /** Id of the resource the listed items belong to (scope). Changing it reloads the list from the first page. */
        relationId: { type: String },
        /** When `true`, the filters form is always visible below the actions bar instead of in an overlay. */
        filtersAlwaysVisible: { type: Boolean },
        /** Removes the card look: no backgrounds, borders, shadows or side padding in the toolbar and the list. For a CRUD inside a card, an accordion or the detail of another resource. */
        flat: { type: Boolean, reflect: true },
        /** Name of an action of `config.actions.list` that runs directly on the selected items with a single button, instead of the actions menu. */
        singleActionDispatcher: { type: String },
        _viewMode: { state: true },
        // Data of crud-list-summary-changed, to show the summary of the list in the toolbar panel
        _listSummary: { state: true },
      };
    }

    constructor() {
        super();
        this.actionIds = [];
        this.filtersAlwaysVisible = false;
        this.flat = false;
        this._viewMode = 'item';
        this._listSummary = { numItems: undefined, pageSize: undefined, keyword: '', filters: [] };
        this.keyword = '';
    }

    updated(changedProperties) {
        super.updated?.(changedProperties);
        if (changedProperties.has('keyword')) {
            this.applyKeywordToList(this.keyword ?? '');
        }
    }

    // GETTERS ELEMENTOS
    /** The insert `dile-modal`. */
    get modalInsert() {
        return this.shadowRoot.getElementById('modalInsert');
    }
    /** The inner `dile-crud-list`. */
    get listElement() {
        return this.shadowRoot.querySelector('dile-crud-list');
    }
    /** The inner `dile-crud-item-delete`. */
    get deleteElement() {
        return this.shadowRoot.getElementById('eldelete');
    }
    /** The inner `dile-crud-item-restore`. */
    get restoreElement() {
        return this.shadowRoot.getElementById('elrestore');
    }
    /** The inner filters element (`dile-crud-filters` or `dile-crud-filters-inline`). */
    get filtersElement() {
        return this.shadowRoot.getElementById('elfilters');
    }
    /** The inner `dile-crud-sort-form`. */
    get sortFormElement() {
        return this.shadowRoot.getElementById('elsort');
    }
    /** The keyword `dile-input-search`. */
    get searchInputElement() {
        return this.shadowRoot.querySelector('dile-input-search');
    }

    // TEMPLATES

    render() {
        return html`
            ${this.headerTemplate}

            <main>
                ${this.hasToolbarPanel
                    ? this.toolbarPanelTemplate
                    : html`
                        ${this.navActionsTemplate}
                        ${this.showInlineFilters ? this.filtersAlwaysVisibleTemplate : ''}
                    `
                }
                <div
                    @item-checkbox-changed=${this.itemCheckboxChanged}
                    @dile-chip-icon-click=${this.removeFilter}
                    @crud-list-all-ids-selected=${this.crudSelectAll}
                    @crud-list-batch-limit-changed=${this.batchLimitChanged}
                    @crud-list-sort-changed=${this.listSortChanged}
                >
                    ${this.listTemplate}
                </div>
            </main>
            
            ${this.config.customization.disableUpdate ? '' : this.updateTemplate}

            <dile-crud-item-delete 
                id="eldelete"
                endpoint="${this.config.endpoint}"
                .confirmMessageTemplate=${this.config.templates.deleteConfirmMessage}
                @delete-success=${this.deleteSuccess}
                language="${this.language}"
            ></dile-crud-item-delete>

            <dile-crud-item-restore 
                id="elrestore"
                endpoint="${this.config.endpoint}"
                @restore-success=${this.restoreSuccess}
                language="${this.language}"
            ></dile-crud-item-restore>

            ${this.insertTemplate}
            ${this.updateTemplate}
        `;
    }

    /** `true` when the search box and the actions go together in a panel (`customization.toolbarLayout: 'panel'`). */
    get hasToolbarPanel() {
        return this.config.customization.toolbarLayout === 'panel';
    }

    /** @private Side of the toolbar buttons their menus are aligned with: they open towards the inside of the toolbar. */
    get menuAlign() {
        return this.hasToolbarPanel ? 'left' : 'right';
    }

    /** @private `true` when the filters form is always visible, out of the overlay. */
    get showInlineFilters() {
        return this.filtersAlwaysVisible && !this.config.customization.disableFilter;
    }

    /**
     * Template of the header: title, insert button and, without the toolbar panel, the search box.
     * @protected
     */
    get headerTemplate() {
        const { disableInsert } = this.config.customization;
        if (this.hasToolbarPanel && disableInsert && !this.heading && !this.subheading) {
            return '';
        }
        return html`
            <header>
                ${this.headingTemplate}
                ${disableInsert ? '' : this.insertButtomTemplate}
                ${this.hasToolbarPanel ? '' : this.searchTemplate}
            </header>
        `;
    }

    /**
     * Template of the search box.
     * @protected
     */
    get searchTemplate() {
        if (this.config.customization.disableKeywordSearch) {
            return '';
        }
        return html`
            <dile-input-search
                .value=${this.keyword ?? ''}
                .placeholder=${this.config.labels.searchPlaceholder}
                icon-position=${this.config.customization.searchIconPosition ?? 'right'}
                @dile-input-search=${this.keywordChanged}
            ></dile-input-search>
        `;
    }

    /**
     * Template of the panel with the search box, the buttons and the always visible filters.
     * @protected
     */
    get toolbarPanelTemplate() {
        const customization = this.config.customization;
        if (customization.disableKeywordSearch && this.disableAllActionFunctionalities && !this.showInlineFilters && !this.hasToolbarSummary) {
            return '';
        }
        // The batch actions go after the other buttons, so these don't move when an item is selected
        return html`
            <div class="toolbar-panel">
                ${this.searchTemplate}
                ${this.disableAllActionFunctionalities ? '' : html`
                    <div class="panel-actions">
                        ${this.canSwitchListView ? this.listViewSwitchTemplate : ''}
                        ${this.listOptionsTemplate}
                        ${this.actionsTemplate}
                        ${customization.disableHelp ? '' : html`<div class="help">${this.helpTemplate}</div>`}
                    </div>
                `}
                ${this.showInlineFilters ? this.filtersAlwaysVisibleTemplate : ''}
                ${this.hasToolbarSummary ? this.toolbarSummaryTemplate : ''}
            </div>
        `;
    }

    /** `true` when the active filters and the total of items are in the toolbar panel instead of in the list (`customization.listSummaryPlacement: 'toolbar'`). */
    get hasToolbarSummary() {
        return this.hasToolbarPanel && this.config.customization.listSummaryPlacement === 'toolbar';
    }

    /**
     * Template of the active filters and the total of items in the toolbar panel.
     * @protected
     */
    get toolbarSummaryTemplate() {
        const { customization, labels } = this.config;
        const { keyword, filters } = this._listSummary;
        const hasFilters = keyword || filters.some(filter => filter.active && !filter.hidden);
        if (customization.hideCountSummary && !hasFilters && !labels.noActiveFilters) {
            return '';
        }
        return html`
            <div class="toolbar-summary" @dile-chip-icon-click=${this.removeFilter}>
                ${hasFilters
                    ? html`<dile-crud-filters-list keyword=${keyword} .filters=${filters} .language=${this.language}></dile-crud-filters-list>`
                    : labels.noActiveFilters ? html`<span class="no-filters">${labels.noActiveFilters}</span>` : ''
                }
                ${customization.hideCountSummary
                    ? ''
                    : html`<span class="count">${countSummaryText(this.config, this.translations, this._listSummary)}</span>`
                }
            </div>
        `;
    }

    /**
     * Template of the title and the subheading.
     * @protected
     */
    get headingTemplate() {
        if (!this.heading && !this.subheading) {
            return '';
        }
        return html`
            <div class="heading ${this.subheading ? 'has-subheading' : ''}">
                ${this.heading ? html`<h1 class="main-crud-title">${this.heading}</h1>` : ''}
                ${this.subheading ? html`<p class="subheading">${this.subheading}</p>` : ''}
            </div>
        `;
    }

    /**
     * Template of the insert button.
     * @protected
     */
    get insertButtomTemplate() {
        return html`
            <div class="insertButtonContainer">
                <dile-button @click="${this.openInsert}" .icon=${this.config.icons?.insert ?? 'material.add'}>
                    ${this.insertLabelComputed(this.config.labels.insertAction, this.translations)}
                </dile-button>
            </div>
        `
    }

    /**
     * Template of the insert modal.
     * @protected
     */
    get insertTemplate() {
        return html`
            <dile-modal 
                id="modalInsert"
                showCloseIcon
                blocking
                placement=${this.config.insertOperation?.placement ?? 'center'}
            >
                <dile-crud-insert
                    heading=${this.insertLabelComputed(this.config.labels.insertWindowTitle, this.translations)}
                    endpoint="${this.config.endpoint}"
                    .responseAdapter=${this.config.responseAdapter}
                    .formTemplate=${this.config.templates.insertForm}
                    actionLabel=${this.insertLabelComputed(this.config.labels.insertAction, this.translations)}
                    formIdentifier="${this.config.formIds.insertForm}"
                    .validationSchema=${this.config.validation?.insert}
                    .validationMessages=${this.config.validation?.messages}
                    language="${this.language}"
                    @crud-insert-success="${this.modalInsertSuccess}"
                    belongsTo=${this.belongsTo}
                    relationId=${this.relationId}
                ></dile-crud-insert>
            </dile-modal>
        `
    }

    /**
     * Template of the list.
     * @protected
     */
    get listTemplate() {
        return html`
            <dile-crud-list
                .config=${this.config}
                @crud-item-edit=${this.updateRequest}
                @crud-item-delete=${this.itemDeleteRequest}
                @crud-item-restore=${this.itemRestoreRequest}
                @insert-requested=${this.openInsert}
                .actionIds=${this.actionIds}
                .viewMode=${this._viewMode}
                ?hideSummary=${this.hasToolbarSummary}
                @crud-list-summary-changed=${this.listSummaryChanged}
                @crud-list-clear-filters=${this.clearFilters}
                belongsTo=${this.belongsTo}
                relationId=${this.relationId}
                language="${this.language}"
            ></dile-crud-list>
        `
    }
    /**
     * Template of the help modal.
     * @protected
     */
    get helpTemplate() {
        return html`
            <dile-modal-help 
                heading="${this.helpLabelComputed(this.config.labels.helpTitle, this.translations)}"
                label="${this.helpLabelComputed(this.config.labels.helpButtonLabel, this.translations)}"
            >${this.config.templates.help()}</dile-modal-help>`
    }

    /**
     * Template of the actions bar.
     * @protected
     */
    get navActionsTemplate() {
        return html`
            ${this.disableAllActionFunctionalities 
                ? ''
                : html`
                <dile-nav>
                    ${this.config.customization.disableHelp
                        ? ''
                        : html`<div slot="menu">${this.helpTemplate}</div>`
                    }
                    <div class="actions" slot="actions">
                        ${this.canSwitchListView ? this.listViewSwitchTemplate : ''}
                        ${this.actionsTemplate}
                        ${this.listOptionsTemplate}
                    </div>   
                </dile-nav>
            `
          }
        `
    }

    /**
     * Template of the filters, page size and sort buttons.
     * @protected
     */
    get listOptionsTemplate() {
        return html`
            ${this.config.customization.disableFilter || this.filtersAlwaysVisible
                ? ''
                : html`
                    <dile-crud-filters
                        class="action-controller"
                        id="elfilters"
                        @filters-changed=${this.filtersChanged}
                        @filters-display-changed=${this.filtersDisplayChanged}
                        .filters=${this.config.availableFilters || []}
                        .icon=${this.config.icons?.filters}
                        .menuAlign=${this.menuAlign}
                        language="${this.language}"
                    ></dile-crud-filters>
                `
            }
            ${this.config.customization.disablePagination || this.config.pageSize.available.length <= 1
                ? ''
                : html`
                    <dile-crud-page-size 
                        class="action-controller" 
                        @page-size-changed=${this.pageSizeChanged}
                        .pageSizes=${this.config.pageSize.available || [10, 25, 50]}
                        pageSize="${this.config.pageSize.initial}"
                        ?showPageSize=${this.config.customization.showPageSizeInButton}
                        .icon=${this.config.icons?.pageSize}
                        .menuAlign=${this.menuAlign}
                        language="${this.language}"
                    ></dile-crud-page-size>
                `
            } 
            ${this.config.customization.disableSort
                ? ''
                : html`
                    <dile-crud-sort-form
                        id="elsort"
                        class="action-controller"
                        .sortOptions=${this.config.sort.options || []}
                        .icon=${this.config.icons?.sort}
                        .menuAlign=${this.menuAlign}
                        sortField="${this.config.sort.initialSortField}"
                        sortDirection="${this.config.sort.initialSortDirection || 'desc'}"
                        @sort-changed=${this.sortFormChanged}
                        language="${this.language}"
                    ></dile-crud-sort-form>
                `
            }
        `;
    }

    /** `true` when the resource config defines both the item view and the grid view. */
    get canSwitchListView() {
        return canSwitchListView(this.config);
    }

    /**
     * Template of the list / grid view switch.
     * @protected
     */
    get listViewSwitchTemplate() {
        if (this.config.customization.listViewSwitchStyle === 'segmented') {
            return this.listViewSegmentsTemplate;
        }
        const label = this._viewMode === 'grid'
            ? this.listViewLabelComputed(this.config.labels.listViewAction, this.translations)
            : this.gridViewLabelComputed(this.config.labels.gridViewAction, this.translations);
        const icon = this._viewMode === 'grid' ? this.listViewIcon : this.gridViewIcon;
        return html`
            <div class="view-switch action-controller">
                <dile-icon
                    rounded
                    tabindex="0"
                    role="button"
                    aria-label="${label}"
                    title="${label}"
                    .icon=${icon}
                    @click=${this.toggleListView}
                    @keydown=${this.viewSwitchIconKeydown}
                ></dile-icon>
                <dile-button
                    @click=${this.toggleListView}
                    .icon=${icon}
                >
                    ${label}
                </dile-button>
            </div>
        `
    }

    /**
     * Template of the view switch with both options visible (`customization.listViewSwitchStyle: 'segmented'`).
     * @protected
     */
    get listViewSegmentsTemplate() {
        const { labels } = this.config;
        const options = [
            { mode: 'item', icon: this.listViewIcon, label: this.listViewLabelComputed(labels.listViewAction, this.translations) },
            { mode: 'grid', icon: this.gridViewIcon, label: this.gridViewLabelComputed(labels.gridViewAction, this.translations) },
        ];
        return html`
            <dile-segmented-control
                class="view-segments action-controller"
                .accessibleLabel=${this.translations?.view_label ?? 'View'}
                .value=${this._viewMode}
                @dile-segmented-control-changed=${this._viewSegmentSelected}
                @element-changed=${(e) => e.stopPropagation()}
            >
                ${options.map(({ mode, icon, label }) => html`
                    <dile-segment value=${mode} title=${label} .icon=${icon}><span>${label}</span></dile-segment>
                `)}
            </dile-segmented-control>
        `;
    }

    /** @private Changes the view with the segmented switch. */
    _viewSegmentSelected(e) {
        e.stopPropagation();
        this._viewMode = e.detail.value;
    }

    /** @private Icon of the list view. */
    get listViewIcon() {
        return this.config.icons?.listView ?? 'material.list';
    }

    /** @private Icon of the grid view. */
    get gridViewIcon() {
        return this.config.icons?.gridView ?? 'material.apps';
    }

    /**
     * Template of the always visible filters form.
     * @protected
     */
    get filtersAlwaysVisibleTemplate() {
        return html`
            <dile-crud-filters-inline
                id="elfilters"
                @filters-changed=${this.filtersChanged}
                @filters-display-changed=${this.filtersDisplayChanged}
                .filters=${this.config.availableFilters || []}
                language="${this.language}"
            ></dile-crud-filters-inline>
        `
    }

    /** `true` when every option of the actions bar is disabled, so the bar is not rendered. */
    get disableAllActionFunctionalities() {
        const customization = this.config.customization;
        return customization.disableHelp
            && (customization.disableFilter || this.filtersAlwaysVisible)
            && customization.disablePagination
            && customization.disableSort
            && customization.hideCheckboxSelection
            && !this.canSwitchListView;
    }
    // BEHAVIOURS

    /** Switches the list between the item view and the grid view. */
    toggleListView() {
        this._viewMode = this._viewMode === 'grid' ? 'item' : 'grid';
    }

    /** @private Toggles the view with Enter or Space on the round icon. */
    viewSwitchIconKeydown(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.toggleListView();
        }
    }

    /**
     * Text of the switch to the list view.
     * @param {string} label - Custom label (`config.labels.listViewAction`).
     * @param {Object} translations - Translations of the component.
     * @returns {string}
     */
    listViewLabelComputed(label, translations) {
        return label ? label : translations?.list_view_label ? translations.list_view_label : 'List view';
    }

    /**
     * Text of the switch to the grid view.
     * @param {string} label - Custom label (`config.labels.gridViewAction`).
     * @param {Object} translations - Translations of the component.
     * @returns {string}
     */
    gridViewLabelComputed(label, translations) {
        return label ? label : translations?.grid_view_label ? translations.grid_view_label : 'Grid view';
    }

    /** Starts the insert operation: dispatches `crud-item-insert` and opens the insert modal or runs `config.insertOperation.handler(crud)`. */
    openInsert() {
        this.dispatchEvent(new CustomEvent('crud-item-insert', { bubbles: true, composed: true }));
        if (this.config.insertOperation?.type === 'modal') {
            this.modalInsert.open();
        } else if (this.config.insertOperation?.type == 'handler') {
            this.config.insertOperation.handler(this);
        }          
    }

    /** Refreshes the list after an insert. */
    insertSaveSuccess() {
        this.refresh();
    }

    /** @private Handles the edit request of an item: opens the update modal or runs `config.updateOperation.handler(itemId, crud, item)`. */
    updateRequest(e) {
        const itemId = e.detail.itemId;
        const item = e.detail.item;
        if (this.config.updateOperation?.type === 'modal') {
            this.editItem(itemId);
            this.modalUpdate.open();
        } else if (this.config.updateOperation?.type == 'handler') {
            this.config.updateOperation.handler(itemId, this, item);
        }        
    }

    /**
     * Loads the item in the update form.
     * @param {string|number} id - Id of the item.
     */
    editItem(id) {
        this.updateElement.edit(id);
    }

    /** @private Handles the search box. */
    keywordChanged(e) {
        this.setKeyword(e.detail.keyword);
    }

    /**
     * Sets `keyword` and reloads the list from the first page filtered by it.
     * @param {string} keyword - The keyword.
     */
    setKeyword(keyword) {
        this.keyword = keyword ?? '';
        this.applyKeywordToList(this.keyword, { force: true });
    }

    // Moves the keyword into dile-crud-list. Before the list has run its first update it
    // only receives the value, so its initial load (DileCrudList.firstUpdated → refresh)
    // is already filtered and no unfiltered request is made. Afterwards it triggers a new
    // search, unless the list already has that keyword (e.g. updated() after setKeyword()).
    /**
     * Moves the keyword into the inner list (see the comment above).
     * @param {string} keyword - The keyword.
     * @param {{force: boolean}} [options] - `force` searches again even when the list has that keyword.
     */
    applyKeywordToList(keyword, { force = false } = {}) {
        const list = this.shadowRoot?.querySelector('dile-crud-list');
        if (!list) {
            return;
        }
        if (!list.hasUpdated) {
            list.keyword = keyword;
        } else if (force || list.keyword !== keyword) {
            list.setKeyword(keyword);
        }
    }

    /** @private Applies the sort form to the list. */
    sortFormChanged(e) {
        this.listElement.setSort(e.detail);
    }

    /** @private Syncs the sort form with a sort made in the list. */
    listSortChanged(e) {
        if (!this.sortFormElement) {
            return;
        }
        const sortField = e.detail?.sortField;
        const isKnownSortOption = !sortField || (this.config.sort?.options || []).some(option => option.name === sortField);
        if (!isKnownSortOption) {
            // The sort came from a source the sort-form doesn't know about (e.g. a DataGrid
            // column not listed in config.sort.options) — leave the form's selection as-is
            // instead of pointing it at an option it can't render.
            return;
        }
        this.sortFormElement.syncSort(sortField, e.detail?.sortDirection);
    }

    /** @private Applies the page size to the list. */
    pageSizeChanged(e) {
        this.listElement.setPageSize(e.detail.pageSize);
    }

    /** @private Adds or removes an item from `actionIds`. */
    itemCheckboxChanged(e) {
        if(e.detail.checked) {
            this.attachActionId(e.detail.itemId);
        } else {
            this.detachActionId(e.detail.itemId);
        }
    }

    /**
     * Adds an id to `actionIds`.
     * @param {string|number} id - Id of the item.
     */
    attachActionId(id) {
        if(! this.actionIds.includes(id)) {
            this.actionIds = [
                ...this.actionIds,
                id
            ];
        }
    }

    /**
     * Removes an id from `actionIds`.
     * @param {string|number} id - Id of the item.
     */
    detachActionId(id) {
        if(this.actionIds.includes(id)) {
            this.actionIds.splice(this.actionIds.indexOf(id), 1);
            this.count = this.actionIds.length;
        }
        this.actionIds = [...this.actionIds]
    }

    /** @private Handles a successful batch action: removes deleted items, refreshes and calls `config.onActionListSuccess`. */
    actionSuccess(e) {
        if (e.detail.action === 'DeleteAction') {
            this.removeActionItems(e.detail.data.delete_elems);
        }
        this.refresh();
        if(this.config.onActionListSuccess) {
            const handler = this.config.onActionListSuccess.bind(this);
            handler(e.detail);
        }
    }

    /**
     * Removes several ids from `actionIds`.
     * @param {Array} idsArray - Ids of the items.
     */
    removeActionItems(idsArray) {
        idsArray.forEach(item => this.detachActionId(item));
    }

    /** @private Applies the filters to the list. */
    filtersChanged(e) {
        this.listElement.setFilters(e.detail.filters);
    }

    /** @private Refreshes the list of applied filters. */
    filtersDisplayChanged() {
        this.listElement?.refreshFiltersList?.();
    }

    /** @private Removes a filter (or the keyword) from its chip. */
    removeFilter(e) {
        if(e.detail.name == 'keyword') {
            const searchInput = this.searchInputElement;
            if (searchInput?.value) {
                // clear() emits dile-input-search('') → keywordChanged → setKeyword('')
                searchInput.clear();
            } else {
                this.setKeyword('');
            }
        } else {
            this.filtersElement.removeFilter(e.detail.name);
        }
    }

    /** Removes the keyword and the active filters, except the hidden ones, and reloads the list from the first page. */
    clearFilters() {
        const names = this.listElement.filters.filter(filter => filter.active && !filter.hidden).map(filter => filter.name);
        if (this.keyword) {
            this.removeFilter({ detail: { name: 'keyword' } });
        }
        names.forEach(name => this.filtersElement?.removeFilter(name));
    }

    /** @private Selects all the ids of the list. */
    crudSelectAll(e) {
        this.actionIds = e.detail.ids;
    }

    /** @private Keeps the data of the summary of the toolbar panel. */
    listSummaryChanged(e) {
        this._listSummary = e.detail;
    }

    /** @private Sets `batchLimit` from the list. */
    batchLimitChanged(e) {
        this.batchLimit = e.detail.limit;
    }

    /** @private Starts the deletion of an item. */
    itemDeleteRequest(e) {
        this.deleteElement.delete(e.detail.itemId, e.detail.item);
    }

    /** @private Starts the restoration of an item. */
    itemRestoreRequest(e) {
        this.restoreElement.restore(e.detail.itemId)
    }

    // SUCCESS HANDLERS
    /** @private Closes the insert modal and refreshes. */
    modalInsertSuccess() {
        this.modalInsert.close();
        this.refresh();
    }

    /** @private Refreshes after a delete. */
    deleteSuccess() {
        this.refresh();
    }

    /** @private Refreshes after a restore. */
    restoreSuccess() {
        this.refresh();
    }

    /**
     * Reloads the list from the server, keeping the current page.
     * @param {{resetPage: boolean}} [options] - `resetPage: true` reloads from the first page.
     */
    refresh({ resetPage = false } = {}) {
        this.listElement.refresh({ resetPage });
    }

    /**
     * Changes `belongsTo` and `relationId` at once; the list reloads from the first page with one request. Without arguments it removes the scope.
     * @param {string} [belongsTo] - Name of the parent resource.
     * @param {string} [relationId] - Id of the parent resource.
     */
    setScope(belongsTo = '', relationId = '') {
        this.belongsTo = belongsTo;
        this.relationId = relationId;
    }

    /**
     * Sets an option of `config.customization` (e.g. `disableInsert`, `hideCheckboxSelection`).
     * @param {string} optionName - Name of the option.
     * @param {*} value - New value.
     */
    setCustomizationOption(optionName, value) {
        this.config = {
            ...this.config,
            customization: {
                ...this.config.customization,
                [optionName]: value
            }
        }
    }
}
