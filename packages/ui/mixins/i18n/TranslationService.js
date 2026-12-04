/**
 * Loads and caches translation objects by language, for `DileI18nMixin`.
 * Extend it and implement `importLanguage()` and `importFallback()`.
 */
export class TranslationService {
  constructor() {
    this.translations = {};
  }

  /**
   * Returns the translations of a language, importing them the first time. When the
   * import fails, returns the English fallback.
   * @param {string} language - Language code.
   * @returns {Promise<Object>}
   */
  async loadTranslations(language) {
    try {
      if (!this.translations[language]) {
        const module = await this.importLanguage(language)
        this.translations[language] = module.translations;
      }
    } catch (error) {
      console.warn(`Could not load translations for language: ${language}, falling back to English`);
      
      if (!this.translations['en']) {
        const defaultModule = await this.importFallback();
        this.translations['en'] = defaultModule.translations;
      }
      
      return this.translations['en'];
    }

    return this.translations[language];
  }

  /**
   * Imports the module of a language. Override it: it must resolve to a module that
   * exports `translations`.
   * @param {string} language - Language code.
   */
  async importLanguage(language) {
    // overwrite to import the language
  }

  /** Imports the English fallback module. Override it, like `importLanguage()`. */
  async importFallback() {
    // overwrite to import the fallback language
  }
}
