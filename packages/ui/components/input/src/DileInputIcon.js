import { LitElement, html, css } from 'lit';
import { DileInput } from '../../input/index.js';
import '@dile/iconlib/dile-iconlib.js';
import '@dile/ui/components/tooltip/tooltip.js';

/**
 * `dile-input` with an icon button after the input (e.g. show a password, clear the
 * value), optionally with a tooltip. The icon uses `dile-iconlib`. The click is
 * notified with an event and the optional `onIconClick` callback.
 *
 * @fires dile-input-icon-clicked - When the icon button is clicked. Bubbles and is composed. `detail`: `{ icon, value }`: the `icon` of the button and the current `value` of the input.
 * @cssprop --dile-input-icon-background-color - Background color of the button. Defaults to `--dile-input-icon-bg` (legacy name), then `transparent`.
 * @cssprop --dile-input-icon-hover-background-color - Background color of the button on hover. Defaults to `--dile-input-icon-hover-bg` (legacy name), then `rgba(0, 0, 0, 0.05)`.
 * @cssprop --dile-input-icon-active-background-color - Background color of the pressed button. Defaults to `--dile-input-icon-active-bg` (legacy name), then `rgba(0, 0, 0, 0.1)`.
 * @cssprop --dile-input-icon-padding - Padding of the button. Defaults to `--dile-input-padding`, then `5px`.
 * @cssprop [--dile-input-icon-margin=0 5px] - Margin of the button.
 * @cssprop --dile-input-icon-color - Color of the icon. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop --dile-input-icon-width - Width of the button. Defaults to `auto`, with a minimum of `32px`.
 * @cssprop --dile-input-icon-height - Height of the button. Defaults to `auto`, with a minimum of `32px`.
 * @cssprop --dile-input-icon-border-radius - Border radius of the button. Defaults to `--dile-input-border-radius`, then `5px`.
 * @cssprop [--dile-input-icon-transition=background-color 0.2s] - Transition of the button.
 * @cssprop [--dile-input-icon-size=20px] - Size of the icon.
 */
export class DileInputIcon extends DileInput {

  static get properties() {
    return {
      ...super.properties,
      /** Icon of the button, in the dile-iconlib `"family.name"` format (e.g. `"lucide.eye"`). When empty, no button is rendered. */
      icon: { type: String },
      /** Callback called with the component instance when the icon button is clicked (after `dile-input-icon-clicked`). Set it as a property. */
      onIconClick: { type: Function },
      /** Accessible name of the icon button. Defaults to `tooltip`, then "Icon action button". Attribute `iconlabel`. */
      iconLabel: { type: String },
      /** Text of a `dile-tooltip` shown on the icon button. When empty, there is no tooltip. */
      tooltip: { type: String },
      /** Position of the tooltip: `top`, `bottom`, `left` or `right`. Attribute `tooltipposition`. */
      tooltipPosition: { type: String },
      /** Shows the tooltip with a fade-in animation. Attribute `tooltipfadein`. */
      tooltipFadeIn: { type: Boolean },
      /** Shows an arrow in the tooltip pointing to the button. Attribute `tooltiparrow`. */
      tooltipArrow: { type: Boolean },
    };
  }

  static get styles() {
    return [
      ...super.styles,
      css`
        .input-icon-btn {
          box-sizing: border-box;
          background: none;
          background-color: var(--dile-input-icon-background-color, var(--dile-input-icon-bg, transparent));
          border: none;
          cursor: pointer;
          padding: var(--dile-input-icon-padding, var(--dile-input-padding, 5px));
          margin: var(--dile-input-icon-margin, 0 5px);
          color: var(--dile-input-icon-color, var(--dile-on-background-color, #303030));
          display: flex;
          align-items: center;
          justify-content: center;
          width: var(--dile-input-icon-width, auto);
          height: var(--dile-input-icon-height, auto);
          min-width: var(--dile-input-icon-width, 32px);
          min-height: var(--dile-input-icon-height, 32px);
          border-radius: var(--dile-input-icon-border-radius, var(--dile-input-border-radius, 5px));
          transition: var(--dile-input-icon-transition, background-color 0.2s);
        }
        .input-icon-btn:hover {
          background-color: var(--dile-input-icon-hover-background-color, var(--dile-input-icon-hover-bg, rgba(0, 0, 0, 0.05)));
        }
        .input-icon-btn:active {
          background-color: var(--dile-input-icon-active-background-color, var(--dile-input-icon-active-bg, rgba(0, 0, 0, 0.1)));
        }
        .input-icon-btn:disabled {
          cursor: not-allowed;
          opacity: 0.5;
        }
        .input-icon-btn dile-iconlib {
          --dile-icon-color: var(--dile-input-icon-color, var(--dile-on-background-color, #303030));
          --dile-icon-size: var(--dile-input-icon-size, 20px);
        }
      `
    ];
  }

  constructor() {
    super();
    this.icon = '';
    this.onIconClick = null;
    this.iconLabel = '';
    this.tooltip = '';
    this.tooltipPosition = 'top';
    this.tooltipFadeIn = false;
    this.tooltipArrow = false;
  }

  get fieldEndTemplate() {
    return this.icon ? this.renderIconButton() : '';
  }

  /** Template of the icon inside the button. Override to customize it. */
  get iconTemplate() {
    return this.renderIconlibIcon(this.icon);
  }

  /** Template of the icon button. Override to customize it. */
  get buttonTemplate() {
    return html`<button
      class="input-icon-btn"
      type="button"
      @click="${this._handleIconClick}"
      ?disabled="${this.isDisabled}"
      aria-label="${this.iconLabel || this.tooltip || 'Icon action button'}"
    >
      ${this.iconTemplate}
    </button>`;
  }

  /**
   * Renders an icon using dile-iconlib
   * Supports format "family.name" (e.g., "lucide.eye", "material.home")
   * dile-iconlib handles warnings if icon is not registered
   * @param {string} iconName - Icon in "family.name" format
   * @returns {TemplateResult}
   */
  renderIconlibIcon(iconName) {
    if (!iconName || typeof iconName !== 'string' || !iconName.includes('.')) {
      console.warn(`Invalid icon format: "${iconName}". Use "family.name" (e.g., "lucide.eye")`);
      return html``;
    }

    const [family, name] = iconName.split('.');
    if (!family || !name) {
      console.warn(`Invalid icon format: "${iconName}". Use "family.name" (e.g., "lucide.eye")`);
      return html``;
    }

    // Always render dile-iconlib, it will handle non-registered icons
    return html`<dile-iconlib icon="${iconName}"></dile-iconlib>`;
  }

  /**
   * Renders the icon button, optionally wrapped with a tooltip
   * @returns {TemplateResult}
   */
  renderIconButton() {
    const button = this.buttonTemplate;

    // If tooltip is defined, wrap button with dile-tooltip
    if (this.tooltip) {
      return html`<dile-tooltip
        tooltip="${this.tooltip}"
        position="${this.tooltipPosition}"
        ?fadeIn="${this.tooltipFadeIn}"
        ?arrow="${this.tooltipArrow}"
      >
        ${button}
      </dile-tooltip>`;
    }

    return button;
  }

  _handleIconClick() {
    // Dispatch custom event
    this.dispatchEvent(new CustomEvent('dile-input-icon-clicked', {
      bubbles: true,
      composed: true,
      detail: {
        icon: this.icon,
        value: this.value,
      }
    }));

    // Execute callback if provided
    if (typeof this.onIconClick === 'function') {
      this.onIconClick(this);
    }
  }
}
