import { DileSelectSearch } from '@dile/ui/components/select/index.js';
import { resolveLanguageCode } from '@dile/ui/lib/language/language.js';
import {
  getPhonePrefix,
  getPhonePrefixCountries,
  getMainCountryForPrefix,
  normalizePhonePrefix,
} from './phonePrefixesData.js';

const TEXTS = {
  es: {
    placeholder: 'Busca un país o prefijo...',
    emptyMessage: 'No se encontraron resultados',
    clearSelectionLabel: 'Borrar selección',
    clearSearchLabel: 'Borrar búsqueda',
  },
  en: {
    placeholder: 'Search a country or prefix...',
    emptyMessage: 'No results found',
    clearSelectionLabel: 'Clear selection',
    clearSearchLabel: 'Clear search',
  },
};

/**
 * Searchable select of international phone prefixes.
 *
 * Internally there is one option per country (identified by its ISO code), but the public
 * `value` is the phone prefix ("+34"), which is what usually gets stored. The selected country
 * is available in `country`. When several countries share a prefix (+1, +7, +44...) and only
 * the prefix is known, the main country of that prefix is shown.
 *
 * It extends `dile-select-search` of `@dile/ui`: it accepts its properties (`name`, `label`,
 * `placeholder`, `disabled`, `errored`, `message`, `showAllOnFocus`...), methods (`close()`...)
 * and CSS custom properties.
 *
 * @prop {string} placeholder - Placeholder of the search field. Defaults to a text in the current `language`.
 * @prop {string} emptyMessage - Message shown when the search does not match any country. Defaults to a text in the current `language`.
 * @prop {string} clearSelectionLabel - Accessible name of the button that clears the selected country. Defaults to a text in the current `language`.
 * @prop {string} clearSearchLabel - Accessible name of the button that clears the search text. Defaults to a text in the current `language`.
 * @fires element-changed - When the value changes. `detail`: `{ name, value }`: the `name` of the field and the new prefix (e.g. `"+34"`). Bubbles and is composed.
 * @fires dile-phone-prefix-changed - When the prefix or the country changes. `detail`: `{ value, country }`: the prefix and the ISO code of the country. Switching to another country with the same prefix fires only this event. Bubbles and is composed.
 * @fires dile-phone-prefix-select-selected-text-changed - When the value changes. `detail`: `{ selectedText }`: the text of the selected country. Bubbles and is composed.
 */
export class DilePhonePrefixSelect extends DileSelectSearch {

  static get properties() {
    return {
      /** ISO 3166-1 alpha-2 code of the selected country (e.g. `"ES"`). Setting only `country` selects its prefix. */
      country: { type: String },
      /** Language of the country names and default texts: `"es"` or `"en"`. When not set, it is resolved from the page: the closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English. */
      language: { type: String },
      /** ISO codes of the countries listed first, separated by "|". Example: "ES|MX|AR" */
      priorityCountries: { type: String, attribute: 'priority-countries' },
      /** Shows the prefix before the country name ("+34 Spain"), so it is still visible when the text is cut in narrow fields */
      prefixFirst: { type: Boolean },
      /** Once selected, shows only the prefix ("+34") instead of the full text, to save space */
      compact: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.priorityCountries = '';
    this.prefixFirst = false;
    this.compact = false;
    this.placeholder = undefined;
    this.emptyMessage = undefined;
    this.clearSelectionLabel = undefined;
    this.clearSearchLabel = undefined;
  }

  /**
   * Two-letter code of the language used: `language` when it is set; otherwise the closest `lang`
   * attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English.
   * @returns {string}
   */
  get resolvedLanguage() {
    return resolveLanguageCode(this, this.language);
  }

  /** @private Name of the event dispatched when the selected text changes. */
  get selectedTextChangedEventName() {
    return 'dile-phone-prefix-select-selected-text-changed';
  }

  /**
   * Sets up the source options from the phone prefix data.
   * @protected
   */
  connectSource() {
    this.readSourceOptions();
  }

  /**
   * Builds `sourceOptions` (one per country) from the phone prefix data.
   * @protected
   */
  readSourceOptions() {
    const countries = getPhonePrefixCountries(this.resolvedLanguage);
    const priorityIsos = (this.priorityCountries || '')
      .split('|')
      .map(iso => iso.trim().toUpperCase())
      .filter(Boolean);
    const priority = priorityIsos
      .map(iso => countries.find(c => c.iso === iso))
      .filter(Boolean);
    const others = countries.filter(c => !priorityIsos.includes(c.iso));
    this.sourceOptions = [...priority, ...others].map(country => ({
      value: country.iso,
      text: this.formatOptionText(country),
      prefix: country.prefix,
      names: [country.name, ...country.aliases],
    }));
  }

  /**
   * Template method: text displayed for each country, in the list and once selected.
   * Override it in a subclass to change how the countries are displayed.
   * @param {{iso: string, name: string, prefix: string, aliases: string[]}} country
   * @returns {string}
   */
  formatOptionText(country) {
    if (this.prefixFirst) {
      return `${country.prefix} ${country.name}`;
    }
    return `${country.name} (${country.prefix})`;
  }

  /**
   * Template method: text displayed once a country is selected.
   * Override it in a subclass to change the text of the selected country.
   * @param {{value: string, text: string, prefix: string, names: string[]}} option
   * @returns {string}
   */
  formatSelectedText(option) {
    return this.compact ? option.prefix : option.text;
  }

  /**
   * With compact, the visible text is only the prefix: screen readers also get the country.
   * @protected
   */
  get selectedAccessibleLabel() {
    if (this.compact && this.selectedFullText) {
      return [this.label, this.selectedFullText].filter(Boolean).join(', ');
    }
    return super.selectedAccessibleLabel;
  }

  /**
   * Numeric keywords ("3", "+34") match the beginning of the prefix.
   * Other keywords match any of the country names, ignoring case and accents.
   * @protected
   */
  filterOption(option, keyword) {
    const trimmed = keyword.trim();
    if (/^\+?\d+$/.test(trimmed)) {
      return option.prefix.startsWith(normalizePhonePrefix(trimmed));
    }
    const normalizedKeyword = this.normalizeSearchText(trimmed);
    return option.names.some(name => this.normalizeSearchText(name).includes(normalizedKeyword));
  }

  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    if (!this.hasUpdated || changedProperties.has('language') || changedProperties.has('priorityCountries') || changedProperties.has('prefixFirst') || changedProperties.has('compact')) {
      this.applyLanguageTexts();
      this.readSourceOptions();
      this.refreshFromSource();
    }
    // Setting only the country selects its prefix. When value is also set at the same time,
    // value wins: country is then only used to pick among the countries sharing that prefix.
    const countryDrivesValue = !changedProperties.has('value') || !this.value;
    if (changedProperties.has('country') && this.country && countryDrivesValue) {
      const prefix = getPhonePrefix(this.country);
      if (prefix) {
        if (prefix !== normalizePhonePrefix(this.value)) {
          this.value = prefix;
        }
        this.isSelected = true;
        this.resolveSelectedText();
      }
    }
  }

  updated(changedProperties) {
    super.updated(changedProperties);
    if (changedProperties.has('value') || changedProperties.has('country')) {
      this.dispatchEvent(new CustomEvent('dile-phone-prefix-changed', {
        bubbles: true,
        composed: true,
        detail: { value: this.value, country: this.country },
      }));
    }
  }

  /**
   * Uses the texts of the language unless they were customized.
   * @protected
   */
  applyLanguageTexts() {
    const language = this.resolvedLanguage;
    const texts = TEXTS[language] || TEXTS.en;
    const previousTexts = TEXTS[this._textsLanguage] || {};
    this._textsLanguage = language;
    Object.keys(texts).forEach(key => {
      if (this[key] === undefined || this[key] === previousTexts[key]) {
        this[key] = texts[key];
      }
    });
  }

  /**
   * Returns the country for a prefix: the current one if it has that prefix, the main one otherwise.
   * @param {string} prefix - Phone prefix, like `"+1"`.
   * @returns {string|undefined} ISO code of the country.
   */
  countryForPrefix(prefix) {
    const normalized = normalizePhonePrefix(prefix);
    if (!normalized) {
      return undefined;
    }
    if (this.country && getPhonePrefix(this.country) === normalized) {
      return this.country.toUpperCase();
    }
    return getMainCountryForPrefix(normalized);
  }

  /**
   * Updates `country` and the selected texts from the current `value`.
   * @protected
   */
  resolveSelectedText() {
    this.country = this.countryForPrefix(this.value);
    const option = this.sourceOptions.find(o => o.value === this.country);
    this.selectedText = option ? this.formatSelectedText(option) : this.value;
    this.selectedFullText = option ? option.text : this.value;
  }

  /**
   * Selects the country with the given ISO code.
   * @protected
   */
  selectOptionValue(iso) {
    this.country = iso;
    this.value = getPhonePrefix(iso);
    this.isSelected = true;
    this.resolveSelectedText();
  }

  /**
   * Handles the clearing of the selected country.
   * @protected
   */
  onClearSelected() {
    this.country = undefined;
    super.onClearSelected();
  }

  /** Resets the field, clearing `value` and `country`. */
  clear() {
    this.country = undefined;
    super.clear();
  }

  /**
   * Selects a prefix programmatically.
   * @param {string} value - Phone prefix, like `"+34"`. A falsy value clears `country`.
   */
  set(value) {
    if (!value) {
      this.country = undefined;
    }
    super.set(value);
  }
}
