import { DileAxios } from '../../../lib/DileAxios.js';
import { DileSelectAjaxOverlay } from '@dile/ui/components/select/index.js';

/**
 * `dile-select-ajax-overlay` of `@dile/ui` that makes its requests with the configured Axios instance
 * (`DileAxios`): a search field with the results in a floating popup, picked with one click. Same
 * properties, methods and events as `dile-ajax-select-crud`; it inherits every property of
 * `dile-select-ajax-overlay` (`optionRenderer`, `iconProperty`...) and its styling.
 *
 * @fires element-changed - When the selected value changes. `detail`: `{ name, value }`: the `name` of the field and the selected id. Bubbles and is composed.
 * @fires dile-select-ajax-selected-text-changed - When the text of the selected option changes. `detail`: `{ selectedText }`. Bubbles and is composed.
 */
export class DileAjaxSelectCrudOverlay extends DileAxios(DileSelectAjaxOverlay) {

  static get properties() {
    return {
      /** Maximum number of results requested; sent in `pageParamName` when both are set. */
      maxResults: { type: Number },
      /** Query string parameter that carries `maxResults` (the page size of the API). */
      pageParamName: { type: String },
      /** Function `(response) => array` that extracts the options from the response body. It has priority over `resultDataProperty`. */
      getSelectResultList: { type: Object },
    };
  }

  constructor() {
    super();
  }

  /** Requests `{endpoint}/{value}` to get the text of the initial value (read from the `data` property of the response, with `displayProperty`). */
  searchValueInitial() {
    let request = this.axiosInstance.get(`${this.endpoint}/${this.value}`);
    request.then((response) => {
      if (response.status == 200) {
        let res = response.data;
        if (res.error) {
          this.registerError(res.data);
        } else {
          this.registerText(res.data);
        }
      } else {
        this.registerError('Bad response code');
      }
    })
      .catch(err => {
        this.registerError(err);
      });
  }

  /** Requests the options for the current `keyword` with Axios, sending `queryStringVariable`, `additionalQueryString` and the page size. */
  loadData() {
    this.loading = true;
    let params = this.additionalQueryString || {};
    if (this.pageParamName && this.maxResults) {
      params[this.pageParamName] = this.maxResults;
    }
    params[this.queryStringVariable] = this.keyword;
    let request = this.axiosInstance.get(this.endpoint, { params });
    request.then((response) => {
      if (response.status == 200) {
        let res = response.data;
        if (res.error) {
          this.registerError(res.data);
        } else {
          this.registerData(res);
        }
      } else {
        this.registerError('Bad response code');
      }
    })
      .catch(err => {
        this.registerError(err);
      });
  }

  /**
   * Sets the text of the selected value from an item.
   * @param {Object} json - The item; its `displayProperty` is the text.
   */
  registerText(json) {
    this.selectedText = json[this.displayProperty];
    this.loading = false;
  }

  /**
   * Sets the options from a response body, with `getSelectResultList` or `getResultData()`. Opens the popup when there are results for a keyword.
   * @param {Object|Array} json - The response body.
   */
  registerData(json) {
    if(this.getSelectResultList) {
      this.data = this.getSelectResultList(json);
    } else {
      this.data = this.getResultData(json);
    }
    this.updateComplete.then(() => {
      this.loading = false;
      if (this.keyword.length > 0 && this.data.length > 0) {
        this.select?.open();
      }
    });
  }
}
