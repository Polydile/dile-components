import { html, css, LitElement } from "lit";
import { DileSelectable }  from "../../../mixins/selectable/index.js";

/**
 * Vertical list of selectable options (usually `dile-selector-item` elements) where one is
 * selected at a time, by index or by attribute (`attrForSelected`). It can be linked with other
 * selectors or `dile-pages` through `selectorId`, and with the URL hash (`hashSelection`).
 * All its API comes from the `DileSelectable` mixin.
 */
export class DileSelector extends DileSelectable(LitElement) {
  static get styles() {
    return css`
      :host {
        display: block;
      }
    `;
  }
}
