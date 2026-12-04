import { LitElement, html, css } from 'lit';

/**
 * Item of a `dile-breadcrumbs` trail. With `href` it is a link; with `name` (and no `href`) it is
 * shown as a link and dispatches `dile-breadcrumbs-click` instead of navigating; with neither, it
 * is plain text.
 *
 * @fires dile-breadcrumbs-click - When the user clicks an item that has `name` and no `href`. `detail`: `{ name }`: the `name` of the item. Bubbles and is composed.
 * @slot - Default slot: the text of the item.
 * @cssprop [--dile-breadcrumbs-font-size=1rem] - Font size of the item.
 * @cssprop [--dile-breadcrumbs-text-decoration=none] - Text decoration of the links and named items.
 * @cssprop --dile-breadcrumbs-link-color - Color of the links and named items. Defaults to `--dile-link-color`, then `#39c`.
 * @cssprop --dile-link-color - Theme color used as the link color fallback.
 */
export class DileBreadcrumbsItem extends LitElement {
    static styles = [
        css`
            :host {
                display: inline-block;
                font-size: var(--dile-breadcrumbs-font-size, 1rem);
            }
            a, .named {
                text-decoration: var(--dile-breadcrumbs-text-decoration, none);
                color: var(--dile-breadcrumbs-link-color, var(--dile-link-color, #39c));
            }  
            .named {
                cursor: pointer;
            }
        `
    ];

    static get properties() {
      return {
        /** URL of the link. When set, the item is a native link. */
        href: { type: String },
        /** Name of the item. When set (and there is no `href`), a click dispatches `dile-breadcrumbs-click` with this name. */
        name: { type: String },
      };
    }

    render() {
        return html`
            ${this.href 
                ? html`<a href="${this.href}">${this.contentTemplate}</a>`
                : html`<span class="${this.name ? 'named' : ''}" @click=${this.dispatchClick}>${this.contentTemplate}</span>`
            }
        `;
    }

    /** @private Template of the item content. */
    get contentTemplate() {
        return html`<slot></slot>`;
    }

    /** @private Dispatches `dile-breadcrumbs-click` when the item has a `name`. */
    dispatchClick(e) {
        if(this.name) {
            this.dispatchEvent(new CustomEvent('dile-breadcrumbs-click', { 
                bubbles: true,
                composed: true,
                detail: {
                    name: this.name,
                }
            }));
        }
    }
}
