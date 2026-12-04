import { DileInputSuggestionsBase } from '@dile/ui/components/input-suggestions/index.js';
import { DileAxios } from '../../../lib/DileAxios.js';

/**
 * # dile-ajax-input-suggestions
 *
 * Ajax variant of DileInputSuggestionsBase (`@dile/ui`), with the same request API as
 * dile-ajax-select-crud-overlay. It requests the suggestions to `endpoint` with Axios
 * (DileAxios), sending the typed text in `queryStringVariable`.
 *
 * How the list is extracted from the response, by priority:
 * 1. `getSelectResultList(response)`, which receives the whole body;
 * 2. `resultDataProperty`, name of the first-level property holding the array;
 * 3. the whole body, when it already is the array.
 *
 * Inherits the properties, slots and styling of `DileInputSuggestionsBase` of `@dile/ui` (documented in `dile-input-suggestions`).
 *
 * @fires element-changed - When the text of the field changes. `detail`: `{ name, value }`: the `name` of the field and the typed text. Bubbles and is composed.
 * @fires dile-input-suggestions-selected - When a suggestion is chosen. `detail`: `{ name, item }`: the `name` of the field and the whole suggestion object. Bubbles and is composed.
 * @slot prefix - Content inside the field border, before the text (e.g. an icon).
 * @slot suffix - Content inside the field border, after the text (e.g. an icon button).
 * @cssprop [--dile-input-suggestions-min-width=16rem] - Minimum width of the suggestions list when the field is narrower.
 * @cssprop [--dile-input-suggestions-margin-bottom=10px] - Bottom margin of the component.
 * @csspart option - Each suggestion of the list.
 * @csspart option-highlighted - The highlighted suggestion.
 * @csspart option-selected - The selected suggestion.
 * @csspart option-content - The content of each suggestion.
 */
export class DileAjaxInputSuggestions extends DileAxios(DileInputSuggestionsBase) {
  static get properties() {
    return {
      /** URL to request the suggestions with `GET`. */
      endpoint: { type: String },
      /** Query string variable that carries the typed text. */
      queryStringVariable: { type: String },
      /** Extra query string parameters sent in every request. */
      additionalQueryString: { type: Object },
      /** First-level property of the response body that holds the array of suggestions. */
      resultDataProperty: { type: String },
      /** Number of results to request; sent in `pageParamName` when both are set. */
      maxResults: { type: Number },
      /** Query string parameter that carries `maxResults`. */
      pageParamName: { type: String },
      /** Function `(body) => array` that extracts the suggestions from the response body. It has priority over `resultDataProperty`. */
      getSelectResultList: { type: Object },
    };
  }

  constructor() {
    super();
    this.queryStringVariable = 'q';
  }

  /** Requests the suggestions for the current `keyword` and sets them with `setResults()`. Responses of old requests are discarded; a failed request shows no suggestions. */
  loadData() {
    const requestId = this._requestId;
    const params = { ...(this.additionalQueryString || {}) };
    if (this.pageParamName && this.maxResults) {
      params[this.pageParamName] = this.maxResults;
    }
    params[this.queryStringVariable] = this.keyword;
    this.axiosInstance
      .get(this.endpoint, { params })
      .then((response) => {
        const body = response.data;
        this.setResults(body?.error ? [] : this.getResultList(body), requestId);
      })
      .catch(() => this.setResults([], requestId));
  }

  /**
   * Extracts the list of suggestions from the response body (`getSelectResultList`, `resultDataProperty` or the whole body).
   * @param {Object|Array} body - The response body.
   * @returns {Array}
   */
  getResultList(body) {
    if (typeof this.getSelectResultList === 'function') {
      return this.getSelectResultList(body);
    }
    if (this.resultDataProperty) {
      return body?.[this.resultDataProperty];
    }
    return body;
  }
}
