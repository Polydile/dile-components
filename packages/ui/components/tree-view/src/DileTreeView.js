import { LitElement, html, css, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import '@dile/iconlib/dile-iconlib.js';
import '@dile/iconlib/lucide-icons/chevron-right.js';
import '@dile/iconlib/lucide-icons/grip-vertical.js';
import '../../spinner/spinner-icon.js';
import { startPointerDrag } from '../../../lib/drag/pointerDrag.js';
import { DileNativeValidity, DileEmitChange } from '../../../mixins/form/index.js';
import '../../input/input-message.js';
import { labelStyles } from '../../input/index.js';
import { dileText } from '../../../lib/language/texts.js';

const NODE_TAG = 'dile-tree-node';
const TYPEAHEAD_TIMEOUT = 500;
const DRAG_THRESHOLD = 4;
const AUTO_EXPAND_DELAY = 700;

/** Default text announced to screen readers after a node is moved. */
const defaultReorderMessage = ({ label, position, size, parentLabel }) =>
  `${label}, position ${position} of ${size}${parentLabel ? ` in ${parentLabel}` : ''}`;

/** Converts a comma separated attribute into an array of strings. */
const listConverter = {
  fromAttribute(value) {
    if (value === null || value === undefined) return [];
    return value.split(',').map((item) => item.trim()).filter((item) => item !== '');
  },
  toAttribute(value) {
    return Array.isArray(value) ? value.join(',') : value;
  },
};

const isEmptyValue = (value) => value === undefined || value === null || value === '';

/**
 * Tree view for hierarchical data, following the WAI-ARIA APG tree view pattern.
 *
 * Nodes come from the `items` property (an array of node objects) or, when
 * `items` is not set, from nested `<dile-tree-node>` child elements. Both sources
 * are turned into the same internal model, so there is a single source of truth
 * at any time: `items` when it is set, the markup otherwise.
 *
 * Node object: `{ value, label, icon, expandedIcon, badge, disabled, expanded,
 * lazy, children }`.
 *
 * Labels that don't fit are cut with an ellipsis and show their full text as a tooltip on hover. With
 * `dir="rtl"` on the tree or an ancestor, Right and Left swap their actions and the chevrons are mirrored.
 *
 * It is a form field: with a `name`, the selected value is sent by native forms
 * (one entry per value in multiple mode) and works with `DileForm` (`required`,
 * `errored`, `message`, `element-changed`).
 *
 * @fires dile-tree-view-selection-changed - When the selection changes, by the user or `select()`. `detail`: `{ value, node, selected, selectedNodes }`: the new `value` of the tree, the node object, whether `node` is now selected and the node objects of all the selected nodes. Bubbles and is composed.
 * @fires dile-tree-view-expanded-changed - When a branch is expanded or collapsed by the user, `expand()`, `collapse()` or `toggle()` (not by `expandAll()` / `collapseAll()`). `detail`: `{ value, node, expanded, expandedValues }`: the value and node object of the branch, whether it is now expanded and the values of all the expanded branches. Bubbles and is composed.
 * @fires element-changed - When the value changes after the first render: by the user, `select()`, a form reset or setting `value`. `detail`: `{ name, value }`. Bubbles and is composed. Used by `DileForm`.
 * @fires dile-tree-view-load - When a lazy branch needs its children. `detail`: `{ value, node }`: the value and node object of the branch. Bubbles and is composed.
 * @fires dile-tree-view-load-error - When `loadChildren` rejects (the branch collapses). `detail`: `{ value, node, error }`: the value and node object of the branch and the error. Bubbles and is composed.
 * @fires dile-tree-view-move - With `sortable-mode="tree"`, when the user moves a node, to another position, branch or level, dragging its handle or with Alt + arrows. The tree does not change its data: update `items` (`moveTreeNodeTo()` helper) or move the `dile-tree-node` element. `detail`: `{ value, node, fromParentValue, fromParentNode, fromIndex, toParentValue, toParentNode, toIndex }`: the moved node, its old parent (`null` values for the root level) and index, and its new parent and index (counted without the node). Bubbles and is composed.
 * @fires dile-tree-view-reorder - With `sortable-mode="siblings"` (default), when the user moves a node among its siblings in a `sortable` tree, dragging its handle or with Alt+Up / Alt+Down. The tree does not change its data: update `items` (`moveTreeNode()` helper) or move the `dile-tree-node` element. `detail`: `{ value, node, parentValue, parentNode, from, to }`: the value and node object of the moved node, the value and node object of its parent (`null` for root nodes) and its old and new index among its siblings. Bubbles and is composed.
 * @csspart tree - The `role="tree"` list.
 * @csspart field-label - The visible label shown above the tree.
 * @csspart row - The row of each node.
 * @csspart row-selected - The row of each selected node (in addition to `row`).
 * @csspart icon - The icon of a node.
 * @csspart label - The label of a node.
 * @csspart badge - The badge of a node.
 * @csspart empty-branch - The text shown inside an expanded branch without children.
 * @csspart empty - The text shown when the tree has no nodes.
 * @csspart loading - The spinner and text shown while `loading`.
 * @csspart handle - The drag handle of each row in a `sortable` tree.
 * @csspart drop-indicator - The line that shows where a dragged node will be dropped.
 * @csspart container - The box of the tree (border, background and padding), outlined when `errored`.
 * @cssprop [--dile-tree-view-font-size=1rem] - Font size.
 * @cssprop --dile-tree-view-text-color - Text color. Defaults to `--dile-on-background-color`, then the inherited color.
 * @cssprop [--dile-tree-view-background-color=transparent] - Background color of the box of the tree (the `container` part: the label and the message are outside it).
 * @cssprop [--dile-tree-view-border=none] - Border of the box of the tree.
 * @cssprop [--dile-tree-view-border-radius=0] - Border radius of the box of the tree.
 * @cssprop [--dile-tree-view-padding=0] - Padding of the box of the tree.
 * @cssprop [--dile-tree-view-indent=1.25rem] - Indentation per level.
 * @cssprop [--dile-tree-view-row-gap=0.4rem] - Gap between the parts of a row.
 * @cssprop [--dile-tree-view-row-min-height=2rem] - Minimum height of a row.
 * @cssprop [--dile-tree-view-row-padding-x=0.5rem] - Horizontal padding of a row.
 * @cssprop [--dile-tree-view-row-padding-y=0.25rem] - Vertical padding of a row.
 * @cssprop [--dile-tree-view-row-border-radius=6px] - Border radius of a row.
 * @cssprop --dile-tree-view-hover-background-color - Background of a row on hover. Defaults to `--dile-on-background-color` at 10% (gray at 10% without a theme).
 * @cssprop --dile-tree-view-focus-ring-color - Color of the focus outline. Defaults to `--dile-link-color`, then `#12c9e9`.
 * @cssprop --dile-tree-view-selected-background-color - Background of a selected row. Defaults to `--dile-primary-color`, then `rgba(2, 132, 199, 0.18)`.
 * @cssprop --dile-tree-view-selected-text-color - Text color of a selected row. Defaults to `--dile-on-primary-color`, then the inherited color.
 * @cssprop --dile-tree-view-selected-border-radius - Border radius of a selected row. Defaults to `--dile-tree-view-row-border-radius`, then `6px`.
 * @cssprop --dile-tree-view-selected-indicator-color - Color of the start bar of a selected row (visible only when `--dile-tree-view-selected-indicator-width` is set). Defaults to `--dile-secondary-color`, then `#0284c7`.
 * @cssprop [--dile-tree-view-selected-indicator-width=0px] - Width of the start bar of a selected row. Set it (e.g. `3px`) to show the bar.
 * @cssprop [--dile-tree-view-selected-font-weight=600] - Font weight of a selected row.
 * @cssprop [--dile-tree-view-icon-size=1.15rem] - Size of the node icons.
 * @cssprop [--dile-tree-view-icon-color=currentColor] - Color of the node icons (the text color by default).
 * @cssprop --dile-tree-view-selected-icon-color - Color of the node icons on selected rows. Defaults to `--dile-tree-view-icon-color`, then the text color of the row.
 * @cssprop [--dile-tree-view-toggle-size=1.25rem] - Size of the expand / collapse toggle box.
 * @cssprop [--dile-tree-view-toggle-icon-size=1rem] - Size of the chevron.
 * @cssprop [--dile-tree-view-toggle-color=currentColor] - Color of the chevron.
 * @cssprop --dile-tree-view-badge-background-color - Background of the badges. Defaults to `--dile-gray-very-light-color`, then `rgba(128, 128, 128, 0.2)`.
 * @cssprop --dile-tree-view-badge-text-color - Text color of the badges. Defaults to `--dile-on-gray-very-light-color`, then the inherited color.
 * @cssprop [--dile-tree-view-badge-font-size=0.75rem] - Font size of the badges.
 * @cssprop [--dile-tree-view-badge-padding=0.2rem 0.45rem] - Padding of the badges.
 * @cssprop [--dile-tree-view-badge-border-radius=999px] - Border radius of the badges.
 * @cssprop [--dile-tree-view-spinner-size=1rem] - Size of the loading spinner.
 * @cssprop [--dile-tree-view-spinner-color=currentColor] - Color of the loading spinner.
 * @cssprop [--dile-tree-view-empty-color=inherit] - Color of the empty texts.
 * @cssprop [--dile-tree-view-empty-opacity=0.7] - Opacity of the empty texts.
 * @cssprop [--dile-tree-view-empty-font-size=0.875em] - Font size of the empty texts.
 * @cssprop [--dile-tree-view-disabled-node-opacity=0.5] - Opacity of a disabled node.
 * @cssprop [--dile-tree-view-disabled-opacity=0.6] - Opacity of the disabled tree.
 * @cssprop [--dile-tree-view-handle-color=currentColor] - Color of the drag handles.
 * @cssprop [--dile-tree-view-handle-opacity=0.5] - Opacity of the drag handles (1 on hover).
 * @cssprop --dile-tree-view-drop-indicator-color - Color of the drop indicator line. Defaults to `--dile-tree-view-focus-ring-color`, then `--dile-link-color`, then `#12c9e9`.
 * @cssprop [--dile-tree-view-drop-indicator-width=2px] - Thickness of the drop indicator line.
 * @cssprop [--dile-tree-view-dragging-opacity=0.5] - Opacity of the node being dragged.
 * @cssprop --dile-tree-view-error-border-color - Color of the outline of the tree when `errored`. Defaults to `--dile-input-error-border-color`, then `#c00`.
 * @cssprop [--dile-tree-view-error-border-width=1px] - Width of the outline of the tree when `errored`.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space between the label and the tree.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-required-indicator="*"] - Content of the required indicator added after the label.
 * @cssprop [--dile-required-indicator-margin=0.2em] - Left margin of the required indicator.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 * @cssprop [--dile-input-message-padding-top=4px] - Space above the message.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 */
export class DileTreeView extends DileNativeValidity(DileEmitChange(LitElement)) {
  static get formAssociated() {
    return true;
  }


  static get properties() {
    return {
      /** Array of node objects. When set, child `dile-tree-node` elements are ignored. */
      items: { type: Array },
      /** Selection mode: `"single"` (default), `"multiple"` or `"none"`. */
      selection: { type: String, reflect: true },
      /** Selected value (single) or array of values (multiple). As an attribute, a comma separated list in multiple mode. */
      value: {
        converter: {
          fromAttribute: (value) => value,
          toAttribute: (value) => (Array.isArray(value) ? value.join(',') : value),
        },
      },
      /** Values of the expanded branches. As an attribute, a comma separated list. */
      expanded: { converter: listConverter },
      /** Text of the visible label shown above the tree, which names the tree (`aria-labelledby`). Also the `{label}` of the validation messages of `DileForm`. */
      label: { type: String },
      /** Accessible name of the tree (`aria-label`) when there is no visible label. With `label`, the label text is used. */
      accessibleLabel: { type: String },
      /** Disables the whole tree. A disabled tree is not sent with its form nor validated. */
      disabled: { type: Boolean, reflect: true },
      /** Name of the field, used in form submissions (one entry per selected value in multiple mode) and in `DileForm`. Reflected. */
      name: { type: String, reflect: true },
      /** Requires a selected node: sets `aria-required` and the native `valueMissing` validity, and `DileForm` checks it with `isEmpty()`. Reflected. */
      required: { type: Boolean, reflect: true },
      /** Shows the error state: `aria-invalid="true"`, the error outline and the error color in the message. Set by `DileForm` when it shows errors. */
      errored: { type: Boolean },
      /** Message shown under the tree (an error message when `errored`), linked with `aria-describedby`. */
      message: { type: String },
      /** Clears `errored` and `message` when the user selects a node. */
      hideErrorOnInput: { type: Boolean },
      /** Clicking a branch row also expands or collapses it (always on when selection is "none"). */
      expandOnClick: { type: Boolean, attribute: 'expand-on-click' },
      /** Text shown inside an expanded branch without children. Empty string to show nothing. Default: "Empty", translated to the language of the element (see `DILE_TEXTS`). */
      emptyBranchText: { type: String, attribute: 'empty-branch-text' },
      /** Text shown when the tree has no nodes. */
      emptyText: { type: String, attribute: 'empty-text' },
      /** Shows that the nodes are loading (e.g. while the app fetches the root nodes): a spinner and `loadingText` instead of `emptyText`, and `aria-busy` on the tree. Nodes already shown stay visible, under the spinner. Reflected. */
      loading: { type: Boolean, reflect: true },
      /** Text shown next to the spinner while `loading`. Empty string to show only the spinner. Default: "Loading...", translated to the language of the element (see `DILE_TEXTS`). */
      loadingText: { type: String, attribute: 'loading-text' },
      /** Optional async function `(node) => children[]` used to load lazy branches. */
      loadChildren: { attribute: false },
      /** Optional function `(node) => TemplateResult` to render complementary content after the label. */
      contentRenderer: { attribute: false },
      /** Lets the user reorder the nodes among their siblings (drag handle, Alt+Up / Alt+Down). Every node needs a `value`. */
      sortable: { type: Boolean, reflect: true },
      /** What a sortable tree allows: `"siblings"` (default) reorders the nodes among their siblings and dispatches `dile-tree-view-reorder`; `"tree"` also moves them to other branches and levels and dispatches `dile-tree-view-move`. */
      sortableMode: { type: String, attribute: 'sortable-mode', reflect: true },
      /** Optional function `(node, parentNode) => boolean`: return `false` to keep a node in place in a sortable tree. `parentNode` is `null` for root nodes. */
      canMove: { attribute: false },
      /** Optional function `(node, parentNode, index) => boolean` for `sortable-mode="tree"`: return `false` to forbid dropping `node` in `parentNode` (`null` for the root level) at `index`. A node can never go inside its own subtree, nor inside a leaf or a lazy branch that is not loaded. */
      canDrop: { attribute: false },
      /** Function `({ node, label, position, size, parentNode, parentLabel }) => string` with the text announced to screen readers after a move. The default is in English: "label, position 2 of 3 in parent". */
      reorderMessage: { attribute: false },
      _announcement: { state: true },
      _focusedKey: { state: true },
      _loading: { state: true },
      _markupVersion: { state: true },
      _formDisabled: { state: true },
    };
  }

  static get styles() {
    return [labelStyles, css`
      :host {
        display: block;
        font-size: var(--dile-tree-view-font-size, 1rem);
        color: var(--dile-tree-view-text-color, var(--dile-on-background-color, inherit));
      }
      :host([disabled]),
      :host(:disabled) {
        opacity: var(--dile-tree-view-disabled-opacity, 0.6);
        pointer-events: none;
      }
      * {
        box-sizing: border-box;
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      li {
        outline: none;
      }
      .row {
        display: flex;
        align-items: center;
        gap: var(--dile-tree-view-row-gap, 0.4rem);
        min-height: var(--dile-tree-view-row-min-height, 2rem);
        padding-block: var(--dile-tree-view-row-padding-y, 0.25rem);
        padding-inline-end: var(--dile-tree-view-row-padding-x, 0.5rem);
        padding-inline-start: calc(var(--dile-tree-view-row-padding-x, 0.5rem) + var(--dile-tree-view-indent, 1.25rem) * var(--level, 0));
        border-radius: var(--dile-tree-view-row-border-radius, 6px);
        cursor: pointer;
        user-select: none;
        --dile-icon-size: var(--dile-tree-view-icon-size, 1.15rem);
        --dile-icon-color: var(--dile-tree-view-icon-color, currentColor);
      }
      .row:hover {
        background-color: var(--dile-tree-view-hover-background-color, color-mix(in srgb, var(--dile-on-background-color, rgb(128, 128, 128)) 10%, transparent));
      }
      li:focus-visible > .row {
        outline: 2px solid var(--dile-tree-view-focus-ring-color, var(--dile-link-color, #12c9e9));
        outline-offset: -2px;
      }
      /* Selection is not shown by color alone: the label is bolder. A start indicator bar is opt-in through --dile-tree-view-selected-indicator-width. */
      .selected > .row {
        background-color: var(--dile-tree-view-selected-background-color, var(--dile-primary-color, rgba(2, 132, 199, 0.18)));
        color: var(--dile-tree-view-selected-text-color, var(--dile-on-primary-color, inherit));
        box-shadow: inset calc(var(--dile-tree-view-selected-indicator-width, 0px) * var(--inline-direction, 1)) 0 0 var(--dile-tree-view-selected-indicator-color, var(--dile-secondary-color, #0284c7));
        font-weight: var(--dile-tree-view-selected-font-weight, 600);
        border-radius: var(--dile-tree-view-selected-border-radius, var(--dile-tree-view-row-border-radius, 6px));
        --dile-icon-color: var(--dile-tree-view-selected-icon-color, var(--dile-tree-view-icon-color, currentColor));
      }
      .disabled > .row {
        cursor: default;
        opacity: var(--dile-tree-view-disabled-node-opacity, 0.5);
      }
      .disabled > .row:hover {
        background-color: transparent;
      }
      .toggle {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: var(--dile-tree-view-toggle-size, 1.25rem);
        height: var(--dile-tree-view-toggle-size, 1.25rem);
        --dile-icon-size: var(--dile-tree-view-toggle-icon-size, 1rem);
        --dile-icon-color: var(--dile-tree-view-toggle-color, currentColor);
      }
      .toggle dile-iconlib {
        display: inline-flex;
        transition: transform 0.2s ease;
      }
      .expanded > .row .toggle dile-iconlib {
        transform: rotate(90deg);
      }
      /* Right to left: the chevron points to the start of the row, and the selection bar is on the right */
      :host(:dir(rtl)) {
        --inline-direction: -1;
      }
      :host(:dir(rtl)) .toggle dile-iconlib {
        transform: scaleX(-1);
      }
      :host(:dir(rtl)) .expanded > .row .toggle dile-iconlib {
        transform: scaleX(-1) rotate(90deg);
      }
      .node-icon {
        flex: none;
        display: inline-flex;
      }
      .node-label {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .badge {
        flex: none;
        font-size: var(--dile-tree-view-badge-font-size, 0.75rem);
        font-weight: 600;
        line-height: 1;
        padding: var(--dile-tree-view-badge-padding, 0.2rem 0.45rem);
        border-radius: var(--dile-tree-view-badge-border-radius, 999px);
        background-color: var(--dile-tree-view-badge-background-color, var(--dile-gray-very-light-color, rgba(128, 128, 128, 0.2)));
        color: var(--dile-tree-view-badge-text-color, var(--dile-on-gray-very-light-color, inherit));
      }
      dile-spinner-icon {
        flex: none;
        --dile-icon-size: var(--dile-tree-view-spinner-size, 1rem);
        --dile-icon-color: var(--dile-tree-view-spinner-color, currentColor);
      }
      .empty-branch,
      .empty {
        color: var(--dile-tree-view-empty-color, inherit);
        opacity: var(--dile-tree-view-empty-opacity, 0.7);
        font-size: var(--dile-tree-view-empty-font-size, 0.875em);
        font-style: italic;
      }
      .empty-branch {
        padding-block: var(--dile-tree-view-row-padding-y, 0.25rem);
        padding-inline-start: calc(var(--dile-tree-view-row-padding-x, 0.5rem) + var(--dile-tree-view-indent, 1.25rem) * var(--level, 0) + var(--dile-tree-view-toggle-size, 1.25rem) + var(--dile-tree-view-row-gap, 0.4rem));
      }
      .empty {
        padding: var(--dile-tree-view-row-padding-y, 0.25rem) var(--dile-tree-view-row-padding-x, 0.5rem);
      }
      .loading {
        display: flex;
        align-items: center;
        gap: var(--dile-tree-view-row-gap, 0.4rem);
        padding: var(--dile-tree-view-row-padding-y, 0.25rem) var(--dile-tree-view-row-padding-x, 0.5rem);
        color: var(--dile-tree-view-empty-color, inherit);
        font-size: var(--dile-tree-view-empty-font-size, 0.875em);
      }
      /* The box is the container, not the host, so the label and the message stay outside it. */
      .container {
        position: relative;
        background-color: var(--dile-tree-view-background-color, transparent);
        border: var(--dile-tree-view-border, none);
        border-radius: var(--dile-tree-view-border-radius, 0);
        padding: var(--dile-tree-view-padding, 0);
      }
      .container.errored {
        outline: var(--dile-tree-view-error-border-width, 1px) solid var(--dile-tree-view-error-border-color, var(--dile-input-error-border-color, #c00));
      }
      .handle {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: var(--dile-tree-view-toggle-size, 1.25rem);
        height: var(--dile-tree-view-toggle-size, 1.25rem);
        margin-inline-start: calc(var(--dile-tree-view-indent, 1.25rem) * var(--level, 0) * -1);
        margin-inline-end: calc(var(--dile-tree-view-indent, 1.25rem) * var(--level, 0));
        cursor: grab;
        touch-action: none;
        opacity: var(--dile-tree-view-handle-opacity, 0.5);
        --dile-icon-size: var(--dile-tree-view-toggle-icon-size, 1rem);
        --dile-icon-color: var(--dile-tree-view-handle-color, currentColor);
      }
      .row:hover .handle {
        opacity: 1;
      }
      .handle.fixed {
        cursor: default;
      }
      :host([data-dragging]) {
        cursor: grabbing;
        user-select: none;
        -webkit-user-select: none;
      }
      :host([data-dragging]) .handle {
        cursor: grabbing;
      }
      li.dragging > .row,
      li.dragging > ul {
        opacity: var(--dile-tree-view-dragging-opacity, 0.5);
      }
      .drop-indicator {
        position: absolute;
        inset-inline-end: 0;
        height: var(--dile-tree-view-drop-indicator-width, 2px);
        margin-top: calc(var(--dile-tree-view-drop-indicator-width, 2px) / -2);
        border-radius: 999px;
        background-color: var(--dile-tree-view-drop-indicator-color, var(--dile-tree-view-focus-ring-color, var(--dile-link-color, #12c9e9)));
        pointer-events: none;
      }
      li.drop-target > .row {
        outline: var(--dile-tree-view-drop-indicator-width, 2px) dashed var(--dile-tree-view-drop-indicator-color, var(--dile-tree-view-focus-ring-color, var(--dile-link-color, #12c9e9)));
        outline-offset: calc(var(--dile-tree-view-drop-indicator-width, 2px) * -1);
      }
      :host([data-dragging][data-no-drop]) {
        cursor: no-drop;
      }
      .drop-indicator[hidden] {
        display: none;
      }
      .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
        border: 0;
      }
    `];
  }

  constructor() {
    super();
    this.items = undefined;
    this.selection = 'single';
    this.value = undefined;
    this.expanded = [];
    this.label = '';
    this.accessibleLabel = '';
    this.disabled = false;
    this.name = undefined;
    this.required = false;
    this.errored = false;
    this.message = '';
    this.hideErrorOnInput = false;
    this._formDisabled = false;
    this._valueInitialized = false;
    /** @private */
    this.internals = this.attachInternals();
    this.expandOnClick = false;
    this.emptyText = '';
    this.loading = false;
    this.loadChildren = undefined;
    this.contentRenderer = undefined;
    this.sortable = false;
    this.sortableMode = 'siblings';
    this.canMove = undefined;
    this.canDrop = undefined;
    this.reorderMessage = defaultReorderMessage;
    this._announcement = '';
    this._drag = null;
    this._refocusKey = null;
    this._refocusBranch = null;
    this._focusedKey = null;
    this._loading = new Set();
    this._inFlight = new Set();
    this._markupVersion = 0;
    this._roots = [];
    this._index = new Map();
    this._seen = new Set();
    this._uidCounter = 0;
    this._uids = new Map();
    this._typeahead = '';
    this._typeaheadTimer = null;
    this._observer = new MutationObserver((records) => {
      // Only changes in the dile-tree-node markup matter (not the host's own attributes).
      const relevant = records.some((record) => record.type === 'childList' || record.target !== this);
      if (relevant && !this._usesItems) this._markupVersion++;
    });
  }

  connectedCallback() {
    super.connectedCallback();
    this._observer.observe(this, { childList: true, subtree: true, attributes: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._observer.disconnect();
    clearTimeout(this._typeaheadTimer);
    this._drag?.session.cancel();
  }

  get _usesItems() {
    return Array.isArray(this.items);
  }

  // ---------------------------------------------------------------------------
  // Model
  // ---------------------------------------------------------------------------

  willUpdate(changedProperties) {
    if (changedProperties.has('items') || changedProperties.has('_markupVersion') || !this.hasUpdated) {
      this._buildModel();
    }
  }

  _buildModel() {
    const sources = this._usesItems ? this.items : this._readMarkup(this);
    this._index = new Map();
    this._roots = this._normalize(sources, null, 0, '');

    // Initial expanded state declared on the nodes, applied once per node.
    const initiallyExpanded = [];
    for (const entry of this._index.values()) {
      if (!this._seen.has(entry.key)) {
        this._seen.add(entry.key);
        if (entry.initiallyExpanded) initiallyExpanded.push(entry.key);
      }
    }
    if (initiallyExpanded.length) {
      this.expanded = [...new Set([...this._expandedKeys(), ...initiallyExpanded])];
    }

    // Keep focus predictable when the focused node disappears.
    if (this._focusedKey !== null && !this._index.has(this._focusedKey)) {
      this._focusedKey = null;
    }
    // Loading state only applies to branches that still wait for children.
    for (const key of this._loading) {
      const entry = this._index.get(key);
      if (!entry || !this._needsLoad(entry)) this._loading.delete(key);
    }
  }

  _normalize(sources, parent, level, path) {
    if (!Array.isArray(sources)) return [];
    return sources.filter((node) => node && typeof node === 'object').map((node, i) => {
      const fallbackKey = path ? `${path}.${i}` : `${i}`;
      const key = isEmptyValue(node.value) ? fallbackKey : String(node.value);
      if (!this._uids.has(key)) this._uids.set(key, ++this._uidCounter);
      const entry = {
        key,
        uid: this._uids.get(key),
        node,
        label: node.label ?? key,
        icon: node.icon || '',
        expandedIcon: node.expandedIcon || '',
        badge: isEmptyValue(node.badge) ? '' : String(node.badge),
        disabled: !!node.disabled,
        lazy: !!node.lazy,
        initiallyExpanded: !!node.expanded,
        parent,
        level,
        children: null,
      };
      this._index.set(key, entry);
      if (Array.isArray(node.children)) {
        entry.children = this._normalize(node.children, entry, level + 1, fallbackKey);
      }
      return entry;
    });
  }

  /** Converts nested dile-tree-node elements into node objects. */
  _readMarkup(container) {
    return [...container.children]
      .filter((el) => el.localName === NODE_TAG)
      .map((el) => {
        const childElements = [...el.children].filter((child) => child.localName === NODE_TAG);
        const node = {
          value: el.getAttribute('value') ?? undefined,
          label: el.getAttribute('label') ?? el.getAttribute('value') ?? '',
          icon: el.getAttribute('icon') || undefined,
          expandedIcon: el.getAttribute('expanded-icon') || undefined,
          badge: el.getAttribute('badge') ?? undefined,
          disabled: el.hasAttribute('disabled'),
          expanded: el.hasAttribute('expanded'),
          lazy: el.hasAttribute('lazy'),
        };
        if (childElements.length || el.hasAttribute('branch') || (node.lazy && el.hasAttribute('loaded'))) {
          node.children = this._readMarkup(el);
        }
        Object.defineProperty(node, 'element', { value: el, enumerable: false });
        return node;
      });
  }

  _isBranch(entry) {
    return entry.children !== null || entry.lazy;
  }

  _needsLoad(entry) {
    return entry.lazy && entry.children === null;
  }

  _expandedKeys() {
    const list = Array.isArray(this.expanded) ? this.expanded : listConverter.fromAttribute(this.expanded);
    return list.map(String);
  }

  _selectedKeys() {
    if (this.selection === 'none' || isEmptyValue(this.value)) return [];
    if (Array.isArray(this.value)) return this.value.map(String);
    if (this.selection === 'multiple') return listConverter.fromAttribute(String(this.value));
    return [String(this.value)];
  }

  _isExpanded(entry) {
    return this._isBranch(entry) && this._expandedKeys().includes(entry.key);
  }

  _isSelected(entry) {
    return this._selectedKeys().includes(entry.key);
  }

  /** Visible nodes in display order (the branches of collapsed nodes are skipped). */
  _visibleEntries() {
    const result = [];
    const expanded = new Set(this._expandedKeys());
    const walk = (entries) => {
      for (const entry of entries) {
        result.push(entry);
        if (entry.children && expanded.has(entry.key)) walk(entry.children);
      }
    };
    walk(this._roots);
    return result;
  }

  _siblings(entry) {
    return entry.parent ? entry.parent.children : this._roots;
  }

  _isDescendant(entry, ancestorKey) {
    let current = entry?.parent;
    while (current) {
      if (current.key === ancestorKey) return true;
      current = current.parent;
    }
    return false;
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  /**
   * Returns the node object with the given value, or `undefined`.
   * @param {string} value - Value of the node.
   * @returns {object|undefined}
   */
  getNode(value) {
    return this._index.get(String(value))?.node;
  }

  /** Node objects of the selected nodes. */
  get selectedNodes() {
    return this._selectedKeys().map((key) => this._index.get(key)?.node).filter(Boolean);
  }

  /**
   * Expands a branch, loading its children when it is lazy.
   * @param {string} value - Value of the branch.
   * @returns {boolean} `false` when it cannot be expanded.
   */
  expand(value) {
    const entry = this._index.get(String(value));
    if (!entry || !this._isBranch(entry) || entry.disabled || this._isExpanded(entry)) return false;
    this.expanded = [...this._expandedKeys(), entry.key];
    this._dispatchExpanded(entry, true);
    if (this._needsLoad(entry)) this._load(entry);
    return true;
  }

  /**
   * Collapses a branch.
   * @param {string} value - Value of the branch.
   * @returns {boolean} `false` when it was not expanded.
   */
  collapse(value) {
    const entry = this._index.get(String(value));
    if (!entry || !this._isExpanded(entry)) return false;
    this.expanded = this._expandedKeys().filter((key) => key !== entry.key);
    // A loadChildren request in flight keeps its loading state, so expanding the
    // branch again does not start a second request. Without it, the next expansion
    // dispatches dile-tree-view-load again.
    if (this._loading.has(entry.key) && !this._inFlight.has(entry.key)) {
      this._loading.delete(entry.key);
      this.requestUpdate();
    }
    // A focused node hidden by the collapse hands the focus to the collapsed branch.
    const focused = this._index.get(this._focusedKey);
    if (this._isDescendant(focused, entry.key)) {
      this._focusEntry(entry, this._hasFocus());
    }
    this._dispatchExpanded(entry, false);
    return true;
  }

  /**
   * Expands or collapses a branch.
   * @param {string} value - Value of the branch.
   * @returns {boolean} `false` when nothing changed.
   */
  toggle(value) {
    const entry = this._index.get(String(value));
    if (!entry) return false;
    return this._isExpanded(entry) ? this.collapse(value) : this.expand(value);
  }

  /** Expands every loaded branch (lazy branches that are not loaded yet are left closed). Dispatches no event. */
  expandAll() {
    const keys = [...this._index.values()]
      .filter((entry) => entry.children !== null && !entry.disabled)
      .map((entry) => entry.key);
    this.expanded = [...new Set([...this._expandedKeys(), ...keys])];
  }

  /** Collapses every branch. Dispatches no event. */
  collapseAll() {
    this.expanded = [];
    this._loading = new Set([...this._loading].filter((key) => this._inFlight.has(key)));
    const focused = this._index.get(this._focusedKey);
    if (focused?.parent) {
      let root = focused;
      while (root.parent) root = root.parent;
      this._focusEntry(root, this._hasFocus());
    }
  }

  /**
   * Selects a node (single) or toggles its selection (multiple).
   * @param {string} value - Value of the node.
   * @returns {boolean} `false` when the node cannot be selected (disabled, or `selection="none"`).
   */
  select(value) {
    const entry = this._index.get(String(value));
    if (!entry || entry.disabled || this.selection === 'none') return false;
    let selected = true;
    if (this.selection === 'multiple') {
      const keys = this._selectedKeys();
      selected = !keys.includes(entry.key);
      this.value = selected ? [...keys, entry.key] : keys.filter((key) => key !== entry.key);
    } else {
      if (this._isSelected(entry)) return true;
      this.value = entry.key;
    }
    this.dispatchEvent(new CustomEvent('dile-tree-view-selection-changed', {
      bubbles: true,
      composed: true,
      detail: {
        value: this.value,
        node: entry.node,
        selected,
        selectedNodes: this.selectedNodes,
      },
    }));
    return true;
  }

  /**
   * Moves the keyboard focus to a node. Its ancestors must be expanded.
   * @param {string} value - Value of the node.
   */
  focusNode(value) {
    const entry = this._index.get(String(value));
    if (entry) this._focusEntry(entry, true);
  }

  /**
   * Makes a node visible: expands its collapsed ancestors (dispatching
   * `dile-tree-view-expanded-changed` for each one, disabled ancestors included),
   * makes it the tab stop of the tree and scrolls it into view. The keyboard
   * focus only moves with `{ focus: true }`, so it can be used on page load.
   * @param {string} value - Value of the node.
   * @param {{ focus?: boolean }} [options] - `focus`: also move the keyboard focus to the node.
   * @returns {Promise<boolean>} Resolves after the render, `false` when the node does not exist.
   */
  async revealNode(value, { focus = false } = {}) {
    const entry = this._index.get(String(value));
    if (!entry) return false;
    const ancestors = [];
    for (let parent = entry.parent; parent; parent = parent.parent) ancestors.unshift(parent);
    const expanded = this._expandedKeys();
    const toExpand = ancestors.filter((ancestor) => !expanded.includes(ancestor.key));
    if (toExpand.length) {
      this.expanded = [...expanded, ...toExpand.map((ancestor) => ancestor.key)];
      for (const ancestor of toExpand) this._dispatchExpanded(ancestor, true);
    }
    this._focusedKey = entry.key;
    await this.updateComplete;
    const li = this.shadowRoot.querySelector(`li[data-uid="${entry.uid}"]`);
    li?.querySelector(':scope > .row')?.scrollIntoView({ block: 'nearest' });
    if (focus) li?.focus({ preventScroll: true });
    return true;
  }

  /**
   * Sets the children of a branch (typically a lazy one that was waiting for
   * them) and clears its loading state. With `items`, a new array is assigned
   * to `items` (the original objects are not mutated); with markup, new
   * `dile-tree-node` elements are appended.
   * @param {string} value - Value of the branch.
   * @param {Array<object>} [children=[]] - Node objects of the children.
   * @returns {boolean} `false` when the branch does not exist.
   */
  setChildren(value, children = []) {
    const key = String(value);
    const entry = this._index.get(key);
    if (!entry) return false;
    this._loading.delete(key);
    this.requestUpdate();
    if (this._usesItems) {
      this._replaceItem(entry.node, (node) => ({ ...node, children }));
    } else if (entry.node.element) {
      const el = entry.node.element;
      el.querySelectorAll(`:scope > ${NODE_TAG}`).forEach((child) => child.remove());
      for (const child of children) el.appendChild(this._createNodeElement(child));
      el.setAttribute(el.hasAttribute('lazy') ? 'loaded' : 'branch', '');
    }
    return true;
  }

  /**
   * Loads the children of a lazy branch again, e.g. after the data changed on the server. The
   * branch goes back to "not loaded" (its children are dropped) and, when it is expanded and
   * visible, loads through the usual path (`dile-tree-view-load`, `loadChildren`). A collapsed
   * branch loads when it is expanded. The selected and expanded values of its descendants are
   * kept, so they apply again to the nodes that come back. Nothing happens while the branch is
   * loading. With `items`, a new array is assigned to `items` (the original objects are not mutated);
   * with markup, the child `dile-tree-node` elements and the `loaded` attribute are removed.
   * @param {string} value - Value of the lazy branch.
   * @returns {boolean} `false` when there is no lazy branch with that value.
   */
  reloadBranch(value) {
    const key = String(value);
    const entry = this._index.get(key);
    if (!entry?.lazy) return false;
    if (this._loading.has(key) || entry.children === null) return true;
    if (this._focusedKey !== null && this._isDescendant(this._index.get(this._focusedKey), key)) {
      this._refocusBranch = key;
    }
    if (this._usesItems) {
      this._replaceItem(entry.node, ({ children, ...node }) => node);
    } else if (entry.node.element) {
      const el = entry.node.element;
      el.querySelectorAll(`:scope > ${NODE_TAG}`).forEach((child) => child.remove());
      el.removeAttribute('loaded');
    }
    return true;
  }

  /** Assigns to `items` a new array where `target` is replaced with `change(target)`, copying its ancestors. */
  _replaceItem(target, change) {
    const replace = (nodes) => nodes.map((node) => {
      if (node === target) return change(node);
      if (node && Array.isArray(node.children)) {
        const replaced = replace(node.children);
        if (replaced.some((child, i) => child !== node.children[i])) {
          return { ...node, children: replaced };
        }
      }
      return node;
    });
    this.items = replace(this.items);
  }

  _createNodeElement(node) {
    const el = document.createElement(NODE_TAG);
    const attrs = { value: node.value, label: node.label, icon: node.icon, 'expanded-icon': node.expandedIcon, badge: node.badge };
    for (const [name, attrValue] of Object.entries(attrs)) {
      if (!isEmptyValue(attrValue)) el.setAttribute(name, attrValue);
    }
    for (const flag of ['disabled', 'expanded', 'lazy']) {
      if (node[flag]) el.setAttribute(flag, '');
    }
    if (Array.isArray(node.children)) {
      if (node.lazy) el.setAttribute('loaded', '');
      else if (!node.children.length) el.setAttribute('branch', '');
      for (const child of node.children) el.appendChild(this._createNodeElement(child));
    }
    return el;
  }

  // ---------------------------------------------------------------------------
  // Lazy loading
  // ---------------------------------------------------------------------------

  firstUpdated(changedProperties) {
    super.firstUpdated?.(changedProperties);
    this._defaultValue = this._copyValue(this.value);
  }

  updated(changedProperties) {
    super.updated?.(changedProperties);
    if (changedProperties.has('value') || changedProperties.has('name') || changedProperties.has('selection')) {
      this._updateFormValue();
    }
    // element-changed is for changes after the first render, as in the other fields.
    if (changedProperties.has('value') && this._valueInitialized) {
      this.emitChange();
    }
    this._valueInitialized = true;
    if (this._refocusKey !== null && (changedProperties.has('items') || changedProperties.has('_markupVersion'))) {
      this._restoreFocusAfterMove();
    }
    // A reloaded branch takes the focus that one of its dropped children had.
    if (this._refocusBranch && (changedProperties.has('items') || changedProperties.has('_markupVersion'))) {
      const branch = this._index.get(this._refocusBranch);
      this._refocusBranch = null;
      if (branch) this._focusEntry(branch, true);
    }
    // Visible expanded branches that wait for their children start loading, whatever
    // expanded them: expand(), the expanded property or attribute, a node's own
    // `expanded` flag, or a data change. Deferred to a microtask so the load (which
    // changes state and dispatches events) does not run inside this update.
    const pending = this._visibleEntries()
      .filter((entry) => this._isExpanded(entry) && this._needsLoad(entry) && !this._loading.has(entry.key))
      .map((entry) => entry.key);
    if (pending.length) {
      Promise.resolve().then(() => {
        for (const key of pending) {
          const entry = this._index.get(key);
          if (entry && this._isExpanded(entry) && this._needsLoad(entry)) this._load(entry);
        }
      });
    }
  }

  async _load(entry) {
    // One request per branch: nothing new starts while the branch is loading.
    if (this._loading.has(entry.key)) return;
    this._loading = new Set([...this._loading, entry.key]);
    this.dispatchEvent(new CustomEvent('dile-tree-view-load', {
      bubbles: true,
      composed: true,
      detail: { value: entry.key, node: entry.node },
    }));
    if (typeof this.loadChildren !== 'function') return;
    this._inFlight.add(entry.key);
    try {
      const children = await this.loadChildren(entry.node);
      this._inFlight.delete(entry.key);
      if (this._index.has(entry.key)) this.setChildren(entry.key, Array.isArray(children) ? children : []);
    } catch (error) {
      this._inFlight.delete(entry.key);
      this._loading.delete(entry.key);
      this.collapse(entry.key);
      this.requestUpdate();
      this.dispatchEvent(new CustomEvent('dile-tree-view-load-error', {
        bubbles: true,
        composed: true,
        detail: { value: entry.key, node: entry.node, error },
      }));
    }
  }

  _dispatchExpanded(entry, expanded) {
    this.dispatchEvent(new CustomEvent('dile-tree-view-expanded-changed', {
      bubbles: true,
      composed: true,
      detail: { value: entry.key, node: entry.node, expanded, expandedValues: this._expandedKeys() },
    }));
  }

  // ---------------------------------------------------------------------------
  // Focus and keyboard
  // ---------------------------------------------------------------------------

  _hasFocus() {
    return !!this.shadowRoot?.activeElement;
  }

  /** The node that takes part in the tab sequence (roving tabindex). */
  _tabbableKey(visible) {
    const keys = new Set(visible.map((entry) => entry.key));
    if (this._focusedKey !== null && keys.has(this._focusedKey)) return this._focusedKey;
    const selected = this._selectedKeys().find((key) => keys.has(key));
    if (selected !== undefined) return selected;
    return visible[0]?.key ?? null;
  }

  async _focusEntry(entry, moveFocus) {
    this._focusedKey = entry.key;
    if (!moveFocus) return;
    await this.updateComplete;
    this.shadowRoot.querySelector(`li[data-uid="${entry.uid}"]`)?.focus();
  }

  /** True when the tree is shown right to left (`dir="rtl"` on it or on an ancestor). */
  _isRtl() {
    return getComputedStyle(this).direction === 'rtl';
  }

  /** Distance from the inline start of the container to the inline start of `rect`, in both directions. */
  _inlineOffset(rect, container) {
    return this._isRtl() ? container.right - rect.right : rect.left - container.left;
  }

  /** Shows the full text of a truncated label as a tooltip. */
  _updateLabelTitle(e) {
    const label = e.currentTarget;
    if (label.scrollWidth > label.clientWidth) label.title = label.textContent;
    else label.removeAttribute('title');
  }

  _entryFromEvent(e) {
    const li = e.target.closest?.('li[role="treeitem"]');
    if (!li) return null;
    return [...this._index.values()].find((entry) => entry.uid === Number(li.dataset.uid)) || null;
  }

  _onFocusIn(e) {
    const entry = this._entryFromEvent(e);
    if (entry) this._focusedKey = entry.key;
  }

  _onKeyDown(e) {
    if (this.isDisabled) return;
    const entry = this._entryFromEvent(e);
    if (!entry) return;
    // In right to left, ArrowRight goes to the start of the row and ArrowLeft to its end.
    const key = this._isRtl() && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
      ? (e.key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft')
      : e.key;
    if (this.sortable && e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      e.stopPropagation();
      if (this._isTreeMode()) this._moveTreeByKeyboard(entry, e.key);
      else this._moveByKeyboard(entry, e.key === 'ArrowUp' ? -1 : 1);
      return;
    }
    if (this.sortable && this._isTreeMode() && e.altKey && (key === 'ArrowLeft' || key === 'ArrowRight')) {
      e.preventDefault();
      e.stopPropagation();
      this._moveTreeByKeyboard(entry, key);
      return;
    }
    const visible = this._visibleEntries();
    const index = visible.indexOf(entry);
    let handled = true;

    switch (key) {
      case 'ArrowDown':
        if (index < visible.length - 1) this._focusEntry(visible[index + 1], true);
        break;
      case 'ArrowUp':
        if (index > 0) this._focusEntry(visible[index - 1], true);
        break;
      case 'ArrowRight':
        if (this._isBranch(entry)) {
          if (!this._isExpanded(entry)) this.expand(entry.key);
          else if (entry.children?.length) this._focusEntry(entry.children[0], true);
        }
        break;
      case 'ArrowLeft':
        if (this._isExpanded(entry)) this.collapse(entry.key);
        else if (entry.parent) this._focusEntry(entry.parent, true);
        break;
      case 'Home':
        if (visible.length) this._focusEntry(visible[0], true);
        break;
      case 'End':
        if (visible.length) this._focusEntry(visible[visible.length - 1], true);
        break;
      case 'Enter':
      case ' ':
        this._activate(entry, false);
        break;
      case '*':
        for (const sibling of this._siblings(entry)) {
          if (this._isBranch(sibling)) this.expand(sibling.key);
        }
        break;
      default:
        handled = this._typeaheadKey(e, visible, index);
    }
    if (handled) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  _typeaheadKey(e, visible, index) {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || !e.key.trim()) return false;
    clearTimeout(this._typeaheadTimer);
    this._typeahead += e.key.toLowerCase();
    this._typeaheadTimer = setTimeout(() => { this._typeahead = ''; }, TYPEAHEAD_TIMEOUT);
    // A repeated single character cycles through the matches; otherwise the search
    // starts at the focused node so the current match is kept while typing.
    const cycling = this._typeahead.length > 1 && [...this._typeahead].every((char) => char === this._typeahead[0]);
    const search = cycling ? this._typeahead[0] : this._typeahead;
    const start = this._typeahead.length === 1 || cycling ? index + 1 : index;
    for (let i = 0; i < visible.length; i++) {
      const candidate = visible[(start + i) % visible.length];
      if (String(candidate.label).toLowerCase().startsWith(search)) {
        this._focusEntry(candidate, true);
        break;
      }
    }
    return true;
  }

  /** Default action of a node: select it, or toggle the branch when there is no selection. */
  _activate(entry, fromClick) {
    if (entry.disabled) return;
    const isBranch = this._isBranch(entry);
    if (this.selection === 'none') {
      if (isBranch) this.toggle(entry.key);
      return;
    }
    if (this.hideErrorOnInput && this.errored) {
      this.errored = false;
      this.message = '';
    }
    this.select(entry.key);
    if (fromClick && isBranch && this.expandOnClick) this.toggle(entry.key);
  }

  _onRowClick(e, entry) {
    if (this.isDisabled) return;
    this._focusEntry(entry, true);
    this._activate(entry, true);
  }

  _onToggleClick(e, entry) {
    e.stopPropagation();
    if (this.isDisabled) return;
    this._focusEntry(entry, true);
    if (!entry.disabled) this.toggle(entry.key);
  }

  // ---------------------------------------------------------------------------
  // Reordering
  // ---------------------------------------------------------------------------

  /** Whether the user can move the node of an entry in a sortable tree. */
  _canMoveEntry(entry) {
    if (!this.sortable || this.isDisabled) return false;
    if (typeof this.canMove === 'function') {
      return this.canMove(entry.node, entry.parent?.node ?? null) !== false;
    }
    return true;
  }

  _liOf(entry) {
    return this.shadowRoot.querySelector(`li[data-uid="${entry.uid}"]`);
  }

  _onHandlePointerDown(e, entry) {
    if (this._drag || !e.isPrimary || e.button !== 0 || !this._canMoveEntry(entry)) return;
    const siblings = this._siblings(entry);
    if (this._isTreeMode() ? this._index.size < 2 : siblings.length < 2) return;
    // No text selection or touch scrolling from the handle.
    e.preventDefault();
    const from = siblings.indexOf(entry);
    this._drag = { entry, siblings, from, to: from, target: null };
    this._drag.session = startPointerDrag(this, e, {
      threshold: DRAG_THRESHOLD,
      onStart: () => this._startDrag(),
      onMove: (dy, clientY, clientX) => (this._isTreeMode()
        ? this._updateTreeDrop(clientX, clientY)
        : this._updateDrop(clientY)),
      onEnd: (commit) => this._finishDrag(commit),
      onRelease: () => {
        this._drag = null;
      },
    });
  }

  _startDrag() {
    const drag = this._drag;
    const scrollY = window.scrollY;
    // Positions in document coordinates, so the autoscroll does not invalidate them.
    drag.others = drag.siblings
      .filter((sibling) => sibling !== drag.entry)
      .map((sibling) => {
        const rect = this._liOf(sibling).getBoundingClientRect();
        return { top: rect.top + scrollY, bottom: rect.bottom + scrollY };
      });
    const container = this.shadowRoot.querySelector('.container').getBoundingClientRect();
    drag.containerTop = container.top + scrollY;
    const li = this._liOf(drag.entry);
    const row = li.querySelector(':scope > .row');
    const label = row.querySelector('.node-label').getBoundingClientRect();
    drag.indicatorStart = Math.max(0, this._inlineOffset(label, container));
    drag.li = li;
    li.classList.add('dragging');
    this.toggleAttribute('data-dragging', true);
  }

  _updateDrop(clientY) {
    const drag = this._drag;
    if (!drag?.others) return;
    const y = clientY + window.scrollY;
    // The new index is the number of the other siblings whose middle is above the pointer.
    const to = drag.others.filter((rect) => (rect.top + rect.bottom) / 2 < y).length;
    drag.to = to;
    const indicator = this.shadowRoot.querySelector('.drop-indicator');
    if (to === drag.from) {
      indicator.hidden = true;
      return;
    }
    const lineY = to === 0 ? drag.others[0].top : drag.others[to - 1].bottom;
    indicator.style.top = `${lineY - drag.containerTop}px`;
    indicator.style.insetInlineStart = `${drag.indicatorStart}px`;
    indicator.hidden = false;
  }

  _finishDrag(commit) {
    const drag = this._drag;
    if (!drag) return;
    this._drag = null;
    clearTimeout(drag.expandTimer);
    drag.li?.classList.remove('dragging');
    this._setDropTarget(drag, null);
    this.toggleAttribute('data-dragging', false);
    this.toggleAttribute('data-no-drop', false);
    const indicator = this.shadowRoot?.querySelector('.drop-indicator');
    if (indicator) indicator.hidden = true;
    if (!commit) return;
    if (this._isTreeMode()) {
      if (drag.target) {
        this._focusedKey = drag.entry.key;
        this._move(drag.entry, drag.target.parent, drag.target.index);
      }
    } else if (drag.to !== drag.from) {
      this._focusedKey = drag.entry.key;
      this._reorder(drag.entry, drag.to);
    }
  }

  // --- Moves between parents (sortable-mode="tree") ---

  _isTreeMode() {
    return this.sortableMode === 'tree';
  }

  /** Index of `target` among `list` once `entry` is taken out of it. */
  _indexWithout(list, entry, target) {
    return list.filter((item) => item !== entry).indexOf(target);
  }

  /**
   * Whether `entry` can be dropped in `parent` (null for the root level) at `index`.
   * A node never goes inside itself or its own subtree, and only loaded branches
   * (with a `children` array) take children.
   */
  _canDrop(entry, parent, index) {
    if (parent) {
      if (parent === entry || this._isDescendant(parent, entry.key)) return false;
      if (parent.children === null) return false;
    }
    if (typeof this.canDrop === 'function') {
      return this.canDrop(entry.node, parent ? parent.node : null, index) !== false;
    }
    return true;
  }

  _isSamePlace(entry, parent, index) {
    return entry.parent === parent && this._siblings(entry).indexOf(entry) === index;
  }

  _measureRow(entry) {
    const row = this._liOf(entry)?.querySelector(':scope > .row');
    if (!row) return null;
    const rect = row.getBoundingClientRect();
    const toggle = row.querySelector('.toggle').getBoundingClientRect();
    return { entry, top: rect.top, bottom: rect.bottom, height: rect.height, start: this._isRtl() ? toggle.right : toggle.left };
  }

  /**
   * Drop target for the pointer position: `{ parent, index, line, highlight }`, where
   * `line` is `{ y, start }` (viewport coordinates) for a position between rows and
   * `highlight` the branch that takes the node as its last child.
   */
  _treeTarget(clientX, clientY) {
    const dragged = this._drag.entry;
    const rows = this._visibleEntries()
      .filter((entry) => entry !== dragged && !this._isDescendant(entry, dragged.key))
      .map((entry) => this._measureRow(entry))
      .filter(Boolean);
    if (!rows.length) return null;
    const hit = rows.find((row) => clientY < row.bottom) || rows[rows.length - 1];
    const entry = hit.entry;
    const relative = (clientY - hit.top) / hit.height;
    const takesChildren = entry.children !== null;
    const visibleChildren = takesChildren && this._isExpanded(entry)
      ? entry.children.filter((child) => child !== dragged)
      : [];

    const before = () => ({
      parent: entry.parent,
      index: this._indexWithout(this._siblings(entry), dragged, entry),
      line: { y: hit.top, start: hit.start },
    });

    if (relative < (takesChildren ? 0.25 : 0.5)) return before();
    if (visibleChildren.length) {
      // Between an expanded branch and its first child: first child of the branch.
      const first = rows.find((row) => row.entry === visibleChildren[0]);
      return { parent: entry, index: 0, line: { y: hit.bottom, start: first ? first.start : hit.start } };
    }
    if (takesChildren && relative < 0.75) {
      return { parent: entry, index: entry.children.filter((child) => child !== dragged).length, highlight: entry };
    }
    // After the row: at its level, or at the level of an ancestor when the row closes
    // its branches. The horizontal position of the pointer chooses the level.
    const candidates = [hit];
    let current = entry;
    while (current.parent) {
      const siblings = this._siblings(current).filter((sibling) => sibling !== dragged);
      if (siblings[siblings.length - 1] !== current) break;
      current = current.parent;
      const measured = rows.find((row) => row.entry === current) || this._measureRow(current);
      if (!measured) break;
      candidates.push(measured);
    }
    const rtl = this._isRtl();
    const chosen = candidates.find((candidate) => (rtl ? candidate.start >= clientX : candidate.start <= clientX)) || candidates[candidates.length - 1];
    return {
      parent: chosen.entry.parent,
      index: this._indexWithout(this._siblings(chosen.entry), dragged, chosen.entry) + 1,
      line: { y: hit.bottom, start: chosen.start },
    };
  }

  _updateTreeDrop(clientX, clientY) {
    const drag = this._drag;
    if (!drag?.li) return;
    drag.lastX = clientX;
    drag.lastY = clientY;
    let target = this._treeTarget(clientX, clientY);
    if (target && (!this._canDrop(drag.entry, target.parent, target.index) || this._isSamePlace(drag.entry, target.parent, target.index))) {
      target = null;
    }
    drag.target = target;
    this.toggleAttribute('data-no-drop', !target);
    this._setDropTarget(drag, target?.highlight || null);
    this._scheduleAutoExpand(drag, target?.highlight || null);
    const indicator = this.shadowRoot.querySelector('.drop-indicator');
    if (!target?.line) {
      indicator.hidden = true;
      return;
    }
    const container = this.shadowRoot.querySelector('.container').getBoundingClientRect();
    indicator.style.top = `${target.line.y - container.top}px`;
    const lineStart = this._isRtl() ? container.right - target.line.start : target.line.start - container.left;
    indicator.style.insetInlineStart = `${Math.max(0, lineStart)}px`;
    indicator.hidden = false;
  }

  _setDropTarget(drag, entry) {
    if (drag.highlighted === entry) return;
    if (drag.highlighted) this._liOf(drag.highlighted)?.classList.remove('drop-target');
    drag.highlighted = entry;
    if (entry) this._liOf(entry)?.classList.add('drop-target');
  }

  /** A collapsed branch that stays under the pointer opens, so the node can go deeper. */
  _scheduleAutoExpand(drag, entry) {
    const key = entry && entry.children?.length && !this._isExpanded(entry) ? entry.key : null;
    if (drag.expandKey === key) return;
    clearTimeout(drag.expandTimer);
    drag.expandKey = key;
    if (key === null) return;
    drag.expandTimer = setTimeout(async () => {
      if (this._drag !== drag) return;
      this.expand(key);
      await this.updateComplete;
      if (this._drag === drag) this._updateTreeDrop(drag.lastX, drag.lastY);
    }, AUTO_EXPAND_DELAY);
  }

  _moveTreeByKeyboard(entry, key) {
    if (!this._canMoveEntry(entry)) return;
    const siblings = this._siblings(entry);
    const index = siblings.indexOf(entry);
    let parent = entry.parent;
    let to;
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      to = index + (key === 'ArrowUp' ? -1 : 1);
      if (to < 0 || to >= siblings.length) return;
    } else if (key === 'ArrowRight') {
      // Into the previous sibling, as its last child.
      parent = siblings[index - 1];
      if (!parent || parent.children === null) return;
      to = parent.children.length;
    } else {
      // Out of the parent, right after it.
      if (!entry.parent) return;
      parent = entry.parent.parent;
      to = this._siblings(entry.parent).indexOf(entry.parent) + 1;
    }
    if (!this._canDrop(entry, parent, to)) return;
    this._refocusKey = entry.key;
    this._move(entry, parent, to);
  }

  _move(entry, parent, to) {
    const fromParent = entry.parent;
    const from = this._siblings(entry).indexOf(entry);
    this.dispatchEvent(new CustomEvent('dile-tree-view-move', {
      bubbles: true,
      composed: true,
      detail: {
        value: entry.key,
        node: entry.node,
        fromParentValue: fromParent ? fromParent.key : null,
        fromParentNode: fromParent ? fromParent.node : null,
        fromIndex: from,
        toParentValue: parent ? parent.key : null,
        toParentNode: parent ? parent.node : null,
        toIndex: to,
      },
    }));
    // The moved node stays visible in its new branch.
    if (parent && !this._isExpanded(parent)) this.expand(parent.key);
    const targetSiblings = parent ? parent.children : this._roots;
    this._announce(entry, parent, to, targetSiblings.filter((sibling) => sibling !== entry).length + 1);
  }

  _announce(entry, parent, to, size) {
    const message = typeof this.reorderMessage === 'function' ? this.reorderMessage : defaultReorderMessage;
    this._announcement = message({
      node: entry.node,
      label: entry.label,
      position: to + 1,
      size,
      parentNode: parent ? parent.node : null,
      parentLabel: parent ? parent.label : '',
    });
  }

  _moveByKeyboard(entry, delta) {
    if (!this._canMoveEntry(entry)) return;
    const siblings = this._siblings(entry);
    const to = siblings.indexOf(entry) + delta;
    if (to < 0 || to >= siblings.length) return;
    this._refocusKey = entry.key;
    this._reorder(entry, to);
  }

  _reorder(entry, to) {
    const siblings = this._siblings(entry);
    const from = siblings.indexOf(entry);
    const parent = entry.parent;
    this.dispatchEvent(new CustomEvent('dile-tree-view-reorder', {
      bubbles: true,
      composed: true,
      detail: {
        value: entry.key,
        node: entry.node,
        parentValue: parent ? parent.key : null,
        parentNode: parent ? parent.node : null,
        from,
        to,
      },
    }));
    this._announce(entry, parent, to, siblings.length);
  }

  /** Lit moves the reordered <li>, which can take the focus away: give it back to the moved node. */
  _restoreFocusAfterMove() {
    const key = this._refocusKey;
    this._refocusKey = null;
    const entry = this._index.get(key);
    if (!entry) return;
    const active = document.activeElement;
    const focusLost = !active || active === document.body || active === this;
    if (!focusLost && !this._hasFocus()) return;
    this._focusedKey = key;
    this._liOf(entry)?.focus();
  }

  // ---------------------------------------------------------------------------
  // Form field
  // ---------------------------------------------------------------------------

  /** True when the tree is disabled by its own `disabled` property or by a disabled ancestor fieldset or form. Read only. */
  get isDisabled() {
    return Boolean(this.disabled || this._formDisabled);
  }

  /**
   * True when no node is selected (no value, an empty array, or `selection="none"`).
   * Used by the `required` check of `DileForm` and of the native validity.
   * @returns {boolean}
   */
  isEmpty() {
    return this._selectedKeys().length === 0;
  }

  /** Unselects every node: `[]` in multiple mode, `''` otherwise. Used by `DileForm` to clear the field. */
  clear() {
    this.value = this.selection === 'multiple' ? [] : '';
  }

  /** Clears the error state: `errored` and `message`. */
  clearError() {
    this.errored = false;
    this.message = '';
  }

  _copyValue(value) {
    return Array.isArray(value) ? [...value] : value;
  }

  /** Sends the selected values to the form: one entry, or one entry per value in multiple mode. */
  _updateFormValue() {
    const keys = this._selectedKeys();
    if (!keys.length || !this.name) {
      this.internals.setFormValue(null);
      return;
    }
    if (this.selection === 'multiple') {
      const data = new FormData();
      for (const key of keys) data.append(this.name, key);
      this.internals.setFormValue(data, data);
      return;
    }
    this.internals.setFormValue(keys[0]);
  }

  /** Called by the browser when the owner form is reset: restores the initial value. */
  formResetCallback() {
    super.formResetCallback?.();
    this.value = this._copyValue(this._defaultValue);
  }

  /**
   * Called by the browser when it restores the form state (going back to the page or restoring the tab,
   * when the page is not kept in the back/forward cache): selects the restored values.
   * @param {string | File | FormData | null} state - The state saved with `setFormValue()`.
   * @param {'restore' | 'autocomplete'} mode
   */
  formStateRestoreCallback(state, mode) {
    super.formStateRestoreCallback?.(state, mode);
    if (state instanceof FormData) {
      this.value = [...state.values()].map(String);
    } else if (typeof state === 'string') {
      this.value = this.selection === 'multiple' ? [state] : state;
    }
  }

  /**
   * Called by the browser when an ancestor fieldset or form is disabled or enabled.
   * @param {boolean} disabled
   */
  formDisabledCallback(disabled) {
    super.formDisabledCallback?.(disabled);
    const duringUpdate = this.isUpdatePending;
    this._formDisabled = disabled;
    if (duringUpdate) {
      // Reflecting `disabled` calls it while updating, after render(): that change would be lost
      this.updateComplete.then(() => this.requestUpdate());
    }
  }

  // ---------------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------------

  render() {
    const visible = this._visibleEntries();
    this._tabbable = this._tabbableKey(visible);
    const labelTemplate = this.label
      ? html`<label id="field-label" class="field-label" part="field-label" @click=${this._focusTree}>${this.label}</label>`
      : nothing;
    const messageTemplate = this.message
      ? html`<dile-input-message id="message" message=${this.message} ?errored=${this.errored}></dile-input-message>`
      : nothing;
    const loadingText = this.loadingText ?? dileText(this, 'treeView.loading');
    const loadingTemplate = this.loading
      ? html`<div class="loading" part="loading" role="status"><dile-spinner-icon active aria-hidden="true"></dile-spinner-icon>${loadingText ? html`<span>${loadingText}</span>` : nothing}</div>`
      : nothing;
    if (!this._roots.length) {
      if (!this.emptyText && !this.loading) return html`${labelTemplate}${messageTemplate}`;
      return html`
        ${labelTemplate}
        <div class="container ${this.errored ? 'errored' : ''}" part="container">
          ${this.loading ? loadingTemplate : html`<div class="empty" part="empty">${this.emptyText}</div>`}
        </div>
        ${messageTemplate}
      `;
    }
    return html`
      ${labelTemplate}
      <div class="container ${this.errored ? 'errored' : ''}" part="container">
        ${loadingTemplate}
        <ul
          role="tree"
          part="tree"
          aria-labelledby=${ifDefined(this.label ? 'field-label' : undefined)}
          aria-label=${ifDefined(!this.label && this.accessibleLabel ? this.accessibleLabel : undefined)}
          aria-multiselectable=${ifDefined(this.selection === 'multiple' ? 'true' : undefined)}
          aria-disabled=${ifDefined(this.isDisabled ? 'true' : undefined)}
          aria-required=${ifDefined(this.required ? 'true' : undefined)}
          aria-invalid=${ifDefined(this.errored ? 'true' : undefined)}
          aria-describedby=${ifDefined(this.message ? 'message' : undefined)}
          aria-busy=${ifDefined(this.loading ? 'true' : undefined)}
          @keydown=${this._onKeyDown}
          @focusin=${this._onFocusIn}
        >
          ${this._renderEntries(this._roots)}
        </ul>
        ${this.sortable ? html`
          <div class="drop-indicator" part="drop-indicator" hidden></div>
          <div class="visually-hidden" aria-live="polite">${this._announcement}</div>
        ` : nothing}
      </div>
      ${messageTemplate}
    `;
  }

  /** A click on the label moves the focus to the tree, like a native label. */
  _focusTree() {
    if (this.isDisabled) return;
    this.shadowRoot.querySelector('li[role="treeitem"][tabindex="0"]')?.focus();
  }

  _renderEntries(entries) {
    return repeat(entries, (entry) => entry.key, (entry, i) => this._renderEntry(entry, i + 1, entries.length));
  }

  _renderEntry(entry, position, size) {
    const isBranch = this._isBranch(entry);
    const expanded = this._isExpanded(entry);
    const selected = this._isSelected(entry);
    const loading = this._loading.has(entry.key);
    const icon = expanded && entry.expandedIcon ? entry.expandedIcon : entry.icon;
    return html`
      <li
        role="treeitem"
        data-uid=${entry.uid}
        class=${classMap({ selected, expanded, disabled: entry.disabled, branch: isBranch })}
        tabindex=${entry.key === this._tabbable ? '0' : '-1'}
        aria-labelledby="row-${entry.uid}"
        aria-level=${entry.level + 1}
        aria-setsize=${size}
        aria-posinset=${position}
        aria-expanded=${ifDefined(isBranch ? String(expanded) : undefined)}
        aria-selected=${ifDefined(this.selection !== 'none' ? String(selected) : undefined)}
        aria-disabled=${ifDefined(entry.disabled ? 'true' : undefined)}
        aria-busy=${ifDefined(loading ? 'true' : undefined)}
      >
        <div
          class="row"
          part="row${selected ? ' row-selected' : ''}"
          id="row-${entry.uid}"
          style="--level: ${entry.level}"
          @click=${(e) => this._onRowClick(e, entry)}
        >
          ${this.sortable ? this._renderHandle(entry) : nothing}
          <span class="toggle" aria-hidden="true" @click=${isBranch ? (e) => this._onToggleClick(e, entry) : null}>
            ${isBranch ? html`<dile-iconlib icon="lucide.chevron-right"></dile-iconlib>` : nothing}
          </span>
          ${icon ? html`<dile-iconlib class="node-icon" part="icon" icon=${icon} aria-hidden="true"></dile-iconlib>` : nothing}
          <span class="node-label" part="label" @pointerenter=${this._updateLabelTitle}>${entry.label}</span>
          ${entry.badge ? html`<span class="badge" part="badge">${entry.badge}</span>` : nothing}
          ${typeof this.contentRenderer === 'function' ? this.contentRenderer(entry.node) : nothing}
          ${loading ? html`<dile-spinner-icon active aria-hidden="true"></dile-spinner-icon>` : nothing}
        </div>
        ${expanded && entry.children ? this._renderGroup(entry) : nothing}
      </li>
    `;
  }

  _renderHandle(entry) {
    if (!this._canMoveEntry(entry)) return html`<span class="handle fixed" aria-hidden="true"></span>`;
    return html`
      <span
        class="handle"
        part="handle"
        aria-hidden="true"
        @pointerdown=${(e) => this._onHandlePointerDown(e, entry)}
        @click=${(e) => e.stopPropagation()}
      ><dile-iconlib icon="lucide.grip-vertical"></dile-iconlib></span>
    `;
  }

  _renderGroup(entry) {
    if (!entry.children.length) {
      return (this.emptyBranchText ?? dileText(this, 'treeView.emptyBranch'))
        ? html`<div class="empty-branch" part="empty-branch" aria-hidden="true" style="--level: ${entry.level + 1}">${(this.emptyBranchText ?? dileText(this, 'treeView.emptyBranch'))}</div>`
        : nothing;
    }
    return html`<ul role="group">${this._renderEntries(entry.children)}</ul>`;
  }
}
