import { html, css, LitElement } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import '../../icon/icon.js';

/**
 * Icon that works as an on/off switch: clicking it toggles `active`, which changes its color.
 * It is a toggle button (`aria-pressed`), also usable with the keyboard. Set `accessibleLabel` to name it.
 *
 * @fires dile-icon-switch-changed - When the user clicks the icon or activates it with the keyboard. Bubbles and is composed. `detail`: `{ active, name }`: the new `active` state and the `name` of the switch.
 * @cssprop [--dile-icon-switch-inactive-color=#888] - Color of the icon when not active.
 * @cssprop [--dile-icon-switch-active-color=#7BB93D] - Color of the icon when active.
 * @cssprop [--dile-icon-size=24px] - Size of the icon (from `dile-icon`).
 */
export class DileIconSwitch extends LitElement {
  static get properties() {
    return {
      /**
       * Icon to show: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template (e.g. from `@dile/icons`).
       * @type {string|import('lit').TemplateResult}
       */
      icon: { type: String },
      /** Whether the switch is on. Reflected. */
      active: { 
        type: Boolean,
        reflect: true,
      },
      /** Name of the switch, sent in the `dile-icon-switch-changed` event. */
      name: { type: String },
      /** Accessible name of the button, for screen readers. Defaults to `name`. */
      accessibleLabel: { type: String },
    };
  }

  static get styles() {
    return [
      css`
        :host {
          display: inline-block;
        }
        dile-icon {
          --dile-icon-color: var(--dile-icon-switch-inactive-color, #888);
        }
        :host([active]) dile-icon{
          --dile-icon-color: var(--dile-icon-switch-active-color, #7BB93D);
        }
        .flex {
          display: flex;
          align-items: center;
        }
        button {
          display: flex;
          padding: 0;
          border: none;
          background: none;
          cursor: pointer;
        }
    `];
  }

  render() {
    return html`
      <div class="flex">
        <button
          type="button"
          aria-pressed="${this.active ? 'true' : 'false'}"
          aria-label="${ifDefined(this.accessibleLabel || this.name || undefined)}"
          @click=${this.clickHandler}
        >
          <dile-icon .icon="${this.icon}"></dile-icon>
        </button>
      </div>
    `;
  }

  /**
   * Handles the click on the button: toggles `active` and dispatches `dile-icon-switch-changed`.
   * @private
   */
  clickHandler() {
    this.active = ! this.active;
    this.dispatchEvent(new CustomEvent('dile-icon-switch-changed', {
      bubbles: true,
      composed: true,
      detail: {
        active: this.active,
        name: this.name,
      }
    }));
  }
}
