import { LitElement, html, css } from 'lit';
import '@dile/iconlib/material-icons/filter-alt.js';
import '../crud-filters-form.js';
import '../crud-list-options.js'
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import { isDateFilter } from '../../../lib/dateFilters.js';

/**
 * Filters control of the CRUD toolbar: a `dile-crud-list-options` button that opens a form with
 * the filters of the resource config (`availableFilters`: checkboxes, selects, ajax selects,
 * dates and date ranges).
 *
 * @fires filters-changed - When the user changes a filter, or `removeFilter()` is called. Bubbles and is composed. `detail`: `{ filters }`: the filters array, with the `value`, `active` (and `valueLabel` for `select_ajax`) of each filter updated.
 * @fires filters-display-changed - When the label of the selected option of a `select_ajax` filter becomes known, so the chips can show it without reloading the list. Bubbles and is composed. `detail`: `{ filters }`.
 * @cssprop --dile-crud-filters-label-font-size - Font size of the filters form and its labels. Defaults to `--dile-input-label-font-size`, then `1em`.
 * @cssprop --dile-crud-filters-select-font-size - Font size of the select fields. Defaults to `--dile-select-font-size`, then `0.875em`.
 * @cssprop --dile-crud-filters-input-padding - Padding of the fields. Defaults to `--dile-input-padding`, then `5px`.
 * @cssprop --dile-crud-filters-label-margin-bottom - Bottom margin of the labels. Defaults to `--dile-input-label-margin-bottom`, then `4px`.
 * @cssprop [--dile-crud-filters-field-margin=0.4rem 0] - Margin of the checkbox filters.
 * @cssprop [--dile-crud-action-color=#888] - Background color of the filters button and the round icon.
 * @cssprop [--dile-on-crud-action-color=#fff] - Text color of the filters button.
 * @cssprop [--dile-crud-action-focus-color=#12354d] - Outline color of the focused round icon.
 * @cssprop --dile-crud-action-border-color - Border color of the filters button, also of the round icon. Defaults to `--dile-button-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-border-width - Border width of the filters button, also of the round icon (`0` by default). Defaults to `--dile-button-border-width`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-border-radius - Border radius of the filters button, also of the round icon (`50%` by default). Defaults to `--dile-button-border-radius`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-background-color - Background color on hover of the filters button. Defaults to `--dile-button-hover-background-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-text-color - Text and icon color on hover of the filters button. Defaults to `--dile-button-hover-text-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-border-color - Border color on hover of the filters button. Defaults to `--dile-button-hover-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-icon-size - Icon size of the filters button. Defaults to `--dile-button-icon-size`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-round-icon-size - Icon size of the round button on narrow screens. Defaults to `--dile-icon-size`, then `24px`.
 * @cssprop [--dile-crud-action-round-icon-padding=0.5rem] - Space around the icon of the round button on narrow screens.
 * @cssprop --dile-crud-action-icon-separation - Space between the icon and the text of the filters button. Defaults to `--dile-button-icon-separation`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-options-menu-background-color - Background color of the menu. Defaults to `--dile-primary-light-color`.
 * @cssprop --dile-crud-list-options-menu-color - Text color of the menu. Defaults to `--dile-on-primary-light-color`.
 * @cssprop [--dile-crud-list-options-menu-padding=0.5rem] - Padding of the menu.
 * @cssprop [--dile-crud-list-options-font-size=1rem] - Font size of the filters button.
 * @cssprop [--dile-crud-list-options-font-weight=bold] - Font weight of the filters button.
 * @cssprop [--dile-crud-list-options-text-transform=none] - Text transform of the filters button.
 * @cssprop [--dile-crud-list-options-letter-spacing=0] - Letter spacing of the filters button.
 * @cssprop [--dile-crud-list-options-padding-y=0.5rem] - Vertical padding of the filters button.
 * @cssprop [--dile-crud-list-options-padding-x=0.8rem] - Horizontal padding of the filters button.
 */
export class DileCrudFilters extends DileI18nMixin(LitElement) {
    static get properties() {
      return {
        /** Filters of the resource config (`availableFilters`), with their current `value` and `active` state. */
        filters: { type: Array },
        /**
         * Icon of the button: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template. Default: `"material.filter-alt"`.
         * @type {string|import('lit').TemplateResult}
         */
        icon: { type: String },
        /**
         * Side of the button the menu is aligned with: `"right"` (default) or `"left"`.
         * @type {'right'|'left'}
         */
        menuAlign: { type: String },
      };
    }

    constructor() {
        super();
        this.filters = [];
    }

    render() {
        return html`
            <dile-crud-list-options .icon=${this.icon || 'material.filter-alt'} .menuAlign=${this.menuAlign} label="${this.translations.filters_label}" >
                ${this.formTemplate}
            </dile-crud-list-options>
        `;
    }

    /** @private Template of the filters form. */
    get formTemplate() {
        return html`
            <dile-crud-filters-form 
                id="elform"
                .filters=${this.filters} 
                .language=${this.language}
                .searchPlaceholder=${this.translations.filter_search_placeholder}
                @dile-form-changed=${this.filtersChanged}
                @dile-select-ajax-data-loaded=${this.selectAjaxDataLoaded}
            ></dile-crud-filters-form>
        `;
    }

    /**
     * Clears a filter (unchecks it, or resets its select or its date) and dispatches `filters-changed`.
     * @param {string} filterName - Name of the filter.
     */
    removeFilter(filterName) {
        const form = this.shadowRoot.getElementById('elform');
        if (form) {
            form.clearField(filterName);
        }

        this.filters = this.filters.map(filter => {
            if (filter.name === filterName) {
                const isEmptyText = ['select', 'select_ajax'].includes(filter.type) || isDateFilter(filter);
                this.setFilterValue(filter, isEmptyText ? '' : false);
            }
            return filter;
        });
        this.dispatchFiltersChanged();
    }

    /** @private Updates the filters from the form data. */
    filtersChanged(e) {
        const data = e.detail.data;
        const form = this.shadowRoot.getElementById('elform');
        this.filters = this.filters.map(filter => {
            if (filter.name in data) {
                const valueLabel = filter.type === 'select_ajax' && form
                    ? form.getSelectedLabel(filter.name)
                    : '';
                this.setFilterValue(filter, data[filter.name], valueLabel);
            }
            return filter;
        });
        this.dispatchFiltersChanged();
    }

    /** @private Sets the value and the active state of a filter. */
    setFilterValue(filter, value, valueLabel = '') {
        switch (filter.type) {
            case 'select':
            case 'date':
            case 'date_range':
                filter.active = value !== '';
                filter.value = value;
                break;
            case 'select_ajax':
                filter.active = value !== '';
                filter.value = value;
                filter.valueLabel = value !== '' ? valueLabel : '';
                break;
            default:
                filter.active = value;
                filter.value = value;
        }
    }

    // Options of a select_ajax filter were loaded: resolve the chip label without
    // dispatching filters-changed (that would reload the list).
    /** @private Resolves the chip label of a `select_ajax` filter. */
    selectAjaxDataLoaded(e) {
        const { name, value, selectedLabel } = e.detail;
        const filter = this.filters.find(f => f.name === name && f.type === 'select_ajax');
        if (!filter || !filter.active || String(filter.value) !== String(value ?? '')) {
            return;
        }
        if ((filter.valueLabel || '') !== (selectedLabel || '')) {
            filter.valueLabel = selectedLabel || '';
            this.dispatchEvent(new CustomEvent('filters-display-changed', {
                bubbles: true,
                composed: true,
                detail: {
                    filters: this.filters,
                }
            }));
        }
    }

    /** @private Dispatches `filters-changed`. */
    dispatchFiltersChanged() {
        this.dispatchEvent(new CustomEvent('filters-changed', {
            bubbles: true,
            composed: true,
            detail: {
                filters: this.filters,
            }
        }));
    }
}
