import { LitElement, html, css } from 'lit';

/**
 * Section of a `dile-menu` with a title over its items. It has the `group` role, named with the
 * title, and its radio items are a group of their own.
 *
 * @slot - The `dile-menu-item` elements of the section.
 * @cssprop [--dile-menu-group-label-color=inherit] - Color of the title.
 * @cssprop [--dile-menu-group-label-opacity=0.7] - Opacity of the title.
 * @cssprop [--dile-menu-group-label-font-size=0.75rem] - Font size of the title.
 * @cssprop [--dile-menu-group-label-font-weight=bold] - Font weight of the title.
 * @cssprop [--dile-menu-group-label-padding=0.5rem 0.75rem 0.25rem] - Padding of the title.
 * @csspart label - The title.
 */
export class DileMenuGroup extends LitElement {
  static get styles() {
    return css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      .label {
        padding: var(--dile-menu-group-label-padding, 0.5rem 0.75rem 0.25rem);
        color: var(--dile-menu-group-label-color, inherit);
        opacity: var(--dile-menu-group-label-opacity, 0.7);
        font-size: var(--dile-menu-group-label-font-size, 0.75rem);
        font-weight: var(--dile-menu-group-label-font-weight, bold);
        cursor: default;
        user-select: none;
      }
    `;
  }

  static get properties() {
    return {
      /** Title of the section, and its accessible name. */
      label: { type: String },
    };
  }

  constructor() {
    super();
    this.label = '';
  }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'group');
  }

  updated(changedProperties) {
    if (this.label) {
      this.setAttribute('aria-label', this.label);
    } else if (changedProperties.get('label')) {
      this.removeAttribute('aria-label');
    }
  }

  render() {
    // The title is hidden from screen readers because it is already the name of the group.
    return html`
      ${this.label ? html`<div class="label" part="label" aria-hidden="true">${this.label}</div>` : ''}
      <slot></slot>
    `;
  }
}
