import '../material-icons/circle.js';
import { DileIconWrapperBase } from "./DileIconWrapperBase.js";

/**
 * Material icon by name: `<dile-material-icon icon="name">` renders the `dile-material-icon-name` element, so the icon
 * can be switched with a string. Import the icon modules you use. Defaults to `circle`.
 */
export class DileMaterialIcon extends DileIconWrapperBase {
  constructor() {
    super('circle', 'material');
  }
}
