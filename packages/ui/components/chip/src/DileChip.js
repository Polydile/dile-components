import { LitElement, html, css } from 'lit';
import '@dile/iconlib/material-icons/clear.js';
import '@dile/ui/components/icon/icon.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Chip (tag) with a text and an action icon button, usually to remove it. The button is activated
 * by click, Enter, Space, Delete or Backspace, and its accessible name is `iconLabel` plus the chip text.
 *
 * @fires dile-chip-icon-click - When the user activates the icon button. `detail`: `{ name }`: the `name` of the chip. Bubbles and is composed.
 * @slot - Default slot: the text of the chip.
 * @cssprop [--dile-chip-padding-x=0.5rem] - Horizontal padding.
 * @cssprop [--dile-chip-padding-y=0.3rem] - Vertical padding.
 * @cssprop [--dile-chip-background-color=#e5e5e5] - Background color.
 * @cssprop [--dile-chip-border-radius=0] - Border radius.
 * @cssprop [--dile-chip-font-size=1rem] - Font size of the text.
 * @cssprop [--dile-chip-font-weight=bold] - Font weight of the text.
 * @cssprop [--dile-chip-text-color=#303030] - Color of the text.
 * @cssprop [--dile-chip-icon-color=#303030] - Color of the icon.
 * @cssprop [--dile-chip-icon-size=16px] - Size of the icon.
 * @cssprop [--dile-chip-icon-separation=20px] - Space between the text and the icon.
 * @cssprop [--dile-chip-icon-hover-color=#d06060] - Color of the icon on hover and keyboard focus.
 * @cssprop --dile-chip-focus-outline-color - Focus outline color of the icon button. Defaults to `--dile-primary-color`, then `#1a73e8`.
 * @cssprop --dile-primary-color - Theme color used as the focus outline fallback.
 * @csspart button - The native button of the action icon.
 */
export class DileChip  extends LitElement {

  static get styles() {
    return css`
      :host {
        display: inline-block;
      }
      div {
        display: flex;
        align-items: center;
        background-color: var(--dile-chip-background-color, #e5e5e5);
        padding-right: var(--dile-chip-padding-x, 0.5rem);
        padding-left: var(--dile-chip-padding-x, 0.5rem);
        padding-top: var(--dile-chip-padding-y, 0.3rem);
        padding-bottom: var(--dile-chip-padding-y, 0.3rem);
        border-radius: var(--dile-chip-border-radius, 0);
      }
      .text {
        font-size: var(--dile-chip-font-size, 1rem);
        font-weight: var(--dile-chip-font-weight, bold);
        color: var(--dile-chip-text-color, #303030);
        display: inline-block;
        margin-right: var(--dile-chip-icon-separation, 20px);
      }
      button {
        all: unset;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        /* Enlarge the hit area (WCAG 2.5.8) without changing the visual size */
        padding: 4px;
        margin: -4px;
        min-width: 24px;
        min-height: 24px;
        border-radius: 4px;
        cursor: pointer;
        --dile-icon-color: var(--dile-chip-icon-color, #303030);
        --dile-icon-size: var(--dile-chip-icon-size, 16px);
        -webkit-tap-highlight-color: transparent;
      }
      button:hover,
      button:focus-visible {
        --dile-icon-color: var(--dile-chip-icon-hover-color, #d06060);
      }
      button:focus-visible {
        outline: 2px solid var(--dile-chip-focus-outline-color, var(--dile-primary-color, #1a73e8));
        outline-offset: 0;
      }
      .action-label {
        display: none;
      }
    `;
  }

  static get properties() {
    return {
      /** Name of the chip. Not shown; it identifies the chip in the `dile-chip-icon-click` event. */
      name: { type: String },
      /**
       * Icon of the action button: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template. Default: `"material.clear"`.
       * @type {string|import('lit').TemplateResult}
       */
      icon: { type: String },
      /** Text describing the icon action, used in the accessible name of the button (e.g. `"Remove"`). Default: "Remove", translated to the language of the element (see `DILE_TEXTS`). */
      iconLabel: { type: String, attribute: 'icon-label' },
    };
  }

  constructor() {
    super();
    /** @type {string|import('lit').TemplateResult} */
    this.icon = 'material.clear';
  }

  render() {
    return html`
      <div>
        <span class="text" id="text"><slot></slot></span>
        <span class="action-label" id="action">${(this.iconLabel ?? dileText(this, 'chip.remove'))}</span>
        <button
          type="button"
          part="button"
          aria-labelledby="action text"
          @click="${this.doClick}"
          @keydown="${this.onKeyDown}"
        >
          <dile-icon .icon="${this.icon}" aria-hidden="true"></dile-icon>
        </button>
      </div>
    `;
  }

  /** @private Activates the button with Delete or Backspace. */
  onKeyDown(e) {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      this.doClick();
    }
  }

  /**
   * Moves the focus to the action button of the chip.
   * @param {FocusOptions} [options] - Native focus options.
   */
  focus(options) {
    this.shadowRoot?.querySelector('button')?.focus(options);
  }

  /** Dispatches `dile-chip-icon-click`, as if the user activated the icon button. */
  doClick() {
    this.dispatchEvent(new CustomEvent('dile-chip-icon-click', {
      bubbles: true,
      composed: true,
      detail: {
          name: this.name,
      }
    }));
  }
}
