import { Plugin } from "prosemirror-state";

/** Tag name of the toolbar, rendered by `dile-editor-markdown` right before the editable surface. */
export const toolbarElement = 'dile-editor-toolbar';

/**
 * Notifies the state changes of the view (content and selection), so the toolbar updates the state of
 * its items. The toolbar itself is rendered by `dile-editor-markdown`.
 * @param {(view: import('prosemirror-view').EditorView, prevState: import('prosemirror-state').EditorState) => void} onUpdate
 */
export const menuPlugin = (onUpdate) => new Plugin({
  view() {
    return {
      update(view, prevState) {
        onUpdate(view, prevState);
      }
    };
  }
});
