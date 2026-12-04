import { badgeStyles } from "./badgeStyles.js";
import '../dile-fontawesome-icon.js';

/**
 * Badge with a FontAwesome icon and a text. The icon module must be imported. Same CSS custom properties
 * as `dile-icon-badge`, limited to the FontAwesome family.
 *
 * @attr {string} icon - Name of the FontAwesome icon (e.g. `"dot-circle"`).
 * @attr {string} variant - Style variant: `primary`, `secondary`, `success`, `warning`, `error`, `danger` or `soft`. When empty, the base colors.
 * @attr {boolean} rounded - Observed, but it has no visual effect on badges.
 * @slot - Text of the badge.
 * @cssprop --dile-badge-color - Background color. Defaults to `--dile-primary-color`, then `#f3f3ae`.
 * @cssprop --dile-badge-on-color - Text and icon color. Defaults to `--dile-on-primary-color`, then `#303030`.
 * @cssprop [--dile-badge-font-size=0.8rem] - Font size.
 * @cssprop [--dile-badge-font-weight=500] - Font weight.
 * @cssprop [--dile-badge-gap=0.5rem] - Space between the icon and the text.
 * @cssprop [--dile-badge-padding=0.375rem 0.75rem] - Inner padding.
 * @cssprop [--dile-badge-border-radius=9999px] - Border radius.
 * @cssprop [--dile-badge-border-width=0px] - Border width.
 * @cssprop [--dile-badge-border-color=transparent] - Border color.
 * @cssprop [--dile-badge-transition-duration=0.3s] - Duration of the color transitions.
 * @cssprop [--dile-badge-icon-size=18px] - Size of the icon.
 * @cssprop --dile-badge-primary - Background of the `primary` variant. Defaults to `--dile-primary-color`, then `#f3f3ae`.
 * @cssprop --dile-badge-on-primary - Text and icon color of the `primary` variant. Defaults to `--dile-on-primary-color`, then `#303030`.
 * @cssprop --dile-badge-secondary - Background of the `secondary` variant. Defaults to `--dile-secondary-color`, then `#27a744`.
 * @cssprop --dile-badge-on-secondary - Text and icon color of the `secondary` variant. Defaults to `--dile-on-secondary-color`, then `#ffffff`.
 * @cssprop --dile-badge-success - Background of the `success` variant. Defaults to `--dile-alert-success-color`, then `#00900f`.
 * @cssprop --dile-badge-on-success - Text and icon color of the `success` variant. Defaults to `--dile-on-alert-color`, then `#ffffff`.
 * @cssprop --dile-badge-warning - Background of the `warning` variant. Defaults to `--dile-alert-warning-color`, then `#d7b740`.
 * @cssprop --dile-badge-on-warning - Text and icon color of the `warning` variant. Defaults to `--dile-on-alert-color`, then `#ffffff`.
 * @cssprop --dile-badge-error - Background of the `error` variant. Defaults to `--dile-alert-error-color`, then `#cf3535`.
 * @cssprop --dile-badge-on-error - Text and icon color of the `error` variant. Defaults to `--dile-on-alert-color`, then `#ffffff`.
 * @cssprop --dile-badge-danger - Background of the `danger` variant. Defaults to `--dile-danger-color`, then `#e34a1b`.
 * @cssprop --dile-badge-on-danger - Text and icon color of the `danger` variant. Defaults to `--dile-on-danger-color`, then `#ffffff`.
 * @cssprop [--dile-badge-soft=#2a7a9f] - Background of the `soft` variant.
 * @cssprop [--dile-badge-on-soft=#ffffff] - Text and icon color of the `soft` variant.
 */
export class DileFontawesomeBadge extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    /** @ignore */
    this.shadowRoot.adoptedStyleSheets = [badgeStyles];
    /** Name of the icon. Set it with the `icon` attribute: setting the property does not re-render. */
    this.icon = "dot-circle";
    /** Style variant. Set it with the `variant` attribute: setting the property does not re-render. */
    this.variant = null;
    /** Reflects the `rounded` attribute. No visual effect. */
    this.rounded = false;
    this.render();
  }

  render() {
    const variantClass = this.variant ? `variant-${this.variant}` : '';
    this.shadowRoot.innerHTML = `
      <div class="badge-container ${variantClass}">
        <div class="icon-wrapper">
          <dile-fontawesome-icon icon="${this.icon}"></dile-fontawesome-icon>
        </div>
        <div class="text-wrapper">
          <slot></slot>
        </div>
      </div>
    `;
  }

  static get observedAttributes() {
    return ['icon', 'variant', 'rounded'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'icon' && newValue !== null) {
      this.icon = newValue;
      this.render();
    }
    if (name === 'variant') {
      this.variant = newValue !== null ? newValue : null;
      this.render();
    }
    if (name === 'rounded') {
      this.rounded = newValue !== null;
    }
  }
}
