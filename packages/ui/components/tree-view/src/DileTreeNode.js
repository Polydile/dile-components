import { LitElement, css } from 'lit';

/**
 * Declarative description of a tree node. It renders nothing (its shadow root
 * has no slot, so nested nodes stay hidden): `dile-tree-view` reads these
 * elements, nested to any depth, and turns them into its node data.
 *
 * Attributes: value, label, icon, expanded-icon, badge, disabled, expanded,
 * lazy and branch (an empty branch with no child nodes).
 */
export class DileTreeNode extends LitElement {
  static get styles() {
    return css`
      :host {
        display: none;
      }
    `;
  }
}
