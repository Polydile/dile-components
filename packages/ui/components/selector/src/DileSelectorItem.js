import { html, css, LitElement } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { DileSelectableItem } from "../../../mixins/selectable/index.js";
import { opensElsewhere } from "../../../lib/link/link.js";
import '@dile/iconlib/dile-iconlib.js';

/**
 * Option of `dile-selector` and `dile-selector-overlay`. It renders a button (or a link, with
 * `href`) with an optional icon and the slotted text, and asks for its selection when activated.
 *
 * @slot - The text of the option.
 * @cssprop [--dile-selector-padding-y=0.2rem] - Top and bottom padding of the option.
 * @cssprop [--dile-selector-padding-x=0.5rem] - Left and right padding of the option.
 * @cssprop [--dile-selector-background-color=transparent] - Background color of the option.
 * @cssprop --dile-selector-text-color - Text color of the option. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop --dile-on-background-color - Theme color used as fallback of `--dile-selector-text-color`.
 * @cssprop [--dile-selector-selected-background-color=#039be5] - Background color of the selected option.
 * @cssprop [--dile-selector-selected-text-color=#fff] - Text color of the selected option.
 * @cssprop [--dile-selector-selected-font-weight=normal] - Font weight of the selected option.
 * @cssprop [--dile-selector-selected-border-radius=0] - Border radius of the selected option.
 * @cssprop --dile-selector-icon-color - Color of the icon. Defaults to `--dile-selector-primary-color`, then `#039be5`.
 * @cssprop --dile-selector-primary-color - Fallback of `--dile-selector-icon-color`.
 * @cssprop [--dile-selector-selected-icon-color=#fff] - Color of the icon of the selected option.
 * @cssprop [--dile-selector-icon-size=20px] - Size of the icon.
 * @cssprop [--dile-selector-text-decoration=none] - Text decoration of the option when it is a link (`href`).
 * @cssprop [--dile-selector-focus-ring-width=2px] - Width of the keyboard focus ring.
 * @cssprop [--dile-selector-focus-ring-color=currentColor] - Color of the keyboard focus ring.
 * @cssprop [--dile-selector-focus-ring-offset=-2px] - Offset of the focus ring. Negative values draw it inside the option.
 */
export class DileSelectorItem  extends DileSelectableItem(LitElement) {

  static get styles() {
    return css`
      :host {
        display: block;
        cursor: pointer;
      }
      .item {
        appearance: none;
        box-sizing: border-box;
        width: 100%;
        margin: 0;
        border: 0;
        border-radius: 0;
        font: inherit;
        letter-spacing: inherit;
        word-spacing: inherit;
        text-align: inherit;
        text-transform: inherit;
        cursor: inherit;
        display: flex;
        align-items: center;
        padding-top: var(--dile-selector-padding-y, 0.2rem); 
        padding-bottom: var(--dile-selector-padding-y, 0.2rem); 
        padding-left:  var(--dile-selector-padding-x, 0.5rem); 
        padding-right:  var(--dile-selector-padding-x, 0.5rem); 
        background-color: var(--dile-selector-background-color, transparent);
        color: var(--dile-selector-text-color, var(--dile-on-background-color, #303030));
        transition: all 0.3s ease-in;
      }
      .item:focus-visible {
        outline: var(--dile-selector-focus-ring-width, 2px) solid var(--dile-selector-focus-ring-color, currentColor);
        outline-offset: var(--dile-selector-focus-ring-offset, -2px);
        transition-property: background-color, color;
      }
      .selected {
        background-color: var(--dile-selector-selected-background-color, #039be5);
        color: var(--dile-selector-selected-text-color, #fff);
        font-weight: var(--dile-selector-selected-font-weight, normal);
        border-radius: var(--dile-selector-selected-border-radius, 0);
      }
      .icon {
        margin-right: 0.3rem;
        display: flex;
        align-items: center;
      }
      .icon dile-iconlib {
        --dile-icon-color: var(--dile-selector-icon-color, var(--dile-selector-primary-color, #039be5));
        --dile-icon-size: var(--dile-selector-icon-size, 20px);
      }
      .selected .icon dile-iconlib {
        --dile-icon-color: var(--dile-selector-selected-icon-color, #fff);
      }
      a.item {
        text-decoration: var(--dile-selector-text-decoration, none);
      }
    `;
  }

  static get properties() {
    return {
      /**
       * Icon shown before the text, in the dile-iconlib `"family.name"` format (e.g. `"material.navigate-next"`,
       * `"lucide.house"`). Import the icon module you use; when it is not registered a warning is logged.
       * Up to version 3 it took built-in names (`navigate_next`...) and `iconlibIcon` took this format.
       */
      icon: { type: String },
      /** When set, the option is a link to this URL. Activating it also selects the option, except with a modifier key (Ctrl, Cmd, Shift, Alt). */
      href: { type: String },
      /** ARIA role of the inner control. dile-selector-overlay sets it to "menuitem" */
      itemRole: { type: String },
    };
  }

  constructor() {
    super();
    this.href = '';
  }

  render() {
    const itemClass = `item ${this.selected ? 'selected' : ''}`;
    const ariaCurrent = ifDefined(this.selected ? 'true' : undefined);
    const role = ifDefined(this.itemRole || undefined);
    return this.href == ''
      ? html`<button
          type="button"
          class="${itemClass}"
          role="${role}"
          aria-current="${ariaCurrent}"
          @click="${this.select}"
        >${this.itemTemplate}</button>`
      : html`<a
          href="${this.href}"
          class="${itemClass}"
          role="${role}"
          aria-current="${ariaCurrent}"
          @click="${this._onLinkClick}"
          @keydown="${this._onLinkKeydown}"
        >${this.itemTemplate}</a>`;
  }

  /**
   * Content of the option: the icon and the slot.
   * @protected
   */
  get itemTemplate() {
    return html`
      ${this.icon
        ? html`<span class="icon">${this.renderIconlibIcon(this.icon)}</span>`
        : ''
      }
      <span class="line"><slot></slot></span>
    `;
  }

  _onLinkClick(e) {
    if (!opensElsewhere(e)) {
      this.select();
    }
  }

  // A native link is only activated with Enter
  _onLinkKeydown(e) {
    if (e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) {
        e.currentTarget.click();
      }
    }
  }

  /**
   * Moves the focus to the inner button or link.
   * @param {FocusOptions} [options] - Native focus options.
   */
  focus(options) {
    this.shadowRoot?.querySelector('.item')?.focus(options);
  }

  /**
   * Renders a dile-iconlib icon (`"family.name"`). dile-iconlib warns when the icon module is not
   * imported, and shows the icon as soon as it is.
   * @param {string} icon - Icon string in the `"family.name"` format.
   * @protected
   */
  renderIconlibIcon(icon) {
    return html`<dile-iconlib icon="${icon}" aria-hidden="true"></dile-iconlib>`;
  }

}
