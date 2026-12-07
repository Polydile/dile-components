import { DileSelectSearchableBase } from './DileSelectSearchableBase.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Select with a search field that loads its options from an HTTP endpoint as the user types
 * (`GET endpoint?q=keyword`), shown in an accessible overlay popup (a nested dile-select-overlay).
 * With `static`, all the options are loaded once and there is no search field. The text of an
 * initial value (or one set with `set()`) is fetched from `endpoint/value`.
 *
 * @fires dile-select-ajax-selected-text-changed - When the value changes. Bubbles and is composed. `detail`: `{ selectedText }`, the text of the selected option.
 */
export class DileSelectAjaxOverlay extends DileSelectSearchableBase {

  static get properties() {
    return {
      /** URL of the API endpoint that returns the options. Requests are `endpoint?queryStringVariable=keyword`, and `endpoint/value` to get the text of a value. */
      endpoint: { type: String },
      /** Message shown when the request fails. Default: "Error loading data", translated to the language of the element (see `DILE_TEXTS`). */
      ajaxErrorMessage: { type: String },
      /** Whether the last request failed. Set by the component. */
      ajaxError: { type: Boolean },
      /** Name of the query string variable that carries the keyword. */
      queryStringVariable: { type: String },
      /** Property of the JSON response that holds the array of items. Leave it blank when the response is the array itself. */
      resultDataProperty: { type: String },
      /** Disables the search: every option is loaded on initialization and the nested dile-select-overlay shows its own trigger. */
      static: {
        type: Boolean,
      },
      /** Object with additional query string parameters added to the search request URL. */
      additionalQueryString: {type: Object },
    };
  }

  constructor() {
    super();
    this.ajaxError = false;
    this.static = false;
    this.queryStringVariable = 'q';
  }

  firstUpdated() {
    super.firstUpdated();
    if(this.static) {
      this.loadData();
    }
  }

  get selectedTextChangedEventName() {
    return 'dile-select-ajax-selected-text-changed';
  }

  get hasSearchField() {
    return !this.static;
  }

  get statusText() {
    return this.ajaxError ? (this.ajaxErrorMessage ?? dileText(this, 'select.ajaxError')) : (this.emptyMessage ?? dileText(this, 'select.empty'));
  }

  resolveSelectedText() {
    this.searchValueInitial();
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
   * Sets the results from the response of a search request.
   * @param {Object} json - The response.
   * @protected
   */
  registerData(json) {
    this.setResults(this.getResultData(json));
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
}
