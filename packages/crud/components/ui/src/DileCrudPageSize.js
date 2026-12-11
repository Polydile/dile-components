import { LitElement, html, css } from 'lit';
import '../crud-list-options.js';
import '../crud-page-size-select.js';
import '@dile/iconlib/material-icons/description.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';

/**
 * Page size control of the CRUD toolbar: a `dile-crud-list-options` button that opens a select
 * with the available page sizes.
 *
 * @fires page-size-changed - When the user picks a page size. Bubbles and is composed. `detail`: `{ pageSize }`: the selected size (a string, the value of the select).
 * @cssprop [--dile-crud-action-color=#888] - Background color of the page size button and the round icon.
 * @cssprop [--dile-on-crud-action-color=#fff] - Text color of the page size button.
 * @cssprop [--dile-crud-action-focus-color=#12354d] - Outline color of the focused round icon.
 * @cssprop [--dile-crud-list-options-font-size=1rem] - Font size of the page size button.
 * @cssprop [--dile-crud-list-options-font-weight=bold] - Font weight of the page size button.
 * @cssprop [--dile-crud-list-options-text-transform=none] - Text transform of the page size button.
 * @cssprop [--dile-crud-list-options-letter-spacing=0] - Letter spacing of the page size button.
 * @cssprop [--dile-crud-list-options-padding-y=0.5rem] - Vertical padding of the page size button.
 * @cssprop [--dile-crud-list-options-padding-x=0.8rem] - Horizontal padding of the page size button.
 * @cssprop --dile-primary-light-color - Background color of the overlay content.
 * @cssprop --dile-on-primary-light-color - Text color of the overlay content.
 */
export class DileCrudPageSize extends DileI18nMixin(LitElement) {

    static get properties() {
        return {
          /** Page sizes offered in the select. */
          pageSizes: { type: Array },
            /** Current page size, selected in the select. */
            pageSize: { type: Number },
        };
    }

    constructor() {
        super();
        this.pageSizes = [25, 50, 100, 500];
    }

    render() {
        return html`
            <dile-crud-list-options icon="material.description" label="${this.translations.page_label}">
                <dile-crud-page-size-select pageSize="${this.pageSize}" label="${this.translations.page_size_label}" .pageSizes=${this.pageSizes}></dile-crud-page-size-select>
            </dile-crud-list-options>
        `;
    }
}
