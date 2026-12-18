import { LitElement, html, css } from 'lit';
import '@dile/ui/components/icon/icon.js';
import '@dile/ui/components/button/button.js';
import '@dile/ui/components/menu-overlay/menu-overlay.js';

/**
 * Button that opens an overlay menu with the slotted content. Used by the CRUD toolbar controls
 * (filters, page size, sort, actions). Below 605px of viewport width the button collapses to a round
 * icon-only button; with `full-width` the labeled button is always shown and takes the full width.
 *
 * @slot - Content of the overlay.
 * @cssprop [--dile-crud-action-color=#888] - Background color of the trigger button and the round icon.
 * @cssprop [--dile-on-crud-action-color=#fff] - Text color of the trigger button, and color of the round icon.
 * @cssprop [--dile-crud-action-focus-color=#12354d] - Outline color of the focused round icon.
 * @cssprop --dile-crud-action-border-color - Border color of the trigger button, also of the round icon. Defaults to `--dile-button-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-border-width - Border width of the trigger button, also of the round icon (`0` by default). Defaults to `--dile-button-border-width`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-border-radius - Border radius of the trigger button, also of the round icon (`50%` by default). Defaults to `--dile-button-border-radius`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-background-color - Background color on hover of the trigger button. Defaults to `--dile-button-hover-background-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-text-color - Text and icon color on hover of the trigger button. Defaults to `--dile-button-hover-text-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-hover-border-color - Border color on hover of the trigger button. Defaults to `--dile-button-hover-border-color`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-icon-size - Icon size of the trigger button. Defaults to `--dile-button-icon-size`, then the default of `dile-button`.
 * @cssprop --dile-crud-action-round-icon-size - Icon size of the round button on narrow screens. Defaults to `--dile-icon-size`, then `24px`.
 * @cssprop [--dile-crud-action-round-icon-padding=0.5rem] - Space around the icon of the round button on narrow screens.
 * @cssprop --dile-crud-action-icon-separation - Space between the icon and the text of the trigger button. Defaults to `--dile-button-icon-separation`, then the default of `dile-button`.
 * @cssprop --dile-crud-menu-background-color - Background color of the panel of the menus. Defaults to `--dile-menu-overlay-background-color`, then the default of `dile-menu-overlay`.
 * @cssprop --dile-crud-menu-color - Text color of the panel of the menus. Defaults to `--dile-menu-overlay-color`, then the default of `dile-menu-overlay`.
 * @cssprop --dile-crud-menu-border-radius - Border radius of the panel of the menus. Defaults to `--dile-menu-overlay-border-radius`, then the default of `dile-menu-overlay`.
 * @cssprop --dile-crud-menu-box-shadow - Box shadow of the panel of the menus. Defaults to `--dile-menu-overlay-box-shadow`, then the default of `dile-menu-overlay`.
 * @cssprop --dile-crud-list-options-menu-background-color - Background color of the menu. Defaults to `--dile-primary-light-color`.
 * @cssprop --dile-crud-list-options-menu-color - Text color of the menu. Defaults to `--dile-on-primary-light-color`.
 * @cssprop [--dile-crud-list-options-menu-padding=0.5rem] - Padding of the menu.
 * @cssprop [--dile-crud-list-options-font-size=1rem] - Font size of the trigger button.
 * @cssprop [--dile-crud-list-options-font-weight=bold] - Font weight of the trigger button.
 * @cssprop [--dile-crud-list-options-text-transform=none] - Text transform of the trigger button.
 * @cssprop [--dile-crud-list-options-letter-spacing=0] - Letter spacing of the trigger button.
 * @cssprop [--dile-crud-list-options-padding-y=0.5rem] - Vertical padding of the trigger button.
 * @cssprop [--dile-crud-list-options-padding-x=0.8rem] - Horizontal padding of the trigger button.
 */
export class DileCrudListOptions extends LitElement {
    static styles = [
        css`
            :host {
                display: block;
                --dile-icon-color: #fff;
                /* The outer values, read here because dile-button gets the same properties below */
                --_outer-menu-background-color: var(--dile-menu-overlay-background-color);
                --_outer-menu-color: var(--dile-menu-overlay-color);
                --_outer-menu-border-radius: var(--dile-menu-overlay-border-radius);
                --_outer-menu-box-shadow: var(--dile-menu-overlay-box-shadow);
                --_round-icon-size: var(--dile-icon-size);
                --_round-icon-padding: var(--dile-icon-rounded-padding);
                --_action-border-color: var(--dile-button-border-color);
                --_action-border-width: var(--dile-button-border-width);
                --_action-border-radius: var(--dile-button-border-radius);
                --_action-hover-background-color: var(--dile-button-hover-background-color);
                --_action-hover-text-color: var(--dile-button-hover-text-color);
                --_action-hover-border-color: var(--dile-button-hover-border-color);
                --_action-icon-color: var(--dile-button-icon-color);
                --_action-background-color: var(--dile-button-background-color);
                --_action-text-color: var(--dile-button-text-color);
                --_action-icon-hover-color: var(--dile-button-icon-hover-color);
                --_action-icon-size: var(--dile-button-icon-size);
                --_action-icon-separation: var(--dile-button-icon-separation);
            }
            dile-menu-overlay {
                --dile-menu-overlay-background-color: var(--dile-crud-menu-background-color, var(--_outer-menu-background-color));
                --dile-menu-overlay-color: var(--dile-crud-menu-color, var(--_outer-menu-color));
                --dile-menu-overlay-border-radius: var(--dile-crud-menu-border-radius, var(--_outer-menu-border-radius));
                --dile-menu-overlay-box-shadow: var(--dile-crud-menu-box-shadow, var(--_outer-menu-box-shadow));
            }
            .content {
                padding: var(--dile-crud-list-options-menu-padding, 0.5rem);
                background: var(--dile-crud-list-options-menu-background-color, var(--dile-primary-light-color));
                color: var(--dile-crud-list-options-menu-color, var(--dile-on-primary-light-color));
            }
            dile-button {
                display: none;
                --dile-primary-color: var(--dile-crud-action-color, #888);
                --dile-on-primary-color: var(--dile-on-crud-action-color, #fff);
                --dile-primary-dark-color: transparent;
                --dile-button-border-color: var(--dile-crud-action-border-color, var(--_action-border-color));
                --dile-button-border-width: var(--dile-crud-action-border-width, var(--_action-border-width));
                --dile-button-border-radius: var(--dile-crud-action-border-radius, var(--_action-border-radius));
                --dile-button-hover-background-color: var(--dile-crud-action-hover-background-color, var(--_action-hover-background-color));
                --dile-button-hover-text-color: var(--dile-crud-action-hover-text-color, var(--_action-hover-text-color));
                --dile-button-hover-border-color: var(--dile-crud-action-hover-border-color, var(--_action-hover-border-color));
                --dile-button-background-color: var(--dile-crud-action-color, var(--_action-background-color));
                --dile-button-text-color: var(--dile-on-crud-action-color, var(--_action-text-color));
                --dile-button-icon-color: var(--dile-on-crud-action-color, var(--_action-icon-color));
                --dile-button-icon-hover-color: var(--dile-crud-action-hover-text-color, var(--_action-icon-hover-color));
                --dile-button-icon-size: var(--dile-crud-action-icon-size, var(--_action-icon-size));
                --dile-button-icon-separation: var(--dile-crud-action-icon-separation, var(--_action-icon-separation));
                --dile-button-font-size: var(--dile-crud-list-options-font-size, 1rem);
                --dile-button-font-weight: var(--dile-crud-list-options-font-weight, bold);
                --dile-button-text-transform: var(--dile-crud-list-options-text-transform, none);
                --dile-button-letter-spacing: var(--dile-crud-list-options-letter-spacing, 0);
                --dile-button-padding-y: var(--dile-crud-list-options-padding-y, 0.5rem);
                --dile-button-padding-x: var(--dile-crud-list-options-padding-x, 0.8rem);
            }
            dile-icon {
                cursor: pointer;
                border: var(--dile-crud-action-border-width, 0) solid var(--dile-crud-action-border-color, transparent);
                border-radius: var(--dile-crud-action-border-radius, 50%);
                --dile-icon-color: var(--dile-on-crud-action-color, #fff);
                --dile-icon-rounded-background-color: var(--dile-crud-action-color, #888);
                --dile-icon-size: var(--dile-crud-action-round-icon-size, var(--_round-icon-size));
                --dile-icon-rounded-padding: var(--dile-crud-action-round-icon-padding, var(--_round-icon-padding));
            }
            dile-icon:focus-visible {
                outline: 2px solid var(--dile-crud-action-focus-color, #12354d);
                outline-offset: 2px;
            }
            @media (min-width: 605px) {
                dile-button {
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
            :host([full-width]) dile-button {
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
        /**
         * Side of the button the menu is aligned with: `"right"` (default) or `"left"`.
         * @type {'right'|'left'}
         */
        menuAlign: { type: String },
      };
    }

    constructor() {
        super();
        this.fullWidth = false;
        this.menuAlign = 'right';
    }

    render() {
        return html`
            <dile-menu-overlay horizontalAlign="${this.menuAlign === 'left' ? 'under_left' : 'under_right'}" verticalAlign="bottom">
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
                    <dile-button label="${this.label}" .icon="${this.icon}" gray>${this.label}</dile-button>
                </div>
                <div class="content" slot="content">
                    <slot></slot>
                </div>
            </dile-menu-overlay>
        `;
    }

    // The small-screen dile-icon has no native focus/activation support, unlike the
    // real <button> inside dile-button shown at wider widths, so it needs its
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
