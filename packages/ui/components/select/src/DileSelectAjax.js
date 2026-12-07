import { LitElement, html, css } from 'lit';
import '../../input/input-search.js';
import '../../spinner/spinner-horizontal.js';
import { DileNativeValidity, DileEmitChange, FIELD_MESSAGE_ID } from '../../../mixins/form/index.js';
import '../select.js';
import { labelStyles } from '../../input/src/label-styles.js';
import { messageStyles } from '../../input/src/message-styles.js';
import { dileText } from '../../../lib/language/texts.js';


/**
 * Select that loads its options from an HTTP endpoint. The user types in a search field
 * (`GET endpoint?q=keyword`) and picks one of the results in a native select (a nested
 * `dile-select`). With `static`, all the options are loaded once and there is no search field.
 * The text of an initial value (or one set with `set()`) is fetched from `endpoint/value`.
 * See `dile-select-ajax-overlay` for a version with an overlay popup.
 *
 * @fires dile-select-ajax-selected-text-changed - When the value changes. Bubbles and is composed. `detail`: `{ selectedText }`, the text of the selected option.
 * @cssprop [--dile-input-width=100%] - Width of the results box.
 * @cssprop [--dile-input-padding=7px 5px] - Padding of the results box.
 * @cssprop [--dile-input-border-radius=5px] - Border radius of the results box.
 * @cssprop [--dile-input-border-width=1px] - Border width of the results box.
 * @cssprop [--dile-input-border-color=#888] - Border color of the results box.
 * @cssprop [--dile-background-color=#fff] - Background color of the results box.
 * @cssprop [--dile-on-background-color=#303030] - Text color of the results box. Also the fallback of `--dile-input-label-color`.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space between the label and the field.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-required-indicator="*"] - Content of the required indicator added after the label.
 * @cssprop [--dile-required-indicator-margin=0.2em] - Left margin of the required indicator.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 * @cssprop [--dile-input-message-padding-top=4px] - Space between the field and the message.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 */
export class DileSelectAjax  extends DileNativeValidity(DileEmitChange(LitElement)) {

  static get styles() {
    return [
      labelStyles,
      messageStyles,
      css`
      * {
        box-sizing: border-box;
      }
      :host {
        display: block;
        position: relative;
        margin-bottom: 10px;
      }
      #result {
          margin-bottom: 0.5rem;
      }
      .anchor {
        margin-top: 0.5rem;
        position: relative;
      }
      section {
        min-height: 2.5rem;
        width: var(--dile-input-width, 100%);
        border-radius: var(--dile-input-border-radius, 5px);
        padding: var(--dile-input-padding,  7px 5px);
        display: none;
        position: absolute;
        background-color: var(--dile-background-color, #fff);
        color: var(--dile-on-background-color, #303030);
        border: var(--dile-input-border-width, 1px) solid var(--dile-input-border-color, #888);
        flex-direction: column;
        justify-content: center;
        z-index: 2;
      }
      p {
        margin: 0;
      }
      .opened {
        display: flex;
      }
      dile-select {
        margin-bottom: 0;
        --dile-input-width: 100%;
      }
    `];
  }

  static get formAssociated() {
    return true;
  }

  static get properties() {
    return {
      /** Text of the empty first option of the generated select. Default: "Select an option...", translated to the language of the element (see `DILE_TEXTS`). */
      selectDefaultPlaceholder: { type: String },
      /** URL of the API endpoint that returns the options. Requests are `endpoint?queryStringVariable=keyword`, and `endpoint/value` to get the text of a value. */
      endpoint: { type: String },
      /** Text of the label shown above the field. */
      label: { type: String },
      /** Value (the `idProperty` of the item) of the selected option, or `undefined` when nothing is selected. */
      value: { type: String },
      /** Name of the field, sent in the `element-changed` event and used in form submissions. Reflected. */
      name: { type: String, reflect: true },
      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
      /** Disables the field. */
      disabled: { type: Boolean },
      /** Shows the error state (also sets `aria-invalid` on the search field or the select). */
      errored: { type: Boolean },
      /** Items of the current results. Filled by the component from the endpoint: usually you should not set it. */
      data: { type: Array },
      /** Placeholder of the search field. */
      placeholder: { type: String },
      /** Message shown when a search returns no results. Default: "No results found", translated to the language of the element (see `DILE_TEXTS`). */
      emptyMessage: { type: String },
      /** Text of the selected option. Assigned automatically: read it rather than setting it. */
      selectedText: { type: String },
      /** Message shown when the request fails. Default: "Error loading data", translated to the language of the element (see `DILE_TEXTS`). */
      ajaxErrorMessage: { type: String },
      /** Whether the last request failed. Set by the component. */
      ajaxError: { type: Boolean },
      /** Name of the query string variable that carries the keyword. */
      queryStringVariable: { type: String },
      /** Property of the JSON response that holds the array of items. Leave it blank when the response is the array itself. */
      resultDataProperty: { type: String },
      /** Property of each item with the text to display. */
      displayProperty: { type: String },
      /** Property of each item used as its value. */
      idProperty: { type: String },
      /** Delay, in milliseconds, of the search field before it reports the typed keyword. */
      delay: { type: Number },
      opened: {
        type: Boolean,
        state: true,
      },
      keyword: {
        type: String,
        state: true,
       },
      loading: {
        type: Boolean,
        state: true,
      },
      isSelected: {
        type: Boolean,
        state: true,
      },
      /** Disables the search: every option is loaded on initialization and shown in the select. */
      static: {
        type: Boolean,
      },
      /** Message shown under the field (an error message when `errored`). Also applied as the accessible description of the search field or the select. */
      message: { type: String },
      /** Clears `errored` and `message` when the user interacts with the field. */
      hideErrorOnInput: { type: Boolean },
      /** Object with additional query string parameters added to the search request URL. */
      additionalQueryString: {type: Object },
    };
  }

  updated(changedProperties) {
    if(changedProperties.has("value")) {
      this.emitChange();
      this.dispatchSelectedTextChanged();
      this.internals.setFormValue(this.value);
    }
  }

  constructor() {
    super();
    this.placeholder = "Search to choose...";
    this.data = [];
    this.keyword = '';
    this.loading = false;
    this.errored = false;
    this.ajaxError = false;
    this.isSelected = false;
    this.static = false;
    /** @private */
    this.blurHandler = this.close.bind(this);
    this.queryStringVariable = 'q';
    this.delay = 300;
    this.idProperty = 'id';
    /** @private */
    this.internals = this.attachInternals();
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('blur', this.blurHandler);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('blur', this.blurHandler);
  }

  firstUpdated() {
    if(this.value) {
      this.isSelected = true;
      this.searchValueInitial();
    }
    if(this.static) {
      this.loadData();
    }
  }

  /**
   * Fetches `endpoint/value` to get the text of the current value.
   * @protected
   */
  searchValueInitial() {
    fetch(`${this.endpoint}/${this.value}`)
      .then(response => response.json())
      .then(json => this.registerText(json))
      .catch(error => this.registerError(error));
  }

  /**
   * Stores the text of the current value from the response of `searchValueInitial()`.
   * @param {Object} json - The response.
   * @protected
   */
  registerText(json) {
    this.selectedText = json[this.resultDataProperty][this.displayProperty];
    this.loading = false;
  }


  /**
   * The dile-input-search of the search state, when rendered.
   */
  get search() {
    return this.shadowRoot.getElementById('search');
  }

  /**
   * The nested dile-select with the results, when rendered.
   */
  get select() {
    return this.shadowRoot.getElementById('elselect');
  }

  render() {
    return html`
      <div>
        ${this.label
          ? html`<label for="textField" class="field-label">${this.label}</label>`
          : ""}
        ${this.isSelected
          ? this.selectedTemplate
          : this.static ? this.loadingOrLoadedTemplate : this.searchTemplate
        }
      </div>
      ${this.messageTemplate}
    `;
  }

  /**
   * Template of the read-only field shown once an option is selected.
   * @protected
   */
  get selectedTemplate() {
    return html`
      <dile-input-search
        id="result"
        ?errored=${this.errored}
        ?required=${this.required}
        ?disabled=${this.disabled}
        .accessibleDescription=${this.message || undefined}
        value="${this.selectedText}"
        readOnly
        @dile-input-search-cleared=${this.onClearSelected}
        @dile-input-search=${this.hideErrorOnInteraction}
      ></dile-input-search>
    `;
  }

  /**
   * Template of the search field and the results box.
   * @protected
   */
  get searchTemplate() {
    return html`
      <dile-input-search
        id="search"
        placeholder="${this.placeholder}"
        label="${this.label}"
        ?errored=${this.errored}
        ?required=${this.required}
        ?disabled=${this.disabled}
        .accessibleDescription=${this.message || undefined}
        @focus=${this.onFocus}
        @dile-input-search=${this.onTextInput}
        delay="${this.delay}"
      ></dile-input-search>
      <div class="anchor">
        <section class="${this.opened && this.keyword.length > 0 ? 'opened' : ''}">
          ${this.loadingOrLoadedTemplate}
        </section>
      </div>
    `;
  }

  /**
   * Template of the results: the spinner while loading, the results otherwise.
   * @protected
   */
  get loadingOrLoadedTemplate() {
    return html`
      ${this.loading
        ? this.loadingTemplate
        : this.loadedTemplate
      }
    `;
  }

  /**
   * Template shown while loading.
   * @protected
   */
  get loadingTemplate() {
    return html`<dile-spinner-horizontal active></dile-spinner-horizontal>`;
  }

  /**
   * Template of the loaded results: the error message, the empty message or the select.
   * @protected
   */
  get loadedTemplate() {
    return html`
      ${this.ajaxError
        ? html`<p>${(this.ajaxErrorMessage ?? dileText(this, 'select.ajaxError'))}</p>`
        : html`
          ${this.data.length == 0
            ? this.emptyTemplate
            : this.dataTemplate
          }
        `
      }
    `;
  }

  /**
   * Template shown when there are no results.
   * @protected
   */
  get emptyTemplate() {
    return html`
      <p>
        ${(this.emptyMessage ?? dileText(this, 'select.empty'))}
      </p>
    `;
  }

  /**
   * Template of the nested dile-select with the results.
   * @protected
   */
  get dataTemplate() {
    return html`
        <dile-select
          id="elselect"
          @element-changed=${this.doSelected}
          name="generated-select-field"
          ?errored=${this.errored}
          ?required=${this.required}
        >
          <select slot="select" aria-description=${this.message || ''}>
            <option value="">${(this.selectDefaultPlaceholder ?? dileText(this, 'select.placeholder'))}</option>
            ${this.data.map(item => html`
              <option value="${item[this.idProperty]}">${item[this.displayProperty]}</option>
            `)}
          </select>
        </dile-select>
    `;
  }

  /**
   * Template of the message under the field.
   * @protected
   */
  get messageTemplate() {
    return html`
      ${this.message
        ? html`<div id="${FIELD_MESSAGE_ID}" class="message ${this.errored ? 'errored-msg' : ''}"><span>${this.message}</span></div>`
        : ''
      }
    `
  }

  /**
   * Opens the results box when the search field gets focus.
   * @private
   */
  onFocus() {
    this.opened = true;
  }

  /**
   * Handles the keyword typed in the search field and loads the results.
   * @private
   */
  onTextInput(e) {
    this.keyword = e.detail.keyword;
    this.loadData();
    this.hideErrorOnInteraction();
  }

  /**
   * Clears the error when `hideErrorOnInput` is set and the field is errored.
   */
  hideErrorOnInteraction() {
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
  }

  /**
   * Requests the options for the current `keyword` to the endpoint.
   */
  loadData() {
    this.loading = true;
    this.ajaxError = false;
    const url = this.computeRequestURL();

    fetch(url)
      .then(response => response.json())
      .then(json => this.registerData(json))
      .catch(error => this.registerError(error));
  }

  /**
   * Builds the request URL from `endpoint`, `queryStringVariable`, `keyword` and `additionalQueryString`.
   * @returns {string}
   * @protected
   */
  computeRequestURL() {
    const baseUrl = `${this.endpoint}?${this.queryStringVariable}=${this.keyword}`;

    if (this.additionalQueryString && typeof this.additionalQueryString === 'object') {
      const additionalParams = Object.entries(this.additionalQueryString)
        .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
        .join('&');

      return `${baseUrl}&${additionalParams}`;
    }

    return baseUrl;
  }


  /**
   * Marks the request as failed (`ajaxError`).
   * @protected
   */
  registerError(err) {
    this.ajaxError = true;
    this.loading = false;
  }

  /**
   * Sets `data` from the response of a search request.
   * @param {Object} json - The response.
   * @protected
   */
  registerData(json) {
    this.data = this.getResultData(json);
    this.updateComplete.then( () => this.loading = false )
  }

  /**
   * Extracts the array of items from the response, using `resultDataProperty` when set.
   * @param {Object} json - The response.
   * @returns {Array<Object>}
   * @protected
   */
  getResultData(json) {
    if (this.resultDataProperty === undefined || this.resultDataProperty === '') {
      return json;
    } else {
      return json[this.resultDataProperty];
    }
  }

  /**
   * Handles the `element-changed` event of the nested dile-select.
   * @private
   */
  doSelected(e) {
    let value = e.detail.value;
    if(e.detail.name === 'generated-select-field' && value !== '') {
      this.selectedText = this.select.getOptionByValue(value).innerText;
      this.value = value;
      this.isSelected = true;
    }
    e.stopPropagation();
    this.hideErrorOnInteraction();
  }

  /**
   * Clears the error state: sets `errored` to `false` and empties `message`.
   */
  clearError() {
    this.errored = false;
    this.message = '';
  }

  /**
   * Handles the clear button of the read-only selected field: goes back to the search state.
   * @private
   */
  onClearSelected() {
    this.value = undefined;
    this.isSelected = false;
    if(! this.static) {
      this.keyword = '';
      this.selectedText = '';
      this.data = [];
      this.updateComplete.then(() => {
        this.search.focus();
      });
    }
    this.hideErrorOnInteraction();
  }

  /**
   * Closes the results box.
   */
  close() {
    this.opened = false;
  }

  /**
   * Clears the selection and goes back to the search state.
   */
  clear() {
    this.isSelected = false;
    this.value = undefined;
    this.selectedText = '';
  }

  /**
   * Selects a value programmatically and fetches its text from `endpoint/value`.
   * @param {string} value - Value (`idProperty`) of the item to select.
   */
  set(value) {
    this.value = value;
    if(value) {
      this.isSelected = true;
      this.searchValueInitial();
    }
  }

  /**
   * Dispatches `dile-select-ajax-selected-text-changed` with `{ selectedText }`.
   * @protected
   */
  dispatchSelectedTextChanged() {
    this.dispatchEvent(new CustomEvent('dile-select-ajax-selected-text-changed',
      {
        bubbles: true,
        composed: true,
        detail: { selectedText: this.selectedText }
      }
    ));
  }
}
