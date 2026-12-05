import { Plugin } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";

/**
 * Whether the document is empty: a single empty paragraph.
 * @param {import('prosemirror-model').Node} doc
 */
export const isEmptyDoc = (doc) => {
  const first = doc.firstChild;
  return doc.childCount == 1 && first.type.name == 'paragraph' && first.content.size == 0;
};

/**
 * Shows a placeholder while the document is empty. The paragraph gets the `placeholder` class and a
 * `data-placeholder` attribute with the text, shown by the editor styles with a `::before`.
 * @param {() => string} getPlaceholder - Returns the current placeholder text. The decorations are
 *   computed on every view update, so a new text is shown after `view.setProps({})`.
 */
export const placeholderPlugin = (getPlaceholder) => new Plugin({
  props: {
    decorations(state) {
      const text = getPlaceholder();
      if (!text || !isEmptyDoc(state.doc)) {
        return null;
      }
      return DecorationSet.create(state.doc, [
        Decoration.node(0, state.doc.firstChild.nodeSize, {
          class: 'placeholder',
          'data-placeholder': text,
        }),
      ]);
    },
  },
});
