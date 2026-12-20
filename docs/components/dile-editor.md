---
title: Editor
package: '@dile/editor'
element: '&lt;dile-editor&gt;'
status: stable
summary: Rich markdown editor component with WYSIWYG and plain markdown editing modes. Customizable toolbar and language support for interfaces.
tags: utils, markdown
---

# dile-editor

Web component for implementing a rich markdown editor that allows editing in WYSIWYG mode as well as directly editing plain markdown code. It supports customization of both its appearance and the available toolbar options, making it flexible for a variety of use cases.

## Installation
```bash
npm i @dile/editor @dile/ui @dile/iconlib
```

## Usage

Import the component:

```javascript
import '@dile/editor/editor.js';
```

Use the component:

```html
<dile-editor 
  name="comments" 
  label="Send us your comments"
># Initial content
This is a markdown editor.
</dile-editor>
```

### Properties

- **value**: The markdown code of the content editable. When it is not set, the initial value is the markdown written inside the tag (see [Using the slot content](#using-the-slot-content)). A native form `reset()` restores this initial value.
- **name**: Name for this editor form field 
- **label**: Label for this editor. It is the accessible name of the Markdown textarea and the rich editor surface (`aria-labelledby`). Without a label they get a translated default `aria-label`.
- **required**: Boolean, the label shows the required indicator and the Markdown textarea and the rich editor surface get `aria-required="true"`. See [Required fields](/components/dile-input/#required-fields)
- **viewSelected**: Selected view. It can be `"design"` (default) to show the rich editor or `"markdown"` to show the Markdown code in a regular textarea. It can be set as an attribute or changed from code at any time: the view tabs follow it.
- **errored**: boolean property to show error styles. It also sets `aria-invalid="true"` on the Markdown textarea and the rich editor surface. Reflected as an attribute, so `dile-editor[errored]` works in CSS.
- **message**: Message displayed below the editor. The textarea and the rich editor surface point to it with `aria-describedby`.
- **hideErrorOnInput**: Boolean, clears the error state and the message when the user types in either view.
- **disabled**: Boolean, disables the editor: the content cannot be edited or focused, the toolbar is hidden and the view tabs do not respond. A disabled ancestor `<fieldset>` or form disables it too. Disabled editors are not validated, by `DileForm` or by the native form validation.
- **readonly**: Boolean, the content can be read, selected and copied but not edited. The toolbar is hidden, the view tabs keep working and the rich editor surface stays focusable (`aria-readonly="true"`). Readonly editors are not validated.
- **placeholder**: String, text shown in both views while the editor is empty. The rich editor surface gets it as `aria-placeholder`.
- **resizable**: Boolean, the user can change the height of the editing area by dragging its bottom right corner. The height is shared by both views: it starts at `--dile-editor-min-height` and goes from `--dile-editor-resize-min-height` to `--dile-editor-max-height`. Reflected.
- **disableToolbarItems**: String, to disable some editor options. The format of the string consists of specifying the names of the options to disable, separated by the pipe character "`|`" (something like `h3|h4|italic`). Further down on this documentation page, you'll find a list of the names of each toolbar option that can be disabled. A disabled option also disables its [keyboard shortcut](#keyboard-shortcuts-of-the-rich-editor) and its [Markdown shortcut](#markdown-shortcuts) (for example `h1` disables <kbd>Shift</kbd>+<kbd>Ctrl</kbd>+<kbd>1</kbd> and `# `). Changes after the first render are applied to the toolbar and the shortcuts.
- **pasteMarkdown**: Boolean, parses plain text pasted (or dropped) in the rich view as Markdown, so `**bold**` or `- item` are pasted as formatted content. Without it the plain text is pasted as it is. Text pasted inside a code block is never parsed, and rich content copied from web pages (HTML) is not affected.
- **imageUploader**: Function `(file) => Promise<string | { src, alt }>` that uploads an image file and resolves with its URL. When it is set, the image files pasted or dropped in the rich view are uploaded and inserted, and the image dialog shows a file field. See [Image upload](#image-upload).
- **additionalCommands**: Object, to include additional options on the editor toolbar. See configuration instructions bellow.
- **language**: String, the interface language: "en", "es", "ca", "fr" or "de". Other languages fall back to English. When not set, it is resolved from the page (closest `lang` attribute, `setDefaultLanguage()`, `<html lang>`), falling back to English. It can be set with the `language` attribute and changed at any time.
- **draftKey**: String, enables [draft autosave](#draft-autosave). Identifier of the draft in `localStorage`. Exposed via the `draft-key` attribute.
- **draft**: Boolean, enables draft autosave with a key generated from the page path and the editor `name` (or `id`). `draftKey` wins when both are set.
- **draftMaxAge**: Number, minutes a draft is kept. Older drafts are discarded. Default `1440` (one day). `0` means no expiry. Exposed via the `draft-max-age` attribute.
- **hideDraftPrompt**: Boolean, does not render the built-in recovery prompt, to build your own UI with the `dile-editor-draft-found` event. Exposed via the `hide-draft-prompt` attribute.

Read-only properties:

- **editorMarkdown**: String, the current Markdown code of the rich editor view.
- **initialized**: Boolean, `true` once the inner rich editor is ready.
- **isDisabled**: Boolean, `true` when the editor is disabled by its own `disabled` property or by a disabled ancestor `<fieldset>` or form.
- **resolvedDraftKey**: String, the `localStorage` key of the draft (`draftKey`, or the key generated by `draft`), or `null` when the draft autosave is not enabled.

### Methods

- **clearError()**: Remove errored state.
- **focus(options)**: Moves the focus to the editor of the selected view. The `options` of `HTMLElement.focus()` are passed to the Markdown textarea. Before the first render it does nothing.
- **updateEditorContent(value)**: Loads the Markdown code `value` into both views (rich editor and textarea) without changing the `value` property. If the rich editor is not initialized yet, the content is applied as soon as it is. Setting `value` already calls it. Content loaded from code is not added to the undo history of the rich editor, while the edits made in the Markdown textarea can be undone from the rich editor.
- **clear()**: Empties the editor. It also deletes the stored draft, except while a recovery offer is pending. [DileForm](/mixins/dile-form-mixin/) calls it from `clearData()` and from `setData()` for `null` values.
- **clearDraft()**: Deletes the stored draft and the pending recovery offer. Call it after the content is sent.
- **hasDraft()**: Returns `true` while there is a draft waiting for the user decision.
- **restoreDraft()**: Loads the offered draft into the editor. Returns `true` if a draft was restored.
- **discardDraft()**: Rejects the offered draft and deletes it (unless the user already typed in this visit: then the stored draft is the new content). Returns `true` if there was an offer.
- **findDraft()**: Looks for a stored draft and offers it, dispatching `dile-editor-draft-found`. The editor calls it on initialization and when `draftKey` or `draft` change.
- **flushDraftSave()**: Writes right away the draft save that is waiting for its short delay. The editor calls it when the page is hidden.

### Events

- **element-changed**: Dispatched when the `value` property changes, from user input or set from code. `detail` contains `{ name, value }`: the field `name` and the new Markdown `value`.
- **dile-editor-draft-found**: Dispatched when the editor finds a stored draft on initialization. `detail` contains `{ name, draftKey, value, savedAt }` (`savedAt` is a timestamp in milliseconds).
- **dile-editor-draft-restored**: Dispatched when the offered draft is loaded into the editor. Same `detail` as `dile-editor-draft-found`.
- **dile-editor-draft-discarded**: Dispatched when the user discards the offered draft. `detail` contains `{ name, draftKey }`.
- **dile-editor-image-upload**: Dispatched before an image file is uploaded with `imageUploader`. It is cancelable: call `preventDefault()` to skip that file (too big, wrong type...). `detail` contains `{ file }`.
- **dile-editor-image-upload-error**: Dispatched when `imageUploader` rejects or resolves with no valid URL. `detail` contains `{ file, error }`.

All the events bubble and are composed.

### Form integration

The editor is a form-associated element: it works with [DileForm](/mixins/dile-form-mixin/) and inside native `<form>` elements, where its `value` is sent with its `name`.

- **Reset**: a native form `reset()` restores the initial value.
- **Restore**: when the browser restores the form (going back to the page or restoring the tab, if the page was not kept in the back/forward cache), the editor gets back its value.
- **Disabled fieldset**: a disabled ancestor `<fieldset>` or form disables the editor (see `isDisabled`).
- **Validation**: with `required` and an empty value it is invalid (`valueMissing`), unless it is `disabled` or `readonly`. It exposes `validity`, `validationMessage`, `willValidate`, `checkValidity()`, `reportValidity()` and `setCustomValidity()`. See [DileNativeValidity](/validation/dile-native-validity-mixin/).

## CSS Custom Properties

You can customize the editor using these CSS Custom Properties. The colors default to the [theme tokens](/colors/) (`--dile-background-color`, `--dile-on-background-color`, `--dile-link-color`, `--dile-gray-very-light-color`...), so the editor follows your light and dark themes. Without a theme, it uses the inherited text color and translucent lines.

Custom property | Description | Default
----------------|-------------|---------
--dile-input-section-width | Editor width | 100%
--dile-editor-font-family | Font family of the editor | inherit
--dile-editor-min-height | Minimum height of the editing area, the same in both views (in the rich view it includes the toolbar) | 300px
--dile-editor-max-height | Maximum height of the editing area. Longer content scrolls inside the editor and the toolbar stays visible | none
--dile-editor-resize-min-height | With `resizable`, the smallest height the user can drag the editing area to | 120px
--dile-editor-border | Border of the editor and of the views bar | 2px solid, text color at 25%
--dile-editor-focus-color | Border color when the editor has the focus, and focus outline of the toolbar buttons | --dile-link-color, then #6af
--dile-editor-background-color | Editor background color | --dile-background-color, then transparent
--dile-editor-text-color | Editor text color | --dile-on-background-color, then inherited
--dile-editor-placeholder-color | Color of the placeholder | Text color at 55%
--dile-editor-selection-highlight-color | Keeps the selected text visible while the link or image dialog has the focus | System `Highlight` color at 45%
--dile-editor-disabled-opacity | Opacity of the disabled editor | 0.6
--dile-input-error-border-color | Border color of the editor on errored state | #c00
--dile-input-label-font-size | Font size for the label | 1em
--dile-input-label-color | Color for the label text | --dile-on-background-color, then #59e
--dile-input-label-font-weight | Label text font weight | normal
--dile-input-label-margin-bottom | Label marging bottom | 4px
--dile-required-indicator | Content of the required indicator after the label | "*"
--dile-required-indicator-margin | Left margin of the required indicator | 0.2em
--dile-required-indicator-color | Color of the required indicator | inherit
--dile-required-indicator-font-weight | Font weight of the required indicator | inherit
--dile-editor-views-nav-background-color | Editor views selector background color | --dile-gray-very-light-color, then #f5f5f5
--dile-editor-views-nav-color | Editor views selector text color | --dile-link-color, then #106eda
--dile-editor-views-nav-selected-color | Editor views selected view text color | --dile-on-background-color, then #0f4e96
--dile-editor-views-nav-selected-line-color | Editor views selected view line color | --dile-link-color, then #0f4e96
--dile-editor-views-nav-selected-background-color | Editor views selected view background color (with a transparent line color, the selected tab looks like a pill) | transparent
--dile-editor-views-nav-tabs-margin | Margin of the view tabs inside the views bar (`0.4rem 0 0 0` joins a pill-style selected tab to the bottom border) | 0 0 0.3rem 0
--dile-editor-views-nav-tab-padding | Padding of each view tab, between its text and its edges | 8px 8px 2px 6px
--dile-editor-toolbar-background-color | Toolbar background color | transparent
--dile-editor-toolbar-border | Bottom border of the toolbar | 1px solid, text color at 20%
--dile-editor-toolbar-separator-color | Line between the format buttons and the block selector | Text color at 25%
--dile-editor-toolbar-color | Toolbar icons color (enabled buttons) | --dile-on-background-color, then the text color
--dile-editor-toolbar-disabled-color | Icons color of the buttons that do not apply to the selection | Text color at 40%
--dile-editor-toolbar-pressed-background-color | Background of the pressed toolbar buttons (bold, italic, inline code) | Text color at 15%
--dile-editor-toolbar-block-background-color | Block type selector background color | --dile-gray-very-light-color, then #eee
--dile-editor-toolbar-block-color | Block type selector text color | --dile-on-gray-very-light-color, then the text color
--dile-icon-size | Toolbar icons size | 24px
--dile-input-message-padding-top | Space from input to message | 4px
--dile-input-message-font-size | Message font size | 0.875rem
--dile-input-message-color | Message text color | #888
--dile-input-message-error-color | Message text color on errored state | #c00
--dile-editor-line-height | Editor content line-height | 1.3rem
--dile-editor-code-background-color | The background color of the code block | --dile-gray-very-light-color, then #eee
--dile-editor-code-font-family | The font family used for the code block | Consolas, Monaco, "Andale Mono", "Ubuntu Mono", monospace
--dile-editor-code-font-size | The font size of the code text | 0.9em
--dile-editor-code-color | The text color of the code block | --dile-on-gray-very-light-color, then #657b83
--dile-editor-blockquote-border-color | Left border of blockquotes and color of horizontal rules | Text color at 30%
--dile-editor-cursor-color | Color of the drop cursor (where dropped content goes) and of the gap cursor (the cursor next to images and rules) | --dile-editor-focus-color, then --dile-link-color, then #6af
--dile-editor-draft-prompt-color | Text color of the draft recovery prompt | #a14f00
--dile-editor-draft-prompt-button-color | Border of the Recover / Discard buttons, Discard text and Recover background | --dile-editor-draft-prompt-color or #a14f00
--dile-editor-draft-prompt-button-background-color | Background of the Discard button | --dile-background-color, then #ffffff
--dile-editor-draft-prompt-recover-text-color | Text color of the Recover button | #ffffff
--dile-editor-draft-prompt-font-size | Font size of the draft recovery prompt | 0.8em
 
As this component is based on many other Dile Components, like [dile-select](/components/dile-select/) or [dile-button](/components/dile-button/), you can use their custom properties to change the diferent UI styles.

## CSS Parts

Part | Element
-----|--------
label | The label
field | The box of the editor: views bar and editing area, with the border
views-nav | The views bar, with the Editor / Markdown tabs (and the draft prompt)
toolbar | The toolbar of the rich view
content | The editable surface of the rich view
textarea | The Markdown textarea

```css
dile-editor::part(content),
dile-editor::part(textarea) {
  font-size: 1rem;
}
```

## Draft autosave

When you are writing, it is easy to leave the page by accident: a keyboard shortcut, the mouse "back" button, a trackpad swipe... The draft autosave keeps what the user types in `localStorage` and, when they come back, offers to recover it. It is opt-in: enable it with `draft-key` or `draft`.

```html
<dile-editor name="body" draft-key="new-post"></dile-editor>
```

How it works:

- Only what the user types is saved (with a short delay, and right away when the page is hidden). Values set from your code, like `DileForm.setData()`, never overwrite the draft.
- The draft is **never restored automatically**. When the editor finds one, it shows a prompt in its top bar, next to the Editor / Markdown tabs: "Unsent draft · 5 minutes ago", with the **Recover** and **Discard** buttons.
- If the value loaded in the editor is the same as the draft, there is nothing to recover and the prompt is not shown.

### Choosing the key

The key identifies the draft, so the same editor on different pages does not mix its drafts. Use a key per form and, in edit forms, include the record id:

```html
<dile-editor name="body" draft-key="post-${post.id}-body"></dile-editor>
```

The `draft` attribute is a shortcut for simple cases: it generates the key from the page path and the editor `name` (or `id`). If the editor has neither, a warning is shown in the console and the draft autosave stays disabled.

### Deleting the draft after sending

Once the content has been saved, delete the draft, so it is not offered the next time the user writes a new message:

```javascript
const response = await sendPost(form.getData());
if (response.ok) {
  editor.clearDraft();
}
```

`clear()`, called by `DileForm.clearData()`, also deletes the draft. While a recovery offer is pending it keeps the draft: `DileForm.setData()` calls `clear()` for `null` values, and loading a record with an empty editor field must not delete the draft before the user can recover it.

> **Note:** if the user clicks **Recover** before your form receives its data from the server, `setData()` overwrites the recovered text. The prompt is shown as soon as the editor starts, so load the form data before the user can interact, as usual.

### Custom recovery UI

Set `hide-draft-prompt` and listen to `dile-editor-draft-found` to show your own message (a toast, a dialog...), then call `restoreDraft()` or `discardDraft()`.

> **Privacy:** the draft is stored in plain text in the browser and survives closing it. On shared computers the next user could read it. Do not enable the draft autosave for sensitive content.

## Keyboard and accessibility

- The toolbar has `role="toolbar"` and is a single Tab stop: <kbd>Tab</kbd> enters and leaves it, <kbd>←</kbd> / <kbd>→</kbd> move between its buttons and the block type selector, <kbd>Home</kbd> / <kbd>End</kbd> go to the first and last control. <kbd>Enter</kbd> or <kbd>Space</kbd> runs the command and the focus returns to the editor.
- Every button has a translated name and a tooltip with its shortcut. Bold, italic and inline code are toggle buttons (`aria-pressed`) pressed while the selection has that format. The quote button is a toggle button too: pressed inside a quote, where it moves the selected paragraphs out of it (the rest of the quote stays quoted). Commands that do not apply to the selection are `aria-disabled` and stay reachable with the keyboard.
- The link and image dialogs move the focus to the URL field when they open. While they are open, the selected text of the editor stays highlighted. <kbd>Enter</kbd> accepts, <kbd>Escape</kbd> cancels and the focus returns to the editor. Accept is disabled while the URL is empty or not allowed: `javascript:`, `data:` and other unsafe URLs are rejected with an error message, because the Markdown is often rendered elsewhere.
- The link button (also <kbd>Mod</kbd>+<kbd>K</kbd>) inserts a link at the cursor (with the text of its "Text" field, or the URL when it is empty), links the selected text, or edits the link at the cursor: then its name is "Edit link" and the dialog opens with the URL, text and title of the link. The remove link button removes the whole link at the cursor.
- <kbd>Tab</kbd> and <kbd>Shift</kbd>+<kbd>Tab</kbd> indent and outdent list items. Outside a list, or when the item cannot be indented, <kbd>Tab</kbd> moves the focus out of the editor as usual.
- The rich editor surface is a `role="textbox"` with `aria-multiline`, `aria-required`, `aria-invalid` and `aria-describedby` (the message), like the Markdown textarea. With `readonly` it gets `aria-readonly` and stays focusable, with `disabled` it gets `aria-disabled`, and the `placeholder` is its `aria-placeholder`.

### Keyboard shortcuts of the rich editor

<kbd>Mod</kbd> is <kbd>Ctrl</kbd>, or <kbd>⌘</kbd> on macOS.

Shortcut | Action
---------|-------
<kbd>Mod</kbd>+<kbd>B</kbd> | Bold
<kbd>Mod</kbd>+<kbd>I</kbd> | Italic
<kbd>Mod</kbd>+<kbd>`</kbd> | Inline code
<kbd>Shift</kbd>+<kbd>Ctrl</kbd>+<kbd>8</kbd> | Bulleted list
<kbd>Shift</kbd>+<kbd>Ctrl</kbd>+<kbd>9</kbd> | Numbered list
<kbd>Mod</kbd>+<kbd>[</kbd> / <kbd>Mod</kbd>+<kbd>]</kbd> | Decrease / increase the indent of a list item
<kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | Indent / outdent a list item (only inside lists)
<kbd>Mod</kbd>+<kbd>K</kbd> | Insert or edit a link (opens the link dialog)
<kbd>Ctrl</kbd>+<kbd>&gt;</kbd> | Quote, or move the selection out of the quote
<kbd>Mod</kbd>+<kbd>_</kbd> | Horizontal rule
<kbd>Shift</kbd>+<kbd>Ctrl</kbd>+<kbd>0</kbd> | Paragraph
<kbd>Shift</kbd>+<kbd>Ctrl</kbd>+<kbd>1</kbd> … <kbd>6</kbd> | Heading 1 to 6
<kbd>Shift</kbd>+<kbd>Ctrl</kbd>+<kbd>&#92;</kbd> | Code block
<kbd>Shift</kbd>+<kbd>Enter</kbd> or <kbd>Mod</kbd>+<kbd>Enter</kbd> (also <kbd>Ctrl</kbd>+<kbd>Enter</kbd> on macOS) | Line break
<kbd>Alt</kbd>+<kbd>↑</kbd> / <kbd>Alt</kbd>+<kbd>↓</kbd> | Join the block with the block above / below
<kbd>Escape</kbd> | Select the parent node of the selection
<kbd>Mod</kbd>+<kbd>Z</kbd> | Undo
<kbd>Shift</kbd>+<kbd>Mod</kbd>+<kbd>Z</kbd> (also <kbd>Ctrl</kbd>+<kbd>Y</kbd> outside macOS) | Redo

`disableToolbarItems` turns off the shortcut of each disabled option: for example `bold` turns off <kbd>Mod</kbd>+<kbd>B</kbd>, `sink` turns off <kbd>Mod</kbd>+<kbd>]</kbd> and <kbd>Tab</kbd> in lists, and `lift` turns off <kbd>Mod</kbd>+<kbd>[</kbd> and <kbd>Shift</kbd>+<kbd>Tab</kbd>. Undo and redo are the exception: their shortcuts stay available when their buttons are disabled. The shortcuts with no toolbar option (line break, joining blocks, <kbd>Escape</kbd>) are always available.

### Markdown shortcuts

The rich editor converts some Markdown as you type it. <kbd>Backspace</kbd> right after a conversion undoes it and keeps the typed text. They do not apply inside code blocks or inline code, and each one is disabled with its toolbar option.

Type | Result | Toolbar option
-----|--------|---------------
`# ` … `###### ` at the start of a block | Heading 1 to 6 | `h1` … `h6`
`* `, `- ` or `+ ` at the start of a block | Bulleted list | `unordered_list`
`1. ` at the start of a block | Numbered list | `ordered_list`
`> ` at the start of a block | Quote | `blockquote`
```` ``` ```` at the start of a block | Code block | `code`
`**text**` or `__text__` | Bold | `bold`
`*text*` or `_text_` (not inside words) | Italic | `italic`
`` `text` `` | Inline code | `code_mark`

## Toolbar option names for disabling

These are the names of the options available in the toolbar, which can be used in `disableToolbarItems` to disable the corresponding formatting functionalities in the editor. Other names are ignored.

- bold
- italic
- code_mark
- link
- removeLink
- image
- blockquote
- horizontal_rule
- unordered_list
- ordered_list
- lift
- sink
- undo
- redo
- paragraph
- h1
- h2
- h3
- h4
- h5
- h6
- code

## Image upload

By default the editor only inserts images by URL, with the image dialog. Set `imageUploader` to upload image files to your server: a function that receives the `File` and returns a promise with the URL of the uploaded image (or an object `{ src, alt }`).

```javascript
const editor = document.querySelector('dile-editor');
editor.imageUploader = async (file) => {
  const body = new FormData();
  body.append('image', file);
  const response = await fetch('/api/images', { method: 'POST', body });
  if (!response.ok) {
    throw new Error('Upload failed');
  }
  const { url } = await response.json();
  return url;
};
```

With an uploader:

- Image files pasted or dropped in the rich view are uploaded and inserted where they were pasted or dropped. While the upload is in progress, an "Uploading image..." placeholder marks the place of the image, and it follows the edits made meanwhile.
- The image dialog shows a file field: the chosen file is uploaded and its URL fills the URL field.
- Before each upload the editor dispatches the cancelable `dile-editor-image-upload` event. Call `preventDefault()` to reject a file, for example because it is too big.
- When the uploader rejects, or resolves with an empty or unsafe URL, the placeholder is removed and the editor dispatches `dile-editor-image-upload-error` with the `file` and the `error`. Show the error to the user from your listener.
- The URL must be `http(s):`, relative, `blob:` or a raster `data:image/...` URL.
- Uploads are not available while the editor is `disabled` or `readonly`.

```javascript
editor.addEventListener('dile-editor-image-upload', (e) => {
  if (e.detail.file.size > 2 * 1024 * 1024) {
    e.preventDefault();
    alert('Images up to 2 MB');
  }
});
editor.addEventListener('dile-editor-image-upload-error', (e) => {
  alert(`The image ${e.detail.file.name} could not be uploaded`);
});
```

## Adding Additional Options to the Editor Toolbar

The `dile-editor` component allows adding other custom actions to the editor's toolbar. To achieve this, it is possible to assign an object value to the `additionalCommands` property.

### Syntax of the `additionalCommands` Object

The object to be added consists of three properties, all optional, where you can set an array of new commands. These properties place actions in different locations of the toolbar.

- **toolbarItems**: This property allows placing options among the main buttons.
- **undoItems**: To place options next to the undo/redo buttons.
- **blockItems**: To add new options in the block type selector (paragraphs, headings, etc.). Objects with the `command` and the `commandName` (also its option text, or a translation key).

### How to Create New Commands

To create new commands, it is necessary to use the mechanisms provided by Prosemirror, the WYSIWYG editor creation framework that `dile-editor` is based on. However, thanks to the code classes provided in the `dile-editor` component itself, it is possible to create basic commands with a bit more ease.

Let’s look at a code example to achieve this. The classes, commands and dialogs of the toolbar are exported by the `@dile/editor` entry point: `ToolbarItem`, `ToolbarLink`, `ToolbarImage`, the ProseMirror commands of the default options (`boldCommand`, `italicCommand`, `codeMarkCommand`, `headingCommandCreator(level)`, `setParagraphCommand`, `setCodeCommand`, `setUnorderedListCommand`, `setOrderedListCommand`, `blockquoteCommand`, `horizontalRuleCommand`, `sinkCommand`, `liftCommand`, `liftListItemCommand`, `setLinkCommand`, `removeLinkCommand`...) and `DileEditorImageDialog` / `DileEditorLinkDialog`.

A `ToolbarItem` is created with these options:

- **command**: the ProseMirror command, `(state, dispatch, view) => boolean`. Called without `dispatch` it tells whether the command applies, which enables or disables the button.
- **commandName**: name of the command. `disableToolbarItems` only accepts the [default option names](#toolbar-option-names-for-disabling): an additional command with one of those names (like `bold` in the example below) is disabled with that option.
- **icon**: icon of the button, rendered by `dile-icon`. Two forms: an icon object of [@dile/icons](/icons/icon-catalog/) (`editIcon`), or the `"family.name"` string of a [dile-iconlib](/icons/dile-iconlib/) icon (`'lucide.house'`), whose glyph you import (`import '@dile/iconlib/lucide-icons/house.js'`).
- **label** (optional): accessible name and tooltip of the button. A translation key of the editor (`bold`, `italic`...) or any text. Defaults to `commandName`.
- **shortcut** (optional): keyboard shortcut shown in the tooltip, in ProseMirror notation (`"Mod-b"`). It does not create the key binding.
- **mark** (optional): ProseMirror mark type that the command toggles. The button becomes a toggle button, pressed while the selection has the mark.
- **isPressed** (optional): `(state) => boolean`, for toggle commands that are not marks. The button becomes a toggle button, pressed while it returns `true`.
- **dialogTemplate** (optional, `ToolbarImage` and `ToolbarLink` only): `(language) => TemplateResult` with your own dialog, opened by the button. `language` is the language of the editor, already resolved from the page (`"en"`, `"es"`...) when `dile-editor` has no `language`. See [Custom dialogs](#custom-dialogs).

`ToolbarImage` and `ToolbarLink` items open the image and link dialogs of the editor (the same dialogs of the default buttons, one per editor), so they need no `command` nor `dialogTemplate`. Items created with a `dialogTemplate` open their own dialog.

```javascript
import { ToolbarItem, ToolbarImage, boldCommand, headingCommandCreator } from '@dile/editor';
import { editIcon } from '@dile/icons';
import '@dile/iconlib/lucide-icons/house.js';

const newBold = new ToolbarItem({
  command: boldCommand,
  commandName: 'bold',
  icon: 'lucide.house',
  label: 'Bold (custom)',
  shortcut: 'Mod-b',
});
// Opens the image dialog of the editor
const newImage = new ToolbarImage({
  commandName: 'image',
  icon: editIcon,
});
const smallHeading = {
  command: headingCommandCreator(6),
  commandName: 'Small heading',
};

this.additionalCommands = {
  toolbarItems: [newBold, newImage],
  blockItems: [smallHeading],
};
```

Once the additional commands object is created, we can bind it to the `dile-editor` component:

```html
<dile-editor .additionalCommands=${this.additionalCommands} label="Customized Editor"></dile-editor>
```

### Custom dialogs

The `dialogTemplate` of a `ToolbarImage` or `ToolbarLink` item renders a dialog inside the item. The dialog must:

- Have the `id` of the item's dialog: `imageDialog` for `ToolbarImage`, `linkDialog` for `ToolbarLink`.
- Have an `open(view)` method. The button calls it with the ProseMirror view of the editor (its `state.selection` tells what is selected).
- Dispatch the accept event when the user accepts it, with `bubbles: true` and `composed: true`:
  - `ToolbarImage`: `dile-editor-image-dialog-accept`, with `detail` `{ src, alt }`. Unsafe URLs (`javascript:`, SVG `data:` URLs...) are ignored.
  - `ToolbarLink`: `dile-editor-link-dialog-accept`, with `detail` `{ url, title, text }`. `text` is the text of a link inserted at the cursor (the URL when it is empty) or the new text of the link being edited (unchanged when it is empty). With selected text it is ignored: the selection is linked. Unsafe URLs are ignored.

The toolbar listens to the event on the item, applies it to the editor and stops it, so it does not leave `dile-editor`.

The dialogs of the editor, `dile-editor-image-dialog` and `dile-editor-link-dialog`, follow this contract, so they can be the `dialogTemplate` of an item too:

```javascript
import { ToolbarImage } from '@dile/editor';
import { photoIcon } from '@dile/icons';

const myImage = new ToolbarImage({
  commandName: 'image',
  icon: photoIcon,
  dialogTemplate: (language) => html`<dile-editor-image-dialog id="imageDialog" language=${language}></dile-editor-image-dialog>`,
});
```

Both have a `language` property (resolved from the page when it is not set), `open(view)`, `close()` and `accept()` methods, and dispatch `dile-editor-image-dialog-accept` / `dile-editor-link-dialog-accept`. `dile-editor` imports them, so they are registered once the editor (or the `@dile/editor` entry point) is imported.

## dile-editor demos

### Empty editor

```html:preview
<script type="module">
  import '@dile/editor/editor.js';
</script>
<dile-editor></dile-editor>
```

### Disable some toolbar options

```html:preview
<dile-editor disableToolbarItems="h1|h2|h3|h4|italic|image|link"></dile-editor>
```

### Using a label

```html:preview
<dile-editor label="Comments:"></dile-editor>
```

### Placeholder and height

```html:preview
<dile-editor
  label="Description"
  placeholder="Describe the issue..."
  style="--dile-editor-min-height: 160px; --dile-editor-max-height: 320px;"
></dile-editor>
```

With `resizable`, drag the bottom right corner of the editing area to change its height:

```html:preview
<dile-editor
  label="Resizable editor"
  resizable
  style="--dile-editor-min-height: 160px; --dile-editor-max-height: 500px;"
>Drag the bottom right corner to make me **taller**.</dile-editor>
```

### Readonly and disabled

```html:preview
<dile-editor label="Readonly editor" readonly>## Readonly
The content can be **read**, selected and copied. The view tabs keep working.
</dile-editor>
<dile-editor label="Disabled editor" disabled>## Disabled
The content cannot be edited or focused.
</dile-editor>
<form>
  <fieldset disabled>
    <legend>Disabled fieldset</legend>
    <dile-editor name="notes" label="Inside a disabled fieldset">The fieldset disables the editor.</dile-editor>
  </fieldset>
</form>
```

### Markdown shortcuts, Markdown paste and image upload

Type `## `, `- `, `> ` or `**bold**` in the editor. Paste Markdown code as plain text, or paste or drop an image file: this demo "uploads" it as a local `blob:` URL.

```html:preview
<dile-editor id="uploadEditor" pasteMarkdown label="Write some Markdown"></dile-editor>
<script type="module">
  const editor = document.getElementById('uploadEditor');
  editor.imageUploader = (file) => new Promise((resolve) => {
    setTimeout(() => resolve({ src: URL.createObjectURL(file), alt: file.name }), 1000);
  });
</script>
```

### Initialize editor with some markdown content
    
The markdown editor has two ways for initializing its content:

#### Using the value property

Setting the `value` property of the component's tag, which will set that text as the initial content of the component.

#### Using the slot content

Placing any markdown content inside the host tag as a slot. This is a much more convenient way as it easily allows you to introduce any type of content, even content that spans multiple lines, such as paragraphs, lists, headings, etc. The following example demonstrates the markdown initialization by the slot content.

- Characters like `>`, `<` and `&` are kept as written, so blockquotes (`> quote`) work. Inline HTML elements are kept too.
- The indentation shared by all the lines is removed, so the markdown can follow the indentation of your HTML source without becoming a code block. Blank lines at the start and the end are removed as well.
- A `value` set from code before the element is connected wins over the slot content.

```html:preview
<dile-editor label="Markdown editor" disableToolbarItems="h4|italic"># Dile editor
In this editor, some options are disabled due to the property: `disableToolbarItems="h4|italic"`.
</dile-editor> 
```

### Draft autosave

Write something, reload the page and come back to this demo: the editor offers to recover your text.

```html:preview
<script type="module">
  import '@dile/ui/components/button/button.js';
</script>
<dile-editor name="draft_demo" draft-key="docs-draft-demo" label="Write something and reload the page"></dile-editor>
<dile-button onclick="this.previousElementSibling.clearDraft(); this.previousElementSibling.clear()">Send (clears the draft)</dile-button>
```

### Styled editor

```html:preview
<style>
  .styled {
  --dile-editor-background-color: #ffc;
  --dile-editor-views-nav-background-color: orange;
  --dile-editor-views-nav-color: rgb(110, 60, 0);
  --dile-editor-views-nav-selected-color: rgb(110, 60, 0);
  --dile-editor-views-nav-selected-background-color: #ffc;
  --dile-editor-views-nav-selected-line-color: transparent;
  --dile-editor-views-nav-tabs-margin: 0.4rem 0 0 0;
  --dile-editor-views-nav-tab-padding: 4px 10px 2px 10px;
  --dile-tab-text-transform: none;
  --dile-tab-font-weight: 600;
  --dile-editor-toolbar-background-color: #f4f4f4;
  --dile-editor-toolbar-color: rgb(171, 111, 0);
  --dile-input-color: rgb(171, 111, 0);
  --dile-icon-size: 18px;
  --dile-editor-border: 2px solid #666;
  }
  html.dark-theme .styled {
    --dile-editor-background-color: #332b1a;
    --dile-editor-views-nav-background-color: #5c3d00;
    --dile-editor-views-nav-color: #ffd699;
    --dile-editor-views-nav-selected-color: #ffd699;
    --dile-editor-views-nav-selected-background-color: #332b1a;
    --dile-editor-toolbar-background-color: #403a2e;
    --dile-editor-toolbar-color: #ffc966;
    --dile-input-color: #ffd699;
  }
</style>
<dile-editor class="styled">### I have some styles

Do you like them?       

- Yes
- No
</dile-editor>
```

### Editor with new custom options

```html:preview
<script type="module">
  import { LitElement, html, css } from 'lit';
  import { ToolbarItem, ToolbarImage, boldCommand, headingCommandCreator } from '@dile/editor';
  import { photoIcon } from '@dile/icons';
  import '@dile/iconlib/lucide-icons/house.js';
  export class DileEditorCustomized extends LitElement {
    static styles = [
      css`
        :host {
          display: block;
        }
      `
    ];
  
    constructor() {
      super();
      const newBold = new ToolbarItem({
        command: boldCommand,
        commandName: 'bold',
        icon: 'lucide.house',
        label: 'Bold (custom)',
        shortcut: 'Mod-b',
      });
      const newImage = new ToolbarImage({
        commandName: 'image',
        icon: photoIcon,
      });
      const smallHeading = {
        command: headingCommandCreator(6),
        commandName: 'Small heading',
      };

      this.additionalCommands = {
        toolbarItems: [newBold, newImage],
        blockItems: [smallHeading],
      }
    }
    render() {
      return html`
        <dile-editor .additionalCommands=${this.additionalCommands} label="Customized Editor"></dile-editor>
      `;
    }
  }
  customElements.define('dile-editor-customized', DileEditorCustomized);
</script>
<dile-editor-customized></dile-editor-customized>
```