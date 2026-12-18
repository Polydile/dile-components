import { DileI18nMixin as OriginalDileI18nMixin } from '@dile/ui/mixins/i18n/DileI18nMixin.js';
import { translationService } from './translationService.js';
/**
 * Adds translations to a `@dile/crud` component. It applies the `DileI18nMixin` of `@dile/ui`
 * with the translation service of `@dile/crud`: the component gets a `language` property
 * (ISO code) and loads the matching `translations` object when connected and when `language`
 * changes. Without a `language`, the language is resolved from the closest form or `lang`
 * attribute, `setDefaultLanguage()` or the document, and is English when none is set.
 *
 * @prop language - ISO code of the language of the texts (`"en"`, `"es"`...). Resolved like the rest of Dile Components when it is not set. Declared by the `DileI18nMixin` of `@dile/ui`.
 * @attr language - ISO code of the language of the texts. Declared by the `DileI18nMixin` of `@dile/ui`.
 */
export const DileI18nMixin = (superclass) => 
  class extends OriginalDileI18nMixin(translationService)(superclass) {
    constructor() {
      super();
      /**
       * Translated texts of the current `language`, loaded when the component connects.
       * @type {object}
       */
      this.translations = {
        success_operation: () => '',
        error_operation: () => '',
        showing_page_size: () => '',
        current_page: () => '',
        shown_items: () => '',
        clear_filters_label: () => '',
        select_page_limit_exceeded: () => '',
        select_matching_limit_exceeded: () => '',
        action_limit_exceeded: () => '',
      };
    }
  };