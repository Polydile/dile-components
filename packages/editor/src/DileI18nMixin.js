import { DileI18nMixin as OriginalDileI18nMixin } from '@dile/ui/mixins/i18n/DileI18nMixin.js';
import { translationService } from './translationService.js';

/**
 * The `DileI18nMixin` of `@dile/ui` bound to the translations of `@dile/editor` (`en`, `es`, `ca`, `fr`, `de`).
 * Adds the `language` property and the `translations` object. Without a `language`, the language
 * is resolved from the closest form or `lang` attribute, `setDefaultLanguage()` or the document.
 * A change of `language` after the element is connected loads the new translations.
 */
export const DileI18nMixin = (superclass) => 
  class extends OriginalDileI18nMixin(translationService)(superclass) {
  };
