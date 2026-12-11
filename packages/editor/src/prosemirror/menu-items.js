import { undo, redo } from "prosemirror-history";
import '@dile/iconlib/material-icons/format-bold.js';
import '@dile/iconlib/material-icons/format-italic.js';
import '@dile/iconlib/material-icons/code.js';
import '@dile/iconlib/material-icons/redo.js';
import '@dile/iconlib/material-icons/undo.js';
import '@dile/iconlib/material-icons/format-indent-decrease.js';
import '@dile/iconlib/material-icons/format-indent-increase.js';
import '@dile/iconlib/material-icons/format-quote.js';
import '@dile/iconlib/material-icons/format-list-bulleted.js';
import '@dile/iconlib/material-icons/format-list-numbered.js';
import '@dile/iconlib/material-icons/insert-link.js';
import '@dile/iconlib/material-icons/link-off.js';
import '@dile/iconlib/material-icons/image.js';
import {
  boldCommand,
  italicCommand,
  setCodeCommand,
  setParagraphCommand,
  headingCommandCreator,
  setUnorderedListCommand,
  setOrderedListCommand,
  liftCommand,
  codeMarkCommand,
  blockquoteCommand,
  inBlockquote,
  horizontalRuleCommand,
  sinkCommand,
} from './markdown-commands.js';
import { horizontalRuleIcon } from '../icons.js';
import { schema } from "prosemirror-markdown";
import { ToolbarItem, ToolbarLink, ToolbarRemoveLink, ToolbarImage } from "./toolbar-item.js";

export const getToolbarItems = (config, additionalItems) => [
  new ToolbarItem({
    command: boldCommand,
    commandName: 'bold',
    mark: schema.marks.strong,
    shortcut: 'Mod-b',
    icon: 'material.format-bold',
  }),
  new ToolbarItem({
    command: italicCommand,
    commandName: 'italic',
    mark: schema.marks.em,
    shortcut: 'Mod-i',
    icon: 'material.format-italic',
  }),
  new ToolbarItem({
    command: codeMarkCommand,
    commandName: 'code_mark',
    mark: schema.marks.code,
    shortcut: 'Mod-`',
    icon: 'material.code',
  }),
  new ToolbarLink({
    commandName: 'link',
    shortcut: 'Mod-k',
    icon: 'material.insert-link',
  }),
  new ToolbarRemoveLink({
    commandName: 'removeLink',
    icon: 'material.link-off',
  }),
  new ToolbarImage({
    commandName: 'image',
    icon: 'material.image',
  }),
  new ToolbarItem({
    command: blockquoteCommand,
    commandName: 'blockquote',
    shortcut: 'Ctrl->',
    isPressed: inBlockquote,
    icon: 'material.format-quote',
  }),
  new ToolbarItem({
    command: horizontalRuleCommand,
    commandName: 'horizontal_rule',
    shortcut: 'Mod-_',
    icon: horizontalRuleIcon,
  }),
  new ToolbarItem({
    command: setUnorderedListCommand,
    commandName: 'unordered_list',
    shortcut: 'Shift-Ctrl-8',
    icon: 'material.format-list-bulleted',
  }),
  new ToolbarItem({
    command: setOrderedListCommand,
    commandName: 'ordered_list',
    shortcut: 'Shift-Ctrl-9',
    icon: 'material.format-list-numbered',
  }),
  new ToolbarItem({
    command: liftCommand,
    commandName: 'lift',
    shortcut: 'Mod-[',
    icon: 'material.format-indent-decrease',
  }),
  new ToolbarItem({
    command: sinkCommand,
    commandName: 'sink',
    shortcut: 'Mod-]',
    icon: 'material.format-indent-increase',
  }),
  ...additionalItems,
].filter(item => config[item.commandName] !== false);

export const getUndoItems = (config, additionalItems) => [
  new ToolbarItem({
    command: undo,
    commandName: 'undo',
    shortcut: 'Mod-z',
    icon: 'material.undo',
  }),
  new ToolbarItem({
    command: redo,
    commandName: 'redo',
    shortcut: 'Shift-Mod-z',
    icon: 'material.redo',
  }),
  ...additionalItems,
].filter(item => config[item.commandName] !== false);

export const getBlockItems = (config, additionalItems) => [
  {
    command: setParagraphCommand,
    commandName: 'paragraph',
  },
  {
    command: setCodeCommand,
    commandName: 'code',
  },
  {
    command: headingCommandCreator(1),
    commandName: 'h1',
  },
  {
    command: headingCommandCreator(2),
    commandName: 'h2',
  },
  {
    command: headingCommandCreator(3),
    commandName: 'h3',
  },
  {
    command: headingCommandCreator(4),
    commandName: 'h4',
  },
  {
    command: headingCommandCreator(5),
    commandName: 'h5',
  },
  {
    command: headingCommandCreator(6),
    commandName: 'h6',
  },
  ...additionalItems,
].filter(item => config[item.commandName] !== false);