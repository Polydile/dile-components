import { iconStylesNamedIcons } from "./iconStyles.js";

/**
 * Base class of the family icon elements (`dile-lucide-icon`, `dile-material-icon`...): renders the icon
 * element of the family whose name is in the `icon` attribute (`<dile-lucide-icon icon="house">` renders
 * `dile-lucide-icon-house`). The icon module must be imported. The styling comes from the rendered icon.
 *
 * @attr {string} icon - Name of the icon in the family (e.g. `"house"`).
 * @attr {boolean} rounded - Shows a circular background behind the icon.
 * @cssprop [--dile-icon-size=24px] - Width and height of the icon.
 * @cssprop [--dile-icon-color=#888] - Color of the icon.
 * @cssprop [--dile-icon-stroke-width=2px] - Stroke width of the icon (stroke-based icon sets).
 * @cssprop [--dile-icon-transition-duration=0.3s] - Duration of the color and background transitions.
 * @cssprop [--dile-icon-rounded-background-color=#eee] - Background color of the circle when `rounded` is set.
 * @cssprop [--dile-icon-rounded-padding=0.5rem] - Padding of the circle when `rounded` is set.
 */
export class DileIconWrapperBase extends HTMLElement {
  constructor(defaultIcon = '', family = null) {
    super();
    this.attachShadow({ mode: 'open' });
    /** @ignore */
    this.shadowRoot.adoptedStyleSheets = [iconStylesNamedIcons];
    /** Name of the icon in the family (e.g. `"house"`). Attribute `icon`; the attribute updates the element, setting the property does not re-render. */
    this.icon = defaultIcon;
    /**
     * Icon family (`lucide`, `material`...), fixed by each subclass.
     * @protected
     */
    this.family = family;
    /** Shows a circular background behind the icon. Attribute `rounded`. */
    this.rounded = false;
    this.render();
  }

  /**
   * Tag name of the icon element to render, or `null` when there is no icon.
   * @protected
   * @returns {string|null}
   */
  getTagName() {
    return this.icon ? `dile-${this.family}-icon-${this.icon}` : null;
  }

  render() {
    const tag = this.getTagName();
    this.shadowRoot.innerHTML = tag
      ? `<${tag} ${this.rounded ? 'rounded' : ''} class="flex"></${tag}>`
      : '';
  }

  static get observedAttributes() {
    return ['icon', 'rounded'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'icon' && newValue !== null) {
      this.icon = newValue;
      this.render();
    }
    if (name === 'rounded') {
      this.rounded = newValue !== null;
      this.render();
    }
  }
}
