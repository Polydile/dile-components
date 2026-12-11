import { html, css, LitElement } from "lit";
import { iconStyles } from '../../../lib/icons/icons.js';
import '@dile/iconlib/dile-iconlib.js';

/**
 * Icon container used by many dile components. `icon` accepts two kinds of values:
 *
 * - A string in the `@dile/iconlib` `"family.name"` format (`icon="material.close"`), rendered
 *   with `dile-iconlib`. It works from plain HTML. Import the module of the icon
 *   (`@dile/iconlib/material-icons/close.js`): a warning names it when it is missing.
 * - A Lit template (`.icon=${closeIcon}`), usually an SVG of `@dile/icons`, but any template,
 *   SVG or `<img>` works.
 *
 * Add the `rounded` attribute (styling only, not a property) to show the icon over a
 * circular background.
 *
 * @cssprop [--dile-icon-size=24px] - Width and height of the icon.
 * @cssprop [--dile-icon-color=#888] - Fill color of the icon paths.
 * @cssprop [--dile-icon-rounded-background-color=#eee] - Background color with the `rounded` attribute.
 * @cssprop [--dile-icon-rounded-padding=0.5rem] - Padding around the icon with the `rounded` attribute.
 */
export class DileIcon extends LitElement {
  static get properties() {
    return {
      /**
       * Icon to render: a `"family.name"` string of `@dile/iconlib` (e.g. `"material.close"`), or a Lit
       * template set as a property (e.g. `.icon=${closeIcon}` with `closeIcon` from `@dile/icons`).
       * @type {string|import('lit').TemplateResult}
       */
      icon: { type: String },
    };
  }

  static get styles() {
    return [
      iconStyles,
      css`
        :host {
          display: inline-block;
          transition-duration: 0.3s;
          transition-timing-function: ease-in-out;
          transition-property: background-color;
        }
        span {
          display: flex;
          align-items: center;
        }
        path {
          transition-duration: 0.3s;
          transition-timing-function: ease-in-out;
          transition-property: fill;
        }
        :host([rounded]) {
          background-color: var(--dile-icon-rounded-background-color, #eee);
          border-radius: 50%;
          padding: var(--dile-icon-rounded-padding, 0.5rem);
        }
    `];
  }

  render() {
    return html`
      <span>${typeof this.icon === 'string'
        ? (this.icon ? html`<dile-iconlib icon="${this.icon}"></dile-iconlib>` : '')
        : this.icon}</span>
    `;
  }
}
