import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import '../../icon/icon.js';
import '@dile/iconlib/material-icons/search.js';
import '@dile/iconlib/material-icons/clear.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Search field. It emits the typed keyword after a delay (debounce) and has a
 * button that clears the search. It is not a form field: it has no `element-changed`
 * event nor form integration.
 *
 * @fires dile-input-search - When the keyword changes: `delay` ms after the user stops typing, and also on `set()` and `clear()`. Bubbles and is composed. `detail`: `{ keyword }`: the text of the input.
 * @fires dile-input-search-cleared - When the field is cleared, with the clear button or `clear()`. Bubbles and is composed. No `detail`.
 * @slot error - Error message shown below the field, only while `errored` is set.
 * @cssprop [--dile-input-border-radius=5px] - Border radius of the field.
 * @cssprop [--dile-input-border-width=1px] - Border width of the field.
 * @cssprop [--dile-input-border-color=#888] - Border color of the field.
 * @cssprop [--dile-input-padding=5px] - Padding of the field.
 * @cssprop [--dile-input-width=100%] - Width of the field.
 * @cssprop [--dile-input-background-color=#fff] - Background color of the field.
 * @cssprop --dile-input-focus-border-color - Border and outline color of the focused field and button. Defaults to `--dile-link-color`, then `#6af`.
 * @cssprop [--dile-input-color=#303030] - Color of the text and the button.
 * @cssprop [--dile-input-font-size=1em] - Font size of the input.
 * @cssprop --dile-input-font-family - Font family of the input. Defaults to the font the browser gives to its inputs. The font of the page is not inherited: set its name here, e.g. `'Inter', sans-serif`.
 * @cssprop [--dile-input-line-height=1.5em] - Line height of the input.
 * @cssprop [--dile-input-placeholder-color=#666] - Color of the placeholder.
 * @cssprop [--dile-input-hover-background=rgba(0,0,0,0.05)] - Background color of the button on hover.
 * @cssprop [--dile-input-error-border-color=#c00] - Border color when `errored`, and color of the error message.
 * @cssprop [--dile-icon-color=#888] - Color of the search / clear icon.
 * @cssprop [--dile-icon-size=24px] - Size of the search / clear icon.
 */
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
                font-family: var(--dile-input-font-family, revert);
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
            .search-icon {
                align-items: center;
                padding: 4px;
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
        /** Milliseconds to wait after the last keystroke before dispatching `dile-input-search`. */
        delay: { type: Number },
        /** Placeholder of the input. */
        placeholder: { type: String },
        /** The search keyword typed in the input. Setting it does not dispatch events (use `set()`). */
        value: { type: String },
        /** Sets `aria-required="true"` on the input. There is no label, so no indicator is shown. */
        required: { type: Boolean, reflect: true },
        /** Disables the input and the button. */
        disabled: { type: Boolean },
        /** Makes the input read only. Attribute `readonly`. */
        readOnly: { type: Boolean },
        /** Shows the error state; the content of the `error` slot is displayed below the field. */
        errored: { type: Boolean },
        /** Name of the field, used as the accessible name when there is no `accessibleLabel`. */
        name: { type: String },
        /** Whether there is content in the "error" slot */
        _hasErrorContent: { state: true },
        /** Accessible name of the input (`aria-label`). Defaults to `name`, then `searchButtonLabel`. Attribute `accessiblelabel`. */
        accessibleLabel: { type: String },
        /** Accessible description of the input, applied as `aria-description` (e.g. a validation message rendered outside this component). Attribute `accessibledescription`. */
        accessibleDescription: { type: String },
        /** Accessible name of the button while the field is empty. Attribute `searchbuttonlabel`. Default: "Search", translated to the language of the element (see `DILE_TEXTS`). */
        searchButtonLabel: { type: String },
        /** Accessible name of the button that clears the field. Attribute `clearbuttonlabel`. Default: "Clear search", translated to the language of the element (see `DILE_TEXTS`). */
        clearButtonLabel: { type: String },
        /**
         * Place of the search icon: `"right"` (default), where it is replaced by the clear button when there is a keyword,
         * or `"left"`, where it is always visible and the clear button appears on the right when there is a keyword.
         * @type {'right'|'left'}
         */
        iconPosition: { type: String, reflect: true, attribute: 'icon-position' },
      };
    }

    constructor() {
        super();
        this.delay = 300;
        /**
         * Debounce timeout of the search.
         * @private
         */
        this.timeout = null;
        this.value = '';
        this.readOnly = false;
        this.errored = false;
        this._hasErrorContent = false;
        this.iconPosition = 'right';
    }

    firstUpdated() {
        this.input = this.shadowRoot.getElementById('elinput');
    }

    render() {
        const iconOnLeft = this.iconPosition === 'left';
        const iconLabel = this.value.length
            ? (this.clearButtonLabel ?? dileText(this, 'inputSearch.clear'))
            : (this.searchButtonLabel ?? dileText(this, 'inputSearch.search'));
        
        return html`
        <div class="search-box ${this.errored ? "errored" : ""}">
            ${iconOnLeft ? html`<dile-icon class="search-icon" icon="material.search" aria-hidden="true"></dile-icon>` : ''}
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
                aria-label="${this.accessibleLabel || this.name || (this.searchButtonLabel ?? dileText(this, 'inputSearch.search'))}"
                aria-invalid="${ifDefined(this.errored ? 'true' : undefined)}"
                aria-required="${ifDefined(this.required ? 'true' : undefined)}"
                aria-description="${ifDefined(this.accessibleDescription || undefined)}"
                aria-describedby="${this.showErrorMessage ? 'error-msg' : null}"
            >
            ${iconOnLeft && !this.value.length ? '' : html`<button
              @click=${this.iconClick}
              @keydown=${this.iconKeydown}
              class="icon-button"
              aria-label="${iconLabel}"
              type="button"
              ?disabled="${this.disabled}"
            >
              <dile-icon 
                .icon="${this.value.length ? 'material.clear' : 'material.search'}"
                aria-hidden="true"
              ></dile-icon>
            </button>`}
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

    /**

     * Tracks whether the `error` slot has content.

     * @private

     */
    errorSlotChanged(e) {
        this._hasErrorContent = e.target.assignedNodes({ flatten: true }).length > 0;
    }

    /**

     * Updates `value` and schedules the `dile-input-search` event.

     * @private

     */
    inputHandler(e) {
        this.value = e.target.value;
        if (this.timeout) {
            clearTimeout(this.timeout);
        }
        this.timeout = setTimeout(() => {
            this.dispatchSearch(this.value);
        }, this.delay);
    }

    /**

     * Clears the field when the button is clicked.

     * @private

     */
    iconClick(e) {
        this.clear();
        this.input.focus();
    }

    /**

     * Clears the field when Space or Enter is pressed on the button.

     * @private

     */
    iconKeydown(e) {
        // Permitir Space y Enter para activar el icono
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            this.clear();
            this.input.focus();
        }
    }

    /**
     * Dispatches `dile-input-search` with a keyword.
     * @param {string} key - The keyword.
     */
    dispatchSearch(key) {
        this.dispatchEvent(new CustomEvent('dile-input-search', {
            bubbles: true,
            composed: true,
            detail: {
                keyword: key
            }
        }));
    }

    /** Dispatches `dile-input-search-cleared`. */
    dispatchClear() {
        this.dispatchEvent(new CustomEvent('dile-input-search-cleared', {
            bubbles: true,
            composed: true,
        }));
    }

    /** Empties the field and dispatches `dile-input-search` (empty keyword) and `dile-input-search-cleared`. Does nothing when it is already empty. */
    clear() {
        if(this.value.length) {
            this.value = '';
            this.dispatchSearch(this.value);
            this.dispatchClear();
        }
    }

    /** Moves the focus to the input. */
    focus() {
        this.input.focus();
    }

    /**
     * Sets the keyword and dispatches `dile-input-search`. Before the first render it retries until the input exists.
     * @param {string} value - The new keyword.
     */
    set(value) {
        if (this.input) {
            this.value = value;
            this.dispatchSearch(value);
        } else {
            setTimeout( () => this.set(value), 200);
        }
    }
}