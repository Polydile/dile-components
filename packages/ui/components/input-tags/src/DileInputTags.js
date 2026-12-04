import { DileInputSuggestions } from '../../input-suggestions/src/DileInputSuggestions.js';
import { DileInputTagsMixin } from './DileInputTagsMixin.js';

/**
 * Tags editor with local suggestions (the `suggestions` property, like
 * dile-input-suggestions). See DileInputTagsMixin. The Ajax variant,
 * `dile-ajax-input-tags`, lives in `@dile/crud`.
 * 
 * @omitinherited event dile-input-suggestions-selected
 */
export class DileInputTags extends DileInputTagsMixin(DileInputSuggestions) {}
