export { DileEditor } from './src/DileEditor.js';

// Toolbar extension API: items, commands and dialogs for `additionalCommands`
export { ToolbarItem, ToolbarLink, ToolbarImage } from './src/prosemirror/toolbar-item.js';
export {
  boldCommand,
  italicCommand,
  codeMarkCommand,
  linkCommand,
  setParagraphCommand,
  setCodeCommand,
  headingCommandCreator,
  setUnorderedListCommand,
  setOrderedListCommand,
  liftCommand,
  sinkCommand,
  liftListItemCommand,
  blockquoteCommand,
  inBlockquote,
  horizontalRuleCommand,
  markActive,
} from './src/prosemirror/markdown-commands.js';
export { setLinkCommand, removeLinkCommand } from './src/prosemirror/link-commands.js';
export { DileEditorImageDialog } from './src/dile-editor-image-dialog.js';
export { DileEditorLinkDialog } from './src/dile-editor-link-dialog.js';
