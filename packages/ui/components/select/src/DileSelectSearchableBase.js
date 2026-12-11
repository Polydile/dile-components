import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import '../../spinner/spinner-horizontal.js';
import '../../spinner/spinner-icon.js';
import '../../icon/icon.js';
import '../select-overlay.js';
import '../../input/input-search.js';
import '@dile/iconlib/material-icons/search.js';
import '@dile/iconlib/material-icons/clear.js';
import { DileNativeValidity, DileEmitChange } from '../../../mixins/form/index.js';
import { labelStyles } from '../../input/src/label-styles.js';
import { messageStyles } from '../../input/src/message-styles.js';
import { dileText } from '../../../lib/language/texts.js';

const NAVIGATION_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', 'Escape', 'Tab'];
// Parts of the nested dile-select-overlay re-exported to this component's host.
const OPTION_PARTS = ['option', 'option-highlighted', 'option-selected', 'option-content'];

/**
 * Base class for the searchable members of the select family (dile-select-ajax-overlay,
 * dile-select-search). It owns the whole UI: the search field (a combobox) composed over a
 * nested dile-select-overlay with hidden trigger, the read-only "selected" state with its
 * clear button, keyboard forwarding, live announcements and form integration.
 *
 * Subclasses only decide where the results come from, implementing:
 * - loadData(): fill the results for the current `keyword`, calling setResults(data) when ready.
 * - resolveSelectedText(): set `selectedText` for the current `value` (initial value or set()).
 * - selectedTextChangedEventName: name of the event fired when the selected text changes.
 *
 * Each subclass documents its own `...-selected-text-changed` event.
 *
 * @cssprop [--dile-input-width=100%] - Width of the search field.
 * @cssprop [--dile-input-padding=5px] - Padding of the search field.
 * @cssprop [--dile-input-border-radius=5px] - Border radius of the search field.
 * @cssprop [--dile-input-border-width=1px] - Border width of the search field.
 * @cssprop [--dile-input-border-color=#888] - Border color of the search field.
 * @cssprop [--dile-input-background-color=#fff] - Background color of the search field.
 * @cssprop [--dile-input-color=#303030] - Text color of the search field.
 * @cssprop [--dile-input-font-size=1em] - Font size of the search field.
 * @cssprop [--dile-input-line-height=1.5em] - Line height of the search field.
 * @cssprop [--dile-input-placeholder-color=#ccc] - Color of the placeholder.
 * @cssprop --dile-input-focus-border-color - Border color of the search field on focus, and outline of the clear button. Defaults to `--dile-link-color`, then `#6af`.
 * @cssprop --dile-link-color - Theme color used as fallback of `--dile-input-focus-border-color`.
 * @cssprop [--dile-input-error-border-color=#c00] - Border color when `errored`.
 * @cssprop [--dile-select-overlay-z-index=999] - z-index of the results popup and the status box.
 * @cssprop [--dile-select-overlay-background-color=#fff] - Background color of the results popup and the status box.
 * @cssprop [--dile-select-overlay-color=#303030] - Text color of the results popup and the status box.
 * @cssprop [--dile-select-overlay-border-radius=5px] - Border radius of the results popup and the status box.
 * @cssprop [--dile-select-overlay-box-shadow=0 4px 10px rgba(0, 0, 0, 0.15)] - Box shadow of the results popup and the status box.
 * @cssprop --dile-select-overlay-padding - Padding of the status box (`7px 10px` by default) and of the results popup (`4px 0` by default).
 * @cssprop [--dile-select-overlay-max-height=260px] - Maximum height of the results popup before it scrolls.
 * @cssprop [--dile-select-overlay-min-width=0px] - Minimum width of the results popup.
 * @cssprop [--dile-select-overlay-option-padding=7px 10px] - Padding of each result.
 * @cssprop [--dile-select-overlay-highlighted-background-color=#eef6ff] - Background color of the highlighted result.
 * @cssprop [--dile-select-overlay-selected-font-weight=600] - Font weight of the selected result.
 * @cssprop [--dile-select-overlay-option-icon-size=16px] - Size of the result icons.
 * @cssprop [--dile-select-overlay-option-icon-color=currentColor] - Color of the result icons.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space between the label and the field.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop --dile-on-background-color - Theme color used as fallback of `--dile-input-label-color`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-required-indicator="*"] - Content of the required indicator added after the label.
 * @cssprop [--dile-required-indicator-margin=0.2em] - Left margin of the required indicator.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 * @cssprop [--dile-input-message-padding-top=4px] - Space between the field and the message.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 * @csspart option - Each result of the popup (forwarded from the nested dile-select-overlay).
 * @csspart option-highlighted - Added to the highlighted result.
 * @csspart option-selected - Added to the selected result.
 * @csspart option-content - Wrapper of the content rendered by `optionRenderer`. Parts used inside that template are forwarded too when listed in `optionParts`.
 */
export class DileSelectSearchableBase extends DileNativeValidity(DileEmitChange(LitElement)) {

  static get styles() {
    return [
      labelStyles,
      messageStyles,
      css`
      * {
        box-sizing: border-box;
      }
      :host {
        display: block;
        position: relative;
        margin-bottom: 10px;
      }
      .search-wrapper {
        position: relative;
        display: flex;
        align-items: center;
        width: var(--dile-input-width, 100%);
        padding: var(--dile-input-padding, 5px);
        border-radius: var(--dile-input-border-radius, 5px);
        border: var(--dile-input-border-width, 1px) solid var(--dile-input-border-color, #888);
        background-color: var(--dile-input-background-color, #fff);
      }
      .search-wrapper:focus-within {
        border-color: var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
      }
      .search-wrapper.errored {
        border-color: var(--dile-input-error-border-color, #c00);
      }
      .search-wrapper.disabled {
        opacity: 0.5;
      }
      input {
        flex-grow: 1;
        min-width: 0;
        border: none;
        outline: none;
        color: var(--dile-input-color, #303030);
        font-size: var(--dile-input-font-size, 1em);
        line-height: var(--dile-input-line-height, 1.5em);
        background-color: transparent;
        font-family: inherit;
      }
      input::placeholder {
        color: var(--dile-input-placeholder-color, #ccc);
      }
      dile-icon {
        margin-left: 1px;
        display: flex;
      }
      .clear-button {
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0;
        padding: 0;
        border: none;
        border-radius: 3px;
        background: none;
        color: inherit;
        cursor: pointer;
      }
      .clear-button:focus-visible {
        outline: 2px solid var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
        outline-offset: 1px;
      }
      dile-spinner-icon {
        margin-left: 1px;
        --dile-icon-size: 18px;
      }
      .status {
        margin-top: 0.5rem;
        position: absolute;
        z-index: var(--dile-select-overlay-z-index, 999);
        width: 100%;
        box-sizing: border-box;
        min-height: 2.5rem;
        border-radius: var(--dile-select-overlay-border-radius, 5px);
        padding: var(--dile-select-overlay-padding, 7px 10px);
        background-color: var(--dile-select-overlay-background-color, #fff);
        color: var(--dile-select-overlay-color, #303030);
        box-shadow: var(--dile-select-overlay-box-shadow, 0 4px 10px rgba(0, 0, 0, 0.15));
        display: flex;
        align-items: center;
      }
      .status p {
        margin: 0;
      }
      dile-select-overlay {
        margin-bottom: 0;
        /* Match the search field's own sizing (dile-input-search-like padding/font-size)
           instead of dile-select-overlay's native-select-like defaults, so the visible
           trigger shown in static mode looks consistent with the search field. */
        --dile-input-padding: 5px;
        --dile-select-font-size: 1em;
      }
      .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
    `];
  }

  static get formAssociated() {
    return true;
  }

  static get properties() {
    return {
      /** Text of the label shown above the field. */
      label: { type: String },
      /** Value (the `idProperty` of the item) of the selected option, or `undefined` when nothing is selected. */
      value: { type: String },
      /** Name of the field, sent in the `element-changed` event and used in form submissions. Reflected. */
      name: { type: String, reflect: true },
      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
      /** Disables the field. */
      disabled: { type: Boolean },
      /** Shows the error state: error border color and `aria-invalid="true"`. */
      errored: { type: Boolean },
      /** Items of the current results. Filled by the component from its source: usually you should not set it. */
      data: { type: Array },
      /** Placeholder of the search field (and text of the trigger when there is no search field). */
      placeholder: { type: String },
      /** Message shown when a search returns no results. Default: "No results found", translated to the language of the element (see `DILE_TEXTS`). */
      emptyMessage: { type: String },
      /** Text of the selected option. Assigned automatically: read it rather than setting it. */
      selectedText: { type: String },
      /** Property of each data item with the text to display. */
      displayProperty: { type: String },
      /** Property of each data item used as its value. */
      idProperty: { type: String },
      /** Property in each data object holding a dile-iconlib "family.name" icon string, applied
       *  per option. Leave unset if you don't need per-option icons. */
      iconProperty: { type: String },
      /** dile-iconlib "family.name" icon string applied to every option that has no icon of its
       *  own via iconProperty. */
      icon: { type: String },
      /** Optional custom renderer for the content of each result: `(item, index) => TemplateResult | string`,
       *  receiving the original data object. The displayProperty text is still used for the accessible
       *  name, the keyboard announcements and the selected text. */
      optionRenderer: { attribute: false },
      /** Space or comma separated extra part names used inside optionRenderer templates, re-exported
       *  from the nested dile-select-overlay so they can be styled with ::part() from outside. */
      optionParts: { type: String },
      /** Debounce delay, in milliseconds, between typing and loading the results. `0` loads them at once. */
      delay: { type: Number },
      keyword: {
        type: String,
        state: true,
       },
      loading: {
        type: Boolean,
        state: true,
      },
      isSelected: {
        type: Boolean,
        state: true,
      },
      /** Accessible name of the button that clears the selected option Default: "Clear selection", translated to the language of the element (see `DILE_TEXTS`). */
      clearSelectionLabel: { type: String },
      /** Accessible name of the button that clears the text typed in the search field Default: "Clear search", translated to the language of the element (see `DILE_TEXTS`). */
      clearSearchLabel: { type: String },
      /** Message shown under the field (an error message when `errored`), linked to the search field with `aria-describedby`. */
      message: { type: String },
      /** Clears `errored` and `message` when the user interacts with the field. */
      hideErrorOnInput: { type: Boolean },
      /** Text announced in a live region as the user navigates results with the keyboard */
      _liveAnnouncement: { state: true },
    };
  }

  updated(changedProperties) {
    if(changedProperties.has("value")) {
      this.emitChange();
      this.dispatchSelectedTextChanged();
      this.internals.setFormValue(this.value);
    }
    // In search mode the nested dile-select-overlay's own trigger is hidden and collapsed to
    // zero height, sitting right after this component's real, visible search field. Point its
    // positioning at that real field instead, so a flip-to-top popup correctly leaves room for
    // the field's actual height rather than covering it. Without a search field (e.g. static
    // mode) the nested component keeps its own visible trigger, which is already the right
    // thing to position against.
    // Re-checked on every update (not just firstUpdated) because clearing a selection swaps
    // back to a *new* dile-select-overlay instance (isSelected toggles the whole template
    // branch), which needs the same wiring the original instance got.
    if (this.hasSearchField && this.select && this._wiredTriggerFor !== this.select) {
      const nestedSelect = this.select;
      this._wiredTriggerFor = nestedSelect;
      // The nested element's own firstUpdated() (which sets its default internal trigger
      // reference) runs on its own update cycle, not synchronously with this one — wait for it
      // to resolve first, otherwise it overwrites the external trigger we just set here.
      nestedSelect.updateComplete.then(() => {
        nestedSelect.setTriggerElement(this.shadowRoot.querySelector('.search-wrapper'));
      });
    }
  }

  constructor() {
    super();
    this.placeholder = "Search to choose...";
    this.data = [];
    this.keyword = '';
    this.loading = false;
    this.errored = false;
    this.isSelected = false;
    this.delay = 300;
    this.idProperty = 'id';
    this._liveAnnouncement = '';
    this._debounceTimeout = null;
    /** @private */
    this.internals = this.attachInternals();
    /** @private */
    this.selectId = `${this.localName}-${Math.random().toString(36).substr(2, 9)}`;
  }

  firstUpdated() {
    if(this.value) {
      this.isSelected = true;
      this.resolveSelectedText();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._debounceTimeout) {
      clearTimeout(this._debounceTimeout);
    }
  }

  /** Template method: fill the results for the current keyword, calling setResults(data). */
  loadData() {}

  /** Template method: set `selectedText` for the current `value`. */
  resolveSelectedText() {}

  /** Name of the event dispatched when the selected text changes. */
  get selectedTextChangedEventName() {
    return 'dile-select-selected-text-changed';
  }

  /** Whether the component renders its own search field. When false, the nested
   *  dile-select-overlay is shown with its own visible trigger instead. */
  get hasSearchField() {
    return true;
  }

  /** Text shown in the status box when a search returns no results. */
  get statusText() {
    return (this.emptyMessage ?? dileText(this, 'select.empty'));
  }

  /** Whether the results popup should open once results are set. */
  get shouldOpenResults() {
    return this.keyword.length > 0 && this.data.length > 0;
  }

  /** Accessible name of the read-only field shown once an option is selected. */
  get selectedAccessibleLabel() {
    return this.label || undefined;
  }

  /**
   * The search `<input>` of the shadow DOM, when rendered.
   */
  get search() {
    return this.shadowRoot.getElementById('search');
  }

  /**
   * The nested dile-select-overlay that shows the results, when rendered.
   */
  get select() {
    return this.shadowRoot.getElementById('elselect');
  }

  /**
   * Whether the results popup is open. Read-only.
   */
  get opened() {
    return this.select ? this.select.opened : false;
  }

  render() {
    return html`
      <div>
        ${this.label
          ? html`<label for="${this.isSelected ? 'result' : 'search'}" class="field-label">${this.label}</label>`
          : ""}
        ${this.isSelected
          ? this.selectedTemplate
          : this.hasSearchField ? this.searchTemplate : this.dataTemplate
        }
      </div>
      ${this.messageTemplate}
    `;
  }

  /**
   * Template of the read-only field shown once an option is selected.
   * @protected
   */
  get selectedTemplate() {
    return html`
      <dile-input-search
        id="result"
        ?errored=${this.errored}
        ?required=${this.required}
        ?disabled=${this.disabled}
        value="${this.selectedText}"
        readOnly
        .accessibleLabel=${this.selectedAccessibleLabel}
        .clearButtonLabel=${(this.clearSelectionLabel ?? dileText(this, 'select.clearSelection'))}
        @dile-input-search-cleared=${this.onClearSelected}
        @dile-input-search=${this.hideErrorOnInteraction}
      ></dile-input-search>
    `;
  }

  /**
   * Template of the search field, the live region and the results.
   * @protected
   */
  get searchTemplate() {
    return html`
      <div
        class="search-wrapper ${this.errored ? 'errored' : ''} ${this.disabled ? 'disabled' : ''}"
        @click=${(e) => e.stopPropagation()}
      >
        <input
          type="text"
          id="search"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded="${this.opened}"
          aria-invalid="${this.errored}"
          aria-required="${ifDefined(this.required ? 'true' : undefined)}"
          aria-describedby="${ifDefined(this.message ? `${this.selectId}-message` : undefined)}"
          placeholder="${this.placeholder}"
          .value="${this.keyword}"
          ?disabled=${this.disabled}
          autocomplete="off"
          @input=${this.onSearchInput}
          @keydown=${this.onSearchKeydown}
          @focus=${this.onSearchFocus}
          @focusout=${this.onSearchFocusOut}
        >
        ${this.loading
          ? html`<dile-spinner-icon active aria-hidden="true"></dile-spinner-icon>`
          : this.keyword.length
            ? html`
              <button
                type="button"
                class="clear-button"
                aria-label="${(this.clearSearchLabel ?? dileText(this, 'select.clearSearch'))}"
                ?disabled=${this.disabled}
                @click=${this.onIconClick}
              ><dile-icon icon="material.clear" aria-hidden="true"></dile-icon></button>
            `
            : html`<dile-icon icon="material.search" aria-hidden="true"></dile-icon>`
        }
      </div>
      <div class="visually-hidden" role="status" aria-live="polite">${this._liveAnnouncement}</div>
      ${this.keyword.length > 0 && this.data.length === 0 ? this.statusTemplate : ''}
      ${this.dataTemplate}
    `;
  }

  /**
   * Template of the status box: the spinner while loading, `statusText` otherwise.
   * @protected
   */
  get statusTemplate() {
    return html`
      <div class="status">
        ${this.loading
          ? html`<dile-spinner-horizontal active></dile-spinner-horizontal>`
          : html`<p>${this.statusText}</p>`
        }
      </div>
    `;
  }

  /**
   * Template of the nested dile-select-overlay with the results.
   * @protected
   */
  get dataTemplate() {
    return html`
        <dile-select-overlay
          id="elselect"
          ?hideTrigger=${this.hasSearchField}
          ?required=${this.required}
          name="generated-select-field"
          placeholder="${this.placeholder}"
          ?disabled=${this.disabled}
          exportparts="${this.exportedOptionParts}"
          .optionRenderer=${this.nestedOptionRenderer}
          @element-changed=${this.doSelected}
        >
          <select slot="select" data-icon="${ifDefined(this.icon)}">
            ${this.data.map(item => html`
              <option value="${item[this.idProperty]}" data-icon="${ifDefined(this.iconProperty ? item[this.iconProperty] : undefined)}">${item[this.displayProperty]}</option>
            `)}
          </select>
        </dile-select-overlay>
    `;
  }

  /** exportparts value for the nested dile-select-overlay: built-in option parts plus optionParts. */
  get exportedOptionParts() {
    const extra = (this.optionParts || '').split(/[\s,]+/).filter(Boolean);
    return [...new Set([...OPTION_PARTS, ...extra])].join(', ');
  }

  /** Adapts optionRenderer (which receives data items) to the nested overlay's (option, index) signature.
   *  Cached per optionRenderer so the nested component doesn't see a new function on every render. */
  get nestedOptionRenderer() {
    if (typeof this.optionRenderer !== 'function') {
      return undefined;
    }
    if (this._nestedRendererFor !== this.optionRenderer) {
      const renderer = this.optionRenderer;
      this._nestedRendererFor = renderer;
      this._nestedRenderer = (option, index) => {
        const item = this.findItemForOption(option, index);
        return item === undefined ? option.text : renderer(item, index);
      };
    }
    return this._nestedRenderer;
  }

  /** Data item behind an option of the nested overlay: by index (options are generated from
   *  `data` in order), checked against idProperty, falling back to a search by idProperty. */
  findItemForOption(option, index) {
    const byIndex = this.data[index];
    if (byIndex && String(byIndex[this.idProperty]) === option.value) {
      return byIndex;
    }
    return this.data.find(item => String(item[this.idProperty]) === option.value);
  }

  /**
   * Template of the message under the field.
   * @protected
   */
  get messageTemplate() {
    return html`
      ${this.message
        ? html`<div class="message ${this.errored ? 'errored-msg' : ''}" id="${this.selectId}-message"><span>${this.message}</span></div>`
        : ''
      }
    `
  }

  /**
   * Handles the input of the search field: updates `keyword` and loads the results (debounced by `delay`).
   * @private
   */
  onSearchInput(e) {
    this.keyword = e.target.value;
    this.hideErrorOnInteraction();
    if (this._debounceTimeout) {
      clearTimeout(this._debounceTimeout);
    }
    if (!this.delay) {
      this.loadData();
      return;
    }
    // Mark as loading right away, not just once the debounced request actually starts,
    // otherwise the empty-results message flashes for the length of the debounce delay
    // before there's been any real request to come back empty.
    if (this.keyword.length > 0) {
      this.loading = true;
    }
    this._debounceTimeout = setTimeout(() => {
      this.loadData();
    }, this.delay);
  }

  /**
   * Forwards the navigation keys of the search field to the results popup.
   * @private
   */
  onSearchKeydown(e) {
    if (!NAVIGATION_KEYS.includes(e.key) || !this.select) return;
    this.select.handleExternalKeydown(e);
    this._liveAnnouncement = this.select.highlightedText;
  }

  /**
   * Opens the results, if any, when the search field gets focus.
   * @protected
   */
  onSearchFocus() {
    if (this.shouldOpenResults) {
      this.select?.open();
    }
  }

  /**
   * Closes the results when the focus leaves the component.
   * @private
   */
  onSearchFocusOut(e) {
    if (!this.shadowRoot.contains(e.relatedTarget)) {
      this.select?.close();
    }
  }

  /**
   * Handles the clear button of the search field: empties the keyword and the results.
   * @protected
   */
  onIconClick() {
    if (!this.keyword.length) return;
    this.keyword = '';
    this.data = [];
    this.select?.close();
    this.search.focus();
  }

  /**
   * Clears the error when `hideErrorOnInput` is set and the field is errored.
   */
  hideErrorOnInteraction() {
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
  }

  /**
   * Sets the results of the current search and opens the popup when there are results to show.
   * Called by the subclasses from `loadData()`.
   * @param {Array<Object>} data - The result items.
   */
  setResults(data) {
    this.data = data;
    this.updateComplete.then(() => {
      this.loading = false;
      if (this.shouldOpenResults) {
        this.select?.open();
      }
    });
  }

  /**
   * Handles the `element-changed` event of the nested dile-select-overlay.
   * @private
   */
  doSelected(e) {
    e.stopPropagation();
    let value = e.detail.value;
    // The nested dile-select-overlay also fires element-changed with an empty value while
    // syncing itself to its placeholder option on mount (before any real selection) since,
    // unlike the original dile-select, it's kept mounted from the start so its MutationObserver
    // is ready to pick up results as soon as they load. Ignore that non-interaction here.
    if(e.detail.name === 'generated-select-field' && value !== '') {
      this.selectOptionValue(value);
      this.hideErrorOnInteraction();
    }
  }

  /** Applies the option picked by the user in the results popup. */
  selectOptionValue(value) {
    this.selectedText = this.select.getOptionByValue(value).innerText;
    this.value = value;
    this.isSelected = true;
  }

  /**
   * Clears the error state: sets `errored` to `false` and empties `message`.
   */
  clearError() {
    this.errored = false;
    this.message = '';
  }

  /**
   * Handles the clear button of the read-only selected field: goes back to the search state.
   * @private
   */
  onClearSelected() {
    this.value = undefined;
    this.isSelected = false;
    if(this.hasSearchField) {
      this.keyword = '';
      this.selectedText = '';
      this.data = [];
      this.updateComplete.then(() => {
        this.search.focus();
      });
    }
    this.hideErrorOnInteraction();
  }

  /**
   * Closes the results popup.
   */
  close() {
    this.select?.close();
  }

  /**
   * Clears the selection and goes back to the search state.
   */
  clear() {
    this.isSelected = false;
    this.value = undefined;
    this.selectedText = '';
    // isSelected flipping back to false remounts a brand new nested dile-select-overlay (the
    // read-only and search branches are mutually exclusive templates). Its firstUpdated() syncs
    // its value to the native <select>'s current value, and this component's <select> has no
    // placeholder option — so leftover data/keyword from the previous search would leave a real
    // option in place, get auto-picked as the new instance's value, and re-fire element-changed
    // for the very same item that was just cleared (an infinite loop under addOnSelect).
    if (this.hasSearchField) {
      this.keyword = '';
      this.data = [];
    }
  }

  /**
   * Selects a value programmatically and resolves its text (`resolveSelectedText()`).
   * @param {string} value - Value of the option to select.
   */
  set(value) {
    this.value = value;
    if(value) {
      this.isSelected = true;
      this.resolveSelectedText();
    }
  }

  /**
   * Dispatches the `selectedTextChangedEventName` event with `{ selectedText }`.
   * @protected
   */
  dispatchSelectedTextChanged() {
    this.dispatchEvent(new CustomEvent(this.selectedTextChangedEventName,
      {
        bubbles: true,
        composed: true,
        detail: { selectedText: this.selectedText }
      }
    ));
  }
}
