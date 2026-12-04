import { LitElement, html, css } from 'lit';
import { DileNativeValidity, DileEmmitChange } from '@dile/ui/mixins/form/index.js'; 
import './dile-editor-markdown.js';
import '@dile/ui/components/pages/pages.js';
import '@dile/ui/components/tabs/tabs.js';
import { messageStyles, requiredIndicatorStyles } from '@dile/ui/components/input/index.js';
import { defaultToolbarConfig } from './defaultToolbarConfig.js';
import { DileI18nMixin } from './DileI18nMixin.js';
import { DileEditorDraftMixin, draftPromptStyles } from './DileEditorDraftMixin.js';

/**
 * Markdown editor with two views: a rich text (WYSIWYG) editor built on ProseMirror and a plain
 * Markdown textarea. It is a form-associated field: its `value` is the Markdown code, it works with
 * `DileForm` and inside native `<form>` elements, and it exposes the native validity API
 * (`checkValidity()`, `reportValidity()`, `setCustomValidity()`...). Optional draft autosave in
 * `localStorage` with `draft-key` or `draft`.
 *
 * @fires element-changed - When `value` changes, from user input or set from code. `detail`: `{ name, value }`: the `name` of the field and the new Markdown `value`. Bubbles and is composed.
 * @prop {string} language - Interface language: `"en"` (default) or `"es"`.
 * @cssprop [--dile-input-section-width=100%] - Width of the editor.
 * @cssprop [--dile-editor-border=2px solid #ddd] - Border of the editor and of the views bar.
 * @cssprop [--dile-editor-focus-color=#6af] - Border color when the editor has the focus.
 * @cssprop [--dile-editor-background-color=#ffffff] - Background color of the editor.
 * @cssprop [--dile-editor-text-color=#303030] - Text color of the editor.
 * @cssprop [--dile-editor-line-height=1.3rem] - Line height of the rich editor content.
 * @cssprop [--dile-editor-views-nav-background-color=#f5f5f5] - Background color of the views bar (Editor / Markdown tabs).
 * @cssprop [--dile-editor-views-nav-color=#106eda] - Text color of the view tabs.
 * @cssprop [--dile-editor-views-nav-selected-color=#0f4e96] - Text color of the selected view tab.
 * @cssprop [--dile-editor-views-nav-selected-line-color=#0f4e96] - Line color of the selected view tab.
 * @cssprop [--dile-editor-toolbar-background-color=transparent] - Background color of the toolbar.
 * @cssprop [--dile-editor-toolbar-color=#303030] - Color of the active toolbar icons.
 * @cssprop [--dile-editor-toolbar-block-background-color=#eee] - Background color of the block type selector.
 * @cssprop [--dile-icon-size=24px] - Size of the toolbar icons (read by the inner `dile-icon` elements).
 * @cssprop [--dile-editor-code-background-color=#eee] - Background color of code blocks and inline code. The misspelled `--dile-editor-code-bakground-color` of earlier versions is still read as a fallback.
 * @cssprop --dile-editor-code-font-family - Font family of code. Defaults to `Consolas, Monaco, "Andale Mono", "Ubuntu Mono", monospace`.
 * @cssprop [--dile-editor-code-font-size=0.9em] - Font size of code.
 * @cssprop [--dile-editor-code-color=#657b83] - Text color of code.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop [--dile-input-label-color=#59e] - Color of the label.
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
 */
export class DileEditor extends DileEditorDraftMixin(DileI18nMixin(DileNativeValidity(DileEmmitChange(LitElement)))) {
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
        font-family: arial;
              
        --dile-tab-text-color: var(--dile-editor-views-nav-color, #106eda);
        --dile-tab-background-color: transparent;
        --dile-tab-selected-text-color: var(--dile-editor-views-nav-selected-color, #0f4e96);
        --dile-tab-selected-background-color: transparent;
        --dile-tab-selected-line-color: var(--dile-editor-views-nav-selected-line-color, #0f4e96);
        --dile-tab-font-size: 0.8em;
        --dile-tab-padding: 8px 8px 2px 6px;
        --dile-tab-selected-line-height: 2px;
        
    }
    
    main {
      width: var(--dile-input-section-width, 100%);
    }

    section.for-input {
      border: var(--dile-editor-border, 2px solid #ddd);
      border-radius: 0.5rem;
      font-size: 0.9rem;
      background-color: var(--dile-editor-background-color, #ffffff);
      color:  var(--dile-editor-text-color, #303030);
    }
    section.for-input:focus-within {
      border: 2px solid var(--dile-editor-focus-color, #6af);
    }
    
    label {
        display: block;
        margin-bottom: var(--dile-input-label-margin-bottom, 4px);
        font-size: var(--dile-input-label-font-size, 1em);
        color: var(--dile-input-label-color, #59e);
        font-weight: var(--dile-input-label-font-weight, normal);
     }
      
     nav {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        background-color: var(--dile-editor-views-nav-background-color, #f5f5f5);
        padding-right: 0.6rem;
        border-bottom: var(--dile-editor-border, 2px solid #ddd);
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
        background-color: var(--dile-editor-code-background-color, var(--dile-editor-code-bakground-color, #eee));
        font-family: var(--dile-editor-code-font-family, Consolas, Monaco, "Andale Mono", "Ubuntu Mono", monospace);
        font-size: var(--dile-editor-code-font-size, 0.9em);
        color: var(--dile-editor-code-color, #657b83);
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

      dile-tabs {
        margin-bottom: 0.3rem;
      }
  
      textarea {
        resize: none;
        width: 100%;
        min-height: 300px;
        border: none;
        outline: none;
        padding: 0.5rem;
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
      /** Value of the editor as Markdown code. The initial value is the `innerHTML` of the element. */
      value: { type: String },
      
      /** Name of the field: sent in the `element-changed` detail and used by `DileForm`. */
      name: { type: String, reflect: true },

      /** Text of the label shown above the editor. */
      label: { type: String },

      /** Marks the field as required: shows the required indicator in the label and sets `aria-required` on the Markdown textarea and the rich editor. */
      required: { type: Boolean, reflect: true },

      /** Selected view: `"design"` (rich editor) or `"markdown"` (Markdown textarea). */
      viewSelected: { type: String },

      /** Shows the error styles. */
      errored: { type: Boolean },

      /** Message displayed below the editor (an error message when `errored`). */
      message: { type: String },

      /** Clears the error state and the message when the user types. */
      hideErrorOnInput: { type: Boolean },

      /** Toolbar items to disable, separated by `|` (e.g. `"italic|h4"`). Read on the first render. */
      disableToolbarItems: { type: String },
    
      /**
       * Extra toolbar commands: `{ toolbarItems, undoItems, blockItems }`, each an array of commands
       * (`ToolbarItem` instances or `{ command, commandName }` objects for `blockItems`). All keys are optional.
       */
      additionalCommands: { type: Object },

      /** Menu config */
      _menuConfig: { type: Object },

    };
  }

  static get formAssociated() {
    return true;
  }

  constructor() {
    super();
    /** Whether the inner rich editor is initialized. Set by the component. */
    this.initialized = false;
    this.value = this.innerHTML;
    this.label = '';
    this.viewSelected = 'design';
    this.message = '';
    this.disableToolbarItems = '';
    this._menuConfig = {...defaultToolbarConfig};
    this.additionalCommands = {};
    /**
     * The `ElementInternals` of the form-associated element.
     * @protected
     */
    this.internals = this.attachInternals();
  }

  updated(changedProperties) {
    super.updated?.(changedProperties);
    if ((changedProperties.has('draftKey') || changedProperties.has('draft')) && this.initialized) {
      // The draft key changed after initialization: look for the draft of the new key
      this.flushDraftSave();
      this.findDraft();
    }
    if(changedProperties.has('value')) {
      if (this.isValueExternalyUpdated) {
        this.updateEditorContent(this.value);
      }
      this.emmitChange();
      this.internals.setFormValue(this.value);
    }
  }

  firstUpdated() {
    this.setupMenuConfig();
    this.editor = this.shadowRoot.getElementById('editor');
    this.textarea = this.shadowRoot.getElementById('eltextarea');
  }

  /**
   * Applies `disableToolbarItems` to the toolbar config.
   * @private
   */
  setupMenuConfig() {
    const disabledItems = this.disableToolbarItems.split('|');
    disabledItems.forEach(item => {
      if (this._menuConfig.hasOwnProperty(item)) {
        this._menuConfig[item] = false;
      }
    });
  }

  render() {
    return html`
    <div class="column-reverse">
      ${this.message
        ? html`<div class="message ${this.errored ? 'errored-msg' : ''}"><span>${this.message}</span></div>`
        : ''
      }
      <main>
        ${this.label
          ? html`<label for="textField" class="field-label" @click=${this.focus}>${this.label}</label>`
          : ""
        }
        <section class="for-input ${this.errored ? 'errored' : ''}">
          <nav>
            ${this.draftPromptTemplate}
            <dile-tabs
              selected="design"
              attrForSelected="name"
              @dile-selected-changed=${this.tabSelectedChange}
            >
              <dile-tab name="design">${this.translations.design_view}</dile-tab>
              <dile-tab name="markdown">Markdown</dile-tab>
            </dile-tabs>
          </nav>
          <dile-pages selected="${this.viewSelected}" attrForSelected="name">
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
        language="${this.language}"
        ?required=${this.required}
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
        aria-required="${this.required ? 'true' : 'false'}"
        .value="${this.value}"
        @input=${this.doTextareaKeypress}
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
      return;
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
  get isValueExternalyUpdated() {
    return this.editorMarkdown != this.value
  }

  /**
   * Handles the change of view tab.
   * @private
   */
  tabSelectedChange(e) {
    this.viewSelected = e.detail.selected;
    if (this.viewSelected == 'design') {
      this.editor.updateEditorContent(this.textarea.value)
    }
  }

  /**
   * Handles the input of the Markdown textarea.
   * @private
   */
  doTextareaKeypress(e) {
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

  /** Moves the focus to the editor of the selected view. */
  focus() {
    if(this.viewSelected == 'design') {
      this.editor.focus();
    } else {
      this.textarea.focus();
    }
  }
}
