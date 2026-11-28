import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import '../../spinner/spinner-horizontal.js';
import '../../spinner/spinner-icon.js';
import '../../icon/icon.js';
import '../select-overlay.js';
import '../../input/input-search.js';
import { searchIcon, clearIcon } from '@dile/icons/index.js';
import { DileNativeValidity, DileEmmitChange } from '../../../mixins/form/index.js';
import { labelStyles } from '../../input/src/label-styles.js';
import { messageStyles } from '../../input/src/message-styles.js';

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
 */
export class DileSelectSearchableBase extends DileNativeValidity(DileEmmitChange(LitElement)) {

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
      label: { type: String },
      value: { type: String },
      name: { type: String, reflect: true },
      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
      disabled: { type: Boolean },
      errored: { type: Boolean },
      data: { type: Array },
      placeholder: { type: String },
      emptyMessage: { type: String },
      selectedText: { type: String },
      displayProperty: { type: String },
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
      /** Accessible name of the button that clears the selected option */
      clearSelectionLabel: { type: String },
      /** Accessible name of the button that clears the text typed in the search field */
      clearSearchLabel: { type: String },
      /** Message Displayed */
      message: { type: String },
      /** Hide errors on input */
      hideErrorOnInput: { type: Boolean },
      /** Text announced in a live region as the user navigates results with the keyboard */
      _liveAnnouncement: { state: true },
    };
  }

  updated(changedProperties) {
    if(changedProperties.has("value")) {
      this.emmitChange();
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
    this.emptyMessage = "No results found";
    this.clearSelectionLabel = "Clear selection";
    this.clearSearchLabel = "Clear search";
    this.data = [];
    this.keyword = '';
    this.loading = false;
    this.errored = false;
    this.isSelected = false;
    this.delay = 300;
    this.idProperty = 'id';
    this._liveAnnouncement = '';
    this._debounceTimeout = null;
    this.internals = this.attachInternals();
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
    return this.emptyMessage;
  }

  /** Whether the results popup should open once results are set. */
  get shouldOpenResults() {
    return this.keyword.length > 0 && this.data.length > 0;
  }

  /** Accessible name of the read-only field shown once an option is selected. */
  get selectedAccessibleLabel() {
    return this.label || undefined;
  }

  get search() {
    return this.shadowRoot.getElementById('search');
  }

  get select() {
    return this.shadowRoot.getElementById('elselect');
  }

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
        .clearButtonLabel=${this.clearSelectionLabel}
        @dile-input-search-cleared=${this.onClearSelected}
        @dile-input-search=${this.hideErrorOnInteraction}
      ></dile-input-search>
    `;
  }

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
                aria-label="${this.clearSearchLabel}"
                ?disabled=${this.disabled}
                @click=${this.onIconClick}
              ><dile-icon .icon="${clearIcon}" aria-hidden="true"></dile-icon></button>
            `
            : html`<dile-icon .icon="${searchIcon}" aria-hidden="true"></dile-icon>`
        }
      </div>
      <div class="visually-hidden" role="status" aria-live="polite">${this._liveAnnouncement}</div>
      ${this.keyword.length > 0 && this.data.length === 0 ? this.statusTemplate : ''}
      ${this.dataTemplate}
    `;
  }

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

  get messageTemplate() {
    return html`
      ${this.message
        ? html`<div class="message ${this.errored ? 'errored-msg' : ''}" id="${this.selectId}-message"><span>${this.message}</span></div>`
        : ''
      }
    `
  }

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

  onSearchKeydown(e) {
    if (!NAVIGATION_KEYS.includes(e.key) || !this.select) return;
    this.select.handleExternalKeydown(e);
    this._liveAnnouncement = this.select.highlightedText;
  }

  onSearchFocus() {
    if (this.shouldOpenResults) {
      this.select?.open();
    }
  }

  onSearchFocusOut(e) {
    if (!this.shadowRoot.contains(e.relatedTarget)) {
      this.select?.close();
    }
  }

  onIconClick() {
    if (!this.keyword.length) return;
    this.keyword = '';
    this.data = [];
    this.select?.close();
    this.search.focus();
  }

  hideErrorOnInteraction() {
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
  }

  setResults(data) {
    this.data = data;
    this.updateComplete.then(() => {
      this.loading = false;
      if (this.shouldOpenResults) {
        this.select?.open();
      }
    });
  }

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

  clearError() {
    this.errored = false;
    this.message = '';
  }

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

  close() {
    this.select?.close();
  }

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

  set(value) {
    this.value = value;
    if(value) {
      this.isSelected = true;
      this.resolveSelectedText();
    }
  }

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
