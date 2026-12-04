import { LitElement, html, css } from 'lit';
import { DileEmmitChange, DileNativeValidity } from '@dile/ui/mixins/form/index.js';
import { DileAxios } from '../../../lib/DileAxios.js';
import '@dile/ui/components/select/select.js';
import '@dile/ui/components/spinner/spinner-horizontal.js';
import { labelStyles } from '@dile/ui/components/input/src/label-styles.js';
import { messageStyles } from '@dile/ui/components/input/src/message-styles.js';

/**
 * Form-associated select whose options are loaded once from `endpoint` with Axios when the component
 * is connected (no search). Renders a `dile-select`, a spinner while loading and messages when there
 * is no data or the request fails. Works as a field of `DileForm`.
 *
 * @fires element-changed - When the value changes. `detail`: `{ name, value, selectedItem, selectedLabel }`: the `name` of the field, the selected id, the loaded item of that id (or `null`) and its `displayProperty` (or `''`). Bubbles and is composed.
 * @fires dile-select-ajax-data-loaded - When the options are loaded. It is not a value change. `detail`: `{ name, value, data, selectedItem, selectedLabel }`: as `element-changed`, plus the loaded items in `data`. Bubbles and is composed.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label and of the empty / error messages.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Bottom margin of the label.
 * @cssprop [--dile-on-background-color=#303030] - Color of the empty message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the error message (also of the request error message).
 */
export class DileSelectAjaxSimple extends DileAxios(DileNativeValidity(DileEmmitChange(LitElement))) {
  static get formAssociated() {
    return true;
  }


  static get styles() {
    return [
      labelStyles,
      messageStyles,
      css`
        :host {
          display: block;
          margin-bottom: 10px;
        }
        dile-select {
          --dile-input-width: 100%;
          margin-bottom: 0;
        }
        .spinner-container {
          min-height: 2.5rem;
          display: flex;
          align-items: center;
        }
        p.empty {
          margin: 0;
          font-size: var(--dile-input-label-font-size, 1em);
          color: var(--dile-on-background-color, #303030);
        }
        p.error {
          margin: 0;
          font-size: var(--dile-input-label-font-size, 1em);
          color: var(--dile-input-message-error-color, #c00);
        }
      `
    ];
  }

  static get properties() {
    return {
      /** Reflected. Name of the field, for the form integration. */
      name: { type: String, reflect: true },
      /** Label shown above the select. */
      label: { type: String },
      /** URL to load the options from with `GET`. */
      endpoint: { type: String },
      /** Id of the selected option. */
      value: { type: String },
      /** Reflected. Marks the field as required: shows the required indicator in the label and sets `aria-required`. */
      required: { type: Boolean, reflect: true },
      /** Disables the select. */
      disabled: { type: Boolean },
      /** Shows the field with the error style. */
      errored: { type: Boolean },
      /** Help or error message shown below the select. */
      message: { type: String },
      /** Text of the empty option. */
      selectDefaultPlaceholder: { type: String },
      /** Message shown when the endpoint returns no options. */
      emptyMessage: { type: String },
      /** Message shown when the request fails. */
      ajaxErrorMessage: { type: String },
      /** First-level property of the response body that holds the array of options. */
      resultDataProperty: { type: String },
      /** Function `(response) => array` that extracts the options from the response body. It has priority over `resultDataProperty`. */
      getSelectResultList: { type: Object },
      /** Property of each item shown as the option text. */
      displayProperty: { type: String },
      /** Property of each item used as the option value. */
      idProperty: { type: String },
      /** Maximum number of results; sent in `pageParamName` when both are set. */
      maxResults: { type: Number },
      /** Query string parameter that carries `maxResults`. */
      pageParamName: { type: String },
      /** Extra query string parameters sent in the request. */
      additionalQueryString: { type: Object },
      loading: { type: Boolean, state: true },
      ajaxError: { type: Boolean, state: true },
      data: { type: Array, state: true },
    };
  }

  constructor() {
    super();
    this.selectDefaultPlaceholder = 'Select an option...';
    this.emptyMessage = 'No data available';
    this.ajaxErrorMessage = 'Error loading data';
    this.resultDataProperty = 'data';
    this.displayProperty = 'name';
    this.idProperty = 'id';
    this.loading = false;
    this.ajaxError = false;
    this.data = [];
    /** @private `ElementInternals` of the form-associated element. */
    this.internals = this.attachInternals();
  }

  firstUpdated() {
    this._defaultValue = this.value;
  }

  /** Called by the browser when the owner form is reset: restores the initial value */
  formResetCallback() {
    super.formResetCallback?.();
    this.value = this._defaultValue;
  }

  connectedCallback() {
    super.connectedCallback();
    this.loadData();
  }

  updated(changedProperties) {
    if (changedProperties.has('value')) {
      this.internals.setFormValue(this.value ?? '');
      this.selectCurrentValue();
      this.emmitChange();
    }
  }

  /** Loads the options from `endpoint` and dispatches `dile-select-ajax-data-loaded`. Called when the component is connected. */
  loadData() {
    this.loading = true;
    this.ajaxError = false;
    let params = { ...(this.additionalQueryString || {}) };
    if (this.pageParamName && this.maxResults) {
      params[this.pageParamName] = this.maxResults;
    }
    this.axiosInstance.get(this.endpoint, { params })
      .then((response) => {
        if (response.status === 200) {
          this.data = this.getResultData(response.data);
          this.updateComplete.then(() => {
            this.loading = false;
            if (this.value) {
              this.selectCurrentValue();
            }
            this.dispatchDataLoaded();
          });
        } else {
          this.registerError();
        }
      })
      .catch(() => this.registerError());
  }

  /**
   * Extracts the options from the response body (`getSelectResultList`, `resultDataProperty` or the body when it is an array).
   * @param {Object|Array} json - The response body.
   * @returns {Array}
   */
  getResultData(json) {
    if (this.getSelectResultList) {
      return this.getSelectResultList(json) ?? [];
    }
    if (this.resultDataProperty) {
      return json[this.resultDataProperty] ?? [];
    }
    return Array.isArray(json) ? json : [];
  }

  /**
   * The item in `data` whose `idProperty` matches the current `value`, or null.
   */
  get selectedItem() {
    if (this.value === undefined || this.value === null || this.value === '') {
      return null;
    }
    return (this.data || []).find(item => String(item[this.idProperty]) === String(this.value)) ?? null;
  }

  /**
   * The `displayProperty` of the selected item, or an empty string when unknown.
   */
  get selectedLabel() {
    return this.selectedItem?.[this.displayProperty] ?? '';
  }

  /** Dispatches `element-changed` with the value and the selected item. */
  emmitChange() {
    this.dispatchEvent(new CustomEvent('element-changed', {
      bubbles: true,
      composed: true,
      detail: {
        name: this.name,
        value: this.value,
        selectedItem: this.selectedItem,
        selectedLabel: this.selectedLabel,
      }
    }));
  }

  // Notifies that options are available, without emitting a value change
  /** Dispatches `dile-select-ajax-data-loaded`. */
  dispatchDataLoaded() {
    this.dispatchEvent(new CustomEvent('dile-select-ajax-data-loaded', {
      bubbles: true,
      composed: true,
      detail: {
        name: this.name,
        value: this.value,
        data: this.data,
        selectedItem: this.selectedItem,
        selectedLabel: this.selectedLabel,
      }
    }));
  }

  /** @private Shows the request error message. */
  registerError() {
    this.ajaxError = true;
    this.loading = false;
  }

  // Sets the native select value after options are rendered
  /** Sets `value` in the inner `dile-select` (after the options are rendered). */
  selectCurrentValue() {
    const select = this.shadowRoot.querySelector('dile-select');
    if (select) {
      select.value = this.value;
    }
  }

  /** @private Sets `value` when the inner select changes. */
  onSelected(e) {
    this.value = e.detail.value;
    e.stopPropagation();
  }

  /**
   * Clears the select value and resets it to empty.
   * Used by DileForm.clearData() method.
   */
  clear() {
    this.value = '';
  }

  /**
   * Clears the error state and error message.
   * Used when need to clean error messages from the field.
   */
  clearError() {
    this.errored = false;
    this.message = '';
  }

  render() {
    return html`
      ${this.label ? html`<label class="field-label">${this.label}</label>` : ''}
      ${this.loading
        ? html`<div class="spinner-container"><dile-spinner-horizontal active></dile-spinner-horizontal></div>`
        : this.ajaxError
          ? html`<p class="error">${this.ajaxErrorMessage}</p>`
          : this.data.length === 0
            ? html`<p class="empty">${this.emptyMessage}</p>`
            : html`
                <dile-select
                  name="${this.name}"
                  value="${this.value ?? ''}"
                  ?disabled=${this.disabled}
                  ?errored=${this.errored}
                  ?required=${this.required}
                  message="${this.message || ''}"
                  @element-changed=${this.onSelected}
                >
                  <select slot="select">
                    <option value="">${this.selectDefaultPlaceholder}</option>
                    ${this.data.map(item => html`
                      <option value="${item[this.idProperty]}">${item[this.displayProperty]}</option>
                    `)}
                  </select>
                </dile-select>
              `
      }
    `;
  }
}
