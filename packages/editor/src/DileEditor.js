import { LitElement, html, css, nothing } from 'lit';
import { DileNativeValidity, DileEmitChange } from '@dile/ui/mixins/form/index.js'; 
import './dile-editor-markdown.js';
import '@dile/ui/components/pages/pages.js';
import '@dile/ui/components/tabs/tabs.js';
import { messageStyles, requiredIndicatorStyles } from '@dile/ui/components/input/index.js';
import { defaultToolbarConfig } from './defaultToolbarConfig.js';
import { DileI18nMixin } from './DileI18nMixin.js';
import { DileEditorDraftMixin, draftPromptStyles } from './DileEditorDraftMixin.js';
import { readSlotMarkdown } from './slot-content.js';

/**
 * Markdown editor with two views: a rich text (WYSIWYG) editor built on ProseMirror and a plain
 * Markdown textarea. It is a form-associated field: its `value` is the Markdown code, it works with
 * `DileForm` and inside native `<form>` elements, and it exposes the native validity API
 * (`checkValidity()`, `reportValidity()`, `setCustomValidity()`...). Optional draft autosave in
 * `localStorage` with `draft-key` or `draft`.
 *
 * The toolbar follows the WAI-ARIA toolbar pattern (one Tab stop, arrow keys, Home and End inside),
 * its buttons have translated names, tooltips with their shortcuts and pressed / disabled states, and the
 * link and image dialogs work with the keyboard (Enter accepts, Escape cancels).
 *
 * Like the other fields of `@dile/ui`, it supports `disabled` (also from a disabled `<fieldset>` or form),
 * `readonly` and `placeholder`, and its colors default to the theme tokens (`--dile-on-background-color`,
 * `--dile-background-color`, `--dile-link-color`...), so it works on light and dark themes.
 *
 * The rich view converts Markdown typed at the start of a block (`# `, `- `, `1. `, `> `, three backticks) and
 * around text (`**bold**`, `*italic*`, `` `code` ``) as you type, for the enabled toolbar options. It can
 * also parse pasted plain text as Markdown (`pasteMarkdown`) and upload pasted, dropped or chosen image
 * files with an `imageUploader` function.
 *
 * @fires element-changed - When `value` changes, from user input or set from code. `detail`: `{ name, value }`: the `name` of the field and the new Markdown `value`. Bubbles and is composed.
 * @fires dile-editor-image-upload - Before an image file is uploaded with `imageUploader` (pasted, dropped or chosen in the image dialog). Cancelable: `preventDefault()` skips the upload of that file. `detail`: `{ file }`: the `File`. Bubbles and is composed.
 * @fires dile-editor-image-upload-error - When `imageUploader` rejects or returns no valid URL. `detail`: `{ file, error }`. Bubbles and is composed.
 * @prop {string} [language] - Interface language: `"en"`, `"es"`, `"ca"`, `"fr"` or `"de"`. Other languages fall back to English. When not set, it is resolved: closest `lang` attribute, `setDefaultLanguage()` of `@dile/ui`, the `lang` of the document, then English. It can be changed at any time.
 * @attr {string} [language] - Interface language, as the `language` property.
 * @cssprop [--dile-input-section-width=100%] - Width of the editor.
 * @cssprop --dile-editor-font-family - Font family of the editor. Inherited by default.
 * @cssprop [--dile-editor-min-height=300px] - Minimum height of the editing area, the same in both views (in the rich view it includes the toolbar), so the editor does not change its height when switching views.
 * @cssprop [--dile-editor-max-height=none] - Maximum height of the editing area. Longer content scrolls inside the editor (the toolbar stays visible).
 * @cssprop [--dile-editor-resize-min-height=120px] - With `resizable`, the smallest height the user can drag the editing area to. Its initial height is `--dile-editor-min-height`.
 * @cssprop --dile-editor-border - Border of the editor and of the views bar. Defaults to `2px solid` with the text color at 25%.
 * @cssprop --dile-editor-focus-color - Border color when the editor has the focus, and focus outline of the toolbar buttons. Defaults to `--dile-link-color`, then `#6af`.
 * @cssprop --dile-editor-background-color - Background color of the editor. Defaults to `--dile-background-color`, then `transparent`.
 * @cssprop --dile-editor-text-color - Text color of the editor. Defaults to `--dile-on-background-color`, then the inherited color.
 * @cssprop [--dile-editor-line-height=1.3rem] - Line height of the rich editor content.
 * @cssprop --dile-editor-selection-highlight-color - Color that keeps the selected text visible while a toolbar dialog (link, image) has the focus. Defaults to the system `Highlight` color at 45%.
 * @cssprop --dile-editor-placeholder-color - Color of the placeholder. Defaults to the text color at 55%.
 * @cssprop [--dile-editor-disabled-opacity=0.6] - Opacity of the editor when it is disabled.
 * @cssprop --dile-editor-views-nav-background-color - Background color of the views bar (Editor / Markdown tabs). Defaults to `--dile-gray-very-light-color`, then `#f5f5f5`.
 * @cssprop --dile-editor-views-nav-color - Text color of the view tabs. Defaults to `--dile-link-color`, then `#106eda`.
 * @cssprop --dile-editor-views-nav-selected-color - Text color of the selected view tab. Defaults to `--dile-on-background-color`, then `#0f4e96`.
 * @cssprop --dile-editor-views-nav-selected-line-color - Line color of the selected view tab. Defaults to `--dile-link-color`, then `#0f4e96`.
 * @cssprop [--dile-editor-views-nav-selected-background-color=transparent] - Background color of the selected view tab. With a color and a `transparent` line color, the selected tab looks like a pill.
 * @cssprop [--dile-editor-views-nav-tabs-margin=0 0 0.3rem 0] - Margin of the view tabs inside the views bar. With a pill style, `0.4rem 0 0 0` leaves space above the tabs and joins the selected tab to the bottom border.
 * @cssprop [--dile-editor-views-nav-tab-padding=8px 8px 2px 6px] - Padding of each view tab, between its text and its edges (the selected line goes below it).
 * @cssprop [--dile-editor-toolbar-background-color=transparent] - Background color of the toolbar.
 * @cssprop --dile-editor-toolbar-border - Bottom border of the toolbar. Defaults to `1px solid` with the text color at 20%.
 * @cssprop --dile-editor-toolbar-separator-color - Color of the line that separates the block selector and the undo buttons from the format buttons. Defaults to the text color at 25%.
 * @cssprop --dile-editor-toolbar-color - Color of the enabled toolbar icons. Defaults to `--dile-on-background-color`, then the text color.
 * @cssprop --dile-editor-toolbar-disabled-color - Color of the icons of the toolbar buttons that do not apply to the selection. Defaults to the text color at 40%.
 * @cssprop --dile-editor-toolbar-pressed-background-color - Background color of the pressed toolbar buttons (bold, italic and inline code when the selection has that format). Defaults to the text color at 15%.
 * @cssprop --dile-editor-toolbar-block-background-color - Background color of the block type selector. Defaults to `--dile-gray-very-light-color`, then `#eee`.
 * @cssprop --dile-editor-toolbar-block-color - Text color of the block type selector. Defaults to `--dile-on-gray-very-light-color`, then the text color.
 * @cssprop [--dile-icon-size=24px] - Size of the toolbar icons (read by the inner `dile-icon` elements).
 * @cssprop --dile-editor-code-background-color - Background color of code blocks and inline code. Defaults to `--dile-gray-very-light-color`, then `#eee`.
 * @cssprop --dile-editor-code-font-family - Font family of code. Defaults to `Consolas, Monaco, "Andale Mono", "Ubuntu Mono", monospace`.
 * @cssprop [--dile-editor-code-font-size=0.9em] - Font size of code.
 * @cssprop --dile-editor-blockquote-border-color - Left border of blockquotes, and color of horizontal rules. Defaults to the text color at 30%.
 * @cssprop --dile-editor-cursor-color - Color of the drop cursor (where dropped content goes) and the gap cursor (the cursor next to images or rules). Defaults to `--dile-editor-focus-color`, then `--dile-link-color`, then `#6af`.
 * @cssprop --dile-editor-code-color - Text color of code. Defaults to `--dile-on-gray-very-light-color`, then `#657b83`.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space between the label and the editor.
 * @cssprop [--dile-required-indicator="*"] - Content of the required indicator after the label.
 * @cssprop [--dile-required-indicator-margin=0.2em] - Left margin of the required indicator.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 * @cssprop [--dile-input-error-border-color=#c00] - Border color of the editor when `errored`.
 * @cssprop [--dile-input-message-padding-top=4px] - Space between the editor and the message.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 * @csspart label - The label.
 * @csspart field - The box of the editor: views bar and editing area, with the border.
 * @csspart views-nav - The views bar, with the Editor / Markdown tabs (and the draft prompt).
 * @csspart toolbar - The toolbar of the rich view.
 * @csspart content - The editable surface of the rich view.
 * @csspart textarea - The Markdown textarea.
 */
export class DileEditor extends DileEditorDraftMixin(DileI18nMixin(DileNativeValidity(DileEmitChange(LitElement)))) {
  static styles = [
    messageStyles,
    requiredIndicatorStyles,
    draftPromptStyles,
    css`
     * {
      box-sizing: border-box;
     }
    :host {
        display: block;
        margin-bottom: 10px;
        font-family: var(--dile-editor-font-family, inherit);
              
        --dile-tab-text-color: var(--dile-editor-views-nav-color, var(--dile-link-color, #106eda));
        --dile-tab-background-color: transparent;
        --dile-tab-selected-text-color: var(--dile-editor-views-nav-selected-color, var(--dile-on-background-color, #0f4e96));
        --dile-tab-selected-background-color: var(--dile-editor-views-nav-selected-background-color, transparent);
        --dile-tab-selected-line-color: var(--dile-editor-views-nav-selected-line-color, var(--dile-link-color, #0f4e96));
        --dile-tab-font-size: 0.8em;
        --dile-tab-padding: var(--dile-editor-views-nav-tab-padding, 8px 8px 2px 6px);
        --dile-tab-selected-line-height: 2px;
        
    }
    
    main {
      width: var(--dile-input-section-width, 100%);
    }

    section.for-input {
      border: var(--dile-editor-border, 2px solid color-mix(in srgb, currentColor 25%, transparent));
      border-radius: 0.5rem;
      font-size: 0.9rem;
      background-color: var(--dile-editor-background-color, var(--dile-background-color, transparent));
      color: var(--dile-editor-text-color, var(--dile-on-background-color, inherit));
    }
    section.for-input:focus-within {
      border: 2px solid var(--dile-editor-focus-color, var(--dile-link-color, #6af));
    }
    section.disabled {
      opacity: var(--dile-editor-disabled-opacity, 0.6);
    }
    
    label {
        display: block;
        margin-bottom: var(--dile-input-label-margin-bottom, 4px);
        font-size: var(--dile-input-label-font-size, 1em);
        color: var(--dile-input-label-color, var(--dile-on-background-color, #59e));
        font-weight: var(--dile-input-label-font-weight, normal);
     }
      
     nav {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        background-color: var(--dile-editor-views-nav-background-color, var(--dile-gray-very-light-color, #f5f5f5));
        padding-right: 0.6rem;
        border-bottom: var(--dile-editor-border, 2px solid color-mix(in srgb, currentColor 25%, transparent));
        border-top-right-radius: 0.4rem;
        border-top-left-radius: 0.4rem;
      }

      .ProseMirror {
        line-height: var(--dile-editor-line-height, 1.3rem);
        position: relative;
        word-wrap: break-word;
        white-space: pre-wrap;
        white-space: break-spaces;
        -webkit-font-variant-ligatures: none;
        font-variant-ligatures: none;
        font-feature-settings: "liga" 0; /* the above doesn't seem to work in Edge */
        outline: none;
        padding: 0 10px;
        max-width: 100%;
        overflow: auto;
        flex: 1 1 auto;
        min-height: 0;
      }

      .ProseMirror .selection-highlight {
        background-color: var(--dile-editor-selection-highlight-color, color-mix(in srgb, Highlight 45%, transparent));
      }
      .ProseMirror img.selection-highlight {
        outline: 2px solid var(--dile-editor-selection-highlight-color, Highlight);
      }

      .ProseMirror .placeholder::before {
        content: attr(data-placeholder);
        float: left;
        height: 0;
        pointer-events: none;
        color: var(--dile-editor-placeholder-color, color-mix(in srgb, currentColor 55%, transparent));
      }

      .ProseMirror p:first-child,
      .ProseMirror h1:first-child,
      .ProseMirror h2:first-child,
      .ProseMirror h3:first-child,
      .ProseMirror h4:first-child,
      .ProseMirror h5:first-child,
      .ProseMirror h6:first-child {
        margin-top: 10px;
      }

      .ProseMirror h1 {
        font-size: 1.5rem;
      }
      .ProseMirror h2 {
        font-size: 1.3rem;
      }
      .ProseMirror h3 {
        font-size: 1.1rem;
      }
      .ProseMirror h4 {
        font-size: 1rem;
        opacity: 0.7;
      }
      .ProseMirror h5 {
        font-size: 0.9rem;
        opacity: 0.6;
      }
      .ProseMirror h6 {
        font-size: 0.8rem;
        opacity: 0.5;
      }

      .ProseMirror img {
        max-width: 100%;
      }
      .ProseMirror pre, .ProseMirror p code {
        background-color: var(--dile-editor-code-background-color, var(--dile-gray-very-light-color, #eee));
        font-family: var(--dile-editor-code-font-family, Consolas, Monaco, "Andale Mono", "Ubuntu Mono", monospace);
        font-size: var(--dile-editor-code-font-size, 0.9em);
        color: var(--dile-editor-code-color, var(--dile-on-gray-very-light-color, #657b83));
      }

      .ProseMirror pre {
        padding: 0.4rem;
        overflow-x: auto;
        line-height: 1.5em;
        tab-size: 4;
        hyphens: none;
      }

      .ProseMirror p code {
        padding: 2px;
      }

      .ProseMirror blockquote {
        margin: 0.6rem 0;
        padding-left: 1rem;
        border-left: 3px solid var(--dile-editor-blockquote-border-color, color-mix(in srgb, currentColor 30%, transparent));
      }
      .ProseMirror hr {
        border: none;
        border-top: 2px solid var(--dile-editor-blockquote-border-color, color-mix(in srgb, currentColor 30%, transparent));
        margin: 1rem 0;
      }
      .ProseMirror .ProseMirror-selectednode {
        outline: 2px solid var(--dile-editor-focus-color, var(--dile-link-color, #6af));
      }
      .ProseMirror .dile-editor-uploading {
        font-size: 0.8em;
        opacity: 0.7;
        font-style: italic;
      }
      .dile-editor-dropcursor {
        background-color: var(--dile-editor-cursor-color, var(--dile-editor-focus-color, var(--dile-link-color, #6af)));
      }
      .ProseMirror-gapcursor {
        display: none;
        pointer-events: none;
        position: absolute;
      }
      .ProseMirror-gapcursor:after {
        content: "";
        display: block;
        position: absolute;
        top: -2px;
        width: 20px;
        border-top: 2px solid var(--dile-editor-cursor-color, var(--dile-editor-focus-color, var(--dile-link-color, #6af)));
        animation: dile-editor-cursor-blink 1.1s steps(2, start) infinite;
      }
      @keyframes dile-editor-cursor-blink {
        to {
          visibility: hidden;
        }
      }
      .ProseMirror-focused .ProseMirror-gapcursor {
        display: block;
      }

      dile-tabs {
        margin: var(--dile-editor-views-nav-tabs-margin, 0 0 0.3rem 0);
      }

      /* Both views share the same height: the minimum, and the maximum with internal scroll */
      dile-pages > section {
        flex-direction: column;
        min-height: var(--dile-editor-min-height, 300px);
        max-height: var(--dile-editor-max-height, none);
      }
      /* resizable: the user drags the height of the editing area, shared by both views */
      :host([resizable]) dile-pages {
        display: flex;
        flex-direction: column;
        resize: vertical;
        overflow: hidden;
        height: var(--dile-editor-min-height, 300px);
        min-height: var(--dile-editor-resize-min-height, 120px);
        max-height: var(--dile-editor-max-height, none);
      }
      :host([resizable]) dile-pages > section {
        flex: 1 1 auto;
        min-height: 0;
        max-height: none;
      }
      dile-editor-markdown {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-height: 0;
      }
      dile-editor-markdown > dile-editor-toolbar {
        flex: none;
      }
      dile-editor-markdown > dile-editor-toolbar[hidden] {
        display: none;
      }
  
      textarea {
        resize: none;
        width: 100%;
        flex: 1 1 auto;
        min-height: 0;
        border: none;
        outline: none;
        padding: 0.5rem;
        background-color: transparent;
        color: inherit;
        border-bottom-left-radius: 0.4rem;
        border-bottom-right-radius: 0.4rem;
      }
      textarea::placeholder {
        color: var(--dile-editor-placeholder-color, color-mix(in srgb, currentColor 55%, transparent));
      }
      
      section.errored {
        border-color: var(--dile-input-error-border-color, #c00);
      }

      .column-reverse {
         display: flex; 
         flex-direction: column-reverse;
      }

      li p {
        margin: 0.25rem 0 !important;
      }
      
    `
  ];

  static get properties() {
    return {
      /**
       * Value of the editor as Markdown code. When it is not set, the initial value is the content
       * written inside the element, with its common indentation removed.
       */
      value: { type: String },
      
      /** Name of the field: sent in the `element-changed` detail and used by `DileForm`. */
      name: { type: String, reflect: true },

      /**
       * Text of the label shown above the editor. It is the accessible name of the Markdown textarea and
       * the rich editor (`aria-labelledby`). Without a label they get a translated default `aria-label`.
       */
      label: { type: String },

      /** Marks the field as required: shows the required indicator in the label and sets `aria-required` on the Markdown textarea and the rich editor. */
      required: { type: Boolean, reflect: true },

      /** Selected view: `"design"` (rich editor) or `"markdown"` (Markdown textarea). It can be changed from code at any time. */
      viewSelected: { type: String },

      /** Shows the error styles and sets `aria-invalid` on the Markdown textarea and the rich editor. */
      errored: { type: Boolean, reflect: true },

      /** Message displayed below the editor (an error message when `errored`). The textarea and the rich editor point to it with `aria-describedby`. */
      message: { type: String },

      /** Clears the error state and the message when the user types. */
      hideErrorOnInput: { type: Boolean },

      /**
       * Disables the editor: the content cannot be edited, focused or validated, the toolbar is hidden and
       * the view tabs do not respond. A disabled ancestor `<fieldset>` or form disables it too.
       * Reflected: the browser treats the `disabled` attribute of a form-associated element as native.
       */
      disabled: { type: Boolean, reflect: true },

      /**
       * Makes the editor read only: the content can be selected and copied but not edited, and it is not
       * validated. The toolbar is hidden and the view tabs keep working.
       */
      readonly: { type: Boolean, reflect: true },

      /** Text shown in both views while the editor is empty. */
      placeholder: { type: String },

      /**
       * Lets the user change the height of the editing area by dragging its bottom right corner. The height
       * is shared by both views: it starts at `--dile-editor-min-height` and goes from
       * `--dile-editor-resize-min-height` to `--dile-editor-max-height`.
       */
      resizable: { type: Boolean, reflect: true },

      /**
       * Toolbar items to disable, separated by `|` (e.g. `"italic|h4"`). A disabled option also disables
       * its Markdown input rule (for example `h1` disables `# `).
       */
      disableToolbarItems: { type: String },

      /**
       * Parses plain text pasted (or dropped) in the rich view as Markdown, so `**bold**` or `- item` are
       * pasted as formatted content. Without it the text is pasted as it is. Inside code blocks the text
       * is never parsed. Rich content copied from web pages (HTML) is not affected.
       */
      pasteMarkdown: { type: Boolean },

      /**
       * Function that uploads an image file and returns a promise with its URL:
       * `(file) => Promise<string | { src, alt? }>`. When it is set, image files pasted or dropped in the
       * rich view are uploaded and inserted (a placeholder marks their place meanwhile), and the image
       * dialog shows a file field. The URL must be safe (`http(s):`, relative, `blob:` or a raster
       * `data:image/...`). Errors dispatch `dile-editor-image-upload-error`.
       */
      imageUploader: { attribute: false },
    
      /**
       * Extra toolbar commands: `{ toolbarItems, undoItems, blockItems }`, each an array of commands
       * (`ToolbarItem` instances or `{ command, commandName }` objects for `blockItems`). All keys are optional.
       * A `ToolbarItem` accepts an optional `label` (translation key or text of the button name, `commandName`
       * by default), `shortcut` (shown in the tooltip) and `mark` (makes it a toggle button).
       */
      additionalCommands: { type: Object },

      /** Menu config */
      _menuConfig: { type: Object },

      /** Disabled state inherited from an ancestor fieldset or form */
      _formDisabled: { state: true },

    };
  }

  static get formAssociated() {
    return true;
  }

  constructor() {
    super();
    /** Whether the inner rich editor is initialized. Set by the component. */
    this.initialized = false;
    this.value = '';
    this.label = '';
    this.viewSelected = 'design';
    this.message = '';
    this.disableToolbarItems = '';
    this._menuConfig = {...defaultToolbarConfig};
    this.additionalCommands = {};
    this.disabled = false;
    this.readonly = false;
    this.placeholder = '';
    this.resizable = false;
    this.pasteMarkdown = false;
    this.imageUploader = null;
    this._formDisabled = false;
    /**
     * The `ElementInternals` of the form-associated element.
     * @protected
     */
    this.internals = this.attachInternals();
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this._slotContentRead) {
      this._slotContentRead = true;
      if (!this.value) {
        this.value = readSlotMarkdown(this);
      }
    }
  }

  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    if (changedProperties.has('disableToolbarItems')) {
      this.setupMenuConfig();
    }
  }

  updated(changedProperties) {
    super.updated?.(changedProperties);
    if ((changedProperties.has('draftKey') || changedProperties.has('draft')) && this.initialized) {
      // The draft key changed after initialization: look for the draft of the new key
      this.flushDraftSave();
      this.findDraft();
    }
    if(changedProperties.has('value')) {
      if (this.isValueExternallyUpdated) {
        this.updateEditorContent(this.value);
      }
      this.emitChange();
      this.internals.setFormValue(this.value);
    }
    if (changedProperties.has('viewSelected') && this.viewSelected == 'design' && this.initialized && this.isValueExternallyUpdated) {
      // Back to the rich view: make sure it shows the current value
      this.updateEditorContent(this.value);
    }
  }

  firstUpdated() {
    /** Value restored by a native form reset: the initial value of the editor */
    this._defaultValue = this.value;
    this.editor = this.shadowRoot.getElementById('editor');
    this.textarea = this.shadowRoot.getElementById('eltextarea');
  }

  /**
   * Builds the toolbar config from `disableToolbarItems`.
   * @private
   */
  setupMenuConfig() {
    const menuConfig = { ...defaultToolbarConfig };
    (this.disableToolbarItems || '').split('|').forEach(item => {
      const name = item.trim();
      if (menuConfig.hasOwnProperty(name)) {
        menuConfig[name] = false;
      }
    });
    this._menuConfig = menuConfig;
  }

  /**
   * Called by the browser when the owner form is reset: restores the initial value.
   */
  formResetCallback() {
    super.formResetCallback?.();
    this.value = this._defaultValue ?? '';
  }

  /**
   * Called by the browser when it restores the form state (going back to the page or restoring the tab,
   * when the page is not kept in the back/forward cache) or autofills it: loads the restored Markdown.
   * @param {string | File | FormData | null} state - The value saved with `setFormValue()`.
   * @param {'restore' | 'autocomplete'} mode
   */
  formStateRestoreCallback(state, mode) {
    super.formStateRestoreCallback?.(state, mode);
    if (typeof state === 'string') {
      this.value = state;
    }
  }

  /**
   * Called by the browser when an ancestor fieldset or form is disabled or enabled.
   * @param {boolean} disabled
   */
  formDisabledCallback(disabled) {
    super.formDisabledCallback?.(disabled);
    const duringUpdate = this.isUpdatePending;
    this._formDisabled = disabled;
    if (duringUpdate) {
      // Reflecting `disabled` calls it while updating, after render(): that change would be lost
      this.updateComplete.then(() => this.requestUpdate());
    }
  }

  /** True when the editor is disabled by its own property or by a disabled ancestor fieldset or form. Read only. */
  get isDisabled() {
    return Boolean(this.disabled || this._formDisabled);
  }

  render() {
    return html`
    <div class="column-reverse">
      ${this.message
        ? html`<div id="message" class="message ${this.errored ? 'errored-msg' : ''}"><span>${this.message}</span></div>`
        : ''
      }
      <main>
        ${this.label
          ? html`<label id="label" part="label" class="field-label" @click=${() => this.focus()}>${this.label}</label>`
          : ""
        }
        <section part="field" class="for-input ${this.errored ? 'errored' : ''} ${this.isDisabled ? 'disabled' : ''}">
          <nav part="views-nav">
            ${this.isDisabled || this.readonly ? '' : this.draftPromptTemplate}
            <dile-tabs
              ?inert=${this.isDisabled}
              selected="${this.viewSelected}"
              attrForSelected="name"
              @dile-selected-changed=${this.tabSelectedChange}
            >
              <dile-tab name="design">${this.translations.design_view}</dile-tab>
              <dile-tab name="markdown">${this.translations.markdown_view}</dile-tab>
            </dile-tabs>
          </nav>
          <dile-pages
            selected="${this.viewSelected}"
            attrForSelected="name"
            showDisplay="flex"
            @dile-selected-changed=${this.stopSelectedChanged}
          >
            <section name="markdown">
              ${this.textareaTemplate}
            </section>
            <section class="editor" name="design">
              ${this.editorMarkdownTemplate}
            </section>
          </dile-pages>
        </section>
      </main>
    </div>
    `;
  }

  /**
   * Template of the rich editor view.
   * @protected
   */
  get editorMarkdownTemplate() {
    return html`
      <dile-editor-markdown
        id="editor"
        @dile-editor-change=${this.updateValue}
        ._menuConfig=${this._menuConfig}
        @dile-editor-markdown-initialized=${this.setInitialized}
        .additionalCommands=${this.additionalCommands}
        .language=${this.language}
        ?required=${this.required}
        labelledby=${this.label ? 'label' : ''}
        .accessibleLabel=${this.label ? '' : (this.translations.editor_label || '')}
        ?invalid=${this.errored}
        describedby=${this.message ? 'message' : ''}
        ?disabled=${this.isDisabled}
        ?readonly=${this.readonly}
        placeholder=${this.placeholder || ''}
        .pasteMarkdown=${this.pasteMarkdown}
        .imageUploader=${this.imageUploader}
      ></dile-editor-markdown>
    `
  }

  /**
   * Template of the Markdown textarea view.
   * @protected
   */
  get textareaTemplate() {
    return html`
      <textarea 
        id="eltextarea" 
        part="textarea"
        placeholder=${this.placeholder || nothing}
        ?disabled=${this.isDisabled}
        ?readonly=${this.readonly}
        aria-required="${this.required ? 'true' : 'false'}"
        aria-labelledby=${this.label ? 'label' : nothing}
        aria-label=${this.label ? nothing : (this.translations.markdown_editor_label || nothing)}
        aria-invalid=${this.errored ? 'true' : nothing}
        aria-describedby=${this.message ? 'message' : nothing}
        .value="${this.value}"
        @input=${this.onTextareaInput}
      ></textarea>
    `
  }

  /**
   * Handles the changes of the rich editor.
   * @private
   */
  updateValue(e) {
    // ProseMirror also dispatches transactions for selection changes: only real edits are drafts
    const changed = e.detail.content !== this.value;
    this.value = e.detail.content;
    if (changed) {
      this.scheduleDraftSave();
    }
    this.textarea.value = e.detail.content;
    this.clearError();
  }

  /** Current Markdown code of the rich editor view. Read only. */
  get editorMarkdown() {
    return this.editor.editorMarkdown;
  }

  /**
   * Loads Markdown content into both views without changing `value`. When the rich editor is not
   * initialized yet, the content is applied as soon as it is. Setting `value` already calls it.
   * @param {string} value - Markdown code.
   */
  updateEditorContent(value) {
    if (!this.editor || !this.textarea) {
      return;
    }

    this._pendingEditorValue = value;

    if (this.initialized) {
      this.flushPendingEditorValue();
    }
  }

  /**
   * Applies the content waiting for the rich editor initialization.
   * @private
   */
  flushPendingEditorValue() {
    if (!this.editor || !this.textarea || this._pendingEditorValue === undefined) {
      return;
    }

    const value = this._pendingEditorValue;
    this.editor.updateEditorContent(value);
    this.textarea.value = value;
    this._pendingEditorValue = undefined;
  }

  /**
   * Whether `value` differs from the rich editor content (it was set from outside).
   * @private
   */
  get isValueExternallyUpdated() {
    return this.editorMarkdown != this.value
  }

  /**
   * Handles the change of view tab. The `dile-selected-changed` event of the inner tabs is stopped:
   * it does not leave the editor.
   * @private
   */
  tabSelectedChange(e) {
    e.stopPropagation();
    this.viewSelected = e.detail.selected;
  }

  /**
   * Stops the `dile-selected-changed` event of the inner pages: it does not leave the editor.
   * @private
   */
  stopSelectedChanged(e) {
    e.stopPropagation();
  }

  /**
   * Handles the input of the Markdown textarea.
   * @private
   */
  onTextareaInput(e) {
    // Keep the rich view in sync, as an undoable change
    if (this.initialized) {
      this.editor.updateEditorContent(e.target.value, { addToHistory: true });
    }
    this.value = e.target.value;
    this.scheduleDraftSave();
    this.clearError();
  }

  /** Removes the error state and the message, when `hideErrorOnInput` is set. */
  clearError() {
    if (this.hideErrorOnInput && this.errored) {
      this.errored = false;
      this.message = '';
    }
  }

  /**
   * Handles the initialization of the rich editor.
   * @private
   */
  setInitialized() {
    this.initialized = true;
    this.flushPendingEditorValue();
    this.findDraft();
  }

  /**
   * Moves the focus to the editor of the selected view. Before the first render it does nothing.
   * @param {FocusOptions} [options] - Options of `HTMLElement.focus()`, passed to the Markdown textarea.
   */
  focus(options) {
    if(this.viewSelected == 'design') {
      this.editor?.focus();
    } else {
      this.textarea?.focus(options);
    }
  }
}
