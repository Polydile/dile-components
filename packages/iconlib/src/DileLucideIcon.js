import '../lucide-icons/dot.js';
import { DileIconWrapperBase } from "./DileIconWrapperBase.js";

/**
 * Lucide icon by name: `<dile-lucide-icon icon="name">` renders the `dile-lucide-icon-name` element, so the icon
 * can be switched with a string. Import the icon modules you use. Defaults to `dot`.
 */
export class DileLucideIcon extends DileIconWrapperBase {
  constructor() {
    super('dot', 'lucide');
  }
}
