import { LitElement, html, css } from 'lit';
import '@dile/iconlib/material-icons/done.js';
import '../../icon/icon.js';

/**
 * One circle of the scale of `dile-rating-scale-question`. The question gives it the role, the
 * accessible name and the `tabindex` of a radio.
 *
 * @internal
 * @fires dile-rating-scale-option-selected - When the option is clicked. Bubbles and is composed. `detail`: `{ value }`: the `value` of the option.
 * @cssprop [--dile-rating-scale-color-left=#4db6ac] - Color of the left options.
 * @cssprop [--dile-rating-scale-color-neutral=#9b9faa] - Color of the neutral option.
 * @cssprop [--dile-rating-scale-color-right=#ff8a65] - Color of the right options.
 * @cssprop [--dile-rating-scale-option-size-bigger=45px] - Size of the outermost circles.
 * @cssprop [--dile-rating-scale-option-size-big=35px] - Size of the second circles.
 * @cssprop [--dile-rating-scale-option-size-small=28px] - Size of the third circles.
 * @cssprop [--dile-rating-scale-option-size-smaller=25px] - Size of the innermost circles.
 * @cssprop [--dile-rating-scale-option-checked-color=#fff] - Color of the check icon of the selected option.
 * @cssprop [--dile-rating-scale-option-focus-outline=2px solid #4A90E2] - Outline of the circle of the focused option.
 */
export class DileRatingScaleOption extends LitElement {
    static styles = [
        css`
            :host {
                display: block;
                outline: none;
            }
            :host(:focus-visible) .radio_tick {
                outline: var(--dile-rating-scale-option-focus-outline, 2px solid #4A90E2);
                outline-offset: 2px;
            }
            span {
                display: block;
                margin-left: 0;
            }
            label {
                position: relative;
                cursor: pointer;
                display: flex;
                flex-wrap: wrap;
                align-items: self-start;
            }
            input {
                overflow: visible;
                font-size: 100%;
                font-family: inherit;
                margin: 0;
            }
            input[type="radio"] {
                cursor: pointer;
                display: block;
                position: absolute;
                width: 30px;
                height: 30px;
                opacity: 0;
                box-sizing: border-box;
                padding: 0;
            }
            :host([selected]) .leftColor {
                background-color: var(--dile-rating-scale-color-left,#4db6ac);
            }
            :host([selected])  .neutralColor {
                background-color: var(--dile-rating-scale-color-neutral,#9b9faa);
            }
            :host([selected])  .rightColor {
                background-color: var(--dile-rating-scale-color-right,#ff8a65);
            }
            span:hover .leftColor {
                background-color: var(--dile-rating-scale-color-left,#4db6ac);
            }
            span:hover .neutralColor {
                background-color: var(--dile-rating-scale-color-neutral,#9b9faa);
            }
            span:hover .rightColor {
                background-color: var(--dile-rating-scale-color-right,#ff8a65);
            }
            .leftColor {
                border-color: var(--dile-rating-scale-color-left, #4db6ac);
            }
            .neutralColor {
                border-color: var(--dile-rating-scale-color-neutral,#9b9faa);
            }
            .rightColor {
                border-color: var(--dile-rating-scale-color-right,#ff8a65);
            }
            .sizeBigger{
                height: var(--dile-rating-scale-option-size-bigger, 45px);
	            width: var(--dile-rating-scale-option-size-bigger, 45px);
            }
            .sizeBig{
                height: var(--dile-rating-scale-option-size-big, 35px);
	            width: var(--dile-rating-scale-option-size-big, 35px);
            }
            .sizeSmall{
                height: var(--dile-rating-scale-option-size-small, 28px);
	            width: var(--dile-rating-scale-option-size-small, 28px);
            }
            .sizeSmaller{
                height: var(--dile-rating-scale-option-size-smaller, 25px);
	            width: var(--dile-rating-scale-option-size-smaller, 25px);
            }
            .radio_tick {
                display: flex;
                justify-content: center;
                align-items: center;
                margin: 0px 10px;
                text-align: center;
                box-shadow: inset 0 1px rgba(81,89,106,.05);
                border-width: 2px;
                border-style: solid;
                border-radius: 50%;
                background-color: var(--dile-background-color, #fff);
                transition: all .2s ease-in-out;
            }
            .radio_label {
                position: absolute;
                width: 1px;
                height: 1px;
                overflow: hidden;
                clip-path: inset(50%);
                white-space: nowrap;
                opacity: 0;
                display: inline-flex;
                align-items: center;
                transition: all .2s ease-in-out;
                font-size: 1rem;
                line-height: 1.5rem;
            }
            .radio_spinner {
                display: flex;
            }
            .noChecked{
                display: none;
            }
            .checked{
                --dile-icon-color: var(--dile-rating-scale-option-checked-color, #fff);
            }
            .sizeBiggerChecked{
                --dile-icon-size: var(--dile-rating-scale-option-size-bigger, 45px);
            }
            .sizeBigChecked{
                --dile-icon-size: var(--dile-rating-scale-option-size-big, 35px);
            }
            .sizeSmallChecked{
                --dile-icon-size: var(--dile-rating-scale-option-size-small, 28px);
            }
            .sizeSmallerChecked{
                --dile-icon-size: var(--dile-rating-scale-option-size-smaller, 25px);
            }
            @media (min-width: 992px){
                .radio_tick {
                    border-width: 3px;
                }
            }
        `
    ];

    static get properties() {
      return {
        /** Accessible text of the option (only the ends and the neutral option have one). */
        label: { type: String },
        /** Value of the option, sent in the selection event. */
        value: { type: String },
        /** Size class: `sizeBigger`, `sizeBig`, `sizeSmall` or `sizeSmaller`. */
        size: { type: String },
        /** Color class: `leftColor`, `neutralColor` or `rightColor`. */
        color: { type: String },
        /** Whether the option is the selected one. */
        selected: {
            type: Boolean,
            reflect: true
        },
      };
    }

    constructor() {
        super();
        this.label = '';
        this.value = '';
        this.size = 'sizeSmaller';
        this.color = 'neutralColor';
        this.selected = false;
    }

    render() {
        return html`
            <span @click=${this.select}>
                <label>
                    <span class="radio_tick ${this.size} ${this.color}">
                        <span class="radio_spinner"><dile-icon class="${this.checked()}" icon="material.done"></dile-icon></span>
                    </span>
                    <span class="radio_label">${this.label}</span>
                </label>
            </span>
        `;
    }

    /** @private Handles the click on the option. */
    select() {
        this.dispatchEvent(new CustomEvent('dile-rating-scale-option-selected', {
            bubbles: true,
            composed: true,
            detail: {
                value: this.value
            }
        }));
    }

    /** @private Returns the classes of the check icon. */
    checked(){
        return this.selected ? `${this.size}Checked checked`: 'noChecked';
    }
}
