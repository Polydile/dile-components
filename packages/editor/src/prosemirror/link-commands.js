import { TextSelection } from "prosemirror-state";
import { schema } from "prosemirror-markdown";
import { isSafeUrl } from '../url-utils.js';

/**
 * Range of the link at the selection: the whole link around the cursor, or around a selection that
 * is inside a single link. `null` when the selection is not inside a link.
 * @param {import('prosemirror-state').EditorState} state
 * @returns {{ from: number, to: number, href: string, title: string, text: string } | null}
 */
export function getLinkRange(state) {
  const type = schema.marks.link;
  const { $from, $to, from, to, empty } = state.selection;
  const parent = $from.parent;
  if (!parent.isTextblock || !$from.sameParent($to)) {
    return null;
  }
  const start = $from.start();
  const after = $from.nodeAfter;
  let mark = after && type.isInSet(after.marks);
  if (mark && empty) {
    // A cursor at the edges of a link is not inside it
    const before = $from.nodeBefore;
    if (!before || !mark.isInSet(before.marks)) {
      mark = null;
    }
  }
  if (!mark) {
    return null;
  }
  const index = $from.index();
  let startIndex = index;
  let endIndex = index + 1;
  while (startIndex > 0 && mark.isInSet(parent.child(startIndex - 1).marks)) {
    startIndex--;
  }
  while (endIndex < parent.childCount && mark.isInSet(parent.child(endIndex).marks)) {
    endIndex++;
  }
  let linkFrom = start;
  for (let i = 0; i < startIndex; i++) {
    linkFrom += parent.child(i).nodeSize;
  }
  let linkTo = linkFrom;
  for (let i = startIndex; i < endIndex; i++) {
    linkTo += parent.child(i).nodeSize;
  }
  if (!empty && (from < linkFrom || to > linkTo)) {
    // The selection goes beyond the link
    return null;
  }
  return {
    from: linkFrom,
    to: linkTo,
    href: mark.attrs.href || '',
    title: mark.attrs.title || '',
    text: state.doc.textBetween(linkFrom, linkTo),
  };
}

/**
 * What the link dialog does with the current selection:
 * - `edit`: the selection is inside a link, the dialog edits it (`href`, `title` and `text` of the link).
 * - `selection`: there is selected text, the link is applied to it.
 * - `insert`: the cursor is not in a link and nothing is selected, a new link is inserted with its text.
 * @param {import('prosemirror-state').EditorState} state
 * @returns {{ mode: 'edit' | 'selection' | 'insert', href: string, title: string, text: string }}
 */
export function getLinkDialogContext(state) {
  const link = getLinkRange(state);
  if (link) {
    return { mode: 'edit', href: link.href, title: link.title, text: link.text };
  }
  const { from, to, empty } = state.selection;
  if (!empty) {
    return { mode: 'selection', href: '', title: '', text: state.doc.textBetween(from, to, ' ') };
  }
  return { mode: 'insert', href: '', title: '', text: '' };
}

/**
 * Whether a link can be inserted or applied at the selection: in a textblock that allows links (not in
 * a code block nor in inline code).
 * @param {import('prosemirror-state').EditorState} state
 */
export function canLink(state) {
  const { $from, empty } = state.selection;
  if (!$from.parent.inlineContent || $from.parent.type.spec.code) {
    return false;
  }
  if (!$from.parent.type.allowsMarkType(schema.marks.link)) {
    return false;
  }
  if (empty) {
    return !schema.marks.code.isInSet(state.storedMarks || $from.marks());
  }
  return true;
}

/**
 * Whether the selection is inside a link or the selected text has links: the remove link command applies.
 * @param {import('prosemirror-state').EditorState} state
 */
export function linkActive(state) {
  const { from, to, empty } = state.selection;
  return !!getLinkRange(state) || (!empty && state.doc.rangeHasMark(from, to, schema.marks.link));
}

/**
 * Command that inserts, applies or edits a link (see `getLinkDialogContext()`). Does nothing with an
 * unsafe URL (see `isSafeUrl()`).
 * @param {{ href: string, title?: string, text?: string }} attrs - `text` is the text of an inserted
 *   link (the URL when empty) or the new text of an edited link (unchanged when empty).
 * @returns {import('prosemirror-state').Command}
 */
export function setLinkCommand({ href, title = '', text = '' }) {
  return (state, dispatch) => {
    href = (href || '').trim();
    if (!href || !isSafeUrl(href) || !canLink(state)) {
      return false;
    }
    if (!dispatch) {
      return true;
    }
    const type = schema.marks.link;
    const mark = type.create({ href, title: title || null });
    const tr = state.tr;
    const link = getLinkRange(state);
    if (link) {
      if (text && text != link.text) {
        const marks = state.doc.resolve(link.from + 1).marks().filter(m => m.type != type);
        tr.replaceWith(link.from, link.to, schema.text(text, mark.addToSet(marks)));
        tr.setSelection(TextSelection.create(tr.doc, link.from + text.length));
      } else {
        tr.removeMark(link.from, link.to, type).addMark(link.from, link.to, mark);
      }
    } else if (!state.selection.empty) {
      const { from, to } = state.selection;
      tr.removeMark(from, to, type).addMark(from, to, mark);
    } else {
      const linkText = text || href;
      const marks = (state.storedMarks || state.selection.$from.marks()).filter(m => m.type != type);
      tr.replaceSelectionWith(schema.text(linkText, mark.addToSet(marks)), false);
    }
    dispatch(tr.removeStoredMark(type).scrollIntoView());
    return true;
  };
}

/**
 * Removes the link at the selection: the whole link around the cursor, or the links in the selected text.
 * @type {import('prosemirror-state').Command}
 */
export function removeLinkCommand(state, dispatch) {
  const type = schema.marks.link;
  const link = getLinkRange(state);
  let { from, to, empty } = state.selection;
  if (link) {
    from = link.from;
    to = link.to;
  } else if (empty || !state.doc.rangeHasMark(from, to, type)) {
    return false;
  }
  if (dispatch) {
    dispatch(state.tr.removeMark(from, to, type).removeStoredMark(type));
  }
  return true;
}
