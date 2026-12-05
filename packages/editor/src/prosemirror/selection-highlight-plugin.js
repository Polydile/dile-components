import { Plugin, PluginKey, NodeSelection } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";

/** Key of the plugin: dispatch `setMeta(selectionHighlightKey, true | false)` to show or hide the highlight */
export const selectionHighlightKey = new PluginKey('dile-editor-selection-highlight');

/**
 * Keeps the selection visible while the focus is out of the editor, like when a toolbar dialog is open:
 * the browser does not paint the selection of an editor without focus. While it is on, the selected text
 * gets the `selection-highlight` class (a selected node, like an image, gets it too).
 */
export const selectionHighlightPlugin = () => new Plugin({
  key: selectionHighlightKey,
  state: {
    init: () => false,
    apply(tr, active) {
      const meta = tr.getMeta(selectionHighlightKey);
      return meta === undefined ? active : !!meta;
    },
  },
  props: {
    decorations(state) {
      const { selection } = state;
      if (!selectionHighlightKey.getState(state) || selection.empty) {
        return null;
      }
      const decoration = selection instanceof NodeSelection
        ? Decoration.node(selection.from, selection.to, { class: 'selection-highlight' })
        : Decoration.inline(selection.from, selection.to, { class: 'selection-highlight' });
      return DecorationSet.create(state.doc, [decoration]);
    },
  },
});

/**
 * Shows or hides the selection highlight of a view.
 * @param {import('prosemirror-view').EditorView} view
 * @param {boolean} active
 */
export function setSelectionHighlight(view, active) {
  if (!view?.state?.config || typeof view.dispatch != 'function' || !selectionHighlightKey.get(view.state)) {
    return;
  }
  if (selectionHighlightKey.getState(view.state) == active) {
    return;
  }
  view.dispatch(view.state.tr.setMeta(selectionHighlightKey, active).setMeta('addToHistory', false));
}
