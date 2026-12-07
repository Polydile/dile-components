import { LitElement, html, css } from 'lit';
import { DileInput } from '../../input/index.js';
import '@dile/iconlib/lucide-icons/eye.js';
import '@dile/iconlib/lucide-icons/eye-off.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Password form field. It extends `dile-input` (same properties, events, slots and styles) with a
 * password input and an optional button to show / hide the password.
 *
 * @fires dile-password-visibility-changed - When the user clicks the show / hide button. `detail`: `{ visible }`: `true` when the password is now visible. Bubbles and is composed.
 * @fires password-visibility-changed - Deprecated: same as `dile-password-visibility-changed`, dispatched too during 4.x. Removed in the next major version.
 * @cssprop --dile-password-toggle-padding - Padding of the toggle button. Defaults to `--dile-input-padding`, then `5px`.
 * @cssprop [--dile-password-toggle-margin=0 5px] - Margin of the toggle button.
 * @cssprop --dile-password-toggle-color - Color of the toggle icon. Defaults to `--dile-input-color`, then `#303030`.
 * @cssprop [--dile-password-toggle-icon-size=20px] - Size of the toggle icon.
 * @cssprop [--dile-password-toggle-width=32px] - Width of the toggle button.
 * @cssprop [--dile-password-toggle-height=32px] - Height of the toggle button.
 * @cssprop --dile-password-toggle-border-radius - Border radius of the toggle button. Defaults to `--dile-input-border-radius`, then `5px`.
 * @cssprop [--dile-password-toggle-transition=background-color 0.2s] - Transition of the toggle button.
 * @cssprop [--dile-password-toggle-hover-bg=rgba(0, 0, 0, 0.05)] - Background of the toggle button on hover.
 * @cssprop [--dile-password-toggle-active-bg=rgba(0, 0, 0, 0.1)] - Background of the toggle button while pressed.
 */
export class DilePassword extends DileInput {

  static get properties() {
    return {
      ...super.properties,
      /** Shows a button to toggle the password visibility. Attribute: `showpasswordtoggle`. */
      showPasswordToggle: { type: Boolean },
      /** Whether the password is shown as plain text. Attribute: `passwordvisible`. */
      passwordVisible: { type: Boolean },
      /** Accessible name of the toggle button while the password is hidden. Default: "Show password", translated to the language of the element. Attribute `showpasswordlabel`. */
      showPasswordLabel: { type: String },
      /** Accessible name of the toggle button while the password is shown. Default: "Hide password", translated to the language of the element. Attribute `hidepasswordlabel`. */
      hidePasswordLabel: { type: String },
    };
  }

  static get styles() {
    return [
      ...super.styles,
      css`
        .password-toggle-btn {
          background: none;
          border: none;
          cursor: pointer;
          padding: var(--dile-password-toggle-padding, var(--dile-input-padding, 5px));
          margin: var(--dile-password-toggle-margin, 0 5px);
          color: var(--dile-password-toggle-color, var(--dile-input-color, #303030));
          display: flex;
          align-items: center;
          justify-content: center;
          width: var(--dile-password-toggle-width, 32px);
          height: var(--dile-password-toggle-height, 32px);
          border-radius: var(--dile-password-toggle-border-radius, var(--dile-input-border-radius, 5px));
          transition: var(--dile-password-toggle-transition, background-color 0.2s);
        }
        .password-toggle-btn:hover {
          background-color: var(--dile-password-toggle-hover-bg, rgba(0, 0, 0, 0.05));
        }
        .password-toggle-btn:active {
          background-color: var(--dile-password-toggle-active-bg, rgba(0, 0, 0, 0.1));
        }
        .password-toggle-btn:disabled {
          cursor: not-allowed;
          opacity: 0.5;
        }
        .password-toggle-btn dile-lucide-icon-eye,
        .password-toggle-btn dile-lucide-icon-eye-off {
          --dile-icon-color: var(--dile-password-toggle-color, var(--dile-input-color, #303030));
          --dile-icon-size: var(--dile-password-toggle-icon-size, 20px);
        }
      `
    ];
  }

  constructor() {
    super();
    this.showPasswordToggle = false;
    this.passwordVisible = false;
  }

  get inputType() {
    return this.passwordVisible ? 'text' : 'password';
  }

  get fieldEndTemplate() {
    if (!this.showPasswordToggle) {
      return '';
    }
    return html`<button
      class="password-toggle-btn"
      type="button"
      @click="${this._togglePasswordVisibility}"
      ?disabled="${this.isDisabled}"
      aria-label="${this.passwordVisible
        ? (this.hidePasswordLabel ?? dileText(this, 'password.hide'))
        : (this.showPasswordLabel ?? dileText(this, 'password.show'))}"
    >
      ${this.passwordVisible
        ? html`<dile-lucide-icon-eye></dile-lucide-icon-eye>`
        : html`<dile-lucide-icon-eye-off></dile-lucide-icon-eye-off>`
      }
    </button>`;
  }

  _togglePasswordVisibility() {
    this.passwordVisible = !this.passwordVisible;
    for (const name of ['dile-password-visibility-changed', 'password-visibility-changed']) {
      // 'password-visibility-changed' is the deprecated name, dispatched too during 4.x.
      this.dispatchEvent(new CustomEvent(name, {
        bubbles: true,
        composed: true,
        detail: {
          visible: this.passwordVisible,
        }
      }));
    }
  }

}
