import { DileManyRelation } from './DileManyRelation.js';
import '../../ajax-select-crud/ajax-select-crud-overlay.js';

/**
 * Version of `dile-many-relation` that searches the items in a floating overlay
 * (`dile-ajax-select-crud-overlay`) instead of a native select, and can show icons in the options
 * (`icon`, `iconProperty`). Same properties, methods and events as `dile-many-relation`.
 */
export class DileManyRelationOverlay extends DileManyRelation {
  static selectTag = 'dile-ajax-select-crud-overlay';
}
