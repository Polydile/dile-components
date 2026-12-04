import '../phosphor-icons/acorn.js';
import { DileIconWrapperBase } from "./DileIconWrapperBase.js";

/**
 * Phosphor icon by name: `<dile-phosphor-icon icon="name">` renders the `dile-phosphor-icon-name` element, so the icon
 * can be switched with a string. Import the icon modules you use. Defaults to `acorn`.
 */
export class DilePhosphorIcon extends DileIconWrapperBase {
  constructor() {
    super('acorn', 'phosphor');
  }
}
