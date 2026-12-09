import { markActive } from './markdown-commands.js';
import { canLink, getLinkRange, linkActive, removeLinkCommand } from './link-commands.js';

/**
 * Command of the `dile-editor` toolbar. Used for the default items and for the `toolbarItems` /
 * `undoItems` of `additionalCommands`.
 *
 * Config:
 * - `command`: ProseMirror command `(state, dispatch, view) => boolean`.
 * - `commandName`: name of the command. `disableToolbarItems` only accepts the names of the default
 *   items: an additional item with one of those names is disabled with it.
 * - `icon`: icon of the button, rendered by `dile-icon`: an icon object of `@dile/icons` (`boldIcon`), or the
 *   `"family.name"` string of an `@dile/iconlib` icon (`"lucide.house"`), whose module must be imported
 *   (`@dile/iconlib/lucide-icons/house.js`).
 * - `label` (optional): translation key, or text, of the accessible name and tooltip of the button.
 *   Defaults to `commandName`.
 * - `shortcut` (optional): keyboard shortcut shown in the tooltip, in ProseMirror keymap notation (`"Mod-b"`).
 * - `mark` (optional): ProseMirror mark type toggled by the command. When set, the button is a toggle
 *   button (`aria-pressed`) that is pressed while the selection has the mark.
 * - `isPressed` (optional): `(state) => boolean`, for toggle commands that are not marks (like the
 *   blockquote). When set, the button is a toggle button pressed while it returns `true`.
 * - `dialogTemplate` (optional): `(language) => TemplateResult` of a dialog opened by the button. It receives
 *   the language of the editor, already resolved (`"en"`, `"es"`...) when `dile-editor` has no `language`. Only
 *   for items that open a dialog (`ToolbarLink`, `ToolbarImage`). The
 *   dialog needs the `id` of the item `dialog` (`linkDialog` for `ToolbarLink`, `imageDialog` for
 *   `ToolbarImage`) and an `open(view)` method. Without it, `ToolbarLink` and `ToolbarImage` open the
 *   link / image dialog of the editor.
 */
export class ToolbarItem {
  constructor(config) {
    /** Whether the command can be applied to the current selection (the button is enabled). */
    this.active = true;
    /** `true` / `false` for toggle buttons (pressed state), `undefined` for plain buttons. */
    this.pressed = config.mark || config.isPressed ? false : undefined;
    this.visible = true;
    this.command = config.command;
    this.commandName = config.commandName;
    this.label = config.label;
    this.shortcut = config.shortcut;
    this.mark = config.mark;
    this.isPressed = config.isPressed;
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
    if (this.isPressed) {
      this.pressed = !!this.isPressed(editorView.state);
    } else if (this.mark) {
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

/**
 * Toolbar item that opens the link dialog: it inserts a link at the cursor, applies it to the selected
 * text, or edits the link at the cursor (its `label` is then `link_edit`). It does not need a `command`.
 */
export class ToolbarLink extends ToolbarItem {
  constructor(config) {
    super(config);
    this.dialog = 'linkDialog';
    this.defaultLabel = config.label;
  }
  checkActive(editorView) {
    const state = editorView.state;
    this.active = canLink(state);
    this.label = getLinkRange(state) ? 'link_edit' : this.defaultLabel;
  }
}

/**
 * Toolbar item that opens the image dialog, to insert an image or edit the selected one. It does not need
 * a `command`: it is always enabled.
 */
export class ToolbarImage extends ToolbarItem {
  constructor(config) {
    super(config);
    this.dialog = 'imageDialog';
  }
  checkActive() {
    this.active = true;
  }
}

export class ToolbarRemoveLink extends ToolbarItem {
  constructor(config) {
    super(config);
    this.visible = false;
  }
  checkActive(editorView) {
    this.visible = linkActive(editorView.state);
  }
  doCommand(editorView) {
    removeLinkCommand(editorView.state, editorView.dispatch);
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
