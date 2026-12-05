import {
  toggleMark,
  setBlockType,
  lift,
  wrapIn,
} from "prosemirror-commands";
import {
  schema,
} from "prosemirror-markdown";
import { liftTarget } from "prosemirror-transform";
import { wrapInList, liftListItem, sinkListItem } from "prosemirror-schema-list"

export const codeMarkCommand = toggleMark(schema.marks.code);
export const boldCommand = toggleMark(schema.marks.strong);
export const italicCommand = toggleMark(schema.marks.em);
export const setCodeCommand = setBlockType(schema.nodes.code_block);
export const setParagraphCommand = setBlockType(schema.nodes.paragraph);
export const setUnorderedListCommand = wrapInList(schema.nodes.bullet_list, {tight: true});
export const setOrderedListCommand = wrapInList(schema.nodes.ordered_list, {tight: true});
export const liftCommand = lift;
export const linkCommand = (attrs) => toggleMark(schema.marks.link, attrs);
const wrapInBlockquote = wrapIn(schema.nodes.blockquote);

/**
 * Range of the selected blocks inside their closest blockquote, or `null` when the selection is not
 * in a blockquote.
 * @param {import('prosemirror-state').EditorState} state
 */
function blockquoteRange(state) {
  const { $from, $to } = state.selection;
  return $from.blockRange($to, node => node.type == schema.nodes.blockquote);
}

/**
 * Whether the selection is inside a blockquote.
 * @param {import('prosemirror-state').EditorState} state
 */
export function inBlockquote(state) {
  return !!blockquoteRange(state);
}

/**
 * Toggles the blockquote: inside a blockquote it moves the selected blocks out of it (the rest of the
 * quote stays quoted), otherwise it wraps the selected blocks in a blockquote.
 * @type {import('prosemirror-state').Command}
 */
export function blockquoteCommand(state, dispatch) {
  const range = blockquoteRange(state);
  if (!range) {
    return wrapInBlockquote(state, dispatch);
  }
  const target = liftTarget(range);
  if (target === null) {
    return false;
  }
  if (dispatch) {
    dispatch(state.tr.lift(range, target).scrollIntoView());
  }
  return true;
}
/** Indents the list item at the selection: it becomes a nested item of the previous one. */
export const sinkCommand = sinkListItem(schema.nodes.list_item);
/** Moves the list item at the selection one level out (out of the list at the first level). */
export const liftListItemCommand = liftListItem(schema.nodes.list_item);

/**
 * Inserts a horizontal rule in place of the selection.
 * @type {import('prosemirror-state').Command}
 */
export function horizontalRuleCommand(state, dispatch) {
  const type = schema.nodes.horizontal_rule;
  const $from = state.selection.$from;
  let canInsert = false;
  for (let depth = $from.depth; depth >= 0; depth--) {
    const index = $from.index(depth);
    if ($from.node(depth).canReplaceWith(index, index, type)) {
      canInsert = true;
      break;
    }
  }
  if (!canInsert) {
    return false;
  }
  if (dispatch) {
    dispatch(state.tr.replaceSelectionWith(type.create()).scrollIntoView());
  }
  return true;
}

/**
 * Key bindings for lists: Tab indents the list item and Shift-Tab moves it out. Outside a list (or
 * when the item cannot be indented) they do nothing, so Tab keeps moving the focus out of the editor.
 */
export const listKeymap = {
  'Tab': sinkCommand,
  'Shift-Tab': liftListItemCommand,
};

/**
 * `listKeymap` for a toolbar config: without `Tab` when `sink` is disabled and without `Shift-Tab`
 * when `lift` is disabled, so the keys move the focus as usual.
 * @param {Object<string, boolean>} [config] - Toolbar config of `dile-editor`.
 */
export function buildListKeymap(config = {}) {
  const keys = {};
  if (config.sink !== false) {
    keys['Tab'] = sinkCommand;
  }
  if (config.lift !== false) {
    keys['Shift-Tab'] = liftListItemCommand;
  }
  return keys;
}

export function markActive(state, type) {
  let { from, $from, to, empty } = state.selection
  if (empty) {
    return !!type.isInSet(state.storedMarks || $from.marks())
  } else {
    return state.doc.rangeHasMark(from, to, type)
  } 
}

export function headingCommandCreator(level) {
  return setBlockType(schema.nodes.heading, { level });
}