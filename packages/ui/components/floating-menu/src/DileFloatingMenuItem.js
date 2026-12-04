import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

/**
 * Navigation link for the overlay of `dile-floating-menu`. It has the `listitem` role,
 * so wrap the items in a container with `role="list"`.
 *
 * @slot - Text of the link.
 * @cssprop [--dile-floating-menu-item-color=aliceblue] - Color of the link.
 * @cssprop [--dile-floating-menu-item-color-hover=lightblue] - Color of the link on hover.
 * @cssprop [--dile-floating-menu-item-margin=0.5rem 0] - Margin of the link.
 */
export class DileFloatingMenuItem extends LitElement {
    static styles = [
        css`
            :host {
                display: block;
            }

            a {
                display: block;
                text-decoration: none;
                color: var(--dile-floating-menu-item-color, aliceblue);
                margin: var(--dile-floating-menu-item-margin, 0.5rem 0);
            }

            a:hover {
                color: var(--dile-floating-menu-item-color-hover, lightblue);
            }

            a:focus-visible {
                outline: 2px solid currentColor;
                outline-offset: 2px;
            }
        `
    ];

    static properties = {

        /** URL of the link. When empty the anchor has no `href`. */
        href: {
            type: String,
            reflect: true,
        },

        /** Target of the link, like the native anchor `target` (e.g. `_blank`). */
        target: {
            type: String,
            reflect: true,
        }
    }

    constructor() {
        super();
        this.href = '';
        this.target = '';

    }

    connectedCallback() {
        super.connectedCallback && super.connectedCallback();
        this.setAttribute('role', 'listitem');
    }

    render() {
        return html`
            <a href="${ifDefined(this.href || undefined)}" target="${ifDefined(this.target || undefined)}"><slot></slot></a>
        `;
    }
}
