import { html, css, LitElement } from 'lit';
import { getCountries } from './countriesData.js';
import { resolveLanguageCode } from '@dile/ui/lib/language/language.js';
import '@dile/ui/components/select/select.js';
import '@dile/ui/components/combobox/combobox.js';
import { DileNativeValidity } from '@dile/ui/mixins/form/index.js';

const sameValue = (a, b) => a === b
  || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((item, index) => item === b[index]));

/**
 * Select of countries, built on `dile-select`, with country names in English or Spanish.
 * The value is the ISO 3166-1 alpha-2 code of the country. Form associated: the value is sent
 * in native form submissions under `name`. It accepts the custom properties of `dile-select`.
 * With `searchable` it is built on `dile-combobox` instead, to find the country by typing.
 * With `multiple` too, to choose several countries: the value is an array of codes, and native forms get one entry per code.
 *
 * @fires dile-country-changed - On every `element-changed` of the inner `dile-select`: when the user selects a country, when `value` is set by code, and with the initial value on the first render (unless `quietOnStart`, `searchable` or `multiple` is set). `detail`: `{ value }`: the ISO code of the selected country, or the array of codes with `multiple`. Bubbles and is composed.
 * @fires country-changed - Deprecated: same as `dile-country-changed`, dispatched too during 4.x. Removed in the next major version.
 * @fires element-changed - Dispatched by the inner `dile-select` when the selection changes; it bubbles out of the shadow DOM, so it is heard on this element. `detail`: `{ name, value }`: the `name` of the field and the ISO code of the selected country, or the array of codes with `multiple`.
 */
export class DileCountrySelect extends DileNativeValidity(LitElement) {
  static get formAssociated() {
    return true;
  }

  static styles = [
    css`
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      /**
       * ISO code of the selected country (e.g. `"ES"`). With `multiple`, an array of codes: as an attribute, a comma separated list.
       * @type {string|Array<string>}
       */
      value: { type: String, hasChanged: (value, old) => !sameValue(value, old) },
      /** Lets the user choose several countries, in a `dile-combobox`: `searchable` is not needed. Reflected. */
      multiple: { type: Boolean, reflect: true },
      /** Maximum number of countries that the user can choose with `multiple`. Without it, there is no limit. */
      max: { type: Number },
      /** Message shown in the panel when the maximum of countries (`max`) is reached. By default, the one of `dile-combobox`. Attribute `max-message`. */
      maxMessage: { type: String, attribute: 'max-message' },
      /** With `multiple`, the number of chips shown while the field doesn't have the focus, followed by a "+4" chip. With `0`, a text with the number of countries. See `maxChips` of `dile-combobox`. Attribute `max-chips`. */
      maxChips: { type: Number, attribute: 'max-chips' },
      /** Name of the field, used in forms and in the `element-changed` event. */
      name: { type: String },
      /** Label of the field. When empty, a default text in the current `language` is used. */
      label: { type: String },
      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
      /** Language of the country names and default texts: `"en"` or `"es"`. When not set, it is resolved from the page: the closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English. */
      language: { type: String },
      /** Shows the field in the error state. */
      errored: { type: Boolean },
      /** Message shown below the field (e.g. an error message). */
      message: { type: String },
      /** Passed to the inner `dile-select`: does not show errors on load. */
      quietOnStart: { type: Boolean },
      /** Clears the error state and message when the user changes the selection. */
      hideErrorOnInput: { type: Boolean },
      /** Uses a `dile-combobox` instead of a `dile-select`, so the user can type to find the country. Reflected. */
      searchable: { type: Boolean, reflect: true },
      /** ISO codes of the countries listed first, separated by `|` (e.g. `"ES|US|FR"`). A separator is shown after them. */
      priorityCountries: { type: String, attribute: 'priority-countries' },
    };
  }

  constructor() {
    super();
    this.value = '';
    this.name = '';
    this.label = '';
    this.errored = false;
    this.message = '';
    this.quietOnStart = false;
    this.hideErrorOnInput = false;
    this.priorityCountries = '';
    this.searchable = false;
    this.multiple = false;
    this.selectChanged = this.selectChanged.bind(this);
    /** @private ElementInternals of the form associated element. */
    this.internals = this.attachInternals();
  }

  /**
   * Two-letter code of the language used: `language` when it is set; otherwise the closest `lang`
   * attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English.
   * @returns {string}
   */
  get resolvedLanguage() {
    return resolveLanguageCode(this, this.language);
  }

  connectedCallback() {
    super.connectedCallback();
    // Before the first update: a DileForm reads its initial data before its fields are rendered.
    this._normalizeValue();
  }

  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    this._normalizeValue();
  }

  firstUpdated() {
    this._defaultValue = this._copyValue(this.value);
  }

  /** Called by the browser when the owner form is reset: restores the initial value */
  formResetCallback() {
    super.formResetCallback?.();
    this.value = this._copyValue(this._defaultValue);
  }

  /** The value is an array with `multiple`, and a string without it. */
  _normalizeValue() {
    if (this.multiple && !Array.isArray(this.value)) {
      this.value = String(this.value ?? '').split(',').map((iso) => iso.trim()).filter(Boolean);
    } else if (!this.multiple && Array.isArray(this.value)) {
      this.value = this.value[0] ?? '';
    }
  }

  /** The app could change the array it assigned or read. */
  _copyValue(value) {
    return Array.isArray(value) ? [...value] : value;
  }

  _syncFormValue() {
    if (!this.multiple) {
      this.internals.setFormValue(this.value ?? '');
      return;
    }
    // One entry per country, like a native <select multiple>.
    const data = new FormData();
    if (this.name) {
      this.value.forEach((iso) => data.append(this.name, iso));
    }
    this.internals.setFormValue(data);
  }

  updated(changedProperties) {
    // The entries of several countries carry the name.
    if (changedProperties.has('value') || (changedProperties.has('name') && this.multiple)) {
      this._syncFormValue();
    }
    if (changedProperties.has('language') || changedProperties.has('priorityCountries')) {
      this.requestUpdate();
    }
  }

  /** @private Returns the default texts (label, placeholder) for the current language. */
  getTexts() {
    const texts = {
      es: {
        label: this.multiple ? 'Países' : 'País',
        placeholder: this.multiple ? 'Selecciona los países' : 'Selecciona un país'
      },
      en: {
        label: this.multiple ? 'Countries' : 'Country',
        placeholder: this.multiple ? 'Select the countries' : 'Select a country'
      }
    };
    return texts[this.resolvedLanguage] || texts.en;
  }

  /** @private Returns the countries, with the priority ones first. */
  getOrderedCountries() {
    const countries = getCountries(this.resolvedLanguage);
    
    if (!this.priorityCountries) {
      return countries;
    }
    
    const priorityIsos = this.priorityCountries.split('|').map(iso => iso.trim().toUpperCase());
    const priorityCountriesList = [];
    const otherCountries = [];
    
    countries.forEach(country => {
      if (priorityIsos.includes(country.iso)) {
        priorityCountriesList.push(country);
      } else {
        otherCountries.push(country);
      }
    });
    
    // Mantener el orden especificado en priorityCountries
    const orderedPriority = priorityIsos
      .map(iso => priorityCountriesList.find(c => c.iso === iso))
      .filter(Boolean);
    
    return [...orderedPriority, ...otherCountries];
  }

  /** @private Returns the priority countries and the rest, as two lists. */
  _getCountryGroups() {
    const countries = this.getOrderedCountries();
    const priorityIsos = (this.priorityCountries || '').split('|').map(iso => iso.trim().toUpperCase());
    return [
      countries.filter(country => priorityIsos.includes(country.iso)),
      countries.filter(country => !priorityIsos.includes(country.iso)),
    ];
  }

  render() {
    return this.searchable || this.multiple ? this._comboboxTemplate : this._selectTemplate;
  }

  get _selectTemplate() {
    const texts = this.getTexts();
    const [priority, others] = this._getCountryGroups();
    const hasPriority = this.priorityCountries && this.priorityCountries.trim().length > 0;
    // There is no search, so the well known aliases have to be visible.
    const nameOf = ({ name, aliases, showAliases }) => (showAliases ? `${name} (${aliases.join(', ')})` : name);
    const optionTemplate = country => html`<option value="${country.iso}">${nameOf(country)}</option>`;
    return html`
      <dile-select 
          value="${this.value || ''}"
          ?quietOnStart=${this.quietOnStart}
          name="${this.name}" 
          label="${this.label || texts.label}" 
          ?errored=${this.errored} 
          ?required=${this.required}
          ?hideErrorOnInput=${this.hideErrorOnInput}
          message="${this.message || ''}"
          @element-changed=${this.selectChanged}
      >
        <select slot="select">
          <option value="">${texts.placeholder}</option>
          ${priority.map(optionTemplate)}
          ${hasPriority ? html`<option disabled>———————————————————</option>` : ''}
          ${others.map(optionTemplate)}
        </select>
      </dile-select>
    `;
  }

  get _comboboxTemplate() {
    const texts = this.getTexts();
    const [priority, others] = this._getCountryGroups();
    const optionTemplate = country => html`<dile-menu-item value="${country.iso}" keywords="${(country.aliases ?? []).join(', ')}">${country.name}</dile-menu-item>`;
    // lang: the texts of the combobox in the language of the countries.
    return html`
      <dile-combobox
          lang="${this.resolvedLanguage}"
          ?multiple=${this.multiple}
          .max=${this.max}
          .maxMessage=${this.maxMessage}
          .maxChips=${this.maxChips}
          .value=${this.value || ''}
          name="${this.name}"
          label="${this.label || texts.label}"
          placeholder="${texts.placeholder}"
          ?required=${this.required}
          .errored=${this.errored}
          .message=${this.message || ''}
          @input=${this._hideError}
          @dile-combobox-changed=${this._comboboxChanged}
          @element-changed=${this.selectChanged}
      >
        ${priority.map(optionTemplate)}
        ${priority.length ? html`<dile-menu-divider></dile-menu-divider>` : ''}
        ${others.map(optionTemplate)}
      </dile-combobox>
    `;
  }

  /** @private The event is internal: this component has its own ones. */
  _comboboxChanged(e) {
    e.stopPropagation();
    this._hideError();
  }

  _hideError() {
    if (this.hideErrorOnInput && this.errored) {
      this.errored = false;
      this.message = '';
    }
  }

  /** @private Handles the change of the inner select. */
  selectChanged(e) {
    this.value = e.detail.value;
    for (const name of ['dile-country-changed', 'country-changed']) {
      // 'country-changed' is the deprecated name, dispatched too during 4.x.
      this.dispatchEvent(new CustomEvent(name, {
        detail: { value: this.value },
        bubbles: true,
        composed: true
      }));
    }
  }
}
