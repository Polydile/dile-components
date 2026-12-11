import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import '@dile/iconlib/material-icons/radio-button-checked.js';
import '@dile/iconlib/material-icons/radio-button-unchecked.js';
import '../../icon/icon.js';

/**
 * Radio option of `dile-radio-group`: an icon and a label. It does not select itself: it asks for
 * its selection with the `dile-radio-selected` event and the group sets `selected`.
 *
 * @fires dile-radio-selected - When the user clicks the radio or presses Space/Enter on it (unless `disabled` or `decorative`). Bubbles and is composed. `detail`: `{ value, label }` of the radio.
 * @cssprop [--dile-radio-space-between-label-and-icon=0.4rem] - Space between the icon and the label.
 * @cssprop [--dile-radio-icon-size=1.2rem] - Size of the icon.
 * @cssprop --dile-radio-icon-color - Color of the icon. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop --dile-radio-selected-icon-color - Color of the icon when selected. Defaults to `--dile-radio-icon-color`.
 * @cssprop [--dile-radio-label-font-size=1rem] - Font size of the label.
 * @cssprop --dile-radio-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop --dile-radio-selected-label-color - Color of the label when selected. Defaults to `--dile-radio-label-color`.
 * @cssprop --dile-on-background-color - Theme color used as default of the icon and label colors.
 * @cssprop [--dile-radio-focus-outline=2px solid #4A90E2] - Outline of the radio on keyboard focus.
 */
export class DileRadio extends LitElement {
    static styles = [
        css`
            :host {
                display: block;
                --radio-default-color: var(--dile-on-background-color, #303030);
            }
            article {
                display: flex;
                align-items: center;
                cursor: pointer;
            }
            article:focus-visible {
                outline: var(--dile-radio-focus-outline, 2px solid #4A90E2);
                outline-offset: 2px;
            }
            :host([disabled]) article {
                cursor: not-allowed;
            }
            .radio {
                margin-right: var(--dile-radio-space-between-label-and-icon, 0.4rem);
                display: flex;
                --dile-icon-size: var(--dile-radio-icon-size, 1.2rem);
                --dile-icon-color: var(--dile-radio-icon-color, var(--radio-default-color));
            }
            .label {
                font-size: var(--dile-radio-label-font-size, 1rem);
                color: var(--dile-radio-label-color, var(--radio-default-color));
            }
            :host([selected]) .radio {
                --dile-icon-color: var(--dile-radio-selected-icon-color, var(--dile-radio-icon-color, var(--radio-default-color)));
            }
            :host([selected]) .label {
                color: var(--dile-radio-selected-label-color, var(--dile-radio-label-color, var(--radio-default-color)));
            }
        `
    ];

    static get properties() {
      return {
        /** Text of the label. */
        label: { type: String },
        /** Value of the radio, assigned to the group when it is selected. */
        value: { type: String },
        /** Whether the radio is selected. Set by the group. Reflected. */
        selected: {
            type: Boolean,
            reflect: true
        },
        /** Disables the radio. Set by the group from its own `disabled`. Reflected. */
        disabled: {
            type: Boolean,
            reflect: true
        },
        /** Whether the radio is in the tab order (roving tabindex). Managed by the group. */
        tabbable: { type: Boolean },
        /** Visual only: hidden from assistive technologies, not focusable and not interactive. Used when another element plays the `radio` role (e.g. dile-radio-group-dialog). Reflected. */
        decorative: { type: Boolean, reflect: true },
      };
    }

    constructor() {
        super();
        this.label = '';
        this.value = '';
        this.selected = false;
        this.disabled = false;
        this.tabbable = false;
        this.decorative = false;
    }

    render() {
        return html`
            <article
                @click=${this.handleClick}
                @keydown=${this.handleKeydown}
                role="radio"
                aria-checked="${this.selected}"
                aria-disabled="${this.disabled}"
                aria-hidden="${ifDefined(this.decorative ? 'true' : undefined)}"
                tabindex="${this.decorative || this.disabled ? -1 : (this.tabbable ? 0 : -1)}"
            >
                <span class="radio">
                    <dile-icon .icon="${this.computeIcon(this.selected)}"></dile-icon>
                </span>
                <span class="label">
                    ${this.label}
                </span>
            </article>
        `;
    }

    /**
     * Handles the click on the radio.
     * @private
     */
    handleClick() {
        if (this.disabled || this.decorative) return;
        this.select();
    }

    /**
     * Selects the radio with Space or Enter.
     * @private
     */
    handleKeydown(e) {
        if (this.disabled || this.decorative) return;
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            this.select();
        }
    }

    /**
     * Asks for the selection of the radio: dispatches `dile-radio-selected`.
     */
    select() {
        this.dispatchEvent(new CustomEvent('dile-radio-selected', {
            bubbles: true,
            composed: true,
            detail: {
                value: this.value,
                label: this.label
            }
        }));
    }

    /**
     * Moves the focus to the radio.
     * @param {FocusOptions} [options] - Native focus options.
     */
    focus(options) {
        this.shadowRoot?.querySelector('article')?.focus(options);
    }

    /**
     * Returns the icon for the selected or unselected state.
     * @param {boolean} selected
     * @returns {TemplateResult}
     * @protected
     */
    computeIcon(selected) {
        return selected ? 'material.radio-button-checked' : 'material.radio-button-unchecked';
    }
}
