import { LitElement, html, css, svg } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import '@dile/iconlib/dile-iconlib.js';

// Path of the default user icon (24x24 viewBox).
const DEFAULT_ICON_PATH = 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z';

/**
 * Round user avatar that shows, in order of preference, an image, the initials of the user name
 * (one or two letters, see `letters`), an icon of `@dile/iconlib`, or a default user icon. When the
 * image fails to load, the avatar falls back to the initials or the icon.
 *
 * @cssprop [--dile-avatar-size=36px] - Width, height and line height of the avatar.
 * @cssprop --dile-avatar-border-radius - Border radius of the avatar. Defaults to `--dile-avatar-size` (a circle). Use `0` or `8px` for a square avatar.
 * @cssprop --dile-avatar-background-color - Background color. Defaults to `--dile-secondary-color`, then `#ddd`.
 * @cssprop --dile-avatar-color - Color of the initial letter. Defaults to `--dile-on-secondary-color`, then `#888`.
 * @cssprop --dile-avatar-font-family - Font family of the initial letter. Defaults to `Arial, sans-serif`.
 * @cssprop --dile-avatar-font-size - Font size of the initial letter. Defaults to `calc(var(--dile-avatar-size) - var(--dile-avatar-font-size-subtract))`, `22px` with the default values.
 * @cssprop --dile-avatar-two-letters-font-size - Font size of the initials when `letters` is `2`. Defaults to 42% of `--dile-avatar-size`, `15px` with the default size.
 * @cssprop [--dile-avatar-font-size-subtract=14px] - Length subtracted from `--dile-avatar-size` to calculate the default font size. It needs a length unit (e.g. `10px`), as it goes into a `calc()`.
 * @cssprop --dile-avatar-icon-color - Color of the default user icon and the `icon`. Defaults to `#fff`, or `#303030` with `darkicon`.
 * @cssprop --dile-avatar-icon-size - Size of the `icon`. Defaults to 60% of `--dile-avatar-size`. The default user icon always fills the avatar.
 * @cssprop [--dile-avatar-object-fit=cover] - How the image fits the avatar (`cover`, `contain`...).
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
        display: inline-flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        vertical-align: middle;
        line-height: var(--dile-avatar-size, 36px);
        width: var(--dile-avatar-size, 36px);
        height: var(--dile-avatar-size, 36px);
        border-radius: var(--dile-avatar-border-radius, var(--dile-avatar-size, 36px));
        background-color: var(--dile-avatar-background-color, var(--dile-secondary-color, #ddd));
        color: var(--dile-avatar-color, var(--dile-on-secondary-color, #888));
        font-size: var(--dile-avatar-font-size, calc(var(--dile-avatar-size, 36px) - var(--dile-avatar-font-size-subtract, 14px)));
        font-weight: bold;
        text-transform: uppercase;
        --dile-icon-color: var(--dile-avatar-icon-color, #fff);
        --dile-icon-size: var(--dile-avatar-icon-size, calc(var(--dile-avatar-size, 36px) * 0.6));
      }
      .initial.two-letters {
        font-size: var(--dile-avatar-two-letters-font-size, calc(var(--dile-avatar-size, 36px) * 0.42));
        letter-spacing: -0.02em;
      }
      :host([darkicon]) div {
        --dile-icon-color: var(--dile-avatar-icon-color, #303030);
      }
      img {
        width: 100%;
        height: 100%;
        object-fit: var(--dile-avatar-object-fit, cover);
        display: block;
      }
      svg.default-icon {
        width: 100%;
        height: 100%;
        display: block;
        fill: var(--dile-icon-color);
      }
      dile-iconlib {
        display: flex;
      }
    `;
  }
  static get properties() {
    return {
      /** URL of the user image. When empty, or when it fails to load, the initial or the icon is shown. */
      src: { type: String },
      /**
       * User name (or its initials) shown when there is no `src`. The avatar displays its first letter, or
       * two letters when `letters` is `2`.
       */
      initial: { type: String },
      /**
       * Number of letters displayed from `initial`: `1` (default) or `2`. With `2`, the letters are the first
       * letter of the first and the last word (`"Ana María López"` → `AL`), or the first two letters when
       * `initial` is a single word (`"Ana"` → `AN`). The font size is reduced to fit them.
       */
      letters: { type: Number },
      /**
       * Icon shown when there is no image nor initial, in the dile-iconlib `"family.name"` format (e.g. `"lucide.user"`).
       * The glyph must be imported separately. When empty, the default user icon is shown.
       */
      icon: { type: String },
      /** Accessible name of the avatar (e.g. the user name). Without it, the avatar is an unnamed image. */
      alt: { type: String },
      /** Draws the default user icon and the `icon` in dark (`#303030`) instead of white. Attribute `darkicon`. */
      darkIcon: { type: Boolean, reflect: true, attribute: 'darkicon' },
      _imageError: { state: true },
    };
  }
  constructor() {
    super();
    this.src = "";
    this.initial = "";
    this.letters = 1;
    this.icon = "";
    this.darkIcon = false;
    this._imageError = false;
  }

  willUpdate(changedProperties) {
    if (changedProperties.has("src")) {
      this._imageError = false;
    }
  }

  render() {
    return html`<div
        id="img"
        role="img"
        class="${this._mode}${this._mode === 'initial' && Array.from(this._initials).length > 1 ? ' two-letters' : ''}"
        aria-label=${ifDefined(this.alt || undefined)}
      >${this._content}</div>`;
  }

  /** @private Kind of content displayed: `image`, `initial`, `icon` or `default-icon`. */
  get _mode() {
    if (this.src && !this._imageError) return 'image';
    if (this._initials) return 'initial';
    if (this.icon) return 'icon';
    return 'default-icon';
  }

  /** @private Content of the avatar for the current mode. */
  get _content() {
    switch (this._mode) {
      case 'image':
        return html`<img src=${this.src} alt="" @error=${this._onImageError}>`;
      case 'initial':
        return this._initials;
      case 'icon':
        return html`<dile-iconlib icon=${this.icon}></dile-iconlib>`;
      default:
        return svg`<svg class="default-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path d=${DEFAULT_ICON_PATH}/></svg>`;
    }
  }

  /** @private Letters displayed from `initial`, according to `letters`. */
  get _initials() {
    const text = typeof this.initial === 'string' ? this.initial.trim() : '';
    if (!text) return '';
    const chars = (word) => Array.from(word);
    if (Number(this.letters) !== 2) return chars(text)[0];
    const words = text.split(/\s+/);
    if (words.length > 1) {
      return chars(words[0])[0] + chars(words[words.length - 1])[0];
    }
    return chars(text).slice(0, 2).join('');
  }

  /** @private */
  _onImageError() {
    this._imageError = true;
  }

  /**
   * Returns the default user icon as an SVG data URL.
   * @param {boolean} isDark - Draws the icon in dark instead of white.
   * @returns {string} The data URL of the icon.
   */
  defaultIcon(isDark) {
    return `data:image/svg+xml;utf8,<svg style="fill:%23${isDark ? '303030' : 'fff'};" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="${DEFAULT_ICON_PATH}"/><path d="M0 0h24v24H0z" fill="none"/></svg>`;
  }
}
