import { LitElement, html, css } from 'lit';
import '../../ui/crud-pagination-nav-button.js';
import '@dile/ui/components/spinner/spinner-icon.js';
import '@dile/ui/components/icon/icon.js';
import '@dile/iconlib/material-icons/chevron-left.js';
import '@dile/iconlib/material-icons/chevron-right.js';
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
      .footer {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--dile-crud-pagination-footer-gap, 0.5rem 1rem);
        margin-top: var(--dile-crud-list-pagination-margin-top, 0);
        padding: var(--dile-crud-pagination-footer-padding, 0.75rem 1rem);
        background-color: var(--dile-crud-pagination-footer-background-color, transparent);
        border-top: var(--dile-crud-pagination-footer-border-top, 1px solid #ddd);
        /* The last element of the list, so it follows its rounded corners */
        border-radius: 0 0 var(--dile-crud-list-border-radius, 0) var(--dile-crud-list-border-radius, 0);
        font-size: var(--dile-crud-pagination-footer-font-size, 0.8rem);
        font-weight: var(--dile-crud-pagination-footer-font-weight, normal);
        color: var(--dile-crud-pagination-footer-color, inherit);
      }
      .footer-pages {
        display: flex;
        align-items: center;
        gap: var(--dile-crud-pagination-button-gap, 0.5rem);
        margin-left: auto;
      }
      .footer button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: var(--dile-crud-pagination-button-size, 2rem);
        height: var(--dile-crud-pagination-button-size, 2rem);
        margin: 0;
        padding: 0;
        border: var(--dile-crud-pagination-button-border, 1px solid #ccc);
        border-radius: var(--dile-crud-pagination-button-border-radius, 0.25rem);
        background-color: var(--dile-crud-pagination-button-background-color, transparent);
        cursor: pointer;
        --dile-icon-size: var(--dile-crud-pagination-button-icon-size, 1.25rem);
        --dile-icon-color: var(--dile-crud-pagination-button-color, var(--dile-on-background-color, #303030));
      }
      .footer button:hover:not([aria-disabled="true"]) {
        background-color: var(--dile-crud-pagination-button-hover-background-color, color-mix(in srgb, var(--dile-on-background-color, #303030) 6%, transparent));
      }
      .footer button:focus-visible {
        outline: 2px solid var(--dile-crud-pagination-button-focus-outline-color, #2563eb);
        outline-offset: 2px;
      }
      .footer button[aria-disabled="true"] {
        opacity: var(--dile-crud-pagination-button-disabled-opacity, 0.4);
        cursor: default;
      }
    `
  ];

  static get properties() {
    return {
      paginationData: { type: Object },
      pageSize: { type: Number },
      numItems: { type: Number },
      loading: { type: Boolean },
      // Number of items of the current page
      shownItems: { type: Number },
      // Resource configuration object: layout, labels and icons
      config: { type: Object },
    };
  }

  render() {
    if (this.config?.customization?.paginationLayout === 'footer') {
      return this.footerTemplate;
    }
    if (this.numPages(this.numItems, this.pageSize) > 1) {
      return html`
          <div class="pagination">
              <span class="pagination-prev">
                  <dile-crud-pagination-nav-button 
                    @click=${this.goPrev} 
                    ?disabled="${this.loading || !this.paginationData.prevPage}" 
                    direction="left"
                    .icon=${this.config?.icons?.prevPage}
                    .label=${this.translations.prev_page_label}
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
                    .icon=${this.config?.icons?.nextPage}
                    .label=${this.translations.next_page_label}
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

  /** @private Template of the footer: the items on the left, and the page and the buttons on the right. */
  get footerTemplate() {
    const { labels, icons } = this.config;
    const numPages = this.numPages(this.numItems, this.pageSize);
    const itemsText = typeof labels?.shownItems === 'function'
      ? labels.shownItems(this.shownItems, this.numItems)
      : this.translations.shown_items(this.shownItems, this.numItems);
    const pageText = numPages > 1
      ? this.translations.current_page(this.paginationData.currentPage, numPages)
      : this.translations.one_page;
    return html`
      <div class="footer">
        <span class="footer-items">${itemsText}</span>
        <div class="footer-pages">
          <span role="status">
            ${this.loading
              ? html`<span class="loading-page"><dile-spinner-icon active></dile-spinner-icon>${this.translations.loading}</span>`
              : pageText
            }
          </span>
          ${this.footerButtonTemplate('prev', icons?.prevPage ?? 'material.chevron-left', this.translations.prev_page_label, this.paginationData?.prevPage, this.goPrev)}
          ${this.footerButtonTemplate('next', icons?.nextPage ?? 'material.chevron-right', this.translations.next_page_label, this.paginationData?.nextPage, this.goNext)}
        </div>
      </div>
    `;
  }

  // aria-disabled instead of disabled, so the button keeps the focus while the page loads and when
  // there are no more pages.
  /** @private Template of a button of the footer. */
  footerButtonTemplate(name, icon, label, page, handler) {
    const disabled = this.loading || !page;
    return html`
      <button
        type="button"
        class=${name}
        title=${label}
        aria-label=${label}
        aria-disabled=${disabled ? 'true' : 'false'}
        @click=${disabled ? null : handler}
      ><dile-icon .icon=${icon} aria-hidden="true"></dile-icon></button>
    `;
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