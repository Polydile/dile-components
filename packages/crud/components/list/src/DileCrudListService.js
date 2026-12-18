import { LitElement, html, css } from 'lit';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import { filterToRequest } from '../../../lib/dateFilters.js';

/**
 * Non-visual element of `dile-crud-list` that requests the records to the API, with the keyword,
 * filters, sort, page size and `belongsTo` / `relationId` of the list.
 * @internal
 */
export class DileCrudListService extends DileI18nMixin(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      config: { type: Object },
      filters: { type: Array },
      pageSize: { type: Number },
      keyword: { type: String },
      paginationData: { type: Object },
      sort: { type: Object },
      belongsTo: { type: String },
      relationId: { type: String },
    };
  }

  constructor() {
    super();
    this.pageSize = 50;
    this.keyword = '';
    this.filters = [];
    this.paginationData = {}
    this.delayTime = 200;
    this.delayTimer = null;
  }

  firstUpdated() {
    this.ajaxget = this.shadowRoot.getElementById('ajaxget');
  }

  render() {
    return html`
      <dile-ajax
        id="ajaxget"
        method="get"
        url="${this.cleanUrl}"
        @ajax-success="${this.doSuccessGet}"
        @ajax-error="${this.doErrorGet}"
        language="${this.language}"
      ></dile-ajax>
    `;
  }

  get cleanUrl() {
    return `${this.config.endpoint}`;
  }

  refresh() {
    if (this.delayTimer) {
      clearTimeout(this.delayTimer);
    }
    if(!this.ajaxget) {
      this.delayTimer = setTimeout(() => this.refresh(), this.delayTime);
    } else {
      if (this.delayTimer) {
        clearTimeout(this.delayTimer);
      }
      this.delayTimer = setTimeout(() => this.doRefresh(), this.delayTime);
    }
  }

  doRefresh() {
    this.delayTimer = null;
    // Normalize filter types: select_ajax → select for backend compatibility
    const normalizedFilters = this.filters.map(filter => ({
      ...filterToRequest(filter),
      type: filter.type === 'select_ajax' ? 'select' : filter.type
    }));
    let data = {
      per_page: this.pageSize,
      keyword: this.keyword,
      filters: normalizedFilters,
    }
    if (this.sort && this.sort.sortField) {
      data.sortField = this.sort.sortField;
    }
    if (this.sort && this.sort.sortDirection) {
      data.sortDirection = this.sort.sortDirection;
    }
    if (this.belongsTo && this.relationId) {
      data.belongsTo = this.belongsTo;
      data.relationId = this.relationId;
    }
    data = this.config.requestAdapter.adaptListRequestData(data);
    this.ajaxget.data = data;
    this.ajaxget.generateRequest();
  }

  doSuccessGet(e) {
    this.config.responseAdapter.setResponse(e.detail);
    let elements = this.config.responseAdapter.getElementList();
    let numItems;
    let maxIds = null;
    if (this.config.customization.disablePagination) {
      numItems = elements.length;
    } else {
      let data = this.config.responseAdapter.getPaginationData();
      this.paginationData = {
        nextPage: data.result.next_page_url,
        prevPage: data.result.prev_page_url,
        currentPage: data.result.current_page,
      }
      numItems = data.countItems;
      maxIds = this.config.responseAdapter.getMaxIds?.() ?? null;
    }
    this.dispatchEvent(new CustomEvent('crud-list-get-success', {
      bubbles: true,
      composed: true,
      detail: {
        elements,
        numItems,
        maxIds,
        paginationData: this.paginationData,
      }
    }));
  }

  doErrorGet(e) {
    this.dispatchEvent(new CustomEvent('crud-list-data-error', {
      bubbles: true,
      composed: true,
      detail: e.detail 
    }));
  }

  // Returns whether the page is requested: false when there is no next page.
  goNext() {
    if (!this.paginationData.nextPage) {
      return false;
    }
    this.ajaxget.url = this.paginationData.nextPage;
    this.ajaxget.generateRequest();
    return true;
  }

  // Returns whether the page is requested: false when there is no previous page.
  goPrev() {
    if (!this.paginationData.prevPage) {
      return false;
    }
    this.ajaxget.url = this.paginationData.prevPage;
    this.ajaxget.generateRequest();
    return true;
  }

  setKeyword(keyword) {
    this.keyword = keyword;
    this.cleanAndRefresh();
  }

  setSort(sortObject) {
    this.sort = sortObject;
    this.cleanAndRefresh();
  }

  setPageSize(size) {
    this.pageSize = size;
    this.cleanAndRefresh();
  }

  setFilters(filters) {
    this.filters = filters;
    this.cleanAndRefresh();
  }

  cleanAndRefresh() {
    if(this.ajaxget) {
      this.ajaxget.url = this.cleanUrl;
    }
    this.refresh();
  }
}