import { html, css, LitElement } from "lit";
import { iconStyles } from '@dile/icons/index.js';

/**
 * Legacy icon container that renders the template given in `icon`, usually an SVG of
 * `@dile/icons` (with the `dile-icon` class, so size and color apply), but any Lit
 * template, SVG or `<img>` works. Many dile components use it internally. For new code
 * prefer `dile-iconlib`.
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
      /** Icon to render: a Lit template (e.g. `closeIcon` from `@dile/icons`). Set it as a property: `.icon=${closeIcon}`. */
      icon: { type: Object },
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
      <span>${this.icon}</span>
    `;
  }
}
