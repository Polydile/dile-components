import '../lucide-icons/dot.js';
import { DileIconWrapperBase } from "./DileIconWrapperBase.js";

const KNOWN_FAMILIES = ['lucide', 'material', 'fontawesome', 'phosphor', 'tabler', 'remixicon'];

/**
 * Icon element for any family of `@dile/iconlib`: the `icon` attribute uses the `family.name` format
 * (`"lucide.house"`, `"material.receipt"`, `"fontawesome.microsoft"`, `"phosphor.house-bold"`,
 * `"tabler.heart-filled"`, `"remixicon.heart-line"`) and it renders that icon element, so icons of
 * different families can be switched with a string. The icon modules must be imported. Defaults to `lucide.dot`.
 *
 * @attr {string} icon - Icon in the `family.name` format (e.g. `"lucide.house"`). Families: `lucide`, `material`, `fontawesome`, `phosphor`, `tabler`, `remixicon`.
 */
export class DileIconlib extends DileIconWrapperBase {
  constructor() {
    super('lucide.dot'); // único default (no uno por familia); ya viene en formato "familia.nombre"
  }

  /**
   * Tag name of the icon element for the `family.name` value of `icon`, or `null` (with a console warning) when it has no family.
   * @protected
   * @returns {string|null}
   */
  getTagName() {
    if (!this.icon) return null;
    const dotIndex = this.icon.indexOf('.');
    if (dotIndex === -1) {
      console.warn(`dile-iconlib: icon="${this.icon}" no tiene el formato "familia.nombre", ej. "lucide.home".`);
      return null;
    }
    const family = this.icon.slice(0, dotIndex);
    const name = this.icon.slice(dotIndex + 1);
    if (!name) return null;
    if (!KNOWN_FAMILIES.includes(family)) {
      console.warn(`dile-iconlib: familia desconocida "${family}". Esperado: ${KNOWN_FAMILIES.join(', ')}.`);
    }
    return `dile-${family}-icon-${name}`;
  }
}
