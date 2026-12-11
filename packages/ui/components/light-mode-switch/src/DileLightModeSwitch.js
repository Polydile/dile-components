import { LitElement, html, css } from "lit";
import { darkModeIcon, lightModeIcon } from '../../../lib/icons/icons.js';
import { dileText } from '../../../lib/language/texts.js';
import '../../switch/switch.js';
import '../../icon/icon.js';

/**
 * Switch with an icon to toggle between light and dark themes. It adds or removes
 * `darkModeClass` on the `<html>` element and stores the choice in `localStorage`
 * (key `dile_light_mode_switch_state`).
 *
 * The initial `darkMode` comes from the stored choice; when there is none, from whether
 * `<html>` already has the `darkModeClass` class (checked when the element is connected, so a
 * custom `darkmodeclass` attribute is taken into account).
 *
 * @fires dile-light-mode-changed - When `darkMode` changes, also on the first render. `detail`: `{ darkMode, syncName }`: the new `darkMode` state and the `syncName` of the switch. Bubbles and is composed; other switches with the same `syncName` listen to it on `document` to stay in sync.
 * @cssprop [--dile-light-mode-switch-light-state-color=#303030] - Switch knob color in light mode.
 * @cssprop [--dile-light-mode-switch-dark-state-color=#e5e5e5] - Switch knob color in dark mode.
 * @cssprop [--dile-light-mode-switch-light-state-bar-color=#dddddd] - Switch bar color in light mode.
 * @cssprop [--dile-light-mode-switch-dark-state-bar-color=#6c6c6c] - Switch bar color in dark mode.
 * @cssprop [--dile-light-mode-switch-light-state-icon-color=#303030] - Icon color in light mode.
 * @cssprop [--dile-light-mode-switch-dark-state-icon-color=#e5e5e5] - Icon color in dark mode.
 * @cssprop [--dile-light-mode-switch-light-state-focus-color=#3d91e5] - Focus color of the switch in light mode.
 * @cssprop [--dile-light-mode-switch-dark-state-focus-color=#ff9] - Focus color of the switch in dark mode.
 */
export class DileLightModeSwitch extends LitElement {
  static get styles() {
    return css`
      :host {
        display: inline-block;
        --dile-switch-off-state-color: var(--dile-light-mode-switch-light-state-color, #303030);
        --dile-switch-on-state-color: var(--dile-light-mode-switch-dark-state-color, #e5e5e5);
        --dile-switch-bar-color: var(--dile-light-mode-switch-light-state-bar-color, #dddddd);
        --dile-icon-color: var(--dile-light-mode-switch-light-state-icon-color, #303030);
        --dile-switch-off-focus-color: var(--dile-light-mode-switch-light-state-focus-color, #3d91e5);
      }
      :host([darkMode]) {
        --dile-switch-bar-color: var(--dile-light-mode-switch-dark-state-bar-color, #6c6c6c);
        --dile-icon-color: var(--dile-light-mode-switch-dark-state-icon-color, #e5e5e5);
        --dile-switch-on-focus-color: var(--dile-light-mode-switch-dark-state-focus-color, #ff9);
      }

      section {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
      dile-icon {
        cursor: pointer;
      }
    `;
  }
  static get properties() {
    return {
      /** Class toggled on `document.documentElement` when the dark mode is active. */
      darkModeClass: { type: String },
      /** Whether the dark mode is active. Reflected as an attribute. */
      darkMode: { type: Boolean, reflect: true },
      /** Synchronizes several switches on the page: the ones with the same non-empty `syncName` share the state. */
      syncName: { type: String },
      /** Accessible name of the switch, which is on in dark mode. Default: "Dark mode", translated to the language of the element (see `DILE_TEXTS`). Attribute `accessiblelabel`. */
      accessibleLabel: { type: String },
    };
  }

  /**
   * Handles `dile-light-mode-changed` events on `document` and copies the state of switches with the same `syncName`.
   * @private
   */
  sync(e) {
    if(e.detail.syncName && e.detail.syncName == this.syncName && this.darkMode != e.detail.darkMode) {
      this.darkMode = e.detail.darkMode;
    }
  }
  
  constructor() {
    super();
    this.darkModeClass = "dark-theme";
    const storedMode = localStorage.getItem("dile_light_mode_switch_state");
    if (storedMode === "dark") {
      this.darkMode = true;
    } else if (storedMode === "light") {
      this.darkMode = false;
    } else {
      /**
       * Whether the initial `darkMode` still has to be read from the class of `<html>`. It is done in
       * `connectedCallback()`, once the `darkmodeclass` attribute has been applied.
       * @private
       */
      this._readDarkModeFromClass = true;
    }
    /**
     * Bound `sync()` listener added to `document`.
     * @private
     */
    this.syncHandler = this.sync.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    if (this._readDarkModeFromClass) {
      this._readDarkModeFromClass = false;
      if (this.darkMode === undefined) {
        this.darkMode = document.documentElement.classList.contains(this.darkModeClass);
      }
    }
    document.addEventListener('dile-light-mode-changed', this.syncHandler);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('dile-light-mode-changed', this.syncHandler);
  }

  updated(changedProperties) {
    if(changedProperties.has('darkMode')) {
      if(this.darkMode) {
        document.documentElement.classList.add(this.darkModeClass);
        localStorage.setItem("dile_light_mode_switch_state", "dark");
      } else {
        document.documentElement.classList.remove(this.darkModeClass);
        localStorage.setItem("dile_light_mode_switch_state", "light");
      }
      this.dispatchEvent(new CustomEvent('dile-light-mode-changed', { 
        bubbles: true,
        composed: true,
        detail: { 
          darkMode: this.darkMode,
          syncName: this.syncName
        }
      }));
    }
  }

  render() {
    return html`
      <section>
        <dile-icon .icon="${this.darkMode ? darkModeIcon : lightModeIcon}" @click=${this.toggle}></dile-icon>
        <dile-switch
          ?checked="${this.darkMode}"
          .accessibleLabel=${this.accessibleLabel || dileText(this, 'lightModeSwitch.label')}
          @element-changed=${this.change}
        ></dile-switch>
      </section>
    `;
  }

  /**
   * Handles the `element-changed` of the inner switch.
   * @private
   */
  change(e) {
    this.darkMode = e.detail.value;
  } 

  /** Toggles between light and dark mode. */
  toggle() {
    this.darkMode = !this.darkMode;
  }
}
