import { html, css, LitElement } from "lit";
import { ifDefined } from 'lit/directives/if-defined.js';

/**
 * Breadcrumbs navigation trail. Build it with `dile-breadcrumbs-item` children or with the
 * `items` array; a separator is shown before every item except the first.
 *
 * @slot - Default slot: the `dile-breadcrumbs-item` elements. Ignored when `items` is not empty.
 * @cssprop [--dile-breadcrumbs-separator-width=0.5rem] - Space at each side of the separator.
 * @cssprop [--dile-breadcrumbs-font-size=1rem] - Font size of the separator and the items.
 * @cssprop --dile-breadcrumbs-text-color - Color of the separator. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop --dile-on-background-color - Theme color used as the separator color fallback.
 */
export class DileBreadcrumbs extends LitElement {
  static get properties() {
    return {
      /**
       * Array of items to render, as objects `{ text, href, name }` (`href` and `name` are optional,
       * see `dile-breadcrumbs-item`). When it is not empty, the slotted items are ignored.
       */
      items: { type: Array },
      /** Character or string shown between the items. */
      separator: { type: String },
    };
  }

  constructor() {
    super();
    this.items = [];
    this.separator = '/'
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }
      ::slotted(dile-breadcrumbs-item.separator) {
        padding-left: var(--dile-breadcrumbs-separator-width, 0.5rem);
      }
      ::slotted(dile-breadcrumbs-item.separator)::before {
        padding-right: var(--dile-breadcrumbs-separator-width, 0.5rem);
        font-size: var(--dile-breadcrumbs-font-size, 1rem);
        color: var(--dile-breadcrumbs-text-color, var(--dile-on-background-color, #303030));
      }
      .separator {
        padding-left: var(--dile-breadcrumbs-separator-width, 0.5rem);
      }
      .separator::before {
        padding-right: var(--dile-breadcrumbs-separator-width, 0.5rem);
        font-size: var(--dile-breadcrumbs-font-size, 1rem);
        color: var(--dile-breadcrumbs-text-color, var(--dile-on-background-color, #303030));
      }  
    `;
  }

  firstUpdated() {
    this.querySelectorAll('dile-breadcrumbs-item').forEach( (item, index) => {
      if(index > 0) {
        item.classList.add('separator');
      }
    })
  }

  render() {
    return html`
      <style>
        .separator::before,
        ::slotted(dile-breadcrumbs-item.separator)::before {
          content: "${this.separator}";
        }          
      </style>
      ${this.items.length > 0
        ? this.arrayTemplate
        : html`<slot></slot>`
      }
    `;
  }

  /** @private Template of the items of the `items` array. */
  get arrayTemplate() {
    return html`
      ${this.items.map((item, index) => html`
          <dile-breadcrumbs-item 
            class="${ index != 0 ? 'separator' : '' }" 
            href="${ifDefined(item.href)}"
            name="${ifDefined(item.name)}"
            >${item.text}</dile-breadcrumbs-item>`                      
      )}                
    `;
  }
}
