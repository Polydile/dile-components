import { LitElement, html, css } from 'lit';

/**
 * Separator for form sections: a horizontal line with an optional title below it.
 * Add the `removeline` attribute (styling only, not a property) to hide the line.
 *
 * @cssprop --dile-form-separator-color - Color of the line. Defaults to `--dile-secondary-dark-color`, then `#888`.
 * @cssprop --dile-form-separator-text-color - Color of the title. Defaults to `--dile-secondary-dark-color`, then `#888`.
 * @cssprop [--dile-form-separator-font-weight=300] - Font weight of the title.
 * @cssprop [--dile-form-separator-font-size=1.1rem] - Font size of the title.
 * @cssprop [--dile-form-separator-margin=1.5rem 0.2rem 1rem] - Margin of the separator.
 * @cssprop --dile-secondary-dark-color - Theme color used as fallback for the line and title colors. Defaults to `#888`.
 */
export class DileFormSeparator extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
      div {
        border-top: 1px solid var(--dile-form-separator-color, var(--dile-secondary-dark-color, #888));
        margin: var(--dile-form-separator-margin, 1.5rem 0.2rem 1rem);
      }
      h3 {
        margin: 1rem 0 0.5rem 0;
        font-weight: var(--dile-form-separator-font-weight, 300);
        color: var(--dile-form-separator-text-color, var(--dile-secondary-dark-color, #888));
        font-size: var(--dile-form-separator-font-size, 1.1rem);
      }
      :host([removeline]) div {
        border-top: none;
      }
      :host([removeline]) h3 {
        margin-top: 0;
      }
    `
  ];

  static get properties() {
    return {
      /** Title shown below the line. When empty, only the line is rendered. */
      label: { type: String }
    };
  }

  render() {
    return html`
      <div>
        ${this.label ? html`<h3>${this.label}</h3>` : ''}
      </div>
    `;
  }
}
