// Adapted from `buildKeymap` of prosemirror-example-setup 1.2.4
// (https://github.com/ProseMirror/prosemirror-example-setup), MIT license,
// Copyright (C) 2015-2017 by Marijn Haverbeke <marijn@haverbeke.berlin> and others.
// Copied so the editor does not depend on that package (and on prosemirror-menu, that it pulls).
import { undo, redo } from 'prosemirror-history';
import { undoInputRule } from 'prosemirror-inputrules';
import {
  toggleMark,
  wrapIn,
  chainCommands,
  exitCode,
  setBlockType,
  joinUp,
  joinDown,
  lift,
  selectParentNode,
} from 'prosemirror-commands';
import { wrapInList, splitListItem, liftListItem, sinkListItem } from 'prosemirror-schema-list';

const mac = typeof navigator != 'undefined' ? /Mac|iP(hone|[oa]d)/.test(navigator.platform) : false;

/**
 * Key bindings for the nodes and marks of a schema: marks (`Mod-b`, `Mod-i`, ``Mod-` ``), lists
 * (`Shift-Ctrl-8`, `Shift-Ctrl-9`, `Enter`, `Mod-[`, `Mod-]`), block types (`Shift-Ctrl-0`, `Shift-Ctrl-\`,
 * `Shift-Ctrl-1` to `6`), blockquote (`Ctrl->`), hard break (`Shift-Enter`, `Mod-Enter`), horizontal rule
 * (`Mod-_`), undo / redo, `Backspace` (undoes the last input rule) and others.
 * @param {import('prosemirror-model').Schema} schema
 * @param {Object<string, string | false>} [mapKeys] - Renames (`{ "Mod-b": "Mod-g" }`) or removes (`false`) bindings.
 * @returns {Object<string, import('prosemirror-state').Command>}
 */
export function buildKeymap(schema, mapKeys) {
  const keys = {};
  let type;
  function bind(key, cmd) {
    if (mapKeys) {
      const mapped = mapKeys[key];
      if (mapped === false) {
        return;
      }
      if (mapped) {
        key = mapped;
      }
    }
    keys[key] = cmd;
  }

  bind('Mod-z', undo);
  bind('Shift-Mod-z', redo);
  bind('Backspace', undoInputRule);
  if (!mac) {
    bind('Mod-y', redo);
  }
  bind('Alt-ArrowUp', joinUp);
  bind('Alt-ArrowDown', joinDown);
  bind('Mod-BracketLeft', lift);
  bind('Escape', selectParentNode);
  if ((type = schema.marks.strong)) {
    bind('Mod-b', toggleMark(type));
    bind('Mod-B', toggleMark(type));
  }
  if ((type = schema.marks.em)) {
    bind('Mod-i', toggleMark(type));
    bind('Mod-I', toggleMark(type));
  }
  if ((type = schema.marks.code)) {
    bind('Mod-`', toggleMark(type));
  }
  if ((type = schema.nodes.bullet_list)) {
    bind('Shift-Ctrl-8', wrapInList(type));
  }
  if ((type = schema.nodes.ordered_list)) {
    bind('Shift-Ctrl-9', wrapInList(type));
  }
  if ((type = schema.nodes.blockquote)) {
    bind('Ctrl->', wrapIn(type));
  }
  if ((type = schema.nodes.hard_break)) {
    const br = type;
    const cmd = chainCommands(exitCode, (state, dispatch) => {
      if (dispatch) {
        dispatch(state.tr.replaceSelectionWith(br.create()).scrollIntoView());
      }
      return true;
    });
    bind('Mod-Enter', cmd);
    bind('Shift-Enter', cmd);
    if (mac) {
      bind('Ctrl-Enter', cmd);
    }
  }
  if ((type = schema.nodes.list_item)) {
    bind('Enter', splitListItem(type));
    bind('Mod-[', liftListItem(type));
    bind('Mod-]', sinkListItem(type));
  }
  if ((type = schema.nodes.paragraph)) {
    bind('Shift-Ctrl-0', setBlockType(type));
  }
  if ((type = schema.nodes.code_block)) {
    bind('Shift-Ctrl-\\', setBlockType(type));
  }
  if ((type = schema.nodes.heading)) {
    for (let i = 1; i <= 6; i++) {
      bind('Shift-Ctrl-' + i, setBlockType(type, { level: i }));
    }
  }
  if ((type = schema.nodes.horizontal_rule)) {
    const hr = type;
    bind('Mod-_', (state, dispatch) => {
      if (dispatch) {
        dispatch(state.tr.replaceSelectionWith(hr.create()).scrollIntoView());
      }
      return true;
    });
  }
  return keys;
}
