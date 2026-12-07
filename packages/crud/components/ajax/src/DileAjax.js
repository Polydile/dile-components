import { LitElement, html } from 'lit';
import { DileAxios } from '../../../lib/DileAxios.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import { ResponseApiAdapter } from '../../../lib/ResponseApiAdapter.js';

/**
 * Non-visual component that makes declarative Ajax requests with Axios. Configure it with attributes,
 * call `generateRequest()` and receive the result in `ajax-success` or `ajax-error`.
 *
 * @fires dile-ajax-request-start - Right before the request is sent. No `detail`. Bubbles and is composed.
 * @fires dile-ajax-request-end - When the request finishes, with success or error. No `detail`. Bubbles and is composed.
 * @fires ajax-success - When the response has a status in `statusSuccessCodes`. `detail`: the JSON returned by the server or, with `responseType="blob"`, `{ blob, filename, contentType }` (`filename` from the `Content-Disposition` header, `'download'` when missing). Does not bubble.
 * @fires ajax-error - When the request fails or the status is not a success code. `detail`: `{ message, data, errors, status }`: a human readable `message` (the server `message` or a translated one by status), the response `data`, the validation `errors` on 400 and 422 as `{ field: message }`, read with `responseAdapter.getValidationErrors()` (Laravel arrays keep their first message; all of them are still in `data`), `[]` on other errors, and the HTTP `status` (`null` without response). Does not bubble.
 * @fires ajax-response - When any response arrives, success or error. `detail`: `{ response }`: the full Axios response. Bubbles and is composed.
 * @fires dile-ajax-raw-error - When the request fails, before any processing. `detail`: `{ error, response, status }`: the Axios `error`, the Axios `response` (`null` on network failure) and the HTTP `status` (or `null`). Bubbles and is composed.
 */
export class DileAjax extends DileAxios(DileI18nMixin(LitElement)) {
  static get properties() {
    return {
      /** Data to send. In `get` requests it goes in the query string, in the rest in the body. */
      data: {  type: Object },
      /** HTTP method: `get`, `post`, `put`, `delete` or `patch`. */
      method: { type: String },
      /** URL of the request. */
      url: { type: String },
      /** Axios response type. Set it to `'blob'` to download files: `ajax-success` then receives `{ blob, filename, contentType }`. */
      responseType: { type: String },
      /** HTTP status codes handled as success. */
      statusSuccessCodes: { type: Array },
      /** When `true`, `data` is sent as `FormData` instead of JSON. Arrays of files are appended as several `key[]` entries. */
      sendDataAsFormData: { type: Boolean },
      /** Adapter (`ResponseApiAdapter`) that reads the validation errors of 400 / 422 responses. It receives the response data with `setResponse()` and returns `{ field: message }` from `getValidationErrors()`. */
      responseAdapter: { type: Object },
      /**
       * Function that receives the response data of a 400 / 422 error and returns its validation errors. When set, it is used instead of the `responseAdapter`.
       * @deprecated Use `responseAdapter`.
       */
      getValidationErrors: { type: Object },
    }
  }

  constructor() {
    super();
    this.method = 'post';
    this.url = '';
    this.statusSuccessCodes = [200, 201, 202];
    this.responseAdapter = new ResponseApiAdapter();
  }

  /**
   * Validation errors of a 400 / 422 error: the result of `getValidationErrors(data)` when it is set, of `responseAdapter.getValidationErrors()` otherwise.
   * The adapter receives in `setResponse()` the same object its owner components get as the `ajax-error` detail, with the server errors untouched: `{ message, data, errors, status }`.
   * @param {string} message - The error message.
   * @param {Object} data - The response data.
   * @param {number} status - The HTTP status code.
   * @returns {Object<string, string>} `{ field: message }` with the default adapter.
   */
  computeValidationErrors(message, data, status) {
    if (typeof this.getValidationErrors === 'function') {
      return this.getValidationErrors(data);
    }
    this.responseAdapter.setResponse({ message, data, errors: data?.errors, status });
    return this.responseAdapter.getValidationErrors();
  }

  /** Body sent in non-`get` requests: the prepared `FormData` when `sendDataAsFormData` is set, `data` (or `{}`) otherwise. */
  get computedData() {
    if(this.formData) {
      return this.formData;
    }
    return this.data || {};
  }

  /** Sends the request configured in the properties. The result arrives in `ajax-success` or `ajax-error`. */
  generateRequest() {
    let request;
    this.dispatchEvent(new CustomEvent('dile-ajax-request-start', {
      bubbles: true,
      composed: true
    }));
    if(this.sendDataAsFormData) {
      this._prepareFormData();
    }
    const responseTypeConfig = this.responseType ? { responseType: this.responseType } : undefined;
    switch(this.method.toLowerCase().trim()) {
      case 'post':
        request = this.axiosInstance.post(this.url, this.computedData, responseTypeConfig);
        break;
      case 'get':
        request = this.axiosInstance.get(this.url, {
          params: this.data,
          ...(this.responseType && { responseType: this.responseType }),
        });
        break;
      case 'put':
        request = this.axiosInstance.put(this.url, this.computedData, responseTypeConfig);
        break;
      case 'delete':
        request = this.axiosInstance.delete(this.url, this.computedData, responseTypeConfig);
        break;
      case 'patch':
        request = this.axiosInstance.patch(this.url, this.computedData, responseTypeConfig);
        break
    }
    request.then((response) => {
      this.dispatchResponse(response)
      if(this.statusSuccessCodes.includes(response.status)) {
        let detail;
        if (this.responseType === 'blob') {
          const disposition = response.headers['content-disposition'] || '';
          const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
          const filename = match ? match[1].replace(/['"]/g, '') : 'download';
          detail = {
            blob: response.data,
            filename,
            contentType: response.headers['content-type'],
          };
        } else {
          detail = response.data;
        }
        this.dispatchEvent(new CustomEvent('ajax-success', { detail }));
      } else {
        this.dispatchError(this.translations.http_unhandled_success, response.data, [], response.status);
      }
    })
    .catch(async err => {
      await this.describeError(err);
    })
    .finally(() => {
      this.formData = null;
      this.dispatchEvent(new CustomEvent('dile-ajax-request-end', {
        bubbles: true,
        composed: true
      }));
    });
  }

  /**
   * Turns an Axios error into `ajax-response`, `dile-ajax-raw-error` and `ajax-error` events, with a message for the status code.
   * @param {Error} err - The Axios error.
   */
  async describeError(err) {
    if (err.response) {
      const res = err.response;
      if (this.responseType === 'blob' && res.data instanceof Blob) {
        try {
          const text = await res.data.text();
          res.data = JSON.parse(text);
        } catch {
          res.data = {};
        }
      }
      this.dispatchResponse(res);
      this.dispatchRawError(err, res);
      
      const status = res.status;
      switch (status) {
        case 422: 
          {
            const message = res.data.message || this.translations.http_422;
            this.dispatchError(message, res.data, this.computeValidationErrors(message, res.data, status), status);
          }
          break;
        case 400: 
          {
            const message = res.data.message || this.translations.http_400;
            this.dispatchError(message, res.data, this.computeValidationErrors(message, res.data, status), status);
          }
          break;
        case 404:
          this.dispatchError(res.data.message || this.translations.http_404, res.data, [], status);
          break;
        case 401:
          this.dispatchError(res.data.message || this.translations.http_401, res.data, [], status);
          break;
        case 403:
          this.dispatchError(res.data.message || this.translations.http_403, res.data, [], status);
          break;
        case 405:
          this.dispatchError(res.data.message || this.translations.http_405, res.data, [], status);
          break;
        case 413:
          this.dispatchError(res.data.message || this.translations.http_413, res.data, [], status);
          break;
        case 419:
          this.dispatchError(res.data.message || this.translations.http_419, res.data, [], status);
          break;
        case 502:
          this.dispatchError(res.data.message || this.translations.http_502, res.data, [], status);
          break;
        case 504:
          this.dispatchError(res.data.message || this.translations.http_504, res.data, [], status);
          break;
        default:
          this.dispatchError(res.data.message || this.translations.http_other_error, res.data, [], status);
      }
    } else {
      this.dispatchRawError(err, null);
      this.dispatchError(this.translations.http_no_response, {}, [], null);
    }
  }

  /**
   * Dispatches `ajax-error`.
   * @param {string} message - Human readable error message.
   * @param {Object} data - Response data.
   * @param {Object|Array} [errors] - Validation errors.
   * @param {number|null} [status] - HTTP status code.
   */
  dispatchError(message, data, errors = [], status = null) {
    this.dispatchEvent(new CustomEvent('ajax-error', {
      detail: {
        message,
        data,
        errors,
        status
      } 
    }));
  }

  /**
   * Dispatches `dile-ajax-raw-error`.
   * @param {Error} error - The Axios error.
   * @param {Object|null} [response] - The Axios response, if any.
   */
  dispatchRawError(error, response = null) {
    this.dispatchEvent(new CustomEvent('dile-ajax-raw-error', {
      bubbles: true,
      composed: true,
      detail: {
        error,
        response,
        status: response?.status || null,
      }
    }));
  }

  /**
   * Dispatches `ajax-response`.
   * @param {Object} response - The Axios response.
   */
  dispatchResponse(response) {
    this.dispatchEvent(new CustomEvent('ajax-response', {
      bubbles: true,
      composed: true,
      detail: {
        response
      }
    }));
  }

  _prepareFormData() {
    this._createFormData();
    this._addObjectToFormData(this.data);
  }

  _createFormData() {
    this.formData = new FormData();
  }

  _isFileArray(value) {
    return Array.isArray(value) && value.some(item => item instanceof Blob);
  }

  _addObjectToFormData(data) {
    if (!this.formData) {
      this._createFormData();
    }
    for (const key in data) {
      if (this._isFileArray(data[key])) {
        data[key].forEach(item => {
          if (item !== null && item !== undefined) {
            this.formData.append(`${key}[]`, item);
          }
        });
      } else if (data[key] !== null && data[key] !== undefined) {
        this.formData.append(key, data[key]);
      }
    }
  }
}

