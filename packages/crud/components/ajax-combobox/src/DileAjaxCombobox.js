import { html, render } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { DileCombobox } from '@dile/ui/components/combobox/index.js';
import { dileText } from '@dile/ui/lib/language/texts.js';
import { DileAxios } from '../../../lib/DileAxios.js';

/**
 * `dile-combobox` of `@dile/ui` whose options are searched in a server, with the configured Axios instance
 * (`DileAxios`). One value, or several with `multiple`. The requests follow the conventions of
 * `dile-ajax-select-crud`: `endpoint?q=text` to search, and `endpoint/id` to get the text of a value.
 *
 * It inherits the properties, events, slots, CSS custom properties and parts of `dile-combobox`, except the
 * options: the component creates them from the results, so don't put `dile-menu-item` elements inside it.
 * The server filters the options, so the `filter` of the combobox shows them all.
 *
 * The text of each value is kept when a new search replaces the options. The values set from outside, like the
 * initial one or the one of a form, get their text from the server.
 *
 * @fires dile-combobox-changed - When the user chooses another option, or removes the value. Bubbles and is composed. `detail`: `{ name, value, text }`.
 * @fires dile-combobox-search - When the text that the user searches changes. The component searches it after `delay`. Bubbles and is composed. `detail`: `{ name, text }`.
 * @fires dile-combobox-create - With `creatable`, when the user chooses the row to create an option. Create the element in the server and add its id to `value`: the component gets its text. Bubbles and is composed. `detail`: `{ name, text }`.
 * @fires element-changed - When the value changes after the first render, also from outside. Bubbles and is composed. `detail`: `{ name, value }`.
 * @fires dile-overlay-opened - When the panel opens. Bubbles and is composed.
 * @fires dile-overlay-closed - When the panel closes. Bubbles and is composed.
 */
export class DileAjaxCombobox extends DileAxios(DileCombobox) {
  static get properties() {
    return {
      /** URL of the API. The search is `endpoint?q=text`, and the item of a value is `endpoint/id`. */
      endpoint: { type: String },
      /** Query string variable that carries the searched text. */
      queryStringVariable: { type: String },
      /** Object with other query string parameters sent in the searches. */
      additionalQueryString: { type: Object },
      /** First-level property of the response of a search that holds the array of items. Blank when the response is the array. */
      resultDataProperty: { type: String },
      /** Function `(body) => array` that extracts the items from the response of a search. It has priority over `resultDataProperty`. */
      getSelectResultList: { type: Object },
      /** Function `(body) => item` that extracts the item from the response of `endpoint/id`. By default, the `data` property of the body, or the body itself. */
      getSelectItem: { type: Object },
      /**
       * Query string variable to get the items of several values in one request, `endpoint?ids=1,2,3`, read like a
       * search. Without it, there is one request `endpoint/id` per value.
       */
      idsQueryStringVariable: { type: String },
      /** Property of each item with its value. */
      idProperty: { type: String },
      /** Property of each item with the text of its option. */
      displayProperty: { type: String },
      /** Function `(item) => template` with the content of each option, for icons or descriptions. The `displayProperty` is still its text in the field, the chips and for screen readers. */
      optionRenderer: { attribute: false },
      /** Number of results requested; sent in `pageParamName` when both are set. */
      maxResults: { type: Number },
      /** Query string parameter that carries `maxResults` (the page size of the API). */
      pageParamName: { type: String },
      /** Milliseconds without typing before the search is requested. */
      delay: { type: Number },
      /** Minimum number of characters to search. With `0`, opening the panel shows the first results. Attribute `min-chars`. */
      minChars: { type: Number, attribute: 'min-chars' },
      /** Message shown in the panel when the search fails. Default: "Error loading data", translated to the language of the element (see `DILE_TEXTS`). Attribute `ajax-error-message`. */
      ajaxErrorMessage: { type: String, attribute: 'ajax-error-message' },
      /** Message shown in the panel while the text is shorter than `minChars`. Default: "Type at least 2 characters to search", translated. Attribute `min-chars-message`. */
      minCharsMessage: { type: String, attribute: 'min-chars-message' },
      _results: { state: true },
      _ajaxError: { state: true },
    };
  }

  constructor() {
    super();
    // The server already filtered the options.
    this.filter = () => true;
    this.queryStringVariable = 'q';
    this.idProperty = 'id';
    this.displayProperty = 'name';
    this.delay = 300;
    this.minChars = 0;
    this._results = [];
    this._ajaxError = false;
    /** Items known by their value, as strings: the ones of the results and the ones of the values. */
    this._items = new Map();
    /** Values whose item was requested, so it is not requested again. */
    this._requestedIds = new Set();
    this._query = '';
    /** Text of the current results, or `null` when they have to be loaded again. */
    this._searchedText = null;
    this._requestId = 0;
    this._timer = null;
    this.addEventListener('dile-combobox-search', this._onSearch);
    this.addEventListener('dile-overlay-opened', this._onOpened);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this._timer);
  }

  willUpdate(changedProperties) {
    if (['endpoint', 'queryStringVariable', 'additionalQueryString', 'maxResults', 'pageParamName']
      .some((name) => changedProperties.has(name)) && this.hasUpdated) {
      // The results of the previous configuration are not valid.
      this._searchedText = null;
    }
    super.willUpdate(changedProperties);
  }

  updated(changedProperties) {
    super.updated(changedProperties);
    if (changedProperties.has('value') || changedProperties.has('endpoint')) {
      this._loadMissingItems();
    }
    this._renderOptions();
  }

  /** Searches again the current text, for example after creating an element in the server. */
  refresh() {
    this._searchedText = null;
    if (this.opened) {
      this._search(this._query);
    }
  }

  /**
   * Adds items that the component knows without requesting them, for example the one just created in the server,
   * so the value can show its text at once. They are not shown as options.
   * @param {Array<Object>} items - Items with `idProperty` and `displayProperty`.
   */
  addItems(items) {
    items.forEach((item) => this._remember(item));
    this.requestUpdate();
  }

  /** The items of the current values that are known, in order. */
  get selectedItems() {
    return this._values.map((value) => this._items.get(value)).filter(Boolean);
  }

  get _emptyText() {
    if (this._ajaxError) {
      return this.ajaxErrorMessage ?? dileText(this, 'select.ajaxError');
    }
    if (this._query.length < this.minChars) {
      return this.minCharsMessage ?? dileText(this, 'combobox.minChars', { count: this.minChars });
    }
    return super._emptyText;
  }

  _idOf(item) {
    return String(item?.[this.idProperty] ?? '');
  }

  _textOfItem(item) {
    return String(item?.[this.displayProperty] ?? '');
  }

  /** The options of the results, and hidden ones for the values that are not in them, so their texts are kept. */
  _renderOptions() {
    const results = this._results.filter((item) => this._idOf(item) !== '');
    const shown = new Set(results.map((item) => this._idOf(item)));
    const kept = this._values.filter((value) => !shown.has(value) && this._items.has(value)).map((value) => this._items.get(value));
    render(html`
      ${repeat(results, (item) => this._idOf(item), (item) => this._optionTemplate(item, false))}
      ${repeat(kept, (item) => this._idOf(item), (item) => this._optionTemplate(item, true))}
    `, this);
  }

  _optionTemplate(item, hidden) {
    const text = this._textOfItem(item);
    return html`<dile-menu-item value="${this._idOf(item)}" label="${text}" ?hidden=${hidden}>${this.optionRenderer ? this.optionRenderer(item) : text}</dile-menu-item>`;
  }

  _onSearch(e) {
    if (e.target !== this) {
      return;
    }
    this._query = e.detail.text;
    clearTimeout(this._timer);
    this._timer = null;
    if (!this.opened) {
      // Searched again when the panel opens.
      this._searchedText = null;
      return;
    }
    if (this._query.length < this.minChars) {
      this._cancelSearch();
      this._searchedText = this._query;
      this._results = [];
      return;
    }
    this._timer = setTimeout(() => {
      this._timer = null;
      this._search(this._query);
    }, this.delay);
  }

  /** Loads the results when the panel opens without them. After the update: when it opens by typing, the text is searched. */
  async _onOpened(e) {
    if (e.target !== this) {
      return;
    }
    await this.updateComplete;
    if (this.opened && !this._timer && this._searchedText !== this._query && this._query.length >= this.minChars) {
      this._search(this._query);
    }
  }

  _cancelSearch() {
    this._requestId++;
    this.loading = false;
  }

  _searchParams(text) {
    // A copy: the object belongs to the app and several fields can share it.
    const params = { ...(this.additionalQueryString || {}) };
    if (this.pageParamName && this.maxResults) {
      params[this.pageParamName] = this.maxResults;
    }
    params[this.queryStringVariable] = text;
    return params;
  }

  _search(text) {
    if (!this.endpoint) {
      return;
    }
    const requestId = ++this._requestId;
    this.loading = true;
    this.axiosInstance.get(this.endpoint, { params: this._searchParams(text) })
      .then((response) => {
        if (requestId !== this._requestId) {
          return;
        }
        const body = response.data;
        if (body?.error) {
          this._registerSearchError();
          return;
        }
        this._registerResults(this.getResultList(body) ?? [], text);
      })
      .catch(() => {
        if (requestId === this._requestId) {
          this._registerSearchError();
        }
      });
  }

  /**
   * Extracts the list of items from the response of a search (`getSelectResultList`, `resultDataProperty` or the whole body).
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

  _registerResults(list, text) {
    const items = Array.isArray(list) ? list : [];
    items.forEach((item) => this._remember(item));
    this._results = items;
    this._searchedText = text;
    this._ajaxError = false;
    this.loading = false;
  }

  _registerSearchError() {
    this._results = [];
    this._searchedText = null;
    this._ajaxError = true;
    this.loading = false;
  }

  _remember(item) {
    const id = this._idOf(item);
    if (id !== '') {
      this._items.set(id, item);
    }
  }

  /** Requests the items of the values that have no known text. */
  _loadMissingItems() {
    if (!this.endpoint) {
      return;
    }
    const ids = this._values.filter((value) => !this._items.has(value) && !this._requestedIds.has(value));
    if (!ids.length) {
      return;
    }
    ids.forEach((id) => this._requestedIds.add(id));
    const done = () => this.requestUpdate();
    if (this.idsQueryStringVariable) {
      const params = { ...(this.additionalQueryString || {}), [this.idsQueryStringVariable]: ids.join(',') };
      this.axiosInstance.get(this.endpoint, { params })
        .then((response) => {
          const list = response.data?.error ? [] : this.getResultList(response.data);
          (Array.isArray(list) ? list : []).forEach((item) => this._remember(item));
          done();
        })
        .catch(() => {});
      return;
    }
    for (const id of ids) {
      this.axiosInstance.get(`${this.endpoint}/${encodeURIComponent(id)}`)
        .then((response) => {
          const body = response.data;
          if (body?.error) {
            return;
          }
          const item = typeof this.getSelectItem === 'function' ? this.getSelectItem(body) : body?.data ?? body;
          if (item && typeof item === 'object') {
            this._items.set(id, item);
            done();
          }
        })
        .catch(() => {});
    }
  }
}
