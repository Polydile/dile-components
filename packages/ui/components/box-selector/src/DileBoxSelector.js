import { html, css, LitElement } from "lit";
import { DileSelectable } from "../../../mixins/selectable/index.js";

/**
 * Selector of options shown as boxes (`dile-box-selector-item`), used e.g. to present the
 * available actions in `dile-crud-single`. All its API comes from the `DileSelectable` mixin.
 */
export class DileBoxSelector extends DileSelectable(LitElement) {
  static get styles() {
    return css`
      :host {
        display: block;
      }
    `;
  }
}

