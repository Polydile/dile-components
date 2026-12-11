import { LitElement, html, css } from 'lit';
import '@dile/iconlib/material-icons/help.js';
import '../../icon/icon.js';
import '../../button/button.js';

/**
 * Help button (or icon) that opens a `dile-modal` with a title and the slotted help content.
 * The custom properties of `dile-modal`, `dile-button` and `dile-icon` also apply.
 *
 * @fires dile-modal-opened - From the inner `dile-modal`, when the help box opens. `detail`: the inner `dile-modal` element. Bubbles and is composed.
 * @fires dile-modal-closed - From the inner `dile-modal`, when the help box closes for any reason. `detail`: the inner `dile-modal` element. Bubbles and is composed.
 * @fires dile-modal-background-closed - From the inner `dile-modal`, when the help box closes by a click on the background. `detail`: the inner `dile-modal` element. Bubbles and is composed.
 * @slot - Help content shown in the modal box.
 * @cssprop --dile-modal-help-width - Width of the modal box. Defaults to `95vw`, `85vw` from 380px and `65vw` from 580px of viewport width.
 * @cssprop --dile-primary-color - Background of the rounded icon (with `onlyIcon`) and color of the title bottom border. Defaults to `#2962FF`.
 * @cssprop --dile-modal-help-icon-color - Color of the icon. Defaults to `#fff`.
 * @cssprop --dile-on-primary-color - Text color of the component. Defaults to `#303030`.
 * @cssprop --dile-primary-dark-color - Color of the title. Defaults to `#303030`.
 */
export class DileModalHelp extends LitElement {
    static styles = [
        css`
            :host {
                display: flex;
                align-items: center;
                --dile-modal-width: var(--dile-modal-help-width, 95vw);
                --dile-modal-height: auto;
                --dile-modal-max-height: 95vh;
                color: var(--dile-on-primary-color, #303030);
                --dile-icon-rounded-background-color: var(--dile-primary-color, #2962FF);
                --dile-icon-color: var(--dile-modal-help-icon-color, #fff);
            }
            h1 {
                margin: 0 0 1rem;
                font-size: 1.5rem;
                font-weight: 300;
                color: var(--dile-primary-dark-color, #303030);
                padding-bottom: 0.5rem;
                border-bottom: 1px solid var(--dile-primary-color, #2962FF);
            }
            .iconbutton {
                display: flex;
                padding: 0;
                border: none;
                border-radius: 50%;
                background: none;
                font: inherit;
                color: inherit;
                cursor: pointer;
            }
            .content {
                overflow: auto;
                max-height: 90vh;
            }
            @media(min-width: 380px) {
                :host {
                    --dile-modal-width: var(--dile-modal-help-width, 85vw);
                }
            }
            @media(min-width: 580px) {
                :host {
                    --dile-modal-width: var(--dile-modal-help-width, 65vw);
                }
            }
        `
    ];

    static get properties() {
      return {
        /** Text of the button that opens the help box. With `onlyIcon` it is not shown: it is the accessible name of the icon button. */
        label: { type: String },
        /**
         * Icon of the button: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template. Default: `"material.help"`.
         * @type {string|import('lit').TemplateResult}
         */
        icon: { type: String },
        /** Heading shown at the top of the modal box (it was `title` up to version 3). No heading when empty. */
        heading: { type: String },
        /** Shows only a rounded icon instead of the button with its label. Attribute: `onlyicon`. */
        onlyIcon: { type: Boolean },
      };
    }

    constructor() {
        super();
        this.label = 'Help';
        /** @type {string|import('lit').TemplateResult} */
        this.icon = 'material.help';
    }

    render() {
        return html`
            ${this.onlyIcon
                ? html`
                    <button type="button" class="iconbutton" aria-label=${this.label} @click=${this.open}>
                        <dile-icon .icon=${this.icon} rounded></dile-icon>
                    </button>
                `
                : html`
                    <dile-button
                        .icon=${this.icon}
                        @click=${this.open}
                    >${this.label}</dile-button>
                `
            }
            <dile-modal id="elmodal" showCloseIcon>
                <div class="content">
                    ${this.heading
                        ? html`<h1>${this.heading}</h1>`
                        : ''
                    }
                    <slot></slot>
                </div>
            </dile-modal>
        `;
    }

    /** The inner `dile-modal` element. */
    get elmodal() {
        return this.shadowRoot.getElementById('elmodal');
    }

    /** Opens the help modal box. */
    open() {
        this.elmodal.open();
    }
    /** Closes the help modal box. */
    close() {
        this.elmodal.close();
    }
}
