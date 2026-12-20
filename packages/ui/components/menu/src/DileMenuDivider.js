import { LitElement, css } from 'lit';

/**
 * Line that separates groups of items in a `dile-menu`, with the `separator` role.
 * It also delimits the groups of radio items.
 *
 * @cssprop [--dile-menu-divider-color=rgba(128, 128, 128, 0.3)] - Color of the line.
 * @cssprop [--dile-menu-divider-margin=0.25rem 0] - Margin of the line.
 */
export class DileMenuDivider extends LitElement {
  static get styles() {
    return css`
      :host {
        display: block;
        border-top: 1px solid var(--dile-menu-divider-color, rgba(128, 128, 128, 0.3));
        margin: var(--dile-menu-divider-margin, 0.25rem 0);
      }
      :host([hidden]),
      :host([data-filtered-out]) {
        display: none;
      }
    `;
  }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'separator');
  }
}
