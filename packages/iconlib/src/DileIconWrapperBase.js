import { iconStylesNamedIcons } from "./iconStyles.js";

/**
 * Base class of the family icon elements (`dile-lucide-icon`, `dile-material-icon`...): renders the icon
 * element of the family whose name is in the `icon` attribute (`<dile-lucide-icon icon="house">` renders
 * `dile-lucide-icon-house`). The icon module must be imported: while it is not, the space of the icon is
 * kept empty and, if it is still missing after the current task, a warning names the module to import. The
 * icon appears as soon as its module is loaded. The styling comes from the rendered icon.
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
const warnedTags = new Set();

/**
 * Warns once per icon when its element is still not defined after the current task, so icons
 * imported later in the same module graph don't warn.
 * @param {string} tag - Tag name of the icon element.
 */
function warnIfMissing(tag) {
  if (warnedTags.has(tag) || customElements.get(tag)) {
    return;
  }
  setTimeout(() => {
    if (warnedTags.has(tag) || customElements.get(tag)) {
      return;
    }
    warnedTags.add(tag);
    const match = /^dile-([a-z]+)-icon-(.+)$/.exec(tag);
    const module = match ? `@dile/iconlib/${match[1]}-icons/${match[2]}.js` : 'its module';
    console.warn(`dile-iconlib: the icon element <${tag}> is not defined. Import "${module}" to show it.`);
  });
}

export class DileIconWrapperBase extends HTMLElement {
  constructor(defaultIcon = '', family = null) {
    super();
    // A value set on the element before it was upgraded would hide the accessor
    const pendingIcon = Object.prototype.hasOwnProperty.call(this, 'icon') ? this.icon : undefined;
    delete this.icon;
    this.attachShadow({ mode: 'open' });
    /** @ignore */
    this.shadowRoot.adoptedStyleSheets = [iconStylesNamedIcons];
    /**
     * Icon family (`lucide`, `material`...), fixed by each subclass.
     * @protected
     */
    this.family = family;
    /** Shows a circular background behind the icon. Attribute `rounded`. */
    this.rounded = false;
    this._icon = pendingIcon ?? defaultIcon;
    this._initialized = true;
    this.render();
  }

  /** Name of the icon (e.g. `"house"`, or `"lucide.house"` in `dile-iconlib`). Attribute `icon`. Setting the attribute or the property updates the element. */
  get icon() {
    return this._icon;
  }

  set icon(value) {
    this._icon = value ?? '';
    if (this._initialized) {
      this.render();
    }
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
    if (tag) {
      warnIfMissing(tag);
    }
  }

  static get observedAttributes() {
    return ['icon', 'rounded'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'icon' && newValue !== null) {
      this.icon = newValue;
    }
    if (name === 'rounded') {
      this.rounded = newValue !== null;
      this.render();
    }
  }
}
