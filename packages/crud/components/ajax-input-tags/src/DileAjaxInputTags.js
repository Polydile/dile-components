import { DileInputTagsMixin } from '@dile/ui/components/input-tags/index.js';
import { DileAjaxInputSuggestions } from '../../ajax-input-suggestions/src/DileAjaxInputSuggestions.js';

/**
 * # dile-ajax-input-tags
 *
 * Tags editor that requests its suggestions to `endpoint`, with the same API as
 * dile-ajax-input-suggestions. See DileInputTagsMixin in `@dile/ui`.
 *
 * Controlled component: it never changes `tags` itself. It emits events to add or remove, and the
 * consumer updates `tags` (e.g. after saving on the server).
 *
 * @fires dile-input-tags-add - When the user adds a tag (choosing a suggestion, Enter or the "+" button). `detail`: `{ name, text, item }`: the `name` of the field, the tag text and the chosen suggestion (`null` when typed by hand). Bubbles and is composed.
 * @fires dile-input-tags-remove - When the user removes a tag (chip button, or Backspace in the empty field). `detail`: `{ name, item }`: the `name` of the field and the tag. Bubbles and is composed.
 * @fires element-changed - When the typed text changes. `detail`: `{ name, value }`. Bubbles and is composed.
 * @slot prefix - Content inside the field border, before the text.
 * @slot suffix - Content inside the field border, after the text.
 * @cssprop [--dile-input-tags-gap=0.4rem] - Space between the tags.
 * @cssprop [--dile-input-tags-margin-bottom=0.5rem] - Space between the tags and the field.
 * @cssprop --dile-input-tags-add-color - Color of the "+" button icon. Defaults to `--dile-input-color`, then `#303030`.
 * @cssprop [--dile-input-tags-add-size=20px] - Size of the "+" button icon.
 * @cssprop [--dile-input-tags-colored-text-color=#1f2937] - Text and icon color of the tags with their own color (`colorProperty`).
 * @csspart tag - Each tag chip.
 * @omitinherited event dile-input-suggestions-selected
 */
export class DileAjaxInputTags extends DileInputTagsMixin(DileAjaxInputSuggestions) {}
