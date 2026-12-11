import { LitElement, html, css } from 'lit';

/**
 * Item of a `dile-breadcrumbs` trail. With `href` it is a link; with `name` (and no `href`) it is
 * shown as a link, but it is a button that dispatches `dile-breadcrumbs-click` instead of navigating; with neither, it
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
                padding: 0;
                border: none;
                background: none;
                font: inherit;
                letter-spacing: inherit;
                text-transform: inherit;
                text-align: inherit;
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
                : this.name
                    ? html`<button type="button" class="named" @click=${this.dispatchClick}>${this.contentTemplate}</button>`
                    : html`<span>${this.contentTemplate}</span>`
            }
        `;
    }

    /** @private Template of the item content. */
    get contentTemplate() {
        return html`<slot></slot>`;
    }

    /** @private Dispatches `dile-breadcrumbs-click` with the `name` of the item. */
    dispatchClick() {
        this.dispatchEvent(new CustomEvent('dile-breadcrumbs-click', {
            bubbles: true,
            composed: true,
            detail: {
                name: this.name,
            }
        }));
    }
}
