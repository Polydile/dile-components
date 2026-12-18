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
 * @cssprop --dile-crud-action-border-color - Border color of the page size button, also of the round icon. Defaults to `--dile-button-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-border-width - Border width of the page size button, also of the round icon (`0` by default). Defaults to `--dile-button-border-width`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-border-radius - Border radius of the page size button, also of the round icon (`50%` by default). Defaults to `--dile-button-border-radius`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-background-color - Background color on hover of the page size button. Defaults to `--dile-button-hover-background-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-text-color - Text and icon color on hover of the page size button. Defaults to `--dile-button-hover-text-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-border-color - Border color on hover of the page size button. Defaults to `--dile-button-hover-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-icon-size - Icon size of the page size button. Defaults to `--dile-button-icon-size`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-round-icon-size - Icon size of the round button on narrow screens. Defaults to `--dile-icon-size`, then `24px`.
 * @cssprop [--dile-crud-action-round-icon-padding=0.5rem] - Space around the icon of the round button on narrow screens.
 * @cssprop --dile-crud-action-icon-separation - Space between the icon and the text of the page size button. Defaults to `--dile-button-icon-separation`, then the default of `dile-button`.
 * @cssprop --dile-crud-list-options-menu-background-color - Background color of the menu. Defaults to `--dile-primary-light-color`.
 * @cssprop --dile-crud-list-options-menu-color - Text color of the menu. Defaults to `--dile-on-primary-light-color`.
 * @cssprop [--dile-crud-list-options-menu-padding=0.5rem] - Padding of the menu.
 * @cssprop [--dile-crud-list-options-font-size=1rem] - Font size of the page size button.
 * @cssprop [--dile-crud-list-options-font-weight=bold] - Font weight of the page size button.
 * @cssprop [--dile-crud-list-options-text-transform=none] - Text transform of the page size button.
 * @cssprop [--dile-crud-list-options-letter-spacing=0] - Letter spacing of the page size button.
 * @cssprop [--dile-crud-list-options-padding-y=0.5rem] - Vertical padding of the page size button.
 * @cssprop [--dile-crud-list-options-padding-x=0.8rem] - Horizontal padding of the page size button.
 */
export class DileCrudPageSize extends DileI18nMixin(LitElement) {

    static get properties() {
        return {
          /** Page sizes offered in the select. */
          pageSizes: { type: Array },
            /** Current page size, selected in the select. */
            pageSize: { type: Number },
            /** Shows the current page size in the button, like "Page (25)". */
            showPageSize: { type: Boolean },
            /**
             * Icon of the button: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template. Default: `"material.description"`.
             * @type {string|import('lit').TemplateResult}
             */
            icon: { type: String },
            /**
             * Side of the button the menu is aligned with: `"right"` (default) or `"left"`.
             * @type {'right'|'left'}
             */
            menuAlign: { type: String },
            // Size picked by the user, for the text of the button. It is not written in pageSize because
            // the select would dispatch page-size-changed again and the list would be loaded twice.
            _selectedSize: { type: Number, state: true },
        };
    }

    constructor() {
        super();
        this.pageSizes = [25, 50, 100, 500];
        this.showPageSize = false;
    }

    render() {
        return html`
            <dile-crud-list-options .icon=${this.icon || 'material.description'} .menuAlign=${this.menuAlign} label="${this.buttonLabel}">
                <dile-crud-page-size-select @page-size-changed=${this.updatePageSize} pageSize="${this.pageSize}" label="${this.translations.page_size_label}" .pageSizes=${this.pageSizes}></dile-crud-page-size-select>
            </dile-crud-list-options>
        `;
    }

    willUpdate(changedProperties) {
        if (changedProperties.has('pageSize')) {
            this._selectedSize = this.pageSize;
        }
    }

    /** @private Text of the button. */
    get buttonLabel() {
        const label = this.translations.page_label;
        return this.showPageSize && this._selectedSize ? `${label} (${this._selectedSize})` : label;
    }

    /** @private Shows the size picked in the select. */
    updatePageSize(e) {
        this._selectedSize = Number(e.detail.pageSize);
    }
}
