import { DileSelectSearchableBase } from './DileSelectSearchableBase.js';

/**
 * Select with a search field that filters, on the client, the options of a native `<select>`
 * placed in the light DOM (`<select slot="select">`). That select is never rendered: it is only
 * the data source, and it is observed so options added, removed or edited later are picked up.
 * By default an option matches when its text contains the keyword, ignoring case and accents;
 * override `filterOption()` to change it. Use `data-icon="family.name"` on the options (or the
 * select) for icons.
 *
 * @fires dile-select-search-selected-text-changed - When the value changes. Bubbles and is composed. `detail`: `{ selectedText }`, the text of the selected option.
 */
export class DileSelectSearch extends DileSelectSearchableBase {

  static get properties() {
    return {
      /** Show every option as soon as the search field gets focus, before typing anything */
      showAllOnFocus: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.delay = 0;
    this.showAllOnFocus = false;
    this.idProperty = 'value';
    this.displayProperty = 'text';
    this.iconProperty = 'icon';
    /** @private */
    this.sourceOptions = [];
  }

  /**
   * The native `<select>` in the light DOM used as the source of the options.
   */
  get elselectSource() {
    return this.querySelector('select');
  }

  connectedCallback() {
    super.connectedCallback();
    this.connectSource();
  }

  /** Sets up `sourceOptions`. By default they are read from the light DOM select. */
  connectSource() {
    if (!this.elselectSource) {
      throw new Error('Use dile-select-search with a select element in the slot "select"');
    }
    this.readSourceOptions();
    // The light DOM <select> is never rendered, it is only the data source. Watch it so
    // options added, removed or edited later are picked up by the search.
    this._sourceObserver = new MutationObserver(() => {
      this.readSourceOptions();
      this.refreshFromSource();
    });
    this._sourceObserver.observe(this.elselectSource, { childList: true, subtree: true, characterData: true, attributes: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._sourceObserver) {
      this._sourceObserver.disconnect();
    }
  }

  /** Updates the selected text and the current results after `sourceOptions` change. */
  refreshFromSource() {
    if (this.isSelected) {
      this.resolveSelectedText();
    } else if (this.keyword.length > 0 || this.data.length > 0) {
      this.loadData();
    }
  }

  /**
   * Reads `sourceOptions` from the light DOM select.
   * @protected
   */
  readSourceOptions() {
    const select = this.elselectSource;
    this.sourceOptions = Array.from(select.options).map(option => ({
      value: option.value,
      text: option.textContent.trim(),
      icon: option.dataset.icon || select.dataset.icon,
      // The native <option>, so an optionRenderer can read its dataset.
      element: option,
    }));
  }

  get selectedTextChangedEventName() {
    return 'dile-select-search-selected-text-changed';
  }

  get shouldOpenResults() {
    return this.data.length > 0 && (this.keyword.length > 0 || this.showAllOnFocus);
  }

  loadData() {
    this.setResults(this.filterOptions(this.keyword));
  }

  /**
   * Returns the source options matching the keyword (all of them with an empty keyword and `showAllOnFocus`, none otherwise).
   * @param {string} keyword - The text typed in the search field.
   * @returns {Array<Object>}
   */
  filterOptions(keyword) {
    if (!keyword) {
      return this.showAllOnFocus ? [...this.sourceOptions] : [];
    }
    return this.sourceOptions.filter(option => this.filterOption(option, keyword));
  }

  /**
   * Template method: decide whether an option matches the keyword.
   * By default it searches the keyword anywhere in the option text, ignoring case and accents.
   * Override it in a subclass to customize the search (e.g. also match option.value).
   * @param {{value: string, text: string, icon: string, element: HTMLOptionElement}} option
   * @param {string} keyword
   * @returns {boolean}
   */
  filterOption(option, keyword) {
    return this.normalizeSearchText(option.text).includes(this.normalizeSearchText(keyword));
  }

  /** Lowercases the text and removes accents, to compare texts in searches. */
  normalizeSearchText(text) {
    return String(text ?? '')
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();
  }

  resolveSelectedText() {
    const option = this.sourceOptions.find(o => o.value === String(this.value));
    this.selectedText = option ? option.text : this.value;
  }

  onSearchFocus() {
    if (this.showAllOnFocus && this.keyword.length === 0) {
      this.loadData();
    } else {
      super.onSearchFocus();
    }
  }

  onIconClick() {
    super.onIconClick();
    if (this.showAllOnFocus) {
      this.loadData();
    }
  }
}
