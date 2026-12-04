import '../tabler-icons/heart.js';
import { DileIconWrapperBase } from "./DileIconWrapperBase.js";

/**
 * Tabler icon by name: `<dile-tabler-icon icon="name">` renders the `dile-tabler-icon-name` element, so the icon
 * can be switched with a string. Import the icon modules you use. Defaults to `heart`.
 */
export class DileTablerIcon extends DileIconWrapperBase {
  constructor() {
    super('heart', 'tabler');
  }
}
