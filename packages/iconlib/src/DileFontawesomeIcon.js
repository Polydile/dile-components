import '../fontawesome-icons/dot-circle.js';
import { DileIconWrapperBase } from "./DileIconWrapperBase.js";

/**
 * FontAwesome icon by name: `<dile-fontawesome-icon icon="name">` renders the `dile-fontawesome-icon-name` element, so the icon
 * can be switched with a string. Import the icon modules you use. Defaults to `dot-circle`.
 */
export class DileFontawesomeIcon extends DileIconWrapperBase {
  constructor() {
    super('dot-circle', 'fontawesome');
  }
}
