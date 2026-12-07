import { LitElement, html, css } from 'lit';
import '@dile/ui/components/icon/icon.js';
import '@dile/ui/components/button/button-icon.js';
import '@dile/ui/components/menu-overlay/menu-overlay.js';

/**
 * Button that opens an overlay menu with the slotted content. Used by the CRUD toolbar controls
 * (filters, page size, sort, actions). Below 605px of viewport width the button collapses to a round
 * icon-only button; with `full-width` the labeled button is always shown and takes the full width.
 *
 * @slot - Content of the overlay.
 * @cssprop [--dile-crud-action-color=#888] - Background color of the trigger button and the round icon.
 * @cssprop [--dile-on-crud-action-color=#fff] - Text color of the trigger button.
 * @cssprop [--dile-crud-action-focus-color=#12354d] - Outline color of the focused round icon.
 * @cssprop [--dile-crud-list-options-font-size=1rem] - Font size of the trigger button.
 * @cssprop [--dile-crud-list-options-font-weight=bold] - Font weight of the trigger button.
 * @cssprop [--dile-crud-list-options-text-transform=none] - Text transform of the trigger button.
 * @cssprop [--dile-crud-list-options-letter-spacing=0] - Letter spacing of the trigger button.
 * @cssprop [--dile-crud-list-options-padding-y=0.5rem] - Vertical padding of the trigger button.
 * @cssprop [--dile-crud-list-options-padding-x=0.8rem] - Horizontal padding of the trigger button.
 * @cssprop --dile-primary-light-color - Background color of the overlay content.
 * @cssprop --dile-on-primary-light-color - Text color of the overlay content.
 */
export class DileCrudListOptions extends LitElement {
    static styles = [
        css`
            :host {
                display: block;
                --dile-icon-color: #fff;
            }
            .content {
                padding: 0.5rem;
                background: var(--dile-primary-light-color);
                color: var(--dile-on-primary-light-color);
            }
            dile-button-icon {
                display: none;
                --dile-primary-color: var(--dile-crud-action-color, #888);
                --dile-on-primary-color: var(--dile-on-crud-action-color, #fff);
                --dile-primary-dark-color: transparent;
                --dile-button-font-size: var(--dile-crud-list-options-font-size, 1rem);
                --dile-button-font-weight: var(--dile-crud-list-options-font-weight, bold);
                --dile-button-text-transform: var(--dile-crud-list-options-text-transform, none);
                --dile-button-letter-spacing: var(--dile-crud-list-options-letter-spacing, 0);
                --dile-button-padding-y: var(--dile-crud-list-options-padding-y, 0.5rem);
                --dile-button-padding-x: var(--dile-crud-list-options-padding-x, 0.8rem);
            }
            dile-icon {
                cursor: pointer;
                --dile-icon-rounded-background-color: var(--dile-crud-action-color, #888);
            }
            dile-icon:focus-visible {
                outline: 2px solid var(--dile-crud-action-focus-color, #12354d);
                outline-offset: 2px;
            }
            @media (min-width: 605px) {
                dile-button-icon {
                    display: block;
                }   
                dile-icon {
                    display: none;
                }
            }
            /* Full width mode: always the labeled button, stretched to the available width */
            :host([full-width]) dile-menu-overlay {
                display: block;
            }
            :host([full-width]) div[slot="trigger"] {
                flex: 1;
                min-width: 0;
            }
            :host([full-width]) dile-button-icon {
                display: block;
                --dile-button-width: 100%;
            }
            :host([full-width]) dile-icon {
                display: none;
            }
        `
    ];

    static get properties() {
      return {
        /** Label of the button. Also the accessible name of the icon-only button. */
        label: { type: String },
        /**
         * Icon of the button: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template, like the icons of `@dile/icons`.
         * @type {string|import('lit').TemplateResult}
         */
        icon: { type: String },
        /** Stretch the trigger button to the full available width (the labeled button is always shown). */
        fullWidth: { type: Boolean, reflect: true, attribute: 'full-width' },
      };
    }

    constructor() {
        super();
        this.fullWidth = false;
    }

    render() {
        return html`
            <dile-menu-overlay horizontalAlign="under_right" verticalAlign="bottom">
                <div slot="trigger">
                    <dile-icon
                        rounded
                        tabindex="0"
                        role="button"
                        aria-label="${this.label}"
                        title="${this.label}"
                        .icon="${this.icon}"
                        @keydown=${this.iconKeydown}
                    ></dile-icon>
                    <dile-button-icon label="${this.label}" .icon="${this.icon}" gray>${this.label}</dile-button-icon>
                </div>
                <div class="content" slot="content">
                    <slot></slot>
                </div>
            </dile-menu-overlay>
        `;
    }

    // The small-screen dile-icon has no native focus/activation support, unlike the
    // real <button> inside dile-button-icon shown at wider widths, so it needs its
    // own keyboard handling; the resulting click bubbles up to dile-menu-overlay's
    // trigger listener the same way a pointer click already does.
    /** @private Opens the menu with Enter or Space on the icon-only button. */
    iconKeydown(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.target.click();
        }
    }

    /** Closes the overlay menu. */
    close() {
        this.shadowRoot.querySelector('dile-menu-overlay').close();
    }
}
