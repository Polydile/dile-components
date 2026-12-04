import { LitElement, css } from 'lit';

/**
 * Declarative description of a tree node. It renders nothing (its shadow root
 * has no slot, so nested nodes stay hidden): `dile-tree-view` reads these
 * elements, nested to any depth, and turns them into its node data.
 *
 * @attr value - Unique identifier of the node. Without it, a position path like `"0.2"` is used.
 * @attr label - Text of the node. Defaults to `value`.
 * @attr icon - Icon in the dile-iconlib `"family.name"` format.
 * @attr expanded-icon - Icon shown while the branch is expanded.
 * @attr badge - Short status text shown after the label.
 * @attr disabled - The node can be focused but not selected, expanded or collapsed.
 * @attr expanded - The branch starts expanded.
 * @attr lazy - Branch whose children are loaded on demand the first time it is expanded.
 * @attr branch - Declares an empty branch (a node with no child nodes that is still a branch).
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
