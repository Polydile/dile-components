import { DileI18nMixin as OriginalDileI18nMixin } from '@dile/ui/mixins/i18n/DileI18nMixin.js';
import { translationService } from './translationService.js';

/**
 * The `DileI18nMixin` of `@dile/ui` bound to the translations of `@dile/editor` (`en`, `es`, `ca`, `fr`, `de`).
 * Adds the `language` property and the `translations` object. Unlike the base mixin, a change
 * of `language` after the element is connected loads the new translations.
 */
export const DileI18nMixin = (superclass) => 
  class extends OriginalDileI18nMixin(translationService)(superclass) {

    async connectedCallback() {
      const language = this.language;
      await super.connectedCallback();
      // The language changed while its first translations were loading: they are not the current ones
      if (language !== this.language) {
        this.reloadTranslations();
      }
    }

    willUpdate(changedProperties) {
      super.willUpdate?.(changedProperties);
      if (changedProperties.has('language') && this.hasUpdated) {
        this.reloadTranslations();
      }
    }

    /**
     * Loads the translations of the current `language`, ignoring a result that arrives after
     * another language change.
     * @private
     */
    async reloadTranslations() {
      const language = this.language;
      const translations = await translationService.loadTranslations(language);
      if (language === this.language) {
        this.translations = translations;
      }
    }
  };
