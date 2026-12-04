import { iconStyles } from "./iconStyles.js";

/**
 * Base class of every icon element of `@dile/iconlib` (`dile-lucide-icon-house`, `dile-material-icon-star`...):
 * a vanilla custom element that renders the SVG returned by `getSvgIcon()`. Add the `rounded` attribute to
 * an icon for a circular background.
 *
 * @cssprop [--dile-icon-size=24px] - Width and height of the icon.
 * @cssprop [--dile-icon-color=#888] - Color of the icon.
 * @cssprop [--dile-icon-stroke-width=2px] - Stroke width of the icon (stroke-based icon sets).
 * @cssprop [--dile-icon-transition-duration=0.3s] - Duration of the color and background transitions.
 * @cssprop [--dile-icon-rounded-background-color=#eee] - Background color of the circle when `rounded` is set.
 * @cssprop [--dile-icon-rounded-padding=0.5rem] - Padding of the circle when `rounded` is set.
 */
export class DileBaseIcon extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    /** @ignore */
    this.shadowRoot.adoptedStyleSheets = [iconStyles];
    this.render();
  }
  
  render() {
    this.shadowRoot.innerHTML = `
      <div class="icon-container">
        ${this.getSvgIcon()}
      </div>
    `;
  }

  /**
   * Returns the SVG markup of the icon. Subclasses must implement it.
   * @protected
   * @returns {string}
   */
  getSvgIcon() {
    throw new Error('getSvgIcon() must be implemented by subclass');
  }
}

