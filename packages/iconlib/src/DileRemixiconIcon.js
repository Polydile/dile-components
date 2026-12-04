import '../remixicon-icons/heart-line.js';
import { DileIconWrapperBase } from "./DileIconWrapperBase.js";

/**
 * Remix Icon icon by name: `<dile-remixicon-icon icon="name">` renders the `dile-remixicon-icon-name` element, so the icon
 * can be switched with a string. Import the icon modules you use. Defaults to `heart-line`.
 */
export class DileRemixiconIcon extends DileIconWrapperBase {
  constructor() {
    super('heart-line', 'remixicon');
  }
}
