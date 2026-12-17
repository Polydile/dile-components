import { LitElement, html, css } from 'lit';
import '../../ui/crud-pagination-nav-button.js';
import '@dile/ui/components/spinner/spinner-icon.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';

/**
 * Previous / next page buttons and page summary of `dile-crud-list`.
 * Its `crud-pagination-prev` / `crud-pagination-next` events bubble and are composed, so they are
 * documented as events of `dile-crud-list`.
 * @internal
 */
export class DileCrudListPaginationLinks extends DileI18nMixin(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
      .pagination {
        margin-top: var(--dile-crud-list-pagination-margin-top, 1rem);
        display: grid;
        align-items: center;
        grid-template-columns: auto 1fr auto;
      }
      .pagination-summary, .pagination-summary-one-page {
          text-align: center;
          font-size: 0.8em;
      }
      .pagination-summary-one-page {
          text-align: center;
          padding-top: 0.5rem;
          width: 100%;
          margin-bottom: -0.4rem;
      }
      .loading-page {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
      }
      .loading-page dile-spinner-icon {
          --dile-icon-size: 1.2rem;
          --dile-icon-color: currentColor;
      }
      .pagination-prev {
        margin-left: 0.5rem;
      }
      .pagination-next {
          margin-right: 0.5rem;
      }
    `
  ];

  static get properties() {
    return {
      paginationData: { type: Object },
      pageSize: { type: Number },
      numItems: { type: Number },
      loading: { type: Boolean },
    };
  }

  render() {
    if (this.numPages(this.numItems, this.pageSize) > 1) {
      return html`
          <div class="pagination">
              <span class="pagination-prev">
                  <dile-crud-pagination-nav-button 
                    @click=${this.goPrev} 
                    ?disabled="${this.loading || !this.paginationData.prevPage}" 
                    direction="left"
                  ></dile-crud-pagination-nav-button>
              </span>
              <span class="pagination-summary" role="status">
                  ${this.loading
                    ? html`<span class="loading-page"><dile-spinner-icon active></dile-spinner-icon>${this.translations.loading}</span>`
                    : this.translations.current_page(this.paginationData.currentPage, this.numPages(this.numItems, this.pageSize))
                  }
              </span>
              <span class="pagination-next">
                  <dile-crud-pagination-nav-button 
                    @click=${this.goNext}
                    ?disabled="${this.loading || !this.paginationData.nextPage}"
                    direction="right"
                  ></dile-crud-pagination-nav-button>
              </span>
          </div>
      `
    } else {
      return html`
          <div class="pagination-summary-one-page">
                  ${this.translations.one_page}
          </div>
      `;
    }
  }

  numPages(count, size) {
      const result = Math.ceil(count / size);
      if(isNaN(result)) {
          return "";
      }
      return result;
  }

  /** @private Dispatches `crud-pagination-prev`. */
  goPrev() {
    if (this.loading) {
      return;
    }
    this.dispatchEvent(new CustomEvent('crud-pagination-prev', { bubbles: true, composed: true }));
  }
  /** @private Dispatches `crud-pagination-next`. */
  goNext() {
    if (this.loading) {
      return;
    }
    this.dispatchEvent(new CustomEvent('crud-pagination-next', { bubbles: true, composed: true }));
  }
}