import { html } from "lit";
import { undo, redo } from "prosemirror-history";
import {
  formatBoldIcon,
  formatItalicIcon,
  codeIcon,
  redoIcon,
  undoIcon,
  formatIndentDecreaseIcon,
  formatListBulletedIcon,
  formatListNumberedIcon,
  insertLinkIcon,
  linkOffIcon,
  imageIcon,
} from '@dile/icons';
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
  linkCommand,
} from './markdown-commands.js';
import { schema } from "prosemirror-markdown";
import { ToolbarItem, ToolbarLink, ToolbarRemoveLink, ToolbarImage } from "./toolbar-item.js";

export const getToolbarItems = (config, additionalItems) => [
  new ToolbarItem({
    command: boldCommand,
    commandName: 'bold',
    mark: schema.marks.strong,
    shortcut: 'Mod-b',
    icon: formatBoldIcon,
  }),
  new ToolbarItem({
    command: italicCommand,
    commandName: 'italic',
    mark: schema.marks.em,
    shortcut: 'Mod-i',
    icon: formatItalicIcon,
  }),
  new ToolbarItem({
    command: codeMarkCommand,
    commandName: 'code_mark',
    mark: schema.marks.code,
    shortcut: 'Mod-`',
    icon: codeIcon,
  }),
  new ToolbarLink({
    command: linkCommand,
    commandName: 'link',
    icon: insertLinkIcon,
    dialogTemplate:(language) => html`<dile-editor-link-dialog language="${language}" id="linkDialog"></dile-editor-link-dialog> `,
  }),
  new ToolbarRemoveLink({
    commandName: 'removeLink',
    icon: linkOffIcon,
  }),
  new ToolbarImage({
    command: linkCommand,
    commandName: 'image',
    icon: imageIcon,
    dialogTemplate:(language) => html`<dile-editor-image-dialog language="${language}" id="imageDialog"></dile-editor-image-dialog> `,
  }),
  new ToolbarItem({
    command: setUnorderedListCommand,
    commandName: 'unordered_list',
    shortcut: 'Shift-Ctrl-8',
    icon: formatListBulletedIcon,
  }),
  new ToolbarItem({
    command: setOrderedListCommand,
    commandName: 'ordered_list',
    shortcut: 'Shift-Ctrl-9',
    icon: formatListNumberedIcon,
  }),
  new ToolbarItem({
    command: liftCommand,
    commandName: 'lift',
    shortcut: 'Mod-[',
    icon: formatIndentDecreaseIcon,
  }),
  ...additionalItems,
].filter(item => config[item.commandName] !== false);

export const getUndoItems = (config, additionalItems) => [
  new ToolbarItem({
    command: undo,
    commandName: 'undo',
    shortcut: 'Mod-z',
    icon: undoIcon,
  }),
  new ToolbarItem({
    command: redo,
    commandName: 'redo',
    shortcut: 'Shift-Mod-z',
    icon: redoIcon,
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
  ...additionalItems,
].filter(item => config[item.commandName] !== false);