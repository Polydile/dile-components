import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import '../../icon/icon.js';
import { searchIcon, clearIcon } from '@dile/icons/index.js';

export class DileInputSearch extends LitElement {
    static styles = [
        css`
            :host {
                display: block;
            }
            .search-box {
                display: flex;
                box-sizing: border-box;
                border-radius: var(--dile-input-border-radius, 5px);
                border: var(--dile-input-border-width, 1px) solid var(--dile-input-border-color, #888);
                padding: var(--dile-input-padding, 5px);
                width: var(--dile-input-width, 100%);
                background-color: var(--dile-input-background-color, #fff);
            }
            .search-box:focus-within {
                border-color: var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
                /* Outline adicional para mayor visibilidad */
                outline: 2px solid var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
                outline-offset: 2px;
            }
            input {
                flex-grow: 1;
                min-width: 0;
                border: none;
                color: var(--dile-input-color, #303030);
                font-size: var(--dile-input-font-size, 1em);
                line-height: var(--dile-input-line-height, 1.5em);
                background-color: var(--dile-input-background-color, #fff);
                padding: 2px 4px;
            }
            input:focus {
                outline: none;
            }
            input::-webkit-search-cancel-button,
            input::-webkit-search-decoration {
                -webkit-appearance: none;
                appearance: none;
                display: none;
            }
            input::placeholder {
              /* WCAG AA contrast: #666 sobre #fff = 7.5:1 */
              color: var(--dile-input-placeholder-color, #666);
            }
            .icon-button {
                background: none;
                border: none;
                cursor: pointer;
                padding: 4px;
                margin-left: 1px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 3px;
                color: var(--dile-input-color, #303030);
                font-size: 1em;
            }
            .icon-button:focus {
                outline: 2px solid var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
                outline-offset: 1px;
            }
            .icon-button:hover:not(:disabled) {
                background-color: var(--dile-input-hover-background, rgba(0,0,0,0.05));
            }
            .icon-button:disabled {
                cursor: not-allowed;
                opacity: 0.5;
            }
            dile-icon {
                display: flex;
            }
            :host([disabled]) {
                opacity: 0.5;
            }
            .errored {
                border-color: var(--dile-input-error-border-color, #c00);
            }
            .error-message {
                color: var(--dile-input-error-border-color, #c00);
                font-size: 0.875em;
                margin-top: 4px;
                padding: 4px 0;
            }
        `
    ];

    static get properties() {
      return {
        delay: { type: Number },
        placeholder: { type: String },
        value: { type: String },
        required: { type: Boolean, reflect: true },
        disabled: { type: Boolean },
        readOnly: { type: Boolean },
        errored: { type: Boolean },
        /** Name for this input field */
        name: { type: String },
        /** Whether there is content in the "error" slot */
        _hasErrorContent: { state: true },
        /** Accessible name of the input field, read by screen readers. Defaults to name, or to searchButtonLabel. */
        accessibleLabel: { type: String },
        /** Accessible description of the input, applied as aria-description (e.g. a validation message rendered outside this component) */
        accessibleDescription: { type: String },
        /** Accessible name of the button when the field is empty */
        searchButtonLabel: { type: String },
        /** Accessible name of the button that clears the field */
        clearButtonLabel: { type: String },
      };
    }

    constructor() {
        super();
        this.delay = 300;
        this.timeout = null;
        this.value = '';
        this.readOnly = false;
        this.errored = false;
        this._hasErrorContent = false;
        this.searchButtonLabel = 'Search';
        this.clearButtonLabel = 'Clear search';
    }

    firstUpdated() {
        this.input = this.shadowRoot.getElementById('elinput');
    }

    render() {
        const iconLabel = this.value.length
            ? this.clearButtonLabel
            : this.searchButtonLabel;
        
        return html`
        <div class="search-box ${this.errored ? "errored" : ""}">
            <input 
                id="elinput"
                type="search"
                placeholder="${this.placeholder}" 
                @input=${this.inputHandler}
                autocomplete="off"
                data-1p-ignore
                data-lpignore="true"
                data-form-type="other"
                .value="${this.value}"
                ?disabled="${this.disabled}"
                ?readonly="${this.readOnly}"
                aria-label="${this.accessibleLabel || this.name || this.searchButtonLabel}"
                aria-invalid="${ifDefined(this.errored ? 'true' : undefined)}"
                aria-required="${ifDefined(this.required ? 'true' : undefined)}"
                aria-description="${ifDefined(this.accessibleDescription || undefined)}"
                aria-describedby="${this.showErrorMessage ? 'error-msg' : null}"
            >
            <button
              @click=${this.iconClick}
              @keydown=${this.iconKeydown}
              class="icon-button"
              aria-label="${iconLabel}"
              type="button"
              ?disabled="${this.disabled}"
            >
              <dile-icon 
                .icon="${this.value.length ? clearIcon : searchIcon}"
                aria-hidden="true"
              ></dile-icon>
            </button>
        </div>
        <div id="error-msg" class="error-message" role="alert" ?hidden=${!this.showErrorMessage}>
          <slot name="error" @slotchange=${this.errorSlotChanged}></slot>
        </div>
        `;
    }

    /** The error message is only shown in the errored state, when there is an "error" slot content */
    get showErrorMessage() {
        return this.errored && this._hasErrorContent;
    }

    errorSlotChanged(e) {
        this._hasErrorContent = e.target.assignedNodes({ flatten: true }).length > 0;
    }

    inputHandler(e) {
        this.value = e.target.value;
        if (this.timeout) {
            clearTimeout(this.timeout);
        }
        this.timeout = setTimeout(() => {
            this.dispatchSearch(this.value);
        }, this.delay);
    }

    iconClick(e) {
        this.clear();
        this.input.focus();
    }

    iconKeydown(e) {
        // Permitir Space y Enter para activar el icono
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            this.clear();
            this.input.focus();
        }
    }

    dispatchSearch(key) {
        this.dispatchEvent(new CustomEvent('dile-input-search', {
            bubbles: true,
            composed: true,
            detail: {
                keyword: key
            }
        }));
    }

    dispatchClear() {
        this.dispatchEvent(new CustomEvent('dile-input-search-cleared', {
            bubbles: true,
            composed: true,
        }));
    }

    clear() {
        if(this.value.length) {
            this.value = '';
            this.dispatchSearch(this.value);
            this.dispatchClear();
        }
    }

    focus() {
        this.input.focus();
    }

    set(value) {
        if (this.input) {
            this.value = value;
            this.dispatchSearch(value);
        } else {
            setTimeout( () => this.set(value), 200);
        }
    }
}