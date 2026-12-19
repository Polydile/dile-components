import { LitElement, html, css } from 'lit';
import { DileFormChangeDetect, DileForm } from '@dile/ui/mixins/form/index.js';
import '@dile/ui/components/checkbox/checkbox.js';
import '@dile/ui/components/select/select.js';
import '@dile/crud/components/select-ajax-simple/select-ajax-simple.js';
import '../crud-filter-select-search.js';
import '@dile/utils/components/datepicker/datepicker.js';
import '@dile/utils/components/datepicker/date-range-picker.js';
import { isDateFilter } from '../../../lib/dateFilters.js';

/**
 * Form with one field per filter, used inside `dile-crud-filters` and `dile-crud-filters-inline`.
 * Its custom properties are documented in `dile-crud-filters`.
 * @internal
 */
export class DileCrudFiltersForm extends DileFormChangeDetect(DileForm(LitElement)) {
  static styles = css`
    :host {
      display: block;
      font-size: var(--dile-crud-filters-label-font-size, var(--dile-input-label-font-size, 1em));
      --dile-select-font-size: var(--dile-crud-filters-select-font-size, var(--dile-select-font-size, 0.875em));
      --dile-input-label-font-size: var(--dile-crud-filters-label-font-size, var(--dile-input-label-font-size, 1em));
      --dile-input-padding: var(--dile-crud-filters-input-padding, var(--dile-input-padding, 5px));
      --dile-input-label-margin-bottom: var(--dile-crud-filters-label-margin-bottom, var(--dile-input-label-margin-bottom, 4px));
    }
    p {
      margin: var(--dile-crud-filters-field-margin, 0.4rem 0);
    }
    /* In the filters menu the icons inherit the white of its button, and they would not be seen in the field */
    dile-crud-filter-select-search {
      --dile-icon-color: var(--dile-input-color, #303030);
    }
  `;

  static get properties() {
    return {
      filters: { type: Array },
      searchPlaceholder: { type: String },
    };
  }

  constructor() {
    super();
    this.filters = [];
  }

  render() {
    return html`
            ${this.filters.map(filter => this.getFilterField(filter))}
        `;
  }

  /**
   * Returns the label of the option selected in a select_ajax filter field,
   * or an empty string when it is not known (yet).
   */
  getSelectedLabel(name) {
    const field = Array.from(this.shadowRoot?.querySelectorAll('dile-select-ajax-simple, dile-crud-filter-select-search') || [])
      .find(el => el.name === name);
    return field?.selectedLabel ?? '';
  }

  /**
   * Ignores the changes of the date filters that don't change the applied value: the event that the
   * range picker dispatches on its first render, dates that are not valid and dates being typed
   * ("25/12/20" is already a date), which are applied on Enter or when the field loses the focus.
   * The selects with search don't notify again a value that is already applied either.
   */
  detectChange(e) {
    const filter = this.filters.find(({ name }) => name === e.detail?.name);
    if (isDateFilter(filter) && (this.isTypingDate(filter) || !this.hasNewDate(filter))) {
      return;
    }
    if (this.isSearchFilter(filter) && String(e.detail.value ?? '') === String(filter.value || '')) {
      return;
    }
    super.detectChange(e);
  }

  isSearchFilter(filter) {
    return filter?.type === 'select_ajax' && !!filter.searchable;
  }

  isTypingDate(filter) {
    return this.getNodeElement(filter.name)?.shadowRoot?.activeElement?.localName === 'input';
  }

  hasNewDate(filter) {
    return this.getDateValue(filter) !== (filter.value || '');
  }

  /** Value of the field of a date filter, or the applied one when the field has an error. */
  getDateValue(filter) {
    const field = this.getNodeElement(filter.name);
    return !field || field.getValidationError() ? filter.value || '' : field.value || '';
  }

  /** Applies the typed date of a filter. */
  commitDate(filter) {
    if (this.hasNewDate(filter)) {
      super.detectChange();
    }
  }

  /** The date fields with an error keep the applied value in the form data, and an empty select with search is `''`. */
  adaptDataOut(data) {
    this.filters.filter(filter => isDateFilter(filter) && filter.name in data).forEach(filter => {
      data[filter.name] = this.getDateValue(filter);
    });
    this.filters.filter(filter => this.isSearchFilter(filter) && filter.name in data).forEach(filter => {
      data[filter.name] = data[filter.name] ?? '';
    });
    return data;
  }

  /** Also removes the error of a date field. */
  clearField(name) {
    super.clearField(name);
    if (this.filters.some(filter => filter.name === name && filter.type === 'date')) {
      this.getNodeElement(name)?.validate();
    }
  }

  getFilterField(filter) {
    if (filter.hidden) {
      return '';
    }
    switch (filter.type) {
      case 'select':
        return html`
            <dile-select label="${filter.label}" name="${filter.name}" value="${filter.value || ''}">
                <select slot="select">
                    <option value="">-</option>
                    ${filter.options.map(option => html`
                        <option value="${option.value}" ?selected=${filter.value === option.value}>${option.label}</option>
                    `)}
                </select>
            </dile-select>
        `;
      case 'select_ajax':
        return filter.searchable ? this.getSearchField(filter) : html`
            <dile-select-ajax-simple
                label="${filter.label}"
                name="${filter.name}"
                value="${filter.value || ''}"
                endpoint="${filter.endpoint}"
                displayProperty="${filter.optionLabelField || 'name'}"
                idProperty="${filter.optionValueField || 'id'}"
                resultDataProperty="${filter.resultDataProperty || 'data'}"
                selectDefaultPlaceholder="${filter.selectDefaultPlaceholder || ''}"
                emptyMessage="${filter.emptyMessage || ''}"
                ajaxErrorMessage="${filter.ajaxErrorMessage || ''}"
                message="${filter.message || ''}"
                pageParamName="${filter.pageParamName || ''}"
                .maxResults=${filter.maxResults}
                .getSelectResultList=${filter.getSelectResultList}
                .additionalQueryString=${filter.additionalQueryString}
                ?disabled=${filter.disabled || false}
                ?errored=${filter.errored || false}
            ></dile-select-ajax-simple>
        `;
      case 'date':
        return html`
            <dile-datepicker
                label="${filter.label}"
                name="${filter.name}"
                valueFormat="iso"
                validateDate
                ?calendarOnly=${filter.calendarOnly ?? true}
                .value=${filter.value || ''}
                .locale=${filter.locale || this.language || ''}
                .minDate=${filter.minDate}
                .maxDate=${filter.maxDate}
                .disableDates=${filter.disableDates}
                .firstDayOfWeek=${filter.firstDayOfWeek ?? 0}
                placeholder="${filter.placeholder || ''}"
                message="${filter.message || ''}"
                ?disabled=${filter.disabled || false}
                @dile-enter-pressed=${() => this.commitDate(filter)}
                @focusout=${() => this.commitDate(filter)}
            ></dile-datepicker>
        `;
      case 'date_range':
        return html`
            <dile-date-range-picker
                label="${filter.label}"
                name="${filter.name}"
                .value=${filter.value || ''}
                .locale=${filter.locale || this.language || ''}
                .minDate=${filter.minDate}
                .maxDate=${filter.maxDate}
                .disableDates=${filter.disableDates}
                .firstDayOfWeek=${filter.firstDayOfWeek ?? 0}
                .quickRanges=${filter.quickRanges || []}
                .visibleMonths=${filter.visibleMonths || 1}
                placeholder="${filter.placeholder || ''}"
                message="${filter.message || ''}"
                ?disabled=${filter.disabled || false}
            ></dile-date-range-picker>
        `;
      default:
        return html`
            <p>
                <dile-checkbox ?checked=${filter.active} name="${filter.name}">${filter.label}</dile-checkbox>
            </p>
        `;
    }
  }

  getSearchField(filter) {
    return html`
        <dile-crud-filter-select-search
            label="${filter.label}"
            name="${filter.name}"
            value="${filter.value || ''}"
            .valueLabel=${filter.valueLabel || ''}
            endpoint="${filter.endpoint}"
            displayProperty="${filter.optionLabelField || 'name'}"
            idProperty="${filter.optionValueField || 'id'}"
            resultDataProperty="${filter.resultDataProperty || 'data'}"
            queryStringVariable="${filter.queryStringVariable || 'q'}"
            placeholder="${filter.placeholder || this.searchPlaceholder || 'Search...'}"
            message="${filter.message || ''}"
            pageParamName="${filter.pageParamName || ''}"
            .emptyMessage=${filter.emptyMessage || undefined}
            .ajaxErrorMessage=${filter.ajaxErrorMessage || undefined}
            .maxResults=${filter.maxResults}
            .getSelectResultList=${filter.getSelectResultList}
            .additionalQueryString=${filter.additionalQueryString}
            ?disabled=${filter.disabled || false}
            ?errored=${filter.errored || false}
        ></dile-crud-filter-select-search>
    `;
  }
}
