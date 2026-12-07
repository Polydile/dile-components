import { resolveLanguageCode } from '../../lib/language/language.js';

/**
 * Mixin factory for translated components. Called with a `TranslationService`, it
 * returns a mixin that loads the translations of the language of the element and
 * stores them in `translations`.
 *
 * The language is resolved like the rest of Dile Components (see `resolveLanguage()` in
 * `@dile/ui/lib/language/language.js`): the `language` property, then the closest `DileForm`
 * with a `language` or element with a `lang` attribute, then the language set with
 * `setDefaultLanguage()`, then the `lang` attribute of the document, then English.
 * It is resolved when the element is connected and again whenever `language` changes.
 * @param {TranslationService} translationService - Service that loads the translation objects.
 */
export const DileI18nMixin = (translationService) => (superclass) => class extends superclass {
  static get properties() {
    return {
      /**
       * Language code of the translations (e.g. `en`, `es`). When it is not set, the language is
       * resolved from the closest form or `lang` attribute, `setDefaultLanguage()` or the document.
       */
      language: { type: String },
      /** Translation object loaded for the resolved language (English when that language cannot be loaded). */
      translations: { type: Object },
    }
  }

  constructor() {
    super();
    this.translations = {};
  }

  /**
   * Two-letter code of the language of the translations: `language` when it is set, otherwise
   * the one resolved from the closest form or `lang` attribute, `setDefaultLanguage()` or the document.
   * @type {string}
   */
  get resolvedLanguage() {
    return resolveLanguageCode(this, this.language);
  }

  connectedCallback() {
    super.connectedCallback();
    this.reloadTranslations();
  }

  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    if (changedProperties.has('language') && this.hasUpdated) {
      this.reloadTranslations();
    }
  }

  /**
   * Loads the translations of the resolved language. A result that arrives after another
   * change of language is ignored. Returns a promise resolved when they are loaded.
   */
  async reloadTranslations() {
    const language = this.resolvedLanguage;
    this._i18nLanguage = language;
    const translations = await translationService.loadTranslations(language);
    if (language === this._i18nLanguage) {
      this.translations = translations;
    }
  }
}
