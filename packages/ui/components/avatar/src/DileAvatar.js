import { LitElement, html, css } from "lit";

/**
 * Round user avatar that shows an image, the initial letter of the user name, or a default
 * user icon when neither is set.
 *
 * @cssprop [--dile-avatar-size=36px] - Width, height and line height of the avatar.
 * @cssprop --dile-avatar-background-color - Background color. Defaults to `--dile-secondary-color`, then `#ddd`.
 * @cssprop --dile-avatar-color - Color of the initial letter. Defaults to `--dile-on-secondary-color`, then `#888`.
 * @cssprop --dile-avatar-font-family - Font family of the initial letter. Defaults to `Arial, sans-serif`.
 * @cssprop --dile-avatar-font-size - Font size of the initial letter. Defaults to `calc(var(--dile-avatar-size) - var(--dile-avatar-font-size-subtract))`, `22px` with the default values.
 * @cssprop [--dile-avatar-font-size-subtract=14px] - Length subtracted from `--dile-avatar-size` to calculate the default font size. It needs a length unit (e.g. `10px`), as it goes into a `calc()`.
 * @cssprop --dile-secondary-color - Theme color used as the background fallback.
 * @cssprop --dile-on-secondary-color - Theme color used as the letter color fallback.
 */
export class DileAvatar extends LitElement {
  static get styles() {
    return css`
      :host {
        display: inline-block;
      }
      div {
        font-family: var(--dile-avatar-font-family, Arial, sans-serif);
        display: inline-block;
        background-repeat: no-repeat;
        background-position: center;
        line-height: var(--dile-avatar-size, 36px);
        width: var(--dile-avatar-size, 36px);
        height: var(--dile-avatar-size, 36px);
        border-radius: var(--dile-avatar-size, 36px);
        background-size: var(--dile-avatar-size, 36px);
        background-color: var(--dile-avatar-background-color, var(--dile-secondary-color, #ddd));
        color: var(--dile-avatar-color, var(--dile-on-secondary-color, #888));
        text-align: center;
        font-size: var(--dile-avatar-font-size, calc(var(--dile-avatar-size, 36px) - var(--dile-avatar-font-size-subtract, 14px)));
        font-weight: bold;
        text-transform: uppercase;
      }
      .initial {
        display: flex;
        align-items: center;
        justify-content: center;
      }
    `;
  }
  static get properties() {
    return {
      /** URL of the user image. When empty, the initial or the default icon is shown. */
      src: { type: String },
      /** Initial letter of the user name, shown when there is no `src`. Only the first character of the string is used. */
      initial: { type: String },
      /** Draws the default user icon in dark (`#303030`) instead of white. Attribute `darkicon`. */
      darkIcon: { type: Boolean },
    };
  }
  constructor() {
    super();
    this.src = "";
    this.initial = "";
  }

  updated(changedProperties) {
    if (changedProperties.has("initial") && typeof this.initial == "string" && this.initial.length > 0) {
      this.initial = this.initial.charAt(0);
    }
  }

  render() {
    return html`
      ${this.src == "" && this.initial != "" && this.initial.length == 1
        ? this.initialTemplate
        : this.imageTemplate
      }
    `;
  }

  /** @private Template of the image (or default icon) avatar. */
  get imageTemplate() {
    return html`<div
        id="img"
        role="img"
        style="background-image: url('${this._asignImage(this.src, this.darkIcon)}');"
      >&nbsp;</div>`;
  }

  /** @private Template of the initial letter avatar. */
  get initialTemplate() {
    return html`<div
        id="img"
        role="img"
        class="initial"
      >${this.initial}</div>`;
  }

  _asignImage(src, isDark) {
    if (src == "" || !src) {
      return this.defaultIcon(isDark);
    }
    return src;
  }

  /**
   * Returns the default user icon as an SVG data URL.
   * @param {boolean} isDark - Draws the icon in dark instead of white.
   * @returns {string} The data URL of the icon.
   */
  defaultIcon(isDark) {
    return `data:image/svg+xml;utf8,<svg style="fill:%23${isDark ? '303030' : 'fff'};" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/><path d="M0 0h24v24H0z" fill="none"/></svg>`;
  }
}
