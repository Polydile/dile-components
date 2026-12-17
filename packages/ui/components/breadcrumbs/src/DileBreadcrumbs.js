import { html, css, LitElement } from "lit";
import { ifDefined } from 'lit/directives/if-defined.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Breadcrumbs navigation trail. Build it with `dile-breadcrumbs-item` children or with the
 * `items` array; a separator is shown before every item except the first.
 *
 * The trail is a navigation landmark, unless it is already inside a `<nav>`, and its last item is marked as
 * the current page for screen readers when it is plain text (see `current` in `dile-breadcrumbs-item`).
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
       * Array of items to render, as objects `{ text, href, name, current }` (all but `text` are optional,
       * see `dile-breadcrumbs-item`). When it is not empty, the slotted items are ignored.
       */
      items: { type: Array },
      /** Character or string shown between the items. */
      separator: { type: String },
      /** Name of the navigation landmark for screen readers. Default: "Breadcrumbs", translated to the language of the element (see `DILE_TEXTS`). */
      label: { type: String },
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
      /* The items stay the children of the host in the layout, if it is styled as flex */
      nav {
        display: contents;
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
    this._updateSlottedItems();
  }

  // Marks the items that need a separator and the last one
  _updateSlottedItems() {
    const items = [...this.querySelectorAll('dile-breadcrumbs-item')];
    items.forEach((item, index) => {
      item.classList.toggle('separator', index > 0);
      item._last = index === items.length - 1;
    });
  }

  render() {
    // The second content, where it is supported, hides the separator from screen readers
    return html`
      <style>
        .separator::before,
        ::slotted(dile-breadcrumbs-item.separator)::before {
          content: "${this.separator}";
          content: "${this.separator}" / "";
        }          
      </style>
      ${this.closest('nav, [role="navigation"]')
        ? this._trailTemplate
        : html`<nav aria-label="${this.label ?? dileText(this, 'breadcrumbs.label')}">${this._trailTemplate}</nav>`
      }
    `;
  }

  get _trailTemplate() {
    return this.items.length > 0
      ? this.arrayTemplate
      : html`<slot @slotchange=${this._updateSlottedItems}></slot>`;
  }

  /** @private Template of the items of the `items` array. */
  get arrayTemplate() {
    return html`
      ${this.items.map((item, index) => html`
          <dile-breadcrumbs-item 
            class="${ index != 0 ? 'separator' : '' }" 
            href="${ifDefined(item.href)}"
            name="${ifDefined(item.name)}"
            ?current=${item.current}
            ._last=${index === this.items.length - 1}
            >${item.text}</dile-breadcrumbs-item>`                      
      )}                
    `;
  }
}
