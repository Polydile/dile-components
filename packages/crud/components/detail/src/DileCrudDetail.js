import { LitElement, html, css } from 'lit';
import { formStyles } from '../../../styles/form-styles.js';
import { crudStyles } from '../../../styles/crud-styles.js';
import { DileLoading, loadingStyles } from '../../../lib/DileLoading.js';
import '../../ajax/ajax.js';
import { ResponseApiAdapter } from '../../../lib/ResponseApiAdapter.js';

/**
 * Loads one item of a REST resource from `endpoint` and shows it with the `itemDetailTemplate` function.
 * The request is made again whenever `endpoint` changes, or with `refresh()`.
 *
 * @fires crud-item-detail-loaded - When the item is loaded. `detail`: `{ element, previousDetail }`: the item read with the `responseAdapter` and the full `ajax-success` detail. Bubbles and is composed.
 * @fires crud-item-detail-load-error - When loading the item fails. `detail`: the `ajax-error` detail of `dile-ajax`: `{ message, data, errors, status }`. Bubbles and is composed.
 * @fires item-edit - When `itemEdit()` is called. `detail`: `{ itemId }`: the `id` of the item. Bubbles and is composed.
 * @fires item-delete - When `itemDelete()` is called. `detail`: `{ itemId }`: the `id` of the item. Bubbles and is composed.
 * @cssprop --dile-crud-detail-data-background-color - Background color of the detail container. Defaults to a 5% tint of `--dile-on-background-color` (`#303030`).
 * @cssprop [--dile-crud-detail-data-padding=1rem] - Padding of the detail container.
 * @cssprop [--dile-crud-detail-data-border=none] - Border of the detail container.
 * @cssprop [--dile-crud-detail-data-box-shadow=none] - Box shadow of the detail container.
 * @cssprop [--dile-crud-detail-data-border-top-left-radius=0.6rem] - Top left border radius of the detail container.
 * @cssprop [--dile-crud-detail-data-border-top-right-radius=0.6rem] - Top right border radius of the detail container.
 * @cssprop [--dile-crud-detail-data-border-bottom-left-radius=0] - Bottom left border radius of the detail container.
 * @cssprop [--dile-crud-detail-data-border-bottom-right-radius=0] - Bottom right border radius of the detail container.
 */
export class DileCrudDetail extends DileLoading(LitElement) {
  static styles = [
    formStyles,
    crudStyles,
    loadingStyles,
    css`
        :host {
            display: block;
            margin-bottom: 0;
        }
        /* The --dile-crud-single-detail-* variables are the defaults that a parent
           (dile-crud-single in its sidebar layout) can provide. The public
           --dile-crud-detail-data-* variables always take precedence over them. */
        .detail-data {
            background-color: var(--dile-crud-detail-data-background-color, var(--dile-crud-single-detail-background-color, color-mix(in srgb, var(--dile-on-background-color, #303030) 5%, transparent)));
            padding: var(--dile-crud-detail-data-padding, 1rem);
            border: var(--dile-crud-detail-data-border, var(--dile-crud-single-detail-border, none));
            box-shadow: var(--dile-crud-detail-data-box-shadow, var(--dile-crud-single-detail-box-shadow, none));
            border-top-left-radius: var(--dile-crud-detail-data-border-top-left-radius, var(--dile-crud-single-detail-border-radius, 0.6rem));
            border-top-right-radius: var(--dile-crud-detail-data-border-top-right-radius, var(--dile-crud-single-detail-border-radius, 0.6rem));
            border-bottom-left-radius: var(--dile-crud-detail-data-border-bottom-left-radius, var(--dile-crud-single-detail-border-radius, 0));
            border-bottom-right-radius: var(--dile-crud-detail-data-border-bottom-right-radius, var(--dile-crud-single-detail-border-radius, 0));
        }
        .detail-data p {
            margin: 0.05rem 0;
        }
        main {
            display: flex;
            flex-direction: row;
            align-items: flex-start;
        }
        section {
            padding: 1rem 0 0;
            flex-grow: 1;
        }
        .morecontent {
            display: grid;
            grid-template-columns: auto 1fr;
            column-gap: 0.6rem;
            row-gap: 0.25rem;
            padding: 0.25rem 0 0;
            font-size: 0.85rem;
        }
        aside {
            padding: 1rem 0;
            min-width: 32px;
        }
        
    `
  ];

  static get properties() {
    return {
      /** URL of the item to load with `GET`. Changing it loads the item again. */
      endpoint: { type: String },
      /** The loaded item, passed to `itemDetailTemplate`. */
      element: { type: Object },
      /** Function `(element) => template` that renders the details of the item. */
      itemDetailTemplate: { type: Object },
      /** Adapter (`ResponseApiAdapter`) that reads the item from the server response. */
      responseAdapter: { type: Object },
    };
  }

  constructor() {
    super();
    this.responseAdapter = new ResponseApiAdapter();
  }

  firstUpdated() {
    this.ajaxget = this.shadowRoot.getElementById('ajaxget');
  }

  updated(changedProperties) {
    if (changedProperties.has('endpoint')) {
      this.refresh();
    }
  }

  render() {
    return html`
      ${this.ajaxTemplate}
      ${this.loading
        ? this.loadingTemplate
        : this.itemTemplate
      }
    `;
  }

  /** @private Template of the internal `dile-ajax`. */
  get ajaxTemplate() {
    return html`
      <dile-ajax
        id="ajaxget"
        method="get"
        url="${this.endpoint}"
        @ajax-success="${this.doSuccessGet}"
        @ajax-error="${this.doErrorGet}"
      ></dile-ajax>
    `
  }

  /**
   * Template of the detail container, rendered with `itemDetailTemplate`.
   * @protected
   */
  get itemTemplate() {
    return html`
      <div class="detail-data">
          ${this.itemDetailTemplate(this.element)}
      </div>
    `;
  }

  /** Requests the edition of the item: dispatches `item-edit`. */
  itemEdit() {
    this.dispatchEvent(new CustomEvent('item-edit', {
      bubbles: true,
      composed: true,
      detail: { itemId: this.element.id },
    }));
  }

  /** Requests the deletion of the item: dispatches `item-delete`. */
  itemDelete() {
    this.dispatchEvent(new CustomEvent('item-delete', {
      bubbles: true,
      composed: true,
      detail: { itemId: this.element.id },
    }));
  }

  /** @private Handles the loaded item. */
  doSuccessGet(e) {
    this.loading = false;
    this.responseAdapter.setResponse(e.detail);
    this.element = this.responseAdapter.getData();
    this.dispatchEvent(new CustomEvent('crud-item-detail-loaded', {
      bubbles: true,
      composed: true,
      detail: {
        element: this.element,
        previousDetail: e.detail,
      }
    }));
  }

  /** @private Handles the error loading the item. */
  doErrorGet(e) {
    this.loading = false;
    this.dispatchEvent(new CustomEvent('crud-item-detail-load-error', {
      bubbles: true,
      composed: true,
      detail: e.detail,
    }));
  }

  /** Loads the item again from `endpoint`. */
  refresh() {
    this.ajaxget.generateRequest();
  }
}