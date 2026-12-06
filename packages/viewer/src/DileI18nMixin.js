import { DileI18nMixin as OriginalDileI18nMixin } from '@dile/ui/mixins/i18n/DileI18nMixin.js';
import { translationService } from './translationService.js';

/**
 * The `DileI18nMixin` of `@dile/ui` bound to the translations of the viewers of `@dile/viewer` (`en`, `es`).
 * Adds the `language` property and the `translations` object.
 */
export const DileI18nMixin = (superclass) => 
  class extends OriginalDileI18nMixin(translationService)(superclass) {
    
  };
