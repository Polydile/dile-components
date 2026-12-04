
/**
 * Mixin factory for translated components. Called with a `TranslationService`, it
 * returns a mixin that loads the translations of `language` when the element is
 * connected and stores them in `translations`.
 * @param {TranslationService} translationService - Service that loads the translation objects.
 */
export const DileI18nMixin = (translationService) => (superclass) => class extends superclass {
  static get properties() {
    return {
      /** Language code of the translations to load (e.g. `en`, `es`). Read when the element is connected. */
      language: { type: String },
      /** Translation object loaded for `language` (English when that language cannot be loaded). */
      translations: { type: Object },
    }
  }

  constructor() {
    super();
    this.language = 'en';
    this.translations = {};
  }

  async connectedCallback() {
    super.connectedCallback();
    this.translations = await translationService.loadTranslations(this.language);
  }

}