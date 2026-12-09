import { html, css, LitElement } from "lit";
import { DileSelectableItem } from "../../../mixins/selectable/index.js";

/**
 * Box option of `dile-box-selector`: shows its `label` and asks for its selection on click.
 *
 * @cssprop [--dile-box-selector-item-background-color=var(--dile-primary-color, #fff)] - Background color of the box.
 * @cssprop [--dile-box-selector-item-color=var(--dile-on-primary-color, #303030)] - Text color of the box.
 * @cssprop [--dile-box-selector-item-border=var(--dile-box-selector-item-border-width, 1px) solid var(--dile-primary-dark-color, #ccc)] - Border of the box (the whole `border` shorthand).
 * @cssprop [--dile-box-selector-item-border-width=1px] - Border width of the box, when `--dile-box-selector-item-border` is not set.
 * @cssprop [--dile-primary-color=#fff] - Background color of the box, when `--dile-box-selector-item-background-color` is not set.
 * @cssprop [--dile-on-primary-color=#303030] - Text color of the box, when `--dile-box-selector-item-color` is not set.
 * @cssprop [--dile-primary-dark-color=#ccc] - Border color of the box, when `--dile-box-selector-item-border` is not set.
 * @cssprop [--dile-box-selector-item-border-radius=0.5rem] - Border radius of the box.
 * @cssprop [--dile-box-selector-item-padding=0.8rem] - Padding of the box.
 * @cssprop [--dile-box-selector-item-text-align=center] - Text alignment of the label.
 * @cssprop [--dile-box-selector-item-font-weight=normal] - Font weight of the label.
 */
export class DileBoxSelectorItem extends DileSelectableItem(LitElement) {

  static get styles() {
    return css`
      :host {
        cursor: pointer;
        background-color: var(--dile-box-selector-item-background-color, var(--dile-primary-color, #fff));
        color: var(--dile-box-selector-item-color, var(--dile-on-primary-color, #303030));
        border: var(--dile-box-selector-item-border, var(--dile-box-selector-item-border-width, 1px) solid var(--dile-primary-dark-color, #ccc));
        border-radius: var(--dile-box-selector-item-border-radius, 0.5rem);
        padding: var(--dile-box-selector-item-padding, 0.8rem);
        text-align: var(--dile-box-selector-item-text-align, center);
        font-weight: var(--dile-box-selector-item-font-weight, normal);
        display: flex;
        align-items: center;
        justify-content: center;
      }
    `;
  }

  static get properties() {
    return {
      /** Text shown in the box. */
      label: { type: String },
    };
  }

  constructor() {
    super();
    this.label = '';
    /** @private */
    this.onClick = this.select.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('click', this.onClick);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('click', this.onClick);
  }

  render() {
    return html`
        ${this.label}
    `;
  }

}