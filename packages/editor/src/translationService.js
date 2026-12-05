import { TranslationService as OriginalTranslationService } from '@dile/ui/mixins/i18n/TranslationService.js';

/** Languages with translations in `./i18n/` */
export const supportedLanguages = ['en', 'es', 'ca', 'fr', 'de'];

class TranslationService extends OriginalTranslationService {

  /**
   * Imports the translations of a language. Unknown languages get the English translations.
   * @param {string} language
   */
  async importLanguage(language) {
    switch (language) {
      case 'es':
        return import('./i18n/es.js');
      case 'ca':
        return import('./i18n/ca.js');
      case 'fr':
        return import('./i18n/fr.js');
      case 'de':
        return import('./i18n/de.js');
      default:
        return import('./i18n/en.js');
    }
  }

  async importFallback() {
    return import('./i18n/en.js');
  }

}

export const translationService = new TranslationService();
