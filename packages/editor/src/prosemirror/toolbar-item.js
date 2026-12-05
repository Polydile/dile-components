import { markActive } from './markdown-commands.js';
import { toggleMark } from 'prosemirror-commands';
import {
  schema,
} from "prosemirror-markdown";

/**
 * Command of the `dile-editor` toolbar. Used for the default items and for the `toolbarItems` /
 * `undoItems` of `additionalCommands`.
 *
 * Config:
 * - `command`: ProseMirror command `(state, dispatch, view) => boolean`.
 * - `commandName`: unique name, also the key used by `disableToolbarItems`.
 * - `icon`: icon of the button (an icon of `@dile/icons`).
 * - `label` (optional): translation key, or text, of the accessible name and tooltip of the button.
 *   Defaults to `commandName`.
 * - `shortcut` (optional): keyboard shortcut shown in the tooltip, in ProseMirror keymap notation (`"Mod-b"`).
 * - `mark` (optional): ProseMirror mark type toggled by the command. When set, the button is a toggle
 *   button (`aria-pressed`) that is pressed while the selection has the mark.
 * - `dialogTemplate` (optional): `(language) => TemplateResult` of a dialog opened by the button.
 */
export class ToolbarItem {
  constructor(config) {
    /** Whether the command can be applied to the current selection (the button is enabled). */
    this.active = true;
    /** `true` / `false` for toggle buttons (pressed state), `undefined` for plain buttons. */
    this.pressed = config.mark ? false : undefined;
    this.visible = true;
    this.command = config.command;
    this.commandName = config.commandName;
    this.label = config.label;
    this.shortcut = config.shortcut;
    this.mark = config.mark;
    this.icon = config.icon;
    this.dialogTemplate = config.dialogTemplate;
  }

  /** Alias of `active`: whether the command can be applied. */
  get enabled() {
    return this.active;
  }
  set enabled(value) {
    this.active = value;
  }

  checkActive(editorView) {
    this.active = this.command(editorView.state, null, editorView);
    if (this.mark) {
      this.pressed = markActive(editorView.state, this.mark);
    }
  }

  doCommand(editorView) {
    this.command(editorView.state, editorView.dispatch)
  }

  is(commandName) {
    return commandName == this.commandName;
  }
}

export class ToolbarLink extends ToolbarItem {
  constructor(config) {
    super(config);
    this.dialog = 'linkDialog';
  }
  checkActive(editorView) {
    this.visible = !markActive(editorView.state, schema.marks.link);
    this.active = ! editorView.state.selection.empty;
  }
}

export class ToolbarImage extends ToolbarItem {
  constructor(config) {
    super(config);
    this.dialog = 'imageDialog';
  }
  checkActive(editorView) {
    this.active = true
  }
}

export class ToolbarRemoveLink extends ToolbarItem {
  constructor(config) {
    super(config);
    this.visible = false;
  }
  checkActive(editorView) {
    this.visible = markActive(editorView.state, schema.marks.link);
  }
  doCommand(editorView) {
    if (markActive(editorView.state, schema.marks.link)) {
      toggleMark(schema.marks.link)(editorView.state, editorView.dispatch)
    }
  }
}

/**
 * Text of a ProseMirror key binding for a tooltip: `"Mod-b"` is `"Ctrl+B"` (`"⌘+B"` on Apple devices).
 * @param {string} shortcut - Key binding in ProseMirror notation.
 * @param {boolean} [mac] - Whether to use the Apple names.
 */
export function formatShortcut(shortcut, mac = isMac()) {
  if (!shortcut) {
    return '';
  }
  const names = mac
    ? { Mod: '⌘', Ctrl: '⌃', Shift: '⇧', Alt: '⌥' }
    : { Mod: 'Ctrl', Ctrl: 'Ctrl', Shift: 'Shift', Alt: 'Alt' };
  // The last part is the key: it can be "-" itself
  const parts = shortcut.split(/-(?!$)/);
  const key = parts.pop();
  const keyName = { BracketLeft: '[', BracketRight: ']' }[key] || (key.length == 1 ? key.toUpperCase() : key);
  return [...parts.map(modifier => names[modifier] || modifier), keyName].join('+');
}

function isMac() {
  return typeof navigator != 'undefined' && /Mac|iP(hone|[oa]d)/.test(navigator.platform);
}
