import { LitElement, html, css } from 'lit';

import { icons } from './icons.js';

/**
 * Icon of a social network or service, from a short built-in set of SVG icons
 * (legacy set: `dile-iconlib` offers many more).
 *
 * @deprecated Use `dile-icon` with the brand icons of `@dile/iconlib` (`icon="tabler.brand-github"`). Removed in the next major version.
 *
 * @cssprop [--dile-social-icon-color=#888] - Icon color.
 * @cssprop [--dile-social-icon-size=24px] - Icon width and height.
 */


export class DileSocialIcon extends LitElement {

  static get properties() {
    return {
      /**
       * Name of the icon, in lowercase: `facebook`, `twitter`, `linkedin`, `google`, `pinterest`,
       * `youtube`, `instagram`, `whatsapp`, `gmail`, `snapchat` or `github`. An unknown name renders nothing.
       */
      icon: { type: String }
    };
  }

  constructor() {
    super();
    this.icon = 'facebook';
  }

  static get styles() {
    return css`
      :host[hidden] { display: none; }
      :host { 
        display: inline-block;
      }
      path {
        fill: var(--dile-social-icon-color, #888);
      }
      path[fill="none"] {
        fill: transparent;
      }
      svg {
        width: var(--dile-social-icon-size, 24px);
        height: var(--dile-social-icon-size, 24px);
      }
      span {
        display: flex;
        align-items: center;
      }
    `;
  }

  render() {
    return html`
    <span>
      ${this._getIcon(this.icon)}
    </span>
    `;
  }

  _getIcon(icon) {
    return icons[icon];
  }
}