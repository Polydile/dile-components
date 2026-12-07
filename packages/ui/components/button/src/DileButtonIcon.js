import { html, css } from "lit";
import { DileButton } from './DileButton.js';
import '../../icon/icon.js';

/**
 * Deprecated: use `dile-button`, whose `icon` accepts the same values (a `"family.name"` string of
 * `@dile/iconlib` or a Lit template). It will be removed in the next major version.
 *
 * dile-button-icon renders its icon with `dile-icon`: a Lit template (or any HTML
 * template, e.g. an `<img>`) or a `"family.name"` string.
 *
 * It inherits every feature from dile-button: `iconPosition`, `no-wrap`,
 * `label`, loading spinner and form integration.
 *
 * @cssprop --dile-button-icon-color - Color of the icon. Defaults to `--dile-on-primary-color`, then `#ffffff`.
 * @cssprop --dile-button-icon-hover-color - Color of the icon on hover. Defaults to `--dile-on-primary-light-color`, then `#888`.
 * @deprecated Use `dile-button`. Deprecated name: removed in the next major version.
 */
export class DileButtonIcon extends DileButton {
  static get properties() {
    return {
      /**
       * Icon to display: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template (e.g. an icon of `@dile/icons`).
       * @type {string|import('lit').TemplateResult}
       */
      icon: { type: String },
    };
  }

  static get styles() {
    return [
      super.styles,
      css`
        button {
          --dile-icon-color: var(--dile-button-icon-color, var(--dile-on-primary-color, #ffffff));
        }
        button:hover {
          --dile-icon-color: var(--dile-button-icon-hover-color, var(--dile-on-primary-light-color, #888));
        }
      `
    ];
  }

  get iconTemplate() {
    const side = this.iconPosition === 'right' ? 'icon-right' : 'icon-left';
    return html`
      <dile-icon
        class="button-icon ${side}"
        .icon=${this.icon}
        aria-hidden="true"
      ></dile-icon>
    `;
  }
}
