import { LitElement, html, css } from 'lit';
import '@dile/iconlib/material-icons/keyboard-double-arrow-left.js';
import '@dile/iconlib/material-icons/keyboard-double-arrow-right.js';
import '@dile/ui/components/icon/icon.js';

/**
 * Previous / next page button of the `dile-crud-list` pagination. Its custom properties are
 * documented in `dile-crud-list`.
 * @internal
 */
export class DileCrudPaginationNavButton extends LitElement {
    static styles = [
        css`
            :host {
                display: block;
                cursor: pointer;
            }
            dile-icon {
                --dile-icon-color: var(--dile-on-secondary-color, #fff);
                --dile-icon-rounded-background-color: var(--dile-secondary-color, #2962FF);
            }
            dile-icon:hover {
                --dile-icon-color: var(--dile-on-secondary-dark-color, #1942DF);
                --dile-icon-rounded-background-color: var(--dile-secondary-dark-color, #fff);
            }
            dile-icon.disabled {
                --dile-icon-color: var(--dile-crud-pagination-nav-button-disabled-icon-color, #f5f5f5);
                --dile-icon-rounded-background-color: var(--dile-crud-pagination-nav-button-disabled-background-color, #ddd);
                cursor: default;
            }
        `
    ];

    static get properties() {
      return {
        direction: { type: String },
        disabled: { type: Boolean },
      };
    }

    render() {
        return html`
            <dile-icon 
                rounded 
                class="${this.disabled ? 'disabled' : ''}" 
                .icon="${this.direction == 'right' ? 'material.keyboard-double-arrow-right' : 'material.keyboard-double-arrow-left'}"
            ></dile-icon>
        `;
    }
}
